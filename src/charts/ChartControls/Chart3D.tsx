import { useEffect, useRef, useState } from 'react';
import { max as d3max, scaleLinear } from 'd3';
import { useScene } from '../../three/scenes/useScene';
import { Mesh } from '../../three/geometries/builders';
import { hexToRgb } from '../../three/effects/gl';
import { damp, orbit, pixelRay, project, rayBox, viewProjection, type Camera, type Vec3 } from '../../three/effects/math';
import { seriesColors } from '../../config/theme';
import type { MatrixDataset } from '../../data/analytics';
import { fmt } from '../../utils/stats';
import { Segmented } from './ChartControls';
import { drawSurface } from './surface';

export const views = {
  iso: { label: 'Perspective', yaw: 0.62, pitch: 0.46 },
  front: { label: 'Front', yaw: 0, pitch: 0.09 },
  top: { label: 'Top', yaw: 0, pitch: 1.45 },
  side: { label: 'Side', yaw: 1.32, pitch: 0.25 },
};
type View = keyof typeof views;
const H = 3.4;
export interface Cell { series: number; col: number; value: number }

/** Shared 3D chart shell: camera presets, orbit drag, axes, tooltips and table fallback. */
export function Chart3D({ data, kind }: { data: MatrixDataset; kind: 'bar' | 'line' | 'surface' }) {
  const [view, setView] = useState<View>('iso');
  const [tip, setTip] = useState<Cell | null>(null);
  const nC = data.columns.length, nS = data.rows.length;
  const scale = scaleLinear().domain([0, d3max(data.rows, (r) => d3max(r.values)) ?? 1]).nice(4);
  const top = scale.domain()[1]!;
  const ticks = scale.ticks(4);
  const X = (c: number) => (c - (nC - 1) / 2) * 0.95;
  const Z = (s: number) => (s - (nS - 1) / 2) * 1.15;
  const x0 = X(-0.65), x1 = X(nC - 0.35), z0 = Z(-0.6), z1 = Z(nS - 0.4);

  const st = useRef({ yaw: views.iso.yaw, pitch: views.iso.pitch, ty: views.iso.yaw, tp: views.iso.pitch, drag: false, px: 0, py: 0, heights: [] as number[], born: -1, cam: null as Camera | null, vp: null as Float32Array | null, w: 1, h: 1 });
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const tipEl = useRef<HTMLDivElement>(null);
  useEffect(() => { st.current.born = -1; setTip(null); }, [data.id]);

  const axisLabels: { text: string; pos: Vec3; cls: string }[] = [
    ...data.columns.map((c, i) => ({ text: c, pos: [X(i), -0.25, z1 + 0.35] as Vec3, cls: 'axis-x' })),
    ...data.rows.map((r, s) => ({ text: r.name, pos: [x1 + 0.55, -0.05, Z(s)] as Vec3, cls: 'axis-z' })),
    ...ticks.map((t) => ({ text: fmt(t), pos: [x0 - 0.45, (t / top) * H, z1] as Vec3, cls: 'axis-y' })),
  ];

  const { host, webgl, redraw } = useScene(({ time, dt, width, height, reduced, renderer }) => {
    const s = st.current;
    if (s.born < 0) s.born = time;
    const k = reduced ? 1 : damp(5, dt);
    s.yaw += (s.ty - s.yaw) * k; s.pitch += (s.tp - s.pitch) * k;
    const aspect = width / height;
    const dist = (aspect < 1.25 ? 16.2 / Math.max(0.66, aspect) : 13.1) + (nC - 8) * 0.3;
    const target: Vec3 = [0.2, 1.25, 0];
    const cam: Camera = { eye: orbit(target, s.yaw + (reduced || s.drag ? 0 : Math.sin(time * 0.22) * 0.035), s.pitch, dist), target, fov: 0.66, aspect };
    const vp = viewProjection(cam);
    s.cam = cam; s.vp = vp; s.w = width; s.h = height;
    const tris = new Mesh(), lines = new Mesh(), points = new Mesh();
    const grid: [number, number, number, number] = [.356, .528, .614, 0.35];
    for (let i = 0; i <= nC; i++) lines.line([X(i - 0.5), 0, z0], [X(i - 0.5), 0, z1], grid);
    for (let j = 0; j <= nS; j++) lines.line([x0, 0, Z(j - 0.5)], [x1, 0, Z(j - 0.5)], grid);
    for (const t of ticks) { const y = (t / top) * H; lines.line([x0, y, z0], [x1, y, z0], grid); lines.line([x0, y, z0], [x0, y, z1], grid); }
    lines.line([x0, 0, z1], [x0, H, z1], [.687, .864, .953, 0.8]);
    lines.line([x0, 0, z1], [x1, 0, z1], [.687, .864, .953, 0.8]);
    const surf: Vec3[][] = [];
    data.rows.forEach((row, r) => {
      const rgb = hexToRgb(seriesColors[r % seriesColors.length]!);
      const pts = row.values.map((v, c) => {
        const idx = r * nC + c;
        const grow = reduced || time - s.born > (r + c) * 0.045 ? 1 : 0;
        const goal = (v / top) * H * grow;
        s.heights[idx] = (s.heights[idx] ?? 0) + (goal - (s.heights[idx] ?? 0)) * k;
        return [X(c), s.heights[idx]!, Z(r)] as Vec3;
      });
      surf.push(pts);
      pts.forEach((p, c) => {
        const hot = tip?.series === r && tip.col === c;
        const col: Vec3 = hot ? [.966, .976, .984] : rgb;
        if (kind === 'bar') {
          const h = Math.max(0.01, p[1]), w = 0.2;
          tris.box([p[0] - w, 0, p[2] - w], [p[0] + w, h, p[2] + w], col, 0.93);
          const edge: [number, number, number, number] = [0.93, 0.97, 1, hot ? 1 : 0.6];
          lines.line([p[0] - w, h, p[2] - w], [p[0] + w, h, p[2] - w], edge); lines.line([p[0] + w, h, p[2] - w], [p[0] + w, h, p[2] + w], edge);
          lines.line([p[0] + w, h, p[2] + w], [p[0] - w, h, p[2] + w], edge); lines.line([p[0] - w, h, p[2] + w], [p[0] - w, h, p[2] - w], edge);
        } else if (kind === 'surface') {
          points.push(p, [1, 1, 1, hot ? 0.35 : 0], 48);
          points.push(p, hot ? [1, 0.76, 0.45, 1] : [0.96, 0.98, 1, 0.9], hot ? 18 : 7);
        } else {
          const n = pts[c + 1];
          if (n) {
            tris.quad([p[0], 0, p[2]], [n[0], 0, n[2]], n, p, [...rgb, 0.0], [...rgb, 0.0], [...rgb, 0.2], [...rgb, 0.2]);
            for (const o of [-0.025, 0, 0.025]) lines.line([p[0], p[1] + o, p[2]], [n[0], n[1] + o, n[2]], [...rgb, 1]);
            if (!reduced) { const q = (time * 0.35 + r * 0.31) % 1; points.push([p[0] + (n[0] - p[0]) * q, p[1] + (n[1] - p[1]) * q, p[2]], [...rgb, 0.55], 11); }
          }
          lines.line(p, [p[0], 0, p[2]], [...rgb, hot ? 0.9 : 0.18]);
          points.push(p, [...col, 0.3], hot ? 55 : 30);
          points.push(p, [...col, 1], hot ? 20 : 12);
        }
      });
    });
    if (kind === 'surface') drawSurface(surf, H, tris, lines);
    renderer?.render(vp, { tris, lines, points });
    axisLabels.forEach((l, i) => {
      const el = labels.current[i];
      if (!el) return;
      const p = project(vp, l.pos, width, height);
      el.style.transform = `translate(-50%, -50%) translate(${p.x}px, ${p.y}px)`;
      el.style.opacity = (l.cls === 'axis-x' && Math.abs(s.yaw) > 1.15) || (l.cls === 'axis-z' && Math.abs(s.yaw) < 0.2 && s.pitch < 1) || (l.cls === 'axis-y' && s.pitch > 1.1) ? '0' : '1';
    });
    if (tip && tipEl.current) {
      const p = project(vp, [X(tip.col), (tip.value / top) * H, Z(tip.series)], width, height);
      tipEl.current.style.transform = `translate(${Math.min(width - 80, Math.max(80, p.x))}px, ${Math.max(70, p.y)}px) translate(-50%, -120%)`;
    }
  });

  const pick = (px: number, py: number): Cell | null => {
    const s = st.current;
    if (!s.cam || !s.vp) return null;
    let best: Cell | null = null, score = Infinity;
    const ray = pixelRay(s.cam, px, py, s.w, s.h);
    data.rows.forEach((row, r) => row.values.forEach((value, c) => {
      const h = (value / top) * H;
      if (kind === 'bar') {
        const t = rayBox(s.cam!.eye, ray, [X(c) - 0.27, 0, Z(r) - 0.27], [X(c) + 0.27, h, Z(r) + 0.27]);
        if (t !== null && t < score) { score = t; best = { series: r, col: c, value }; }
      } else {
        const p = project(s.vp!, [X(c), h, Z(r)], s.w, s.h);
        const d = Math.hypot(p.x - px, p.y - py);
        if (d < 24 && d < score) { score = d; best = { series: r, col: c, value }; }
      }
    }));
    return best;
  };
  const point = (e: any) => {
    const b = host.current!.getBoundingClientRect();
    return pick(e.clientX - b.left, e.clientY - b.top);
  };
  const choose = (v: string) => { const s = st.current; setView(v as View); s.ty = views[v as View].yaw; s.tp = views[v as View].pitch; redraw(); };
  const step = (d: number) => {
    const i = tip ? tip.series * nC + tip.col + d : 0;
    const n = (i + nS * nC) % (nS * nC), r = Math.floor(n / nC), c = n % nC;
    setTip({ series: r, col: c, value: data.rows[r]!.values[c]! });
  };

  return (
    <figure className="chart3d">
      <div className="chart-bar">
        <Segmented label="Camera view" value={view} onChange={choose} options={Object.entries(views).map(([id, v]) => ({ id, label: v.label }))} />
        {kind === 'surface'
          ? <p className="ramp"><span>Low</span><i /><span>High</span></p>
          : <ul className="legend">{data.rows.map((r, i) => <li key={r.name}><i style={{ background: seriesColors[i % seriesColors.length] }} />{r.name}</li>)}</ul>}
      </div>
      <div
        ref={host} className="scene chart-stage" tabIndex={0} data-testid="chart3d"
        role="group" aria-label={`3D ${kind} chart of ${data.name}. Use left and right arrow keys to read values.`}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } if (e.key === 'Escape') setTip(null); }}
        onPointerDown={(e) => { const s = st.current; s.drag = true; s.px = e.clientX; s.py = e.clientY; setTip(point(e)); }}
        onPointerMove={(e) => {
          const s = st.current;
          if (!s.drag) { const c = point(e); if (c?.series !== tip?.series || c?.col !== tip?.col) setTip(c); return; }
          s.ty = Math.max(-1.5, Math.min(1.5, s.ty - (e.clientX - s.px) * 0.006));
          if (e.pointerType === 'mouse') s.tp = Math.max(0.05, Math.min(1.45, s.tp + (e.clientY - s.py) * 0.005));
          s.px = e.clientX; s.py = e.clientY; redraw();
        }}
        onPointerUp={() => { st.current.drag = false; }}
        onPointerCancel={() => { st.current.drag = false; }}
        onPointerLeave={(e) => { st.current.drag = false; if (e.pointerType === 'mouse') setTip(null); }}
      >
        {webgl && axisLabels.map((l, i) => <span key={`${l.cls}-${l.text}`} ref={(el: HTMLSpanElement | null) => { labels.current[i] = el; }} className={`axis ${l.cls}`}>{l.text}</span>)}
        {webgl && tip && data.rows[tip.series] && (
          <div ref={tipEl} className="tooltip" role="status">
            <strong>{fmt(tip.value)} {data.unit}</strong>
            <span>{data.rows[tip.series]!.name} · {data.columns[tip.col]}</span>
          </div>
        )}
        {!webgl && <div className="chart-fallback"><p>3D rendering is unavailable, so the same values are shown as a table.</p><DataMatrix data={data} /></div>}
      </div>
      <figcaption>
        <span className="demo-tag">{data.demo ? 'Demonstration data' : 'Project data'}</span> {data.name} ({data.unit}). Source: {data.source}.{kind === 'surface' && ' Dots are the actual values; the surface between them is smoothed for display.'}
      </figcaption>
      <details className="data-details"><summary>View values as a table</summary><DataMatrix data={data} /></details>
    </figure>
  );
}

function DataMatrix({ data }: { data: MatrixDataset }) {
  return (
    <div className="table-wrap" tabIndex={0}>
      <table>
        <thead><tr><th scope="col">Series</th>{data.columns.map((c) => <th scope="col" key={c}>{c}</th>)}</tr></thead>
        <tbody>{data.rows.map((r) => <tr key={r.name}><th scope="row">{r.name}</th>{r.values.map((v, i) => <td key={i}>{fmt(v)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

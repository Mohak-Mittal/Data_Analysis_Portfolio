import { useMemo, useRef, useState } from 'react';
import { useScene } from './useScene';
import { Mesh } from '../geometries/builders';
import { damp, orbit, project, viewProjection, type Vec3 } from '../effects/math';
import { categories, levels, skills } from '../../data/skills';

const anchors: Vec3[] = [[-2.5, 1.1, 0.5], [1.7, 0.6, 1.6], [1.9, -0.9, -2], [-1.5, -1.4, -1.5]];

function layout() {
  return skills.map((s) => {
    const c = categories.indexOf(s.category);
    const group = skills.filter((o) => o.category === s.category);
    const i = group.indexOf(s), a = (i / group.length) * Math.PI * 2 + c;
    const r = 0.8 + group.length * 0.13;
    const base = anchors[c]!;
    return { skill: s, c, pos: [base[0] + Math.cos(a) * r, base[1] + Math.sin(a) * r * 0.85, base[2] + Math.sin(a * 2 + c) * 0.7] as Vec3 };
  });
}

export default function Constellation({ filter }: { filter: string }) {
  const nodes = useMemo(layout, []);
  const dust = useMemo(() => Array.from({ length: 260 }, (_, i) => {
    const y = 1 - ((i + 0.5) / 260) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996, d = 3.2 + ((i * 7) % 23) / 10;
    return [Math.cos(a) * r * d, y * d * 0.8, Math.sin(a) * r * d] as Vec3;
  }), []);
  const [active, setActive] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const st = useRef({ yaw: 0.35, pitch: 0.12, drag: false, x: 0, y: 0, hold: false, glow: nodes.map(() => 1) });

  const { host, webgl, redraw } = useScene(({ time, dt, width, height, reduced, renderer }) => {
    const s = st.current;
    if (!s.drag && !s.hold && !reduced) s.yaw += dt * 0.09;
    const aspect = width / height;
    const cam = { eye: orbit([0, 0, 0], s.yaw, s.pitch, aspect < 1 ? 8.2 + (1 - aspect) * 7 : 9.4), target: [0, 0, 0] as Vec3, fov: 0.82, aspect };
    const vp = viewProjection(cam);
    const lines = new Mesh(), points = new Mesh();
    nodes.forEach((n, i) => {
      const on = filter === 'All' || n.skill.category === filter;
      s.glow[i]! += ((on ? 1 : 0.14) - s.glow[i]!) * (reduced ? 1 : damp(7, dt));
      const g = s.glow[i]!;
      const hot = active === i;
      points.push(n.pos, [.443, .759, .917, 0.28 * g], hot ? 95 : 55);
      points.push(n.pos, n.skill.level === 'practical' ? [.845, .892, .925, g] : n.skill.level === 'developing' ? [.443, .759, .917, g] : [.302, .613, .768, g], hot ? 20 : 13);
      // Connect each node to the next in its category, and to the category hub.
      const group = nodes.map((m, k) => ({ m, k })).filter((o) => o.m.c === n.c);
      const next = group[(group.findIndex((o) => o.k === i) + 1) % group.length]!.m;
      lines.line(n.pos, next.pos, [.443, .759, .917, (hot ? 0.9 : 0.34) * g]);
      lines.line(n.pos, anchors[n.c]!, [.302, .613, .768, (hot ? 0.8 : 0.22) * g], [.302, .613, .768, 0.05]);
      const p = (time * 0.22 + i * 0.137) % 1;
      if (!reduced) points.push([n.pos[0] + (next.pos[0] - n.pos[0]) * p, n.pos[1] + (next.pos[1] - n.pos[1]) * p, n.pos[2] + (next.pos[2] - n.pos[2]) * p], [.687, .864, .953, 0.7 * g], 6);
    });
    anchors.forEach((a, i) => anchors.slice(i + 1).forEach((b) => lines.line(a, b, [.237, .414, .503, 0.28])));
    dust.forEach((d, i) => points.push(d, [.443, .759, .917, 0.2 + 0.18 * Math.sin(time + i)], 4 + (i % 3) * 2));
    renderer?.render(vp, { lines, points });
    nodes.forEach((n, i) => {
      const el = refs.current[i];
      if (!el) return;
      const p = project(vp, n.pos, width, height);
      const half = el.offsetWidth / 2;
      el.style.transform = `translate(-50%, -50%) translate(${Math.min(width - half, Math.max(half, p.x))}px, ${p.y}px)`;
      el.style.opacity = String(s.glow[i]! * Math.min(1, Math.max(0.45, 1.65 - p.depth / 11)));
      el.style.zIndex = String(Math.round(200 - p.depth * 10));
    });
  });

  const select = (i: number | null) => { setActive(i); st.current.hold = i !== null; redraw(); };
  const shown = active !== null ? skills[active]! : null;

  return (
    <div className="constellation">
      <div
        ref={host} className="scene constellation-stage" data-testid="constellation"
        onPointerDown={(e) => { const s = st.current; s.drag = true; s.x = e.clientX; s.y = e.clientY; }}
        onPointerMove={(e) => {
          const s = st.current;
          if (!s.drag) return;
          s.yaw -= (e.clientX - s.x) * 0.006;
          s.pitch = Math.max(-0.7, Math.min(0.7, s.pitch + (e.clientY - s.y) * 0.004));
          s.x = e.clientX; s.y = e.clientY; redraw();
        }}
        onPointerUp={() => { st.current.drag = false; }}
        onPointerCancel={() => { st.current.drag = false; }}
        onPointerLeave={() => { st.current.drag = false; select(null); }}
      >
        {nodes.map((n, i) => (
          <button
            key={n.skill.name} ref={(el: HTMLButtonElement | null) => { refs.current[i] = el; }} type="button"
            className={`node node-${n.skill.level} ${active === i ? 'is-active' : ''}`}
            tabIndex={filter === 'All' || n.skill.category === filter ? 0 : -1}
            onPointerEnter={() => select(i)} onFocus={() => select(i)} onClick={() => select(i)} onBlur={() => select(null)}
          >
            {n.skill.name}
          </button>
        ))}
      </div>
      <div className="node-info" role="status">
        {shown ? (
          <>
            <strong>{shown.name}</strong>
            <span className={`level level-${shown.level}`}>{levels[shown.level].label}</span>
            <p>{shown.note}</p>
          </>
        ) : (
          <p>{webgl ? 'Drag to rotate. Hover, tap or tab to a node for detail.' : '3D rendering is unavailable here. Skill nodes remain selectable.'}</p>
        )}
      </div>
    </div>
  );
}

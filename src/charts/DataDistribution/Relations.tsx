import { useState } from 'react';
import { extent, scaleLinear } from 'd3';
import { Frame } from './Frame';
import { fmt, relate } from '../../utils/stats';
import type { Row } from '../../data/analytics';

const label = (s: string) => s.replace(/_/g, ' ');

export function Scatter({ rows, x, y }: { rows: Row[]; x: string; y: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const rel = relate(rows, x, y);
  const h = hover !== null ? rel.pts[hover] : undefined;
  return (
    <div>
      <Frame label={`Scatter plot of ${label(y)} against ${label(x)}, correlation ${rel.r.toFixed(2)}.`} height={290}>
        {(w, ht) => {
          const ex = extent(rel.pts, (p) => p[0]) as [number, number], ey = extent(rel.pts, (p) => p[1]) as [number, number];
          const sx = scaleLinear().domain(ex).nice().range([46, w - 10]);
          const sy = scaleLinear().domain(ey).nice().range([ht - 40, 10]);
          return (
            <>
              {sy.ticks(5).map((t) => <g key={t}><line className="gridline" x1="46" x2={w - 10} y1={sy(t)} y2={sy(t)} /><text x="38" y={sy(t) + 4} textAnchor="end">{fmt(t)}</text></g>)}
              {sx.ticks(w < 420 ? 4 : 7).map((t) => <text key={t} x={sx(t)} y={ht - 22} textAnchor="middle">{fmt(t)}</text>)}
              <text x={w / 2} y={ht - 4} textAnchor="middle" className="axis-title">{label(x)} → ({label(y)} ↑)</text>
              {rel.pts.map((p, i) => <circle key={i} className={`dot ${hover === i ? 'is-hot' : ''}`} cx={sx(p[0])} cy={sy(p[1])} r={hover === i ? 6 : 3.2} onPointerEnter={() => setHover(i)} onClick={() => setHover(i)} />)}
              <line className="fit" x1={sx(ex[0])} y1={sy(rel.intercept + rel.slope * ex[0])} x2={sx(ex[1])} y2={sy(rel.intercept + rel.slope * ex[1])} />
            </>
          );
        }}
      </Frame>
      <p className="readout" role="status">{h ? `${label(x)} ${fmt(h[0])}, ${label(y)} ${fmt(h[1])}` : `Pearson r = ${rel.r.toFixed(2)} across ${rel.n} records. Correlation alone does not show cause.`}</p>
    </div>
  );
}

export function Correlations({ rows, columns, x, y, onPick }: { rows: Row[]; columns: string[]; x: string; y: string; onPick: (x: string, y: string) => void }) {
  return (
    <div className="table-wrap" tabIndex={0}>
      <table className="heat">
        <caption className="sr-only">Correlation matrix. Select a cell to plot that pair.</caption>
        <thead><tr><th /> {columns.map((c) => <th scope="col" key={c}>{label(c)}</th>)}</tr></thead>
        <tbody>
          {columns.map((r) => (
            <tr key={r}>
              <th scope="row">{label(r)}</th>
              {columns.map((c) => {
                const v = relate(rows, c, r).r;
                const a = Math.abs(v);
                return (
                  <td key={c}>
                    <button type="button" aria-label={`${label(r)} and ${label(c)}: ${v.toFixed(2)}`} aria-pressed={x === c && y === r}
                      style={{ background: v >= 0 ? `rgba(155,92,255,${a * 0.62})` : `rgba(214,120,170,${a * 0.55})`, borderStyle: v < 0 ? 'dashed' : 'solid' }}
                      onClick={() => onPick(c, r)}>{v.toFixed(2)}</button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="readout">Violet: positive. Rose with dashed edge: negative.</p>
    </div>
  );
}

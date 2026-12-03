import { useState } from 'react';
import { area, curveMonotoneX, line, max, mean, scaleLinear, scalePoint, sum } from 'd3';
import { Frame } from './Frame';
import { fmt } from '../../utils/stats';
import type { MatrixDataset } from '../../data/analytics';

export function Trend({ data }: { data: MatrixDataset }) {
  const [smooth, setSmooth] = useState(true);
  const [hover, setHover] = useState<number | null>(null);
  const totals = data.columns.map((_, i) => sum(data.rows, (r) => r.values[i]!));
  const avg = totals.map((_, i) => mean(totals.slice(Math.max(0, i - 2), i + 1))!);
  const i = hover ?? totals.length - 1;
  return (
    <div>
      <label className="check"><input type="checkbox" checked={smooth} onChange={(e) => setSmooth(e.target.checked)} /> Show 3-period moving average</label>
      <Frame label={`Total ${data.unit} per period for ${data.name}.`} height={250}>
        {(w, h) => {
          const x = scalePoint<number>().domain(totals.map((_, k) => k)).range([46, w - 12]);
          const y = scaleLinear().domain([0, max(totals) ?? 1]).nice().range([h - 26, 12]);
          const path = line<number>().x((_, k) => x(k)!).y((v) => y(v)).curve(curveMonotoneX);
          const fill = area<number>().x((_, k) => x(k)!).y0(h - 26).y1((v) => y(v)).curve(curveMonotoneX);
          return (
            <>
              <defs><linearGradient id="trendfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9B5CFF" stopOpacity=".38" /><stop offset="1" stopColor="#9B5CFF" stopOpacity="0" /></linearGradient></defs>
              {y.ticks(4).map((t) => <g key={t}><line className="gridline" x1="46" x2={w - 12} y1={y(t)} y2={y(t)} /><text x="38" y={y(t) + 4} textAnchor="end">{fmt(t)}</text></g>)}
              <path d={fill(totals)!} fill="url(#trendfill)" />
              <path className="trend-line draw" pathLength={1} key={data.id} d={path(totals)!} />
              {smooth && <path className="avg-line" d={path(avg)!} />}
              {totals.map((v, k) => (
                <g key={k}>
                  <text x={x(k)} y={h - 8} textAnchor="middle">{data.columns[k]}</text>
                  <circle className={`dot ${i === k ? 'is-hot' : ''}`} cx={x(k)} cy={y(v)} r={i === k ? 6 : 3.5} />
                  <rect x={x(k)! - (w - 58) / totals.length / 2} y="0" width={(w - 58) / totals.length} height={h} fill="transparent" onPointerEnter={() => setHover(k)} onClick={() => setHover(k)} />
                </g>
              ))}
            </>
          );
        }}
      </Frame>
      <p className="readout" role="status">{data.columns[i]}: {fmt(totals[i]!)} {data.unit}{smooth ? `, moving average ${fmt(avg[i]!)}` : ''}</p>
    </div>
  );
}

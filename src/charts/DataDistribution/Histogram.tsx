import { useState } from 'react';
import { bin, max, scaleLinear } from 'd3';
import { Frame } from './Frame';
import { fmt, summary } from '../../utils/stats';

export function Histogram({ values, name }: { values: number[]; name: string }) {
  const [bins, setBins] = useState(16);
  const [hover, setHover] = useState<number | null>(null);
  const s = summary(values);
  const domain: [number, number] = s.min === s.max ? [s.min - 1, s.max + 1] : [s.min, s.max];
  const step = (domain[1] - domain[0]) / bins;
  const groups = bin().domain(domain).thresholds(Array.from({ length: bins - 1 }, (_, i) => domain[0] + step * (i + 1)))(values);
  const h = hover !== null ? groups[hover] : undefined;
  return (
    <div>
      <label className="range">Bins: {bins}<input type="range" min="5" max="40" value={bins} onChange={(e) => { setBins(+e.target.value); setHover(null); }} /></label>
      <Frame label={`Histogram of ${name}. Mean ${fmt(s.mean)}, median ${fmt(s.median)}.`} height={250}>
        {(w, ht) => {
          const x = scaleLinear().domain(domain).range([38, w - 8]);
          const y = scaleLinear().domain([0, max(groups, (g) => g.length) ?? 1]).nice().range([ht - 26, 10]);
          return (
            <>
              {y.ticks(4).map((t) => <g key={t}><line className="gridline" x1="38" x2={w - 8} y1={y(t)} y2={y(t)} /><text x="30" y={y(t) + 4} textAnchor="end">{t}</text></g>)}
              {groups.map((g, i) => (
                <rect key={i} className={`bar ${hover === i ? 'is-hot' : ''}`} x={x(g.x0!) + 1} width={Math.max(0, x(g.x1!) - x(g.x0!) - 2)} y={y(g.length)} height={ht - 26 - y(g.length)} rx="2"
                  onPointerEnter={() => setHover(i)} onClick={() => setHover(i)} onPointerLeave={() => setHover(null)} />
              ))}
              {x.ticks(w < 420 ? 4 : 8).map((t) => <text key={t} x={x(t)} y={ht - 8} textAnchor="middle">{fmt(t)}</text>)}
              <line className="marker-mean" x1={x(s.mean)} x2={x(s.mean)} y1="10" y2={ht - 26} />
              <line className="marker-median" x1={x(s.median)} x2={x(s.median)} y1="10" y2={ht - 26} />
            </>
          );
        }}
      </Frame>
      <p className="readout" role="status">{h ? `${fmt(h.x0!)} to ${fmt(h.x1!)}: ${h.length} records` : `Solid line: mean ${fmt(s.mean)}. Dashed line: median ${fmt(s.median)}.`}</p>
    </div>
  );
}

export function BoxPlot({ values, name }: { values: number[]; name: string }) {
  const s = summary(values);
  const stats = [['Count', s.n], ['Min', s.min], ['Q1', s.q1], ['Median', s.median], ['Mean', s.mean], ['Q3', s.q3], ['Max', s.max], ['Std dev', s.sd]] as const;
  return (
    <div>
      <Frame label={`Box plot of ${name}: median ${fmt(s.median)}, ${s.outliers.length} outliers.`} height={130}>
        {(w) => {
          const x = scaleLinear().domain([s.min, s.max === s.min ? s.min + 1 : s.max]).range([14, w - 14]);
          return (
            <>
              <line className="whisker" x1={x(s.whiskerLo)} x2={x(s.whiskerHi)} y1="55" y2="55" />
              {[s.whiskerLo, s.whiskerHi].map((v, i) => <line key={i} className="whisker" x1={x(v)} x2={x(v)} y1="40" y2="70" />)}
              <rect className="box" x={x(s.q1)} width={Math.max(1, x(s.q3) - x(s.q1))} y="30" height="50" rx="4" />
              <line className="marker-mean" x1={x(s.median)} x2={x(s.median)} y1="30" y2="80" />
              {s.outliers.map((v, i) => <circle key={i} className="outlier" cx={x(v)} cy="55" r="3.5"><title>Outlier: {fmt(v)}</title></circle>)}
              {x.ticks(w < 420 ? 4 : 8).map((t) => <text key={t} x={x(t)} y="115" textAnchor="middle">{fmt(t)}</text>)}
            </>
          );
        }}
      </Frame>
      <dl className="statgrid">{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{fmt(v)}</dd></div>)}</dl>
    </div>
  );
}

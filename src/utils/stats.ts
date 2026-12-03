import { extent, mean, median, deviation, quantileSorted, ascending } from 'd3';
import type { Row } from '../data/analytics';

export const numericColumns = (rows: Row[]) =>
  Object.keys(rows[0] ?? {}).filter((k) => {
    if (k === 'id') return false;
    const present = rows.filter((r) => r[k] !== null && r[k] !== '');
    return present.length > 1 && present.every((r) => typeof r[k] === 'number' && Number.isFinite(r[k]));
  });

export const values = (rows: Row[], key: string) =>
  rows.map((r) => r[key]).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));

export function summary(v: number[]) {
  const s = [...v].sort(ascending);
  const [min, max] = extent(s) as [number, number];
  const q1 = quantileSorted(s, 0.25) ?? 0;
  const q3 = quantileSorted(s, 0.75) ?? 0;
  const fenceLo = q1 - 1.5 * (q3 - q1);
  const fenceHi = q3 + 1.5 * (q3 - q1);
  const inside = s.filter((x) => x >= fenceLo && x <= fenceHi);
  return {
    n: s.length, min, max, q1, q3,
    mean: mean(s) ?? 0, median: median(s) ?? 0, sd: deviation(s) ?? 0,
    whiskerLo: inside[0] ?? min, whiskerHi: inside[inside.length - 1] ?? max,
    outliers: s.filter((x) => x < fenceLo || x > fenceHi),
  };
}

/** Pearson correlation and least-squares line using rows where both values exist. */
export function relate(rows: Row[], x: string, y: string) {
  const pts = rows
    .map((r) => [r[x], r[y]])
    .filter((p): p is number[] => typeof p[0] === 'number' && typeof p[1] === 'number');
  const n = pts.length;
  const mx = mean(pts, (p) => p[0]!) ?? 0;
  const my = mean(pts, (p) => p[1]!) ?? 0;
  let sxy = 0, sxx = 0, syy = 0;
  for (const [a, b] of pts as [number, number][]) {
    sxy += (a - mx) * (b - my); sxx += (a - mx) ** 2; syy += (b - my) ** 2;
  }
  const r = sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
  const slope = sxx ? sxy / sxx : 0;
  return { pts: pts as [number, number][], n, r, slope, intercept: my - slope * mx };
}

export const fmt = (v: number) =>
  Math.abs(v) >= 1000 ? v.toLocaleString('en-IN', { maximumFractionDigits: 0 }) : String(+v.toFixed(2));

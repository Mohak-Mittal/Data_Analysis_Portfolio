/**
 * ANALYTICS LAB DATA
 * Everything here is SYNTHETIC DEMONSTRATION DATA produced by a seeded generator.
 * It is not business data and not a result achieved by anyone.
 * To use real data, replace a dataset below and set `demo: false` with a truthful `source`.
 */
export interface MatrixDataset {
  id: string; name: string; unit: string; demo: boolean; source: string;
  columns: string[]; rows: { name: string; values: number[] }[];
}

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];

function matrix(id: string, name: string, unit: string, rows: string[], seed: number, base: number, trend: number): MatrixDataset {
  const r = rng(seed);
  return {
    id, name, unit, demo: true, source: 'Synthetic, seeded generator', columns: months,
    rows: rows.map((row, i) => ({
      name: row,
      values: months.map((_, m) => Math.round(base * (1 - i * 0.14) + m * trend * (1 + i * 0.2) + Math.sin(m * 0.9 + i) * base * 0.18 + r() * base * 0.2)),
    })),
  };
}

export const matrixDatasets: MatrixDataset[] = [
  matrix('retail', 'Retail units', 'units', ['North', 'South', 'East', 'West'], 7, 120, 9),
  matrix('web', 'Web sessions', 'sessions', ['Search', 'Social', 'Referral'], 19, 800, 55),
  matrix('support', 'Support tickets', 'tickets', ['Billing', 'Technical', 'Account'], 41, 70, -3),
];

export type Row = Record<string, string | number | null>;

function sample(): Row[] {
  const r = rng(2024);
  const normal = () => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
  const segments = ['Retail', 'Online', 'Partner'];
  return Array.from({ length: 240 }, (_, i) => {
    const spend = Math.max(5, 52 + normal() * 17);
    const visits = Math.max(20, spend * 8.5 + normal() * 85);
    const orders = Math.max(0, Math.round(visits * 0.062 + normal() * 6));
    const delivery = Math.max(1, 4.2 + normal() * 1.3);
    const rating = Math.min(5, Math.max(1, 5.3 - delivery * 0.3 + normal() * 0.35));
    return {
      id: i + 1,
      segment: segments[Math.floor(r() * 3)]!,
      ad_spend: +spend.toFixed(1),
      visits: Math.round(visits),
      orders,
      delivery_days: +delivery.toFixed(1),
      rating: +rating.toFixed(2),
    };
  });
}

export const sampleDataset = { name: 'Demonstration sample: synthetic campaign records', demo: true, rows: sample() };

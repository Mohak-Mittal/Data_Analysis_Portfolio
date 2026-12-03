import { csvParse } from 'd3';
import type { Row } from '../data/analytics';

export const MAX_BYTES = 2_000_000;
export const MAX_ROWS = 5000;

/** Parses a CSV in the browser. Nothing is uploaded anywhere. */
export function parseCsv(text: string): Row[] {
  const parsed = csvParse(text.replace(/^﻿/, ''));
  if (!parsed.columns.length || !parsed.length) throw new Error('No rows found. The first line should hold column names.');
  return parsed.slice(0, MAX_ROWS).map((r) => {
    const out: Row = {};
    for (const c of parsed.columns) {
      const raw = (r[c] ?? '').trim();
      if (raw === '') out[c] = null;
      else {
        const n = Number(raw);
        out[c] = Number.isFinite(n) ? n : raw;
      }
    }
    return out;
  });
}

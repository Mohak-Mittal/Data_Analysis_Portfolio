import { useMemo, useState } from 'react';
import { LuArrowDown, LuArrowUp } from 'react-icons/lu';
import type { Row } from '../../data/analytics';

const PAGE = 8;

export function Explorer({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  const cols = Object.keys(rows[0] ?? {});
  const view = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = q ? rows.filter((r) => Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(q))) : [...rows];
    if (sort) out.sort((a, b) => {
      const x = a[sort.key] ?? '', y = b[sort.key] ?? '';
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * sort.dir;
    });
    return out;
  }, [rows, query, sort]);
  const pages = Math.max(1, Math.ceil(view.length / PAGE));
  const p = Math.min(page, pages - 1);
  const missing = cols.map((c) => ({ c, n: rows.filter((r) => r[c] === null).length })).filter((m) => m.n);
  return (
    <div>
      <div className="explorer-head">
        <label className="field"><span className="sr-only">Search rows</span><input type="search" placeholder="Search rows" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} /></label>
        <p className="readout">{view.length} of {rows.length} rows. Missing values: {missing.length ? missing.map((m) => `${m.c} (${m.n})`).join(', ') : 'none'}.</p>
      </div>
      <div className="table-wrap" tabIndex={0}>
        <table>
          <thead><tr>{cols.map((c) => (
            <th key={c} scope="col" aria-sort={sort?.key === c ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
              <button type="button" onClick={() => setSort({ key: c, dir: sort?.key === c && sort.dir === 1 ? -1 : 1 })}>
                {c.replace(/_/g, ' ')} {sort?.key === c && (sort.dir === 1 ? <LuArrowUp aria-hidden /> : <LuArrowDown aria-hidden />)}
              </button>
            </th>
          ))}</tr></thead>
          <tbody>
            {view.slice(p * PAGE, p * PAGE + PAGE).map((r, i) => <tr key={i}>{cols.map((c) => <td key={c}>{r[c] ?? <em>missing</em>}</td>)}</tr>)}
            {!view.length && <tr><td colSpan={cols.length}>No rows match that search.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <button type="button" disabled={p === 0} onClick={() => setPage(p - 1)}>Previous</button>
        <span>Page {p + 1} of {pages}</span>
        <button type="button" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>Next</button>
      </div>
    </div>
  );
}

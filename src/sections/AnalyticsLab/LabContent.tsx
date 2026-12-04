import { useMemo, useState } from 'react';
import { mean, median, sum } from 'd3';
import { LuRotateCcw, LuUpload } from 'react-icons/lu';
import { matrixDatasets, sampleDataset, type Row } from '../../data/analytics';
import { Segmented, Select } from '../../charts/ChartControls/ChartControls';
import ThreeDBarChart from '../../charts/ThreeDBarChart/ThreeDBarChart';
import ThreeDSurfaceChart from '../../charts/ThreeDSurfaceChart/ThreeDSurfaceChart';
import ThreeDLineChart from '../../charts/ThreeDLineChart/ThreeDLineChart';
import { BoxPlot, Histogram } from '../../charts/DataDistribution/Histogram';
import { Correlations, Scatter } from '../../charts/DataDistribution/Relations';
import { Trend } from '../../charts/DataDistribution/Trend';
import { Explorer } from '../../charts/DataDistribution/Explorer';
import { CountUp } from '../../animations/text/CountUp';
import { numericColumns, values } from '../../utils/stats';
import { MAX_BYTES, MAX_ROWS, parseCsv } from '../../utils/csv';

export default function LabContent() {
  const [setId, setSetId] = useState(matrixDatasets[0]!.id);
  const [kind, setKind] = useState('surface');
  const [tab, setTab] = useState('model');
  const matrix = matrixDatasets.find((d) => d.id === setId)!;
  const [data, setData] = useState<{ name: string; demo: boolean; rows: Row[] }>(sampleDataset);
  const [error, setError] = useState('');
  const cols = useMemo(() => numericColumns(data.rows), [data]);
  const [vx, setVx] = useState('ad_spend');
  const [vy, setVy] = useState('orders');
  const x = cols.includes(vx) ? vx : cols[0];
  const y = cols.includes(vy) ? vy : cols[1] ?? cols[0];

  const load = async (file: File | undefined) => {
    if (!file) return;
    try {
      if (file.size > MAX_BYTES) throw new Error('Please choose a CSV under 2 MB.');
      const rows = parseCsv(await file.text());
      setData({ name: `Your file: ${file.name}${rows.length === MAX_ROWS ? ` (first ${MAX_ROWS} rows)` : ''}`, demo: false, rows });
      setError('');
    } catch (e) { setError(e instanceof Error ? e.message : 'That file could not be read.'); }
  };

  const kpis = useMemo(() => {
    if (!data.demo) {
      const cells = data.rows.length * Object.keys(data.rows[0] ?? {}).length;
      const gaps = sum(data.rows, (r) => Object.values(r).filter((v) => v === null).length);
      return [['Rows', data.rows.length, 0], ['Columns', Object.keys(data.rows[0] ?? {}).length, 0], ['Numeric columns', cols.length, 0], ['Completeness %', cells ? (1 - gaps / cells) * 100 : 0, 1]] as const;
    }
    return [['Records', data.rows.length, 0], ['Total orders', sum(values(data.rows, 'orders')), 0], ['Mean ad spend', mean(values(data.rows, 'ad_spend')) ?? 0, 1], ['Median rating', median(values(data.rows, 'rating')) ?? 0, 2]] as const;
  }, [data, cols]);

  const totals = matrix.columns.map((_, i) => sum(matrix.rows, (r) => r.values[i]!));
  const peak = totals.indexOf(Math.max(...totals));
  const change = ((totals[totals.length - 1]! - totals[0]!) / totals[0]!) * 100;
  const tabs = [['model', '3D model'], ['distribution', 'Distribution'], ['relations', 'Relationships'], ['rows', 'Data table']] as const;

  return (
    <div className="workbench">
      <div className="tabs" role="group" aria-label="Lab view">
        {tabs.map(([id, text]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{text}</button>)}
      </div>

      {tab === 'model' ? (
        <div className="lab">
          <div className="panel panel-wide">
            <div className="panel-head">
              <Segmented label="Dataset" value={setId} onChange={setSetId} options={matrixDatasets.map((d) => ({ id: d.id, label: d.name }))} />
              <Segmented label="Chart type" value={kind} onChange={setKind} options={[{ id: 'surface', label: 'Surface' }, { id: 'bar', label: 'Columns' }, { id: 'line', label: 'Ribbons' }]} />
            </div>
            {kind === 'surface' ? <ThreeDSurfaceChart data={matrix} /> : kind === 'bar' ? <ThreeDBarChart data={matrix} /> : <ThreeDLineChart data={matrix} />}
          </div>
          <dl className="kpis panel-wide" key={matrix.id}>
            <div><dt>Total {matrix.unit} (demo)</dt><dd><CountUp value={sum(totals)} /></dd></div>
            <div><dt>Mean per period (demo)</dt><dd><CountUp value={Math.round(mean(totals)!)} /></dd></div>
            <div><dt>Peak period (demo)</dt><dd>{matrix.columns[peak]}</dd></div>
            <div><dt>First to last period (demo)</dt><dd>{change >= 0 ? '+' : ''}{change.toFixed(1)}%</dd></div>
          </dl>
          <div className="panel panel-wide">
            <div className="panel-head"><h3>Trend</h3><span className="demo-tag">Demonstration data</span></div>
            <Trend data={matrix} />
          </div>
        </div>
      ) : (
        <div className="lab">
          <div className="dataset-bar panel-wide">
            <div><p><span className={`demo-tag ${data.demo ? '' : 'own'}`}>{data.demo ? 'Demonstration data' : 'Local file'}</span> {data.name}</p></div>
            <div className="controls">
              <label className="file-btn"><LuUpload aria-hidden /> Explore your own CSV
                <input type="file" accept=".csv,text/csv" onChange={(e) => { void load(e.target.files?.[0]); e.target.value = ''; }} />
              </label>
              {!data.demo && <button type="button" className="file-btn" onClick={() => { setData(sampleDataset); setError(''); }}><LuRotateCcw aria-hidden /> Back to demo</button>}
            </div>
            <p className="muted">Files are read in your browser only and are never uploaded.</p>
            {error && <p className="error" role="alert">{error}</p>}
          </div>
          <dl className="kpis panel-wide" key={data.name}>
            {kpis.map(([k, v, d]) => <div key={k}><dt>{k}</dt><dd><CountUp value={+v.toFixed(d)} decimals={d} /></dd></div>)}
          </dl>
          {tab === 'rows' ? (
            <div className="panel panel-wide"><div className="panel-head"><h3>Rows</h3></div><Explorer key={data.name} rows={data.rows} /></div>
          ) : !x || !y ? (
            <p className="notice panel-wide">This file has no fully numeric columns, so statistical charts are not shown. The data table still works.</p>
          ) : tab === 'distribution' ? (
            <>
              <div className="panel"><div className="panel-head"><h3>Distribution</h3><Select label="Variable" value={x} options={cols} onChange={setVx} /></div><Histogram values={values(data.rows, x)} name={x} /></div>
              <div className="panel"><div className="panel-head"><h3>Spread and statistics</h3></div><BoxPlot values={values(data.rows, x)} name={x} /></div>
            </>
          ) : (
            <>
              <div className="panel"><div className="panel-head"><h3>Relationship</h3><div className="controls"><Select label="X" value={x} options={cols} onChange={setVx} /><Select label="Y" value={y} options={cols} onChange={setVy} /></div></div><Scatter key={`${data.name}${x}${y}`} rows={data.rows} x={x} y={y} /></div>
              <div className="panel"><div className="panel-head"><h3>Correlations</h3></div><Correlations rows={data.rows} columns={cols.slice(0, 7)} x={x} y={y} onPick={(a, b) => { setVx(a); setVy(b); }} /></div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

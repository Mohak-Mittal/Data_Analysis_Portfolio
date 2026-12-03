import { LuArrowLeft, LuArrowRight, LuGithub } from 'react-icons/lu';
import { max } from 'd3';
import { fallbackRepo, projects, statusLabel } from '../../data/projects';
import { goToSection } from '../../app/routes';
import { Button } from '../../components/buttons/Button';
import { ProjectArt } from '../../components/cards/ProjectArt';
import { Placeholder } from '../../components/typography/Placeholder';
import { Reveal } from '../../animations/scroll/Reveal';
import { SplitText } from '../../animations/text/SplitText';

const Text = ({ value, missing }: { value: string; missing: string }) => (value ? <p>{value}</p> : <p><Placeholder>{missing}</Placeholder></p>);
const List = ({ value, missing }: { value: string[]; missing: string }) =>
  value.length ? <ul className="bullets">{value.map((v) => <li key={v}>{v}</li>)}</ul> : <p><Placeholder>{missing}</Placeholder></p>;

export function ProjectPage({ id }: { id: string }) {
  const i = projects.findIndex((p) => p.id === id);
  const p = projects[i];
  if (!p) return (
    <section className="section page"><div className="wrap">
      <h1 tabIndex={-1} className="page-title">Project not found</h1>
      <p className="lede">That address does not match a project.</p>
      <Button href="#projects" onClick={(e) => goToSection(e, 'projects')}><LuArrowLeft aria-hidden /> All projects</Button>
    </div></section>
  );
  const next = projects[(i + 1) % projects.length]!;
  const blocks = [
    ['Problem statement', <Text value={p.problem} missing="Problem statement to be added." />],
    ['Dataset', <Text value={p.dataset} missing="Dataset source, size and fields to be added." />],
    ['Tools and technologies', <><ul className="chips">{p.tools.map((t) => <li key={t}>{t}</li>)}</ul><p className="muted">{p.status === 'completed' ? '' : 'Planned or indicative until the case study is written.'}</p></>],
    ['Cleaning methodology', <List value={p.cleaning} missing="Cleaning steps to be documented." />],
    ['Analytical approach', <List value={p.approach} missing="Analytical approach to be documented." />],
    ['Visualizations', p.charts.length ? (
      <>{p.charts.map((c) => (
        <figure key={c.title} className="mini-chart">
          <figcaption>{c.title} ({c.unit}). Source: {c.source}</figcaption>
          {c.points.map((pt) => <div key={pt.label} className="mini-row"><span>{pt.label}</span><i style={{ width: `${(pt.value / (max(c.points, (q) => q.value) || 1)) * 100}%` }} /><b>{pt.value}</b></div>)}
        </figure>
      ))}</>
    ) : <p><Placeholder>Charts appear here once real project values are added.</Placeholder></p>],
    ['Important findings', <List value={p.findings} missing="No findings are listed until they come from completed analysis." />],
    ['Screenshots and dashboard previews', p.screenshots.length
      ? <div className="shots">{p.screenshots.map((s) => <a key={s.src} href={s.src} target="_blank" rel="noreferrer"><img src={s.src} alt={s.alt} width={s.width} height={s.height} loading="lazy" /></a>)}</div>
      : <p><Placeholder>No screenshots added yet.</Placeholder></p>],
  ] as const;
  return (
    <article className="section page">
      <div className="wrap">
        <a className="back" href="#projects" onClick={(e) => goToSection(e, 'projects')}><LuArrowLeft aria-hidden /> All projects</a>
        <p className="kicker"><span>{String(i + 1).padStart(2, '0')}</span>{p.category} · {statusLabel[p.status]}</p>
        <h1 tabIndex={-1} className="page-title"><SplitText text={p.title} step={18} delay={150} /></h1>
        <p className="lede">{p.summary}</p>
        <div className="actions">
          <Button href={p.repoUrl || fallbackRepo} external><LuGithub aria-hidden /> {p.repoUrl ? 'View repository' : 'GitHub profile (repository link not added)'}</Button>
        </div>
        <div className="page-art"><ProjectArt motif={p.motif} /><span className="art-note">Decorative cover art, not project output.</span></div>
        {blocks.map(([title, body]) => <Reveal key={title} className="case-row"><h2>{title}</h2><div>{body}</div></Reveal>)}
        <a className="next" href={`#/projects/${next.id}`}><span>Next project</span><strong>{next.title} <LuArrowRight aria-hidden /></strong></a>
      </div>
    </article>
  );
}

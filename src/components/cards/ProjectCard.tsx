import { LuArrowUpRight, LuGithub } from 'react-icons/lu';
import type { Project } from '../../types';
import { fallbackRepo, statusLabel } from '../../data/projects';
import { ProjectArt } from './ProjectArt';

export function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  const shot = p.screenshots[0];
  return (
    <article className="card"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const el = e.currentTarget, b = el.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
        el.style.setProperty('--rx', `${(0.5 - y) * 4}deg`); el.style.setProperty('--ry', `${(x - 0.5) * 5}deg`);
        el.style.setProperty('--lx', `${x * 100}%`); el.style.setProperty('--ly', `${y * 100}%`);
      }}
      onPointerLeave={(e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); }}>
      <div className="card-visual">
        {shot ? <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" /> : <><ProjectArt motif={p.motif} /><span className="art-note">Cover art. Screenshot not added yet.</span></>}
      </div>
      <div className="card-body">
        <p className="card-meta"><span>{String(index + 1).padStart(2, '0')} · {p.category}</span><span className={`status status-${p.status}`}>{statusLabel[p.status]}</span></p>
        <h3><a href={`#/projects/${p.id}`} className="card-link">{p.title}</a></h3>
        <p className="card-summary">{p.summary}</p>
        <ul className="chips">{p.tools.map((t) => <li key={t}>{t}</li>)}</ul>
        <div className="card-foot">
          <span className="card-cta" aria-hidden="true">Open case study <LuArrowUpRight /></span>
          <a className="repo" href={p.repoUrl || fallbackRepo} target="_blank" rel="noreferrer"><LuGithub aria-hidden /> {p.repoUrl ? 'Repository' : 'Repo not linked: profile'}</a>
        </div>
      </div>
    </article>
  );
}

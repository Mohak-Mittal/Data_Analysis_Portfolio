import { lazy, useState } from 'react';
import { categories, levels, skills } from '../../data/skills';
import type { SkillLevel } from '../../types';
import { SectionHead } from '../../components/common/SectionHead';
import { Segmented } from '../../charts/ChartControls/ChartControls';
import { LazyMount } from '../../components/common/LazyMount';
import { Reveal } from '../../animations/scroll/Reveal';

const Constellation = lazy(() => import('../../three/scenes/ConstellationScene'));

export function Skills() {
  const [filter, setFilter] = useState('All');
  return (
    <section id="skills" tabIndex={-1} className="section">
      <div className="wrap">
        <SectionHead index="02" label="Skills and expertise" title={<>A constellation, <em>honestly labelled</em>.</>}>
          No percentages. Each skill is marked by where it stands: used hands-on, being strengthened, or an area of interest.
        </SectionHead>
        <div className="skills-bar">
          <Segmented label="Filter skills by category" value={filter} onChange={setFilter} options={['All', ...categories].map((c) => ({ id: c, label: c }))} />
          <ul className="legend">{(Object.keys(levels) as SkillLevel[]).map((l) => <li key={l}><i className={`dot-${l}`} />{levels[l].label}: {levels[l].description.toLowerCase()}</li>)}</ul>
        </div>
        <LazyMount minHeight={620}><Constellation filter={filter} /></LazyMount>
        <div className="skill-index">
          {(Object.keys(levels) as SkillLevel[]).map((l, i) => {
            const list = skills.filter((s) => s.level === l && (filter === 'All' || s.category === filter));
            return (
              <Reveal key={l} delay={i * 90} className="skill-col">
                <h3><i className={`dot-${l}`} />{levels[l].label}</h3>
                {list.length ? <ul>{list.map((s) => <li key={s.name}><span>{s.name}</span><small>{s.category}</small></li>)}</ul> : <p className="muted">None in this category.</p>}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

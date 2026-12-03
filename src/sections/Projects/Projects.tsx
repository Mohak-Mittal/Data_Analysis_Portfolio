import { projects } from '../../data/projects';
import { SectionHead } from '../../components/common/SectionHead';
import { ProjectCard } from '../../components/cards/ProjectCard';
import { Reveal } from '../../animations/scroll/Reveal';

export function Projects() {
  return (
    <section id="projects" tabIndex={-1} className="section">
      <div className="wrap">
        <SectionHead index="03" label="Project showcase" title={<>Case studies, built to hold <em>real evidence</em>.</>}>
          Each entry opens a full case study. Where details have not been added yet, the page says so.
        </SectionHead>
        <div className="projects-grid">
          {projects.map((p, i) => <Reveal key={p.id} delay={(i % 2) * 120} className="project-cell"><ProjectCard project={p} index={i} /></Reveal>)}
        </div>
      </div>
    </section>
  );
}

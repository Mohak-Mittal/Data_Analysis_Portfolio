import { LuArrowUpRight, LuGraduationCap } from 'react-icons/lu';
import { education } from '../../data/education';
import { profile } from '../../config/profile';
import { SectionHead } from '../../components/common/SectionHead';
import { Reveal } from '../../animations/scroll/Reveal';
import { Placeholder } from '../../components/typography/Placeholder';

export function Education() {
  return (
    <section id="education" tabIndex={-1} className="section">
      <div className="wrap">
        <SectionHead index="06" label="Education and training" title={<>The <em>foundations</em>.</>} />
        <ul className="edu">
          {education.map((e, i) => (
            <li key={e.title}>
              <Reveal delay={i * 100} className="edu-row">
                <span className="edu-mark" aria-hidden="true"><LuGraduationCap /></span>
                <div>
                  <h3>{e.title}</h3>
                  <p>{e.institution || <Placeholder>Institution to be added</Placeholder>}</p>
                  <p className="muted">{e.description}</p>
                </div>
                <dl>
                  <div><dt>Status</dt><dd>{e.status}</dd></div>
                  <div><dt>Dates</dt><dd>{e.dates || <Placeholder>To be added</Placeholder>}</dd></div>
                  {e.grade && <div><dt>Result</dt><dd>{e.grade}</dd></div>}
                </dl>
              </Reveal>
            </li>
          ))}
        </ul>
        {profile.achievements.length > 0 && (
          <Reveal><h3 className="sub">Achievements</h3><ul className="achievements">{profile.achievements.map((a) => (
            <li key={a.title}><strong>{a.title}</strong><p>{a.detail}</p>{a.url && <a href={a.url} target="_blank" rel="noreferrer">View <LuArrowUpRight aria-hidden /></a>}</li>
          ))}</ul></Reveal>
        )}
      </div>
    </section>
  );
}

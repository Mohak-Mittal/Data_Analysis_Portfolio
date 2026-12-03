import { useEffect, useRef, useState } from 'react';
import { learning, stages } from '../../data/journey';
import { SectionHead } from '../../components/common/SectionHead';
import { Reveal } from '../../animations/scroll/Reveal';

export function Journey() {
  const list = useRef<HTMLOListElement>(null);
  const [open, setOpen] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const b = list.current!.getBoundingClientRect();
      list.current!.style.setProperty('--fill', String(Math.min(1, Math.max(0, (innerHeight * 0.65 - b.top) / b.height))));
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', on, { passive: true });
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(frame); };
  }, []);
  return (
    <section id="journey" tabIndex={-1} className="section">
      <div className="wrap">
        <SectionHead index="05" label="Learning journey" title={<>Still in motion, <em>on purpose</em>.</>}>
          Stages describe where each topic stands today. They are not scores or completion percentages.
        </SectionHead>
        <ol ref={list} className="timeline">
          {learning.map((l, i) => (
            <li key={l.topic} className={open === i ? 'is-open' : ''}>
              <Reveal>
                <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  <h3>{l.topic}</h3>
                  <span className="stage-now">{stages[l.stage]}</span>
                </button>
                <ol className="stages" aria-label={`Current stage: ${stages[l.stage]}`}>
                  {stages.map((s, k) => <li key={s} className={k <= l.stage ? 'on' : ''} style={{ transitionDelay: `${k * 140 + 150}ms` }} aria-current={k === l.stage ? 'step' : undefined}>{s}</li>)}
                </ol>
                <div className="timeline-more"><div><p>{l.focus}</p><p className="muted">Next: {l.next}</p></div></div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

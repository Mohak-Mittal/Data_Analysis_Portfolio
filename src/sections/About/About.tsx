import { lazy, useState } from 'react';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';
import { profile } from '../../config/profile';
import { careerPath } from '../../data/journey';
import { SectionHead } from '../../components/common/SectionHead';
import { Reveal } from '../../animations/scroll/Reveal';
import { LazyMount } from '../../components/common/LazyMount';

const JourneyPath = lazy(() => import('../../three/scenes/JourneyScene'));

export function About() {
  const [step, setStep] = useState(3);
  const m = careerPath[step]!;
  return (
    <section id="about" tabIndex={-1} className="section">
      <div className="wrap">
        <SectionHead index="01" label="About" title={<>From building software to <em>reading data</em>.</>} />
        <div className="about-grid">
          <Reveal><p className="about-lead">{profile.aboutLead}</p></Reveal>
          <div className="prose">{profile.about.map((p, i) => <Reveal key={i} delay={i * 70}><p>{p}</p></Reveal>)}</div>
        </div>
        <ol className="principles">
          {profile.principles.map((p, i) => (
            <li key={p.title}><Reveal delay={i * 110}><span>{String(i + 1).padStart(2, '0')}</span><h3>{p.title}</h3><p>{p.text}</p></Reveal></li>
          ))}
        </ol>
        <div className="career">
          <Reveal><h3 className="sub">The career path, in three dimensions</h3></Reveal>
          <LazyMount minHeight={380}><JourneyPath active={step} onSelect={setStep} /></LazyMount>
          <div className="milestone" aria-live="polite">
            <button type="button" className="round" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} aria-label="Previous milestone"><LuArrowLeft aria-hidden /></button>
            <div key={m.id} className="milestone-body"><span>{m.tag}</span><h4>{m.title}</h4><p>{m.text}</p></div>
            <button type="button" className="round" onClick={() => setStep(Math.min(careerPath.length - 1, step + 1))} disabled={step === careerPath.length - 1} aria-label="Next milestone"><LuArrowRight aria-hidden /></button>
          </div>
          <ol className="milestone-tabs">
            {careerPath.map((c, i) => <li key={c.id}><button type="button" aria-pressed={i === step} onClick={() => setStep(i)}><i />{c.title}</button></li>)}
          </ol>
        </div>
      </div>
    </section>
  );
}

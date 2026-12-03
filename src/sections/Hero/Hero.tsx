import { useRef } from 'react';
import { LuArrowDown, LuArrowRight } from 'react-icons/lu';
import { profile } from '../../config/profile';
import { SplitText } from '../../animations/text/SplitText';
import { Button } from '../../components/buttons/Button';
import { ResumeButton } from '../../components/buttons/ResumeButton';
import { Socials } from '../../components/common/Socials';
import { useParallax } from '../../animations/scroll/useParallax';
import { goToSection } from '../../app/routes';
import { useReducedMotion } from '../../hooks';

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const par = useParallax<HTMLHeadingElement>(0.14);
  const reduced = useReducedMotion();
  return (
    <section ref={root} id="home" tabIndex={-1} className="hero"
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== 'mouse') return;
        root.current!.style.setProperty('--mx', String(e.clientX / innerWidth - 0.5));
        root.current!.style.setProperty('--my', String(e.clientY / innerHeight - 0.5));
      }}>
      <div className="wrap hero-inner">
        <p className="hero-eyebrow fade" style={{ animationDelay: '500ms' }}>{profile.professionalTitle.split('|').map((s) => <span key={s}>{s.trim()}</span>)}</p>
        <h1 ref={par} className="hero-name">
          <span className="line"><SplitText text={profile.firstName.toUpperCase()} delay={650} /></span>
          <span className="line line-2"><SplitText text={profile.lastName.toUpperCase()} delay={900} /></span>
        </h1>
        <div className="hero-grid">
          <div className="fade" style={{ animationDelay: '1300ms' }}>
            <p className="hero-role">{profile.role}</p>
            <p className="hero-tagline">“{profile.tagline}”</p>
          </div>
          <div className="fade" style={{ animationDelay: '1450ms' }}>
            <p className="hero-intro">{profile.intro}</p>
            <div className="actions">
              <Button href="#projects" onClick={(e) => goToSection(e, 'projects')}>Explore Projects <LuArrowRight aria-hidden /></Button>
              <ResumeButton />
            </div>
            <Socials />
          </div>
        </div>
      </div>
      <a className="scroll-cue" href="#about" onClick={(e) => goToSection(e, 'about')}><span>Scroll</span><LuArrowDown aria-hidden /></a>
    </section>
  );
}

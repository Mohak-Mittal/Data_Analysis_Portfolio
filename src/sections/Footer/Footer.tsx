import { LuArrowUp } from 'react-icons/lu';
import { profile } from '../../config/profile';
import { Socials } from '../../components/common/Socials';
import { useMagnetic } from '../../animations/interactions/useMagnetic';
import { prefersReducedMotion } from '../../utils/scroll';

export function Footer() {
  const ref = useMagnetic<HTMLButtonElement>(0.3);
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <p>© {new Date().getFullYear()} {profile.name}</p>
        <Socials />
        <button ref={ref} type="button" className="to-top" onClick={() => {
          scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
          document.querySelector<HTMLElement>('.brand')?.focus({ preventScroll: true });
        }}>Back to top <LuArrowUp aria-hidden /></button>
      </div>
    </footer>
  );
}

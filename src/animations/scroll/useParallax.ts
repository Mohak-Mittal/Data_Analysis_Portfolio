import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../utils/scroll';

/** Writes a --shift custom property based on the element's distance from the viewport centre. */
export function useParallax<T extends HTMLElement>(strength = 0.08) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = el.parentElement!.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      el.style.setProperty('--shift', `${(box.top + box.height / 2 - innerHeight / 2) * -strength}px`);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', on, { passive: true });
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(frame); };
  }, [strength]);
  return ref;
}

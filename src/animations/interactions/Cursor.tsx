import { useEffect, useRef } from 'react';
import { useMediaQuery } from '../../hooks';

/** Soft follower ring for desktop. The native cursor stays visible. The loop sleeps when settled. */
export function Cursor() {
  const enabled = useMediaQuery('(pointer: fine) and (prefers-reduced-motion: no-preference)');
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    let x = -100, y = -100, tx = -100, ty = -100, frame = 0;
    const tick = () => {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      el.dataset.on = 'true';
      el.dataset.hot = String(!!(e.target as Element).closest?.('a,button,input,select,textarea,[data-hot]'));
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const out = () => { el.dataset.on = 'false'; };
    addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', out);
    return () => { removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out); cancelAnimationFrame(frame); };
  }, [enabled]);
  return enabled ? <div ref={ref} className="cursor" aria-hidden="true"><i /></div> : null;
}

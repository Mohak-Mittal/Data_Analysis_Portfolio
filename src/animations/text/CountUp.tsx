import { useEffect, useState } from 'react';
import { useInView } from '../../hooks';
import { prefersReducedMotion } from '../../utils/scroll';
import { fmt } from '../../utils/stats';

export function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion()) { setShown(value); return; }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1100);
      setShown(value * (1 - (1 - p) ** 3));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);
  return (
    <span ref={ref}>
      <span className="sr-only">{fmt(value)}</span>
      <span aria-hidden="true">{fmt(+shown.toFixed(decimals))}</span>
    </span>
  );
}

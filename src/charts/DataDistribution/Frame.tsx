import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Responsive SVG frame: charts are drawn at real pixel size so text never shrinks. */
export function Frame({ height = 280, label, children }: { height?: number; label: string; children: (width: number, height: number) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e!.contentRect.width)));
    ro.observe(ref.current!);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="frame" style={{ height }}>
      {width > 0 && <svg width={width} height={height} role="img" aria-label={label}>{children(width, height)}</svg>}
    </div>
  );
}

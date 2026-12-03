import type { ReactNode } from 'react';
import { Reveal } from '../../animations/scroll/Reveal';

export function SectionHead({ index, label, title, children }: { index: string; label: string; title: ReactNode; children?: ReactNode }) {
  return (
    <Reveal className="section-head">
      <p className="kicker"><span>{index}</span>{label}</p>
      <h2>{title}</h2>
      {children && <p className="lede">{children}</p>}
    </Reveal>
  );
}

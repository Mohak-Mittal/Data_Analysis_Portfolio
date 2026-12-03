import type { ReactNode } from 'react';
import { useMagnetic } from '../../animations/interactions/useMagnetic';

interface Props { children: ReactNode; href?: string; onClick?: (e: any) => void; variant?: 'primary' | 'ghost'; external?: boolean; download?: boolean; type?: 'button' | 'submit'; disabled?: boolean }

export function Button({ children, href, onClick, variant = 'primary', external, download, type = 'button', disabled }: Props) {
  const ref = useMagnetic<HTMLElement>();
  const cls = `btn btn-${variant}`;
  return href ? (
    <a ref={ref as any} className={cls} href={href} onClick={onClick} download={download || undefined} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>{children}</a>
  ) : (
    <button ref={ref as any} className={cls} type={type} onClick={onClick} disabled={disabled}>{children}</button>
  );
}

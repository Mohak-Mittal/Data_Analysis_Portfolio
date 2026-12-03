import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LuMenu, LuX } from 'react-icons/lu';
import { navAlias, navigation, sceneSections } from '../../config/navigation';
import { profile } from '../../config/profile';
import { useActiveSection, useMediaQuery } from '../../hooks';
import { goToSection } from '../../app/routes';

export function Navbar({ onHome }: { onHome: boolean }) {
  const section = useActiveSection(sceneSections, onHome);
  const active = onHome ? navAlias[section] ?? section : 'projects';
  const [open, setOpen] = useState(false);
  const compact = useMediaQuery('(max-width: 1023px)');
  const list = useRef<HTMLUListElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ x: 0, w: 0 });
  const bump = useState(0);

  useLayoutEffect(() => {
    const el = list.current?.querySelector<HTMLElement>('[aria-current]');
    if (el) setBar({ x: el.offsetLeft, w: el.offsetWidth });
  }, [active, compact, bump[0]]);
  useEffect(() => {
    const on = () => bump[1]((n) => n + 1);
    document.fonts?.ready.then(on);
    addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, []);
  useEffect(() => { if (!compact) setOpen(false); }, [compact]);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const main = document.getElementById('content');
    main?.setAttribute('inert', '');
    panel.current?.querySelector('a')?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    addEventListener('keydown', key);
    return () => { document.body.style.overflow = ''; main?.removeAttribute('inert'); removeEventListener('keydown', key); };
  }, [open]);

  const links = (menu: boolean) => navigation.map((n, i) => (
    <li key={n.id} style={menu ? { animationDelay: `${i * 45}ms` } : undefined}>
      <a href={`#${n.id}`} aria-current={active === n.id ? 'true' : undefined}
        onClick={(e) => {
          if (menu) { setOpen(false); document.body.style.overflow = ''; document.getElementById('content')?.removeAttribute('inert'); }
          goToSection(e, n.id);
        }}>
        {menu && <small>{String(i + 1).padStart(2, '0')}</small>}{n.label}
      </a>
    </li>
  ));

  return (
    <header className={`nav ${open ? 'is-open' : ''} ${section !== 'home' || !onHome ? 'is-solid' : ''}`}>
      <div className="nav-inner">
        <a className="brand" href="#home" onClick={(e) => { setOpen(false); goToSection(e, 'home'); }}><b>{profile.firstName}</b> {profile.lastName}</a>
        {!compact && (
          <nav aria-label="Primary">
            <ul ref={list} className="nav-list">{links(false)}<span className="nav-indicator" aria-hidden="true" style={{ transform: `translateX(${bar.x}px)`, width: bar.w }} /></ul>
          </nav>
        )}
        {compact && (
          <button ref={toggle} type="button" className="menu-btn" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
            {open ? <LuX aria-hidden /> : <LuMenu aria-hidden />}<span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        )}
      </div>
      {compact && open && (
        <div ref={panel} id="mobile-menu" className="mobile-menu"><nav aria-label="Primary"><ul>{links(true)}</ul></nav></div>
      )}
    </header>
  );
}

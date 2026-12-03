import { useEffect, useState } from 'react';
import { scrollToSection } from '../utils/scroll';

export type Route = { name: 'home'; section: string } | { name: 'project'; id: string };

const parse = (hash: string): Route => {
  const m = hash.match(/^#\/projects\/([\w-]+)/);
  if (m) return { name: 'project', id: m[1]! };
  if (hash.startsWith('#/')) return { name: 'project', id: '' };
  return { name: 'home', section: hash.slice(1) };
};

export function useRoute() {
  const [route, setRoute] = useState<Route>(() => parse(location.hash));
  useEffect(() => {
    const on = () => setRoute(parse(location.hash));
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return route;
}

/** In-page navigation that also works from a project route. */
export function goToSection(e: { preventDefault(): void; metaKey?: boolean; ctrlKey?: boolean }, id: string) {
  if (e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  if (location.hash.startsWith('#/')) { location.hash = id; return; }
  try { history.replaceState(null, '', `#${id}`); } catch { /* sandboxed or file previews */ }
  scrollToSection(id);
}

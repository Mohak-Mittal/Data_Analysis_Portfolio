import { lazy, Suspense, useEffect, useRef } from 'react';
import { Navbar } from '../components/navigation/Navbar';
import { Preloader } from '../components/loaders/Preloader';
import { Cursor } from '../animations/interactions/Cursor';
import { RouteTransition } from '../animations/transitions/RouteTransition';
import { Hero } from '../sections/Hero/Hero';
import { About } from '../sections/About/About';
import { Skills } from '../sections/Skills/Skills';
import { Projects } from '../sections/Projects/Projects';
import { ProjectPage } from '../sections/Projects/ProjectPage';
import { AnalyticsLab } from '../sections/AnalyticsLab/AnalyticsLab';
import { Journey } from '../sections/Journey/Journey';
import { Education } from '../sections/Education/Education';
import { Contact } from '../sections/Contact/Contact';
import { Footer } from '../sections/Footer/Footer';
import { useRoute } from './routes';
import { profile } from '../config/profile';
import { projects } from '../data/projects';
import { scrollToSection } from '../utils/scroll';

const Background = lazy(() => import('../three/scenes/BackgroundCanvas'));

export function App() {
  const route = useRoute();
  const key = route.name === 'home' ? 'home' : `project-${route.id}`;
  const first = useRef(true);
  const lastKey = useRef(key);
  const changed = useRef(false);
  if (lastKey.current !== key) { lastKey.current = key; changed.current = true; }

  useEffect(() => {
    const p = route.name === 'project' ? projects.find((q) => q.id === route.id) : null;
    document.title = route.name === 'home' ? `${profile.name} | Data Analyst Portfolio` : `${p?.title ?? 'Not found'} | ${profile.name}`;
  }, [key]);

  useEffect(() => {
    const initial = first.current;
    first.current = false;
    if (route.name === 'project') {
      scrollTo({ top: 0, behavior: 'instant' });
      if (!initial) document.querySelector<HTMLElement>('.page-title')?.focus({ preventScroll: true });
      return;
    }
    if (!route.section) return;
    // Wait a frame so the home sections exist after a route change.
    const t = setTimeout(() => scrollToSection(route.section), initial ? 250 : 60);
    return () => clearTimeout(t);
  }, [key, route.name === 'home' ? route.section : '']);

  return (
    <>
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); document.getElementById('content')!.focus(); }}>Skip to content</a>
      <Preloader />
      <div className="bg-fallback" aria-hidden="true" />
      <Suspense fallback={null}><Background pinned={route.name === 'project' ? 3 : null} /></Suspense>
      <div className="bg-veil" aria-hidden="true" />
      <Navbar onHome={route.name === 'home'} />
      <main id="content" tabIndex={-1}>
        <RouteTransition routeKey={key} animate={changed.current}>
          {route.name === 'home'
            ? <><Hero /><About /><Skills /><Projects /><AnalyticsLab /><Journey /><Education /><Contact /></>
            : <ProjectPage id={route.id} />}
        </RouteTransition>
      </main>
      <Footer />
      <Cursor />
    </>
  );
}

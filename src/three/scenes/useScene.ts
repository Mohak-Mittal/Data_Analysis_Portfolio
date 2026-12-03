import { useEffect, useRef, useState } from 'react';
import { createRenderer } from './SceneRenderer';
import { createLoop } from '../effects/loop';
import { useReducedMotion } from '../../hooks';

export type Renderer = NonNullable<ReturnType<typeof createRenderer>>;
export interface FrameInfo { time: number; dt: number; width: number; height: number; reduced: boolean; renderer: Renderer | null }

/**
 * Mounts a canvas inside `host` and calls `frame` while visible. If WebGL is unavailable the
 * callback still runs with renderer = null, so HTML overlays keep working.
 */
export function useScene(frame: (f: FrameInfo) => void) {
  const host = useRef<HTMLDivElement>(null);
  const frameRef = useRef(frame);
  frameRef.current = frame;
  const invalidate = useRef(() => {});
  const reduced = useReducedMotion();
  const [webgl, setWebgl] = useState(true);
  useEffect(() => {
    const el = host.current!;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    el.prepend(canvas);
    let renderer: Renderer | null = null;
    try { renderer = createRenderer(canvas); } catch (e) { console.warn('3D scene disabled:', e); }
    setWebgl(!!renderer);
    let width = el.clientWidth, height = el.clientHeight;
    const loop = createLoop(el, (time, dt) => frameRef.current({ time, dt, width, height, reduced, renderer }), reduced);
    const ro = new ResizeObserver(() => {
      width = el.clientWidth; height = el.clientHeight;
      renderer?.resize(width, height);
      loop.invalidate();
    });
    ro.observe(el);
    invalidate.current = loop.invalidate;
    const lost = (e: Event) => { e.preventDefault(); setWebgl(false); };
    canvas.addEventListener('webglcontextlost', lost);
    return () => { canvas.removeEventListener('webglcontextlost', lost); loop.destroy(); ro.disconnect(); renderer?.destroy(); canvas.remove(); };
  }, [reduced]);
  // Redraw after React updates (matters when motion is reduced).
  useEffect(() => { invalidate.current(); });
  return { host, webgl, redraw: () => invalidate.current() };
}

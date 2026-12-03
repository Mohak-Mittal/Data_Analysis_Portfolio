import { useEffect, useRef } from 'react';
import { createBackground } from './BackgroundScene';
import { useReducedMotion } from '../../hooks';

export default function BackgroundCanvas({ pinned }: { pinned: number | null }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<ReturnType<typeof createBackground>>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = host.current!;
    const fail = () => { el.dataset.webgl = 'off'; };
    api.current = createBackground(el, reduced, fail);
    el.dataset.webgl = api.current ? 'on' : 'off';
    return () => { api.current?.destroy(); api.current = null; };
  }, [reduced]);
  useEffect(() => { api.current?.setOverride(pinned); }, [pinned, reduced]);
  return <div ref={host} className="bg-canvas" aria-hidden="true" />;
}

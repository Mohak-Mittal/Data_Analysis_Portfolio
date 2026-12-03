/**
 * Animation loop that only runs while the element is on screen and the tab is visible.
 * With reduced motion it draws single frames on demand (invalidate).
 */
export function createLoop(el: Element, frame: (time: number, dt: number) => void, reduced: boolean) {
  let raf = 0, last = 0, time = 0, visible = false, dead = false;
  const tick = (now: number) => {
    raf = 0;
    const dt = reduced ? 1 : Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (!reduced) time += dt;
    frame(time, dt);
    if (!reduced) start();
  };
  const start = () => { if (!raf && !dead && visible && !document.hidden) raf = requestAnimationFrame(tick); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  const io = new IntersectionObserver(([e]) => { visible = e!.isIntersecting; if (visible) start(); else stop(); });
  io.observe(el);
  const vis = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', vis);
  return {
    invalidate: start,
    destroy() { dead = true; stop(); io.disconnect(); document.removeEventListener('visibilitychange', vis); },
  };
}

import type { ReactNode } from 'react';

/** Re-mounts on route change so the CSS entrance and sweep replay. */
export function RouteTransition({ routeKey, animate, children }: { routeKey: string; animate: boolean; children: ReactNode }) {
  return (
    <div key={routeKey} className={animate ? 'route-in' : ''}>
      {animate && <div className="route-sweep" aria-hidden="true" />}
      {children}
    </div>
  );
}

import { Component, Suspense, type ReactNode } from 'react';
import { useInView } from '../../hooks';
import { Loader } from '../loaders/Loader';

class Boundary extends Component<{ children?: ReactNode }, { failed: boolean }> {
  constructor(p: { children?: ReactNode }) { super(p); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <p className="notice">This visual could not load. Refresh the page to try again.</p>
      : this.props.children;
  }
}

/** Loads heavy visuals only when they approach the viewport, reserving height to avoid layout shift. */
export function LazyMount({ minHeight, children }: { minHeight: number; children: ReactNode }) {
  const [ref, near] = useInView<HTMLDivElement>('600px 0px');
  return (
    <div ref={ref} style={{ minHeight }}>
      {near && <Boundary><Suspense fallback={<Loader height={minHeight} />}>{children}</Suspense></Boundary>}
    </div>
  );
}

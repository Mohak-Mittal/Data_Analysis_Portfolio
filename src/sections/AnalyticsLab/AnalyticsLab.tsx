import { lazy } from 'react';
import { SectionHead } from '../../components/common/SectionHead';
import { LazyMount } from '../../components/common/LazyMount';

const LabContent = lazy(() => import('./LabContent'));

export function AnalyticsLab() {
  return (
    <section id="lab" tabIndex={-1} className="section section-lab">
      <div className="wrap">
        <SectionHead index="04" label="Analytics lab" title={<>Explore the data from <em>every angle</em>.</>}>
          An interactive workbench. The built-in numbers are synthetic demonstration data, not results from any business or client.
        </SectionHead>
        <LazyMount minHeight={820}><LabContent /></LazyMount>
      </div>
    </section>
  );
}

import { useRef } from 'react';
import { useScene } from './useScene';
import { Mesh } from '../geometries/builders';
import { damp, project, viewProjection, type Vec3 } from '../effects/math';
import { careerPath } from '../../data/journey';

const point = (t: number): Vec3 => [(t - 2) * 2.7, (t - 2) * 0.55 + Math.sin(t * 1.7) * 0.45, Math.cos(t * 1.45) * 1.25];

export default function JourneyPath({ active, onSelect }: { active: number; onSelect: (i: number) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const focus = useRef(active);
  const last = careerPath.length - 1;
  const { host } = useScene(({ time, dt, width, height, reduced, renderer }) => {
    focus.current += (active - focus.current) * (reduced ? 1 : damp(3, dt));
    const f = focus.current, c = point(f);
    const aspect = width / height;
    const vp = viewProjection({ eye: [c[0] - 1.4 + Math.sin(time * 0.2) * 0.25, c[1] + 2.1, c[2] + (aspect < 1 ? 10 : 7.6)], target: c, fov: 0.78, aspect });
    const lines = new Mesh(), points = new Mesh();
    for (let k = -3; k <= 3; k++) lines.line([-9, -2.6, k], [9, -2.6, k], [.237, .414, .503, 0.22]);
    for (let k = -9; k <= 9; k++) lines.line([k, -2.6, -3], [k, -2.6, 3], [.237, .414, .503, 0.16]);
    for (let s = 0; s < 3; s++) {
      for (let t = -0.4; t < last + 0.4; t += 0.05) {
        const wob = (q: number): Vec3 => { const p = point(q); const o = s ? Math.sin(q * 6 + s * 2 + time * 0.8) * 0.13 : 0; return [p[0], p[1] + o, p[2] + o * (s === 1 ? 1 : -1)]; };
        const done = t <= f;
        lines.line(wob(t), wob(t + 0.05), done ? [.687, .864, .953, s ? 0.4 : 1] : [.302, .613, .768, s ? 0.2 : 0.5]);
      }
    }
    for (let i = 0; i < 70; i++) points.push(point(((i / 70 + time * 0.025) % 1) * last), [.687, .864, .953, 0.55], 4 + (i % 4));
    careerPath.forEach((_, i) => {
      const p = point(i), near = Math.max(0, 1 - Math.abs(f - i));
      lines.line(p, [p[0], -2.6, p[2]], [.443, .759, .917, 0.25 + near * 0.5], [.443, .759, .917, 0]);
      points.push(p, [.443, .759, .917, 0.25 + near * 0.3], 55 + near * 45 + Math.sin(time * 2 + i) * 4);
      points.push(p, [.885, .920, .945, 1], 12 + near * 8);
    });
    renderer?.render(vp, { lines, points });
    careerPath.forEach((_, i) => {
      const el = refs.current[i];
      if (!el) return;
      const q = project(vp, point(i), width, height);
      el.style.transform = `translate(-50%, -190%) translate(${q.x}px, ${q.y}px)`;
      el.style.visibility = q.depth > 0 && q.x > 10 && q.x < width - 10 ? 'visible' : 'hidden';
    });
  });
  return (
    <div ref={host} className="scene journey-stage" data-testid="journey3d">
      {careerPath.map((m, i) => (
        <button key={m.id} type="button" ref={(el: HTMLButtonElement | null) => { refs.current[i] = el; }} className={`marker ${i === active ? 'is-active' : ''}`}
          onClick={() => onSelect(i)} aria-label={`Show milestone: ${m.title}`}>
          {String(i + 1).padStart(2, '0')}
        </button>
      ))}
    </div>
  );
}

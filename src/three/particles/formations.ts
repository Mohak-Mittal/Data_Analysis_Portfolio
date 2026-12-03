/**
 * Procedural particle formations, one per page section.
 * Every formation uses the same particle count so the GPU can morph between neighbours.
 */
function seeded(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}
type Gen = (i: number, n: number, r: () => number) => [number, number, number];
const TAU = Math.PI * 2;
const j = (r: () => number, s: number) => (r() + r() + r() - 1.5) * s;

const ribbon: Gen = (_i, _n, r) => {
  const u = r() * 2 - 1, band = Math.floor(r() * 3), v = j(r, 0.55);
  const x = u * 8;
  return [x, Math.sin(u * 3.1 + band * 1.9) * (1.15 - band * 0.18) - 0.9 + band * 0.55 + v * (0.5 + Math.abs(Math.sin(u * 5))), Math.cos(u * 2.4 + band * 2.2) * 2.1 + v * 1.5];
};
const helix: Gen = (i, n, r) => {
  const t = i / n, strand = i % 2, a = t * TAU * 4 + strand * Math.PI;
  const rung = r() < 0.18 ? r() * 2 - 1 : 1;
  return [3.7 + Math.cos(a) * 1.35 * rung + j(r, 0.16), (t - 0.5) * 9 + j(r, 0.1), Math.sin(a) * 1.35 * rung + j(r, 0.16)];
};
const sphere: Gen = (i, n, r) => {
  const y = 1 - ((i + 0.5) / n) * 2, rad = Math.sqrt(1 - y * y), a = i * 2.39996;
  const s = r() < 0.82 ? 3.9 + j(r, 0.12) : 1 + r() * 5;
  return [Math.cos(a) * rad * s, y * s, Math.sin(a) * rad * s - 2];
};
const strata: Gen = (_i, _n, r) => {
  const layer = Math.floor(r() * 4), x = (r() - 0.5) * 14, z = (r() - 0.5) * 6;
  return [x, -2.9 + layer * 1.9 + Math.sin(x * 0.7 + layer) * 0.3 + j(r, 0.05), z - 2];
};
const field: Gen = (_i, _n, r) => {
  const cx = Math.floor(r() * 18), cz = Math.floor(r() * 7);
  const h = 0.4 + Math.abs(Math.sin(cx * 0.55 + cz * 0.8)) * 2.4;
  return [(cx - 8.5) * 0.75 + j(r, 0.08), -3.5 + r() * h, (cz - 3) * 0.9 - 2 + j(r, 0.08)];
};
const galaxy: Gen = (_i, _n, r) => {
  const d = Math.pow(r(), 0.65) * 6.5, arm = Math.floor(r() * 3), a = (arm / 3) * TAU + d * 0.85 + j(r, 0.4);
  const y = j(r, 0.35);
  return [Math.cos(a) * d, y + Math.sin(a) * d * 0.3 - 0.5, Math.sin(a) * d * 0.65 - 2];
};
const terraces: Gen = (_i, _n, r) => {
  const ring = 1 + Math.floor(r() * 5), a = r() * TAU;
  return [-3.6 + Math.cos(a) * ring * 0.95 + j(r, 0.1), -2.6 + ring * 0.7 + j(r, 0.08), Math.sin(a) * ring * 0.6 - 2];
};
const torus: Gen = (_i, _n, r) => {
  const a = r() * TAU, b = r() * TAU, R = 3.8, w = 0.75 + j(r, 0.2);
  const x = (R + w * Math.cos(b)) * Math.cos(a), y = (R + w * Math.cos(b)) * Math.sin(a), z = w * Math.sin(b);
  return [x, y * 0.82 + z * 0.4, z - y * 0.45 - 2];
};

/** Order matches sceneSections in config/navigation.ts. */
const generators = [ribbon, helix, sphere, strata, field, galaxy, terraces, torus];

export function buildFormations(count: number) {
  return generators.map((gen, g) => {
    const r = seeded(101 + g * 977), data = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) data.set(gen(i, count, r), i * 3);
    return data;
  });
}

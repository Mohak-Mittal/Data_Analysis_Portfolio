/**
 * Parametric forms of one shared vertex grid (u, v in 0..1), one per page section.
 * Because every form has the same topology, the wireframe morphs continuously between them.
 */
type P = [number, number, number];
type Form = { at: (u: number, v: number) => P; spin?: [number, number, number, number] };
const { sin, cos, PI, exp, floor } = Math;
const TAU = PI * 2;

const globe: Form = {
  spin: [4.1, 0, -0.5, 0.085],
  at: (u, v) => {
    const lon = u * TAU;
    // The last rows of the grid become two tilted orbits around the sphere.
    if (v > 0.9) {
      const second = v > 0.95, f = (v - (second ? 0.95 : 0.9)) / 0.05, r = (second ? 4.75 : 4.15) + f * 0.16;
      const x = cos(lon) * r, z = sin(lon) * r, tilt = second ? -0.5 : 0.36;
      return [4.1 + x * cos(tilt), 0.25 + x * sin(tilt), -0.5 + z];
    }
    const lat = (v / 0.9 - 0.5) * PI * 0.985;
    const R = 3.15 * (1 + 0.085 * sin(5 * lon + 3 * lat) * sin(4 * lat) + 0.045 * sin(9 * lon - 7 * lat) * cos(lat));
    return [4.1 + cos(lat) * cos(lon) * R, 0.25 + sin(lat) * R, -0.5 + cos(lat) * sin(lon) * R];
  },
};
const ribbon: Form = {
  at: (u, v) => {
    const a = u * PI * 3.2, w = (v - 0.5) * (3.2 + sin(u * 9) * 0.8);
    return [4.4 + cos(a) * w, (u - 0.5) * 11, sin(a) * w - 1];
  },
};
const horizon: Form = {
  at: (u, v) => {
    const x = (u - 0.5) * 26, z = (v - 0.5) * 14 - 3;
    return [x, -4 + sin(x * 0.45) * cos(z * 0.65) * 0.85 + sin(x * 1.1 + z) * 0.2, z];
  },
};
const sheet: Form = {
  at: (u, v) => [(u - 0.5) * 24, (v - 0.5) * 5 - 1 + sin(u * 9 + v * 4) * 1.1, -3.5 + cos(u * 5 + v * 7) * 1.6],
};
const peaks: Form = {
  at: (u, v) => {
    const g = (a: number, b: number, h: number) => h * exp(-(((u - a) * 9) ** 2) - ((v - b) * 5) ** 2);
    return [(u - 0.5) * 24, -4.6 + g(0.2, 0.4, 2.6) + g(0.42, 0.6, 1.7) + g(0.68, 0.35, 3.1) + g(0.86, 0.65, 2.1), (v - 0.5) * 11 - 3];
  },
};
const vortex: Form = {
  at: (u, v) => {
    const a = u * TAU + v * 2.8, r = 0.5 + v * 7.5;
    return [cos(a) * r, sin(a) * r * 0.62, 0.5 - 7 * (1 - v) ** 2 + sin(u * TAU * 6) * v * 0.3];
  },
};
const rings: Form = {
  at: (u, v) => {
    const band = Math.min(5, floor(v * 6)), f = v * 6 - band, a = u * TAU, r = 1.4 + band * 0.75 + f * 0.3;
    return [-4.2 + cos(a) * r, -3 + band * 0.75 + sin(a * 3 + band) * 0.12, sin(a) * r * 0.75 - 2];
  },
};
const knot: Form = {
  spin: [5, 0, -1.5, 0.14],
  at: (u, v) => {
    const core = (t: number): P => { const r = 2.1 + cos(3 * t) * 0.85; return [r * cos(2 * t), r * sin(2 * t), sin(3 * t) * 1.15]; };
    const t = u * TAU, c = core(t), n = core(t + 0.01);
    const T: P = [n[0] - c[0], n[1] - c[1], n[2] - c[2]];
    const B: P = [T[1], -T[0], 0];
    const bl = Math.hypot(...B) || 1, tl = Math.hypot(...T) || 1;
    const N: P = [(B[1] * T[2] - B[2] * T[1]) / (bl * tl), (B[2] * T[0] - B[0] * T[2]) / (bl * tl), (B[0] * T[1] - B[1] * T[0]) / (bl * tl)];
    const a = v * TAU, w = 0.58;
    return [0, 1, 2].map((i) => (i === 0 ? 5 : i === 2 ? -1.5 : 0) + c[i]! * 1.08 + (cos(a) * N[i]! + sin(a) * (B[i]! / bl)) * w) as P;
  },
};

/** Order matches sceneSections in config/navigation.ts. */
const forms = [globe, ribbon, horizon, sheet, peaks, vortex, rings, knot];

export function buildSurface(cols: number, rows: number) {
  const uv = new Float32Array(cols * rows * 2);
  const positions = forms.map(() => new Float32Array(cols * rows * 3));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c, u = c / (cols - 1), v = r / (rows - 1);
      uv.set([u, v], i * 2);
      forms.forEach((f, k) => positions[k]!.set(f.at(u, v), i * 3));
    }
  }
  const lines: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (c < cols - 1) lines.push(i, i + 1);
      // No cross-links in the last rows: they form the separate orbit rings.
      if (r < (rows - 1) * 0.89 && c % 5 === 0) lines.push(i, i + cols);
    }
  }
  return { uv, positions, lines: new Uint16Array(lines), spins: forms.map((f) => f.spin ?? [0, 0, 0, 0]), count: cols * rows };
}

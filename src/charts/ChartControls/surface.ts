import type { Mesh, RGBA } from '../../three/geometries/builders';
import type { Vec3 } from '../../three/effects/math';

const stops: Vec3[] = [[0.05, 0.14, 0.22], [0.11, 0.37, 0.53], [0.4, 0.72, 0.88], [0.94, 0.98, 1]];
const ramp = (t: number): Vec3 => {
  const s = Math.max(0, Math.min(0.999, t)) * (stops.length - 1), i = Math.floor(s), f = s - i;
  return [0, 1, 2].map((k) => stops[i]![k]! + (stops[i + 1]![k]! - stops[i]![k]!) * f) as Vec3;
};
const spline = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - 3 * c + d - a) * t * t * t);

/** Smooth, height-shaded surface through a rows x columns grid of points. */
export function drawSurface(grid: Vec3[][], height: number, tris: Mesh, lines: Mesh) {
  const nR = grid.length, nC = grid[0]!.length, N = 8;
  const clamp = (i: number, n: number) => Math.max(0, Math.min(n - 1, i));
  const y = (r: number, c: number) => {
    const ri = Math.min(nR - 2, Math.floor(r)), ci = Math.min(nC - 2, Math.floor(c));
    const row = (k: number) => {
      const g = grid[clamp(ri + k, nR)]!;
      return spline(g[clamp(ci - 1, nC)]![1], g[ci]![1], g[ci + 1]![1], g[clamp(ci + 2, nC)]![1], c - ci);
    };
    return Math.max(0, spline(row(-1), row(0), row(1), row(2), r - ri));
  };
  const x0 = grid[0]![0]![0], dx = grid[0]![1]![0] - x0, z0 = grid[0]![0]![2], dz = grid[1]![0]![2] - z0;
  const R = (nR - 1) * N, C = (nC - 1) * N;
  const V: Vec3[][] = Array.from({ length: R + 1 }, (_, i) => Array.from({ length: C + 1 }, (_, j) => [x0 + (j / N) * dx, y(i / N, j / N), z0 + (i / N) * dz] as Vec3));
  const color = (i: number, j: number): RGBA => {
    const p = V[i]![j]!;
    const slope = (V[i]![Math.min(C, j + 1)]![1] - V[i]![Math.max(0, j - 1)]![1]) * 1.6 + (V[Math.min(R, i + 1)]![j]![1] - V[Math.max(0, i - 1)]![j]![1]) * 1.1;
    const light = Math.max(0.55, Math.min(1.2, 0.92 - slope * 0.55));
    const c = ramp(p[1] / height);
    return [Math.min(1, c[0] * light), Math.min(1, c[1] * light), Math.min(1, c[2] * light), 0.95];
  };
  for (let i = 0; i < R; i++)
    for (let j = 0; j < C; j++)
      tris.quad(V[i]![j]!, V[i]![j + 1]!, V[i + 1]![j + 1]!, V[i + 1]![j]!, color(i, j), color(i, j + 1), color(i + 1, j + 1), color(i + 1, j));
  const up = (p: Vec3): Vec3 => [p[0], p[1] + 0.008, p[2]];
  for (let i = 0; i <= R; i += N / 2) for (let j = 0; j < C; j++) lines.line(up(V[i]![j]!), up(V[i]![j + 1]!), [0.85, 0.95, 1, i % N ? 0.12 : 0.42]);
  for (let j = 0; j <= C; j += N / 2) for (let i = 0; i < R; i++) lines.line(up(V[i]![j]!), up(V[i + 1]![j]!), [0.85, 0.95, 1, j % N ? 0.1 : 0.3]);
  // Side walls give the volume weight.
  const wall = (a: Vec3, b: Vec3) => tris.quad([a[0], 0, a[2]], [b[0], 0, b[2]], b, a, [0.02, 0.07, 0.11, 0.18], [0.02, 0.07, 0.11, 0.18], [0.14, 0.4, 0.56, 0.52], [0.14, 0.4, 0.56, 0.52]);
  for (let j = 0; j < C; j++) { wall(V[R]![j]!, V[R]![j + 1]!); wall(V[0]![j + 1]!, V[0]![j]!); }
  for (let i = 0; i < R; i++) { wall(V[i]![0]!, V[i + 1]![0]!); wall(V[i + 1]![C]!, V[i]![C]!); }
}

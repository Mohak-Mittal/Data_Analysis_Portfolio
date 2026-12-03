export type Vec3 = [number, number, number];
export type Mat4 = Float32Array;

export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = (a: Vec3): Vec3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Frame-rate independent easing factor. */
export const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

export interface Camera { eye: Vec3; target: Vec3; fov: number; aspect: number }

export function viewProjection({ eye, target, fov, aspect }: Camera): Mat4 {
  const z = norm(sub(eye, target));
  const x = norm(cross([0, 1, 0], z));
  const y = cross(z, x);
  const f = 1 / Math.tan(fov / 2), near = 0.1, far = 100;
  const v = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
  const p = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++) out[c * 4 + r]! += p[k * 4 + r]! * v[c * 4 + k]!;
  return out;
}

/** World point to CSS pixels. */
export function project(m: Mat4, p: Vec3, width: number, height: number) {
  const w = m[3]! * p[0] + m[7]! * p[1] + m[11]! * p[2] + m[15]!;
  const x = (m[0]! * p[0] + m[4]! * p[1] + m[8]! * p[2] + m[12]!) / w;
  const y = (m[1]! * p[0] + m[5]! * p[1] + m[9]! * p[2] + m[13]!) / w;
  return { x: (x * 0.5 + 0.5) * width, y: (0.5 - y * 0.5) * height, depth: w };
}

/** Ray through a canvas pixel, for picking. */
export function pixelRay(cam: Camera, px: number, py: number, width: number, height: number) {
  const z = norm(sub(cam.eye, cam.target)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
  const t = Math.tan(cam.fov / 2);
  const nx = ((px / width) * 2 - 1) * t * cam.aspect, ny = (1 - (py / height) * 2) * t;
  return norm([x[0] * nx + y[0] * ny - z[0], x[1] * nx + y[1] * ny - z[1], x[2] * nx + y[2] * ny - z[2]]);
}

export function rayBox(o: Vec3, d: Vec3, min: Vec3, max: Vec3): number | null {
  let t0 = 0, t1 = Infinity;
  for (let i = 0; i < 3; i++) {
    let a = (min[i]! - o[i]!) / d[i]!, b = (max[i]! - o[i]!) / d[i]!;
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    if (t0 > t1) return null;
  }
  return t0;
}

export function orbit(target: Vec3, yaw: number, pitch: number, dist: number): Vec3 {
  return [target[0] + dist * Math.cos(pitch) * Math.sin(yaw), target[1] + dist * Math.sin(pitch), target[2] + dist * Math.cos(pitch) * Math.cos(yaw)];
}

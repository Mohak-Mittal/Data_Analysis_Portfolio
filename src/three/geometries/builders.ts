import type { Vec3 } from '../effects/math';

export type RGBA = [number, number, number, number];
/** Interleaved vertex list: x y z r g b a size */
export class Mesh {
  data: number[] = [];
  push(p: Vec3, c: RGBA, size = 0) { this.data.push(p[0], p[1], p[2], c[0], c[1], c[2], c[3], size); }
  line(a: Vec3, b: Vec3, ca: RGBA, cb: RGBA = ca) { this.push(a, ca); this.push(b, cb); }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3, ca: RGBA, cb = ca, cc = ca, cd = ca) {
    this.push(a, ca); this.push(b, cb); this.push(c, cc); this.push(a, ca); this.push(c, cc); this.push(d, cd);
  }
  /** Box with baked directional lighting and a darker base. */
  box(min: Vec3, max: Vec3, rgb: Vec3, alpha = 1) {
    const [x0, y0, z0] = min, [x1, y1, z1] = max;
    const s = (k: number): RGBA => [Math.min(1, rgb[0] * k), Math.min(1, rgb[1] * k), Math.min(1, rgb[2] * k), alpha];
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], s(1.18));
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], s(0.38), s(0.38), s(0.92), s(0.92));
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], s(0.28), s(0.28), s(0.7), s(0.7));
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], s(0.24), s(0.24), s(0.6), s(0.6));
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], s(0.24), s(0.24), s(0.6), s(0.6));
  }
}

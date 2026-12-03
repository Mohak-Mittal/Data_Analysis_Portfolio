import { createContext, createProgram, releaseContext } from '../effects/gl';
import { flatFS, flatVS } from '../materials/shaders';
import type { Mat4 } from '../effects/math';
import type { Mesh } from '../geometries/builders';

/** Draws triangles, lines and soft points. One dynamic buffer, three draw calls. */
export function createRenderer(canvas: HTMLCanvasElement) {
  const gl = createContext(canvas, true);
  if (!gl) return null;
  const program = createProgram(gl, flatVS, flatFS);
  const buf = gl.createBuffer()!;
  const attrs = ([['aPos', 3, 0], ['aColor', 4, 12], ['aSize', 1, 28]] as const).map(([n, size, off]) => ({ loc: gl.getAttribLocation(program, n), size, off }));
  const uVP = gl.getUniformLocation(program, 'uVP'), uScale = gl.getUniformLocation(program, 'uScale'), uPoint = gl.getUniformLocation(program, 'uPoint');
  let dpr = 1;
  return {
    resize(w: number, h: number) {
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
    },
    render(vp: Mat4, layers: { tris?: Mesh; lines?: Mesh; points?: Mesh }) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniformMatrix4fv(uVP, false, vp);
      gl.uniform1f(uScale, canvas.height / 100);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const pass = (mesh: Mesh | undefined, mode: number, depthWrite: boolean) => {
        if (!mesh?.data.length) return;
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.data), gl.DYNAMIC_DRAW);
        for (const a of attrs) { gl.enableVertexAttribArray(a.loc); gl.vertexAttribPointer(a.loc, a.size, gl.FLOAT, false, 32, a.off); }
        gl.depthMask(depthWrite);
        gl.uniform1f(uPoint, mode === gl.POINTS ? 1 : 0);
        gl.drawArrays(mode, 0, mesh.data.length / 8);
      };
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      pass(layers.tris, gl.TRIANGLES, true);
      pass(layers.lines, gl.LINES, false);
      pass(layers.points, gl.POINTS, false);
      gl.depthMask(true);
    },
    destroy() { gl.deleteBuffer(buf); gl.deleteProgram(program); releaseContext(gl); },
  };
}

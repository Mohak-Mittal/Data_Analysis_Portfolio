import { createContext, createProgram, releaseContext } from '../effects/gl';
import { viewProjection, damp } from '../effects/math';
import { createLoop } from '../effects/loop';
import { atmosphereFS, atmosphereVS, particleFS, particleVS } from '../materials/shaders';
import { buildSurface } from '../particles/formations';
import { sceneSections } from '../../config/navigation';

/** How bright the environment is behind each section (text-heavy areas are calmer). */
const energy = [1, 0.58, 0.45, 0.42, 0.28, 0.55, 0.48, 0.68];

export function createBackground(host: HTMLElement, reduced: boolean, onFail: () => void) {
  const canvas = document.createElement('canvas');
  const gl = createContext(canvas, false);
  if (!gl) return null;
  host.appendChild(canvas);

  const small = matchMedia('(max-width: 760px)').matches;
  const weak = (navigator.hardwareConcurrency || 4) <= 4;
  const surface = small ? buildSurface(110, 52) : weak ? buildSurface(160, 70) : buildSurface(230, 96);
  const formations = surface.positions;

  let atmo: WebGLProgram, parts: WebGLProgram, quad: WebGLBuffer, uvBuf: WebGLBuffer, lineBuf: WebGLBuffer;
  let buffers: WebGLBuffer[] = [];
  const buffer = (data: Float32Array) => {
    const b = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return b;
  };
  const uniforms = new Map<string, WebGLUniformLocation | null>();
  const u = (p: WebGLProgram, name: string) => {
    const key = (p === atmo ? 'a' : 'p') + name;
    if (!uniforms.has(key)) uniforms.set(key, gl.getUniformLocation(p, name));
    return uniforms.get(key)!;
  };
  const init = () => {
    uniforms.clear();
    atmo = createProgram(gl, atmosphereVS, atmosphereFS);
    parts = createProgram(gl, particleVS, particleFS);
    quad = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
    uvBuf = buffer(surface.uv);
    lineBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lineBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, surface.lines, gl.STATIC_DRAW);
    buffers = formations.map(buffer);
  };

  let quality = 1, slow = 0, frames = 0, width = 1, height = 1;
  const resize = () => {
    width = host.clientWidth; height = host.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5) * quality;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    loop?.invalidate();
  };

  let target = 0, current = 0, override: number | null = null;
  const readScroll = () => {
    const line = innerHeight * 0.5;
    let value = 0;
    for (let i = 0; i < sceneSections.length; i++) {
      const el = document.getElementById(sceneSections[i]!);
      if (!el) continue;
      const top = el.getBoundingClientRect().top;
      // Morph during the final 70% of a viewport before the next section arrives.
      const progress = Math.min(1, (line + innerHeight * 0.35 - top) / (innerHeight * 0.7));
      if (i > 0 && progress > 0) value = Math.max(value, i - 1 + progress);
    }
    target = override ?? value;
    loop?.invalidate();
  };

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e: PointerEvent) => {
    if (reduced) return;
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = 1 - (e.clientY / innerHeight) * 2;
  };

  const attrib = (p: WebGLProgram, name: string, b: WebGLBuffer, size: number) => {
    const loc = gl.getAttribLocation(p, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    return loc;
  };

  let born = -1;
  const draw = (time: number, dt: number) => {
    if (gl.isContextLost()) return;
    const k = reduced ? 1 : damp(3.2, dt);
    current += (target - current) * k;
    mouse.x += (mouse.tx - mouse.x) * damp(2.5, dt);
    mouse.y += (mouse.ty - mouse.y) * damp(2.5, dt);
    const from = Math.max(0, Math.min(formations.length - 2, Math.floor(current)));
    const mix = Math.min(1, Math.max(0, current - from));
    const e = energy[from]! + (energy[from + 1]! - energy[from]!) * mix;
    const t = reduced ? 12 : time;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    gl.useProgram(atmo);
    const a = attrib(atmo, 'aPos', quad, 2);
    gl.uniform1f(u(atmo, 'uTime'), t);
    gl.uniform1f(u(atmo, 'uAspect'), width / height);
    gl.uniform1f(u(atmo, 'uPhase'), current);
    gl.uniform1f(u(atmo, 'uEnergy'), 0.45 + e * 0.55);
    gl.uniform2f(u(atmo, 'uMouse'), mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(a);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(parts);
    const locs = [attrib(parts, 'aFrom', buffers[from]!, 3), attrib(parts, 'aTo', buffers[from + 1]!, 3), attrib(parts, 'aUv', uvBuf, 2)];
    const aspect = width / height;
    const distance = aspect < 0.8 ? 14 : 10;
    const vp = viewProjection({
      eye: [mouse.x * 0.75 + Math.sin(t * 0.07) * 0.35, mouse.y * 0.45 + Math.cos(t * 0.09) * 0.2, distance - Math.sin(current * Math.PI) * 0.7],
      target: [0, 0, -1], fov: 0.87, aspect,
    });
    gl.uniformMatrix4fv(u(parts, 'uVP'), false, vp);
    gl.uniform1f(u(parts, 'uMix'), mix);
    gl.uniform1f(u(parts, 'uTime'), t);
    gl.uniform1f(u(parts, 'uScale'), canvas.height / 900);
    gl.uniform1f(u(parts, 'uEnergy'), e * (aspect < 0.8 ? 0.8 : 1));
    gl.uniform2f(u(parts, 'uPointer'), mouse.tx, mouse.ty);
    // Wall-clock based, so the intro takes the same time on slow devices.
    if (born < 0) born = performance.now();
    gl.uniform1f(u(parts, 'uIntro'), reduced ? 1 : Math.min(1, Math.max(0, (performance.now() - born - 350) / 2200)));
    gl.uniform1f(u(parts, 'uShift'), aspect < 0.8 ? -3.7 : aspect < 1.25 ? -1.4 : 0);
    gl.uniform4f(u(parts, 'uSpinFrom'), ...(surface.spins[from] as [number, number, number, number]));
    gl.uniform4f(u(parts, 'uSpinTo'), ...(surface.spins[from + 1] as [number, number, number, number]));
    gl.uniform1f(u(parts, 'uLine'), 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lineBuf);
    gl.drawElements(gl.LINES, surface.lines.length, gl.UNSIGNED_SHORT, 0);
    if (quality > 0.65) {
      gl.uniform1f(u(parts, 'uLine'), 0);
      gl.drawArrays(gl.POINTS, 0, surface.count);
    }
    locs.forEach((l) => gl.disableVertexAttribArray(l));
    canvas.dataset.formation = current.toFixed(2);

    // Adaptive quality: lower resolution (then particle count) if frames stay slow.
    if (!reduced) {
      slow += dt > 0.028 ? 1 : 0;
      if (++frames === 90) {
        if (slow > 45 && quality > 0.5) { quality -= 0.2; resize(); }
        frames = 0; slow = 0;
      }
    }
  };

  let loop: ReturnType<typeof createLoop> | null = null;
  const lost = (e: Event) => { e.preventDefault(); onFail(); };
  const restored = () => { init(); host.dataset.webgl = 'on'; loop?.invalidate(); };
  try { init(); } catch (err) { console.warn('Background disabled:', err); canvas.remove(); return null; }
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);
  loop = createLoop(host, draw, reduced);
  const ro = new ResizeObserver(() => { resize(); readScroll(); });
  ro.observe(host);
  addEventListener('scroll', readScroll, { passive: true });
  addEventListener('pointermove', onPointer, { passive: true });
  resize(); readScroll(); current = target;

  return {
    /** Pin a formation (used on project pages), or pass null to follow scroll again. */
    setOverride(v: number | null) { override = v; readScroll(); },
    refresh: readScroll,
    destroy() {
      loop!.destroy(); ro.disconnect();
      removeEventListener('scroll', readScroll);
      removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      [quad, uvBuf, lineBuf, ...buffers].forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(atmo); gl.deleteProgram(parts);
      releaseContext(gl);
      canvas.remove();
    },
  };
}

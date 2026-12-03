/** Minimal WebGL helpers shared by every scene. */
export function createContext(canvas: HTMLCanvasElement, alpha = true) {
  if (new URLSearchParams(location.search).get('webgl') === 'off') return null; // fallback testing switch
  try {
    return canvas.getContext('webgl', { alpha, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
}

export function createProgram(gl: WebGLRenderingContext, vs: string, fs: string) {
  const program = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader error');
    gl.attachShader(program, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(program) ?? 'link error');
  return program;
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const releaseContext = (gl: WebGLRenderingContext) => gl.getExtension('WEBGL_lose_context')?.loseContext();

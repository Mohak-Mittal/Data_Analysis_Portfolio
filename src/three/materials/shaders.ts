/** Full-screen atmosphere: graphite depth with a soft cool key light and a faint warm counter light. */
export const atmosphereVS = `
attribute vec2 aPos; varying vec2 vUv;
void main(){ vUv = aPos*.5+.5; gl_Position = vec4(aPos,0.,1.); }`;

export const atmosphereFS = `
precision mediump float;
varying vec2 vUv;
uniform float uTime, uAspect, uPhase, uEnergy;
uniform vec2 uMouse;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+7.1; a*=.5; } return v; }
float glow(vec2 p, vec2 c, float r){ vec2 d=(p-c)/r; return exp(-dot(d,d)); }
void main(){
  vec2 p = vec2((vUv.x-.5)*uAspect, vUv.y-.5);
  float t = uTime*.025;
  float n = fbm(p*1.6 + fbm(p*1.2+t)*1.4 + vec2(uPhase*.3,-t));
  vec3 col = vec3(.014,.019,.025);
  vec2 key = vec2(.34*uAspect*cos(uPhase*.95+.35), .17*sin(uPhase*1.2+.7)) + uMouse*.04;
  col += vec3(.045,.135,.200) * glow(p, key, .66) * (.45+n) * uEnergy;
  col += vec3(.020,.060,.105) * glow(p, vec2(-key.x, -.45), .6) * (.4+n) * uEnergy;
  col += vec3(.105,.060,.022) * glow(p, key+vec2(.28,-.38), .34) * n * uEnergy;
  col *= 1. - .5*dot(p*vec2(.55,.85), p*vec2(.55,.85));
  col += (hash(gl_FragCoord.xy)-.5)/200.;
  gl_FragColor = vec4(col,1.);
}`;

/** The "living data surface": one grid of vertices that morphs between parametric forms. */
export const particleVS = `
attribute vec3 aFrom, aTo; attribute vec2 aUv;
uniform mat4 uVP; uniform float uMix, uTime, uScale, uEnergy, uIntro, uShift;
uniform mediump float uLine;
uniform vec4 uSpinFrom, uSpinTo;
uniform vec2 uPointer;
varying float vAlpha; varying vec3 vColor;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
vec3 spin(vec3 p, vec4 s){ float a=uTime*s.w; vec3 q=p-s.xyz; return s.xyz+vec3(q.x*cos(a)+q.z*sin(a), q.y, q.z*cos(a)-q.x*sin(a)); }
void main(){
  float h = hash(aUv);
  float m = clamp((uMix - aUv.x*.35)/.65, 0., 1.); m = m*m*(3.-2.*m);
  vec3 p = mix(spin(aFrom,uSpinFrom), spin(aTo,uSpinTo), m);
  float burst = sin(m*3.14159);
  p += burst*.55*vec3(sin(aUv.y*17.+aUv.x*5.), cos(aUv.x*23.), sin(aUv.y*11.-aUv.x*9.));
  float wave = sin(aUv.x*25.1 - uTime*.8 + aUv.y*9.) * sin(aUv.y*18. + uTime*.5);
  p.y += wave*.09; p.z += wave*.07;
  /* raw scatter resolving into structure on arrival */
  float k = clamp(uIntro*1.5 - h*.5, 0., 1.); k = 1.-pow(1.-k,3.);
  vec3 raw = (vec3(hash(aUv+1.3), hash(aUv+2.7), hash(aUv+4.1))-.5)*vec3(26.,16.,12.);
  p = mix(raw, p, k);
  p.x += uShift;
  vec4 c = uVP*vec4(p,1.);
  vec2 d = c.xy/c.w - uPointer;
  float near = exp(-dot(d,d)*14.);
  c.xy += normalize(d+.0001)*near*.06*c.w;
  gl_Position = c;
  /* signals travelling along the rows */
  float row = floor(aUv.y*90.);
  float lane = step(.72, hash(vec2(row, 3.)));
  float pulse = lane * pow(1.-fract(aUv.x*1.3 - uTime*(.05+hash(vec2(row,8.))*.09) + hash(vec2(row,5.))), 14.);
  float warm = step(.9, hash(vec2(row, 12.)));
  float depth = smoothstep(19.,7.,c.w) * smoothstep(1.,3.5,c.w);
  vec3 base = mix(vec3(.10,.30,.45), vec3(.42,.74,.92), clamp(.5+wave*.6+p.y*.07,0.,1.));
  vec3 hot = mix(vec3(.86,.95,1.), vec3(1.,.74,.42), warm);
  vColor = mix(base, hot, clamp(pulse*1.4+near, 0., 1.));
  vAlpha = depth*uEnergy*mix(.50 + .35*step(.975,h), .17, uLine) * (1. + pulse*mix(1.6,3.2,uLine) + near*1.4) * k;
  gl_PointSize = max(1., uScale*(1.5 + step(.975,h)*2.6 + pulse*3.)*(10./c.w));
}`;

export const particleFS = `
precision mediump float;
uniform mediump float uLine;
varying float vAlpha; varying vec3 vColor;
void main(){
  float a = vAlpha;
  if(uLine < .5){ float d = length(gl_PointCoord-.5)*2.; a *= smoothstep(1.,.2,d); }
  gl_FragColor = vec4(vColor*a, a);
}`;

/** Generic coloured geometry used by the constellation, journey and 3D charts. */
export const flatVS = `
attribute vec3 aPos; attribute vec4 aColor; attribute float aSize;
uniform mat4 uVP; uniform float uScale;
varying vec4 vColor;
void main(){ gl_Position = uVP*vec4(aPos,1.); gl_PointSize = aSize*uScale/gl_Position.w; vColor = aColor; }`;

export const flatFS = `
precision mediump float; varying vec4 vColor; uniform float uPoint;
void main(){
  float a = vColor.a;
  if(uPoint > .5){ float d = length(gl_PointCoord-.5)*2.; a *= smoothstep(1.,.25,d); }
  gl_FragColor = vec4(vColor.rgb*a, a);
}`;

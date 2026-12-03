/** Full-screen atmosphere: domain-warped violet light and slow wave bands. */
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
  float t = uTime*.035;
  vec2 q = vec2(fbm(p*1.4+t), fbm(p*1.4-t+4.2));
  float n = fbm(p*1.8 + q*1.7 + vec2(uPhase*.35, -t));
  vec3 col = vec3(.0196,.0157,.0275);
  vec2 key = vec2(.42*uAspect*cos(uPhase*1.05+.5), .22*sin(uPhase*1.3+.9)) + uMouse*.05;
  col += vec3(.20,.085,.43) * glow(p, key, .62) * (.35+n) * .78 * uEnergy;
  col += vec3(.33,.19,.545) * glow(p, -key*vec2(1.,.8)+vec2(0.,-.28), .45) * n * .55 * uEnergy;
  /* soft volumetric shafts from above */
  float a = atan(p.x-key.x, .95-p.y);
  float shaft = noise(vec2(a*13.+t*3., t)) * noise(vec2(a*31.-t*2., 3.));
  col += vec3(.38,.22,.72) * shaft * smoothstep(-.5,.6,p.y) * glow(p, key+vec2(0.,.3), .75) * .5 * uEnergy;
  /* atmospheric waves */
  for(int i=0;i<3;i++){
    float k=float(i);
    float y = -.24 - k*.075 + .075*sin(p.x*(1.7+k*.6)+uTime*(.13+k*.045)+k*2.1+uPhase) + (n-.5)*.14;
    float d = p.y-y;
    col += vec3(.44,.22,.85) * (exp(-d*d*2600.)*.11 + exp(-max(-d,0.)*13.)*step(d,0.)*.028) * uEnergy;
  }
  col *= 1. - .45*dot(p*vec2(.55,.85), p*vec2(.55,.85));
  col += (hash(gl_FragCoord.xy)-.5)/190.;
  gl_FragColor = vec4(col,1.);
}`;

export const particleVS = `
attribute vec3 aFrom, aTo; attribute float aSeed;
uniform mat4 uVP; uniform float uMix, uTime, uScale, uEnergy;
uniform vec2 uPointer;
varying float vAlpha; varying float vTone;
void main(){
  float s = aSeed;
  float m = clamp((uMix - s*.3)/.7, 0., 1.); m = m*m*(3.-2.*m);
  vec3 p = mix(aFrom, aTo, m);
  float burst = sin(m*3.14159);
  p += burst * .8 * vec3(sin(s*40.), cos(s*71.), sin(s*23.));
  p.x += .09*sin(uTime*.32 + p.y*1.35 + s*6.28);
  p.y += .13*sin(uTime*.41 + p.x*.9 + p.z*.7);
  p.z += .09*cos(uTime*.27 + p.x*1.1 + s*9.);
  vec4 c = uVP*vec4(p,1.);
  vec2 d = c.xy/c.w - uPointer;
  float push = exp(-dot(d,d)*18.);
  c.xy += normalize(d+.0001)*push*.055*c.w;
  gl_Position = c;
  float big = step(.987, s);
  gl_PointSize = max(1.5, uScale*(2.2 + s*2.8 + big*6.)*(9./c.w));
  vAlpha = (.35 + .65*fract(s*13.7)) * (1.-big*.45) * smoothstep(17.,5.,c.w) * smoothstep(.8,3.,c.w) * uEnergy * (1.+push*.8);
  vTone = fract(s*7.31 + p.x*.07);
}`;

export const particleFS = `
precision mediump float;
varying float vAlpha; varying float vTone;
void main(){
  float d = length(gl_PointCoord-.5)*2.;
  float a = smoothstep(1.,.05,d)*vAlpha;
  vec3 col = mix(vec3(.44,.22,.85), vec3(.61,.36,1.), smoothstep(0.,.55,vTone));
  col = mix(col, vec3(.84,.74,1.), smoothstep(.65,1.,vTone));
  gl_FragColor = vec4(col*a, a);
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

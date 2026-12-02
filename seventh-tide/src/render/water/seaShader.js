// The sea's ink: flat bands by depth, a broken mirror, cut strokes, and rings around whatever stands in it.
import { NOISE_GLSL } from '../glsl/noise.js';

export const SEA_VERT = [
  'varying vec3 vSea; varying float vView;',
  'void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vSea = w.xyz;',
  '  vec4 v = viewMatrix * w; vView = -v.z; gl_Position = projectionMatrix * v; }',
].join('\n');

export const SEA_FRAG = [
  'precision highp float;',
  'varying vec3 vSea; varying float vView;',
  'uniform sampler2D uMirror, uHeights; uniform vec2 uRes; uniform float uTime, uHalf, uHaze, uRainK, uNight;',
  'uniform vec3 uDeep, uShallow, uLow, uInk; uniform vec4 uRings[16]; uniform int uRingN;',
  'uniform vec4 uLamps[6]; uniform int uLampN;',
  NOISE_GLSL,
  'void main(){',
  '  vec2 p = vSea.xz;',
  '  float ground = texture2D(uHeights, (p + uHalf) / (2.0 * uHalf)).r;',
  '  if (abs(p.x) > uHalf || abs(p.y) > uHalf) ground = -2.2;',
  '  float depth = vSea.y - ground;',
  '  if (depth < 0.015) discard;',
  '  float far = smoothstep(30.0, 150.0, vView);',
  // long low swell bends the mirror into horizontal strokes
  '  float s1 = vnoise(p * vec2(0.16, 0.9) + uTime * vec2(0.05, 0.32));',
  '  float s2 = vnoise(p * vec2(0.5, 2.6) + uTime * vec2(-0.10, 0.55));',
  '  vec2 uv = gl_FragCoord.xy / uRes;',
  '  float calm = mix(1.0, 0.35, far);',
  '  vec2 off = vec2((s2 - 0.5) * 0.012, (s1 - 0.5) * 0.050 + (s2 - 0.5) * 0.020) * calm;',
  '  vec3 mir = texture2D(uMirror, vec2(uv.x, 1.0 - uv.y) + off).rgb;',
  // four flat depth inks
  '  float band = clamp(depth / 2.4, 0.0, 1.0);',
  '  band = floor(band * 4.0 + (s1 - 0.5) * 0.5) / 4.0;',
  '  vec3 body = mix(uShallow, uDeep, clamp(band, 0.0, 1.0));',
  '  vec3 V = normalize(cameraPosition - vSea);',
  '  float fres = 0.16 + 0.84 * pow(1.0 - clamp(V.y, 0.0, 1.0), 2.8);',
  '  vec3 c = mix(body, mir, clamp(fres * 0.92, 0.0, 0.94));',
  // cut strokes: thin light and dark lines lying along the swell
  '  float st = vnoise(p * vec2(0.22, 1.9) + vec2(uTime * 0.06, uTime * 0.40));',
  '  float stroke = smoothstep(0.69, 0.71, st) * (1.0 - smoothstep(0.75, 0.77, st));',
  '  float gap = step(0.42, vnoise(p * vec2(0.9, 0.5) + 11.0));',
  '  c = mix(c, mix(uInk, uDeep, 0.55), stroke * gap * 0.34 * (1.0 - far * 0.8));',
  '  float lt = vnoise(p * vec2(0.20, 2.1) - vec2(uTime * 0.05, uTime * 0.36) + 40.0);',
  '  float light = smoothstep(0.73, 0.75, lt) * (1.0 - smoothstep(0.78, 0.80, lt));',
  '  c = mix(c, mix(uLow, vec3(1.0), 0.35), light * gap * 0.42 * (1.0 - far * 0.7));',
  // the shore: three lines that walk up the sand
  '  float sh = depth * 6.0 - uTime * 0.30 + (s1 - 0.5) * 1.2;',
  '  float thin = fwidth(sh);',
  '  float foam = (1.0 - smoothstep(0.6, 1.7, abs(fract(sh) - 0.5) / max(thin, 1e-4))) * (1.0 - smoothstep(0.10, 0.42, depth)) * step(thin, 0.4);',
  '  float edge = 1.0 - smoothstep(0.7, 2.0, (depth - 0.015) / max(fwidth(depth), 1e-4));',
  '  c = mix(c, vec3(0.96, 0.97, 0.94) * mix(1.0, 0.62, uNight), clamp(foam * 0.6 + edge * 0.8, 0.0, 1.0));',
  // rings around legs, posts and beasts
  '  for (int i = 0; i < 16; i++) { if (i >= uRingN) break;',
  '    vec4 r = uRings[i]; float d = distance(p, r.xy);',
  '    if (d < r.z * 4.5) { float k = fract(d / (r.z * 0.9) - uTime * 0.55 + float(i) * 0.37);',
  '      float ln = smoothstep(0.80, 0.86, k) * (1.0 - smoothstep(0.94, 1.0, k)) * smoothstep(r.z * 4.5, r.z * 0.7, d) * step(r.z * 0.5, d) * r.w;',
  '      c = mix(c, mix(vec3(0.94, 0.96, 0.95), uLow, 0.3) * mix(1.0, 0.8, uNight), ln * 0.75);',
  // sea-fire: whatever moves in the dark water is drawn in cold sparks
  '      vec2 cell = floor(p * 5.5); float lit = step(0.90, hash21(cell + floor(uTime * 1.6 + hash21(cell) * 5.0)));',
  '      float spot = 1.0 - smoothstep(0.10, 0.26, length(fract(p * 5.5) - 0.5));',
  '      c += vec3(0.16, 0.62, 0.56) * lit * spot * uNight * r.w * (1.0 - smoothstep(r.z * 0.9, r.z * 3.6, d)); } }',
  // lamplight pooled on the water in flat steps
  '  for (int i = 0; i < 6; i++) { if (i >= uLampN) break;',
  '    vec4 l = uLamps[i]; float d = distance(p, l.xy) / l.z;',
  '    float pool = d < 0.36 ? 0.22 : (d < 0.66 ? 0.10 : (d < 0.95 ? 0.035 : 0.0));',
  '    c += vec3(1.0, 0.50, 0.14) * pool * l.w; }',
  // rain pits
  '  if (uRainK > 0.01) { vec2 rc = floor(p * 2.4); float rh = hash21(rc + floor(uTime * 5.0 + hash21(rc) * 7.0));',
  '    float rr = length(fract(p * 2.4) - 0.5); float rt = fract(uTime * 5.0 + hash21(rc) * 7.0);',
  '    float pit = step(1.0 - uRainK * 0.28, rh) * smoothstep(0.05, 0.0, abs(rr - rt * 0.40)) * (1.0 - rt) * (1.0 - smoothstep(14.0, 44.0, vView));',
  '    c = mix(c, mix(uLow, vec3(0.85, 0.90, 0.95), 0.6), pit * 0.7); }',
  '  float fog = 1.0 - exp(-uHaze * uHaze * vView * vView);',
  '  c = mix(c, uLow, fog * 0.92);',
  '  float a = smoothstep(0.01, 0.10, depth) * mix(0.86, 1.0, smoothstep(0.1, 0.8, depth));',
  '  gl_FragColor = vec4(c, a);',
  '}',
].join('\n');

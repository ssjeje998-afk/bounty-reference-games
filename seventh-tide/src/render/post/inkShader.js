// The printer's last pulls: the indigo keyline from depth, paper grain, the block's wood figure, and the paper margin.
import { NOISE_GLSL } from '../glsl/noise.js';

export const INK_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

export const INK_FRAG = [
  'precision highp float;',
  'varying vec2 vUv;',
  'uniform sampler2D uColor, uDepth; uniform vec2 uRes; uniform vec3 uInk; uniform float uNear, uFar, uLine, uMargin, uHurt, uCold;',
  NOISE_GLSL,
  'float inv(vec2 uv){ float z = texture2D(uDepth, uv).x; return (uNear + uFar - (z * 2.0 - 1.0) * (uFar - uNear)) / (2.0 * uNear * uFar); }',
  'vec3 toSRGB(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }',
  'void main(){',
  '  vec2 px = 1.0 / uRes;',
  '  float wob = (vnoise(gl_FragCoord.xy * 0.035) - 0.5) * 0.8;',
  '  vec2 uv = vUv + px * wob * 0.6;',
  '  vec3 c = texture2D(uColor, uv).rgb;',
  '  float w = uLine;',
  '  float i0 = inv(uv);',
  '  float il = inv(uv - vec2(px.x * w, 0.0)), ir = inv(uv + vec2(px.x * w, 0.0));',
  '  float iu = inv(uv + vec2(0.0, px.y * w)), id = inv(uv - vec2(0.0, px.y * w));',
  '  float bend = max(abs(il + ir - 2.0 * i0), abs(iu + id - 2.0 * i0));',
  '  float near_ = max(i0, max(max(il, ir), max(iu, id)));',
  '  float e = smoothstep(0.030, 0.085, bend / near_);',
  '  float reach = smoothstep(1.0 / 110.0, 1.0 / 26.0, near_);',
  '  c = mix(c, uInk, e * reach * 0.92);',
  '  c = toSRGB(c);',
  // wood figure and paper tooth
  '  vec2 g = gl_FragCoord.xy;',
  '  float fig = vnoise(vec2(g.x * 0.006, g.y * 0.21 + vnoise(g * vec2(0.004, 0.011)) * 14.0));',
  '  c *= 1.0 + (fig - 0.5) * 0.055;',
  '  float tooth = hash21(floor(g)) * 0.5 + vnoise(g * 0.5) * 0.5;',
  '  c += (tooth - 0.5) * 0.030;',
  // hurt and cold come in from the edges as flat stains
  '  vec2 ed = min(vUv, 1.0 - vUv) * uRes;',
  '  float edge = min(ed.x, ed.y) + (vnoise(g * 0.012) - 0.5) * 90.0;',
  '  c = mix(c, vec3(0.66, 0.14, 0.10), uHurt * 0.75 * (1.0 - smoothstep(40.0, 130.0, edge)));',
  '  c = mix(c, vec3(0.86, 0.93, 0.98), uCold * 0.55 * (1.0 - smoothstep(30.0, 120.0, edge)));',
  // the margin: bare paper round the pulled image, its edge a little uneven
  '  if (uMargin > 0.0) {',
  '    float m = min(ed.x, ed.y) + (vnoise(g * 0.06) - 0.5) * 2.2;',
  '    vec3 paper = vec3(0.925, 0.878, 0.765) + (tooth - 0.5) * 0.03;',
  '    float inkLine = 1.0 - smoothstep(0.6, 1.6, abs(m - uMargin - 1.0));',
  '    c = mix(c, vec3(0.09, 0.13, 0.25), inkLine * 0.85);',
  '    c = mix(paper, c, smoothstep(uMargin - 1.0, uMargin, m)); }',
  '  gl_FragColor = vec4(c, 1.0);',
  '}',
].join('\n');

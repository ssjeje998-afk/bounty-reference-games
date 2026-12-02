// The sky's ink: a bokashi gradient, long mist bands with rounded ends, a flat sun, a phased moon and stars.
import { NOISE_GLSL } from '../glsl/noise.js';
import { SKY_TONE_GLSL } from '../glsl/skyTone.js';
import { STORM_FRONT_GLSL } from './stormFront.js';
import { CLOUD_BASE_GLSL } from './cloudBase.js';

export const DOME_VERT = [
  'varying vec3 vDir;',
  'void main(){ vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz);',
  '  vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
].join('\n');

export const DOME_FRAG = [
  'precision highp float;',
  'varying vec3 vDir;',
  'uniform vec3 uTop, uMid, uLow, uSunDir, uMoonDir, uSunInk, uMoonInk;',
  'uniform float uNight, uFull, uTime, uCover, uFlash;',
  NOISE_GLSL,
  SKY_TONE_GLSL,
  STORM_FRONT_GLSL,
  CLOUD_BASE_GLSL,
  'void main(){',
  '  vec3 d = normalize(vDir);',
  '  float y = max(d.y, 0.0);',
  '  vec3 c = skyTone(y, uTop, uMid, uLow);',
  // a warm (or moon-pale) pool of light around the key
  '  float sd = max(dot(d, uSunDir), 0.0);',
  '  c = mix(c, mix(uLow, uSunInk, 0.45), pow(sd, 9.0) * 0.5 * (1.0 - uNight));',
  '  float md = max(dot(d, uMoonDir), 0.0);',
  '  c += uMoonInk * (pow(md, 40.0) * 0.16 + pow(md, 260.0) * 0.28) * uNight;',
  // stars: one in a cell, drawn flat
  '  vec2 sp = vec2(atan(d.x, d.z) * 46.0, d.y * 62.0);',
  '  vec2 sc = floor(sp); float sh = hash21(sc);',
  '  float star = step(0.91, sh) * (1.0 - smoothstep(0.05, 0.13, length(fract(sp) - 0.5)));',
  '  c += vec3(0.75, 0.85, 1.0) * star * uNight * smoothstep(0.08, 0.3, d.y) * (0.5 + 0.5 * sin(uTime * 1.3 + sh * 90.0)) * (1.0 - uCover * 0.8);',
  // the sun: one flat disc with a thin lighter ring
  '  float sun = acos(clamp(dot(d, uSunDir), -1.0, 1.0));',
  '  c = mix(c, uSunInk, (1.0 - smoothstep(0.066, 0.068, sun)) * (1.0 - uNight) * (1.0 - uCover * 0.55));',
  // the moon: flat disc, shadowed by its phase
  '  float moon = acos(clamp(dot(d, uMoonDir), -1.0, 1.0));',
  '  vec3 mr = normalize(cross(uMoonDir, vec3(0.0, 1.0, 0.0)));',
  '  vec3 mu = cross(mr, uMoonDir);',
  '  vec2 mp = vec2(dot(d, mr), dot(d, mu)) / 0.074;',
  '  float disc = 1.0 - smoothstep(0.97, 1.0, length(mp));',
  '  float limb = sqrt(max(0.0, 1.0 - mp.y * mp.y)) * mix(1.0, -1.0, uFull);',
  '  float lit = smoothstep(limb - 0.04, limb + 0.04, mp.x);',
  '  float mare = smoothstep(0.55, 0.62, fbm2(mp * 1.7 + 4.0));',
  '  vec3 moonC = mix(uMoonInk, uMoonInk * vec3(0.86, 0.84, 0.80), mare);',
  '  c = mix(c, mix(c * 1.10 + 0.012, moonC, lit), disc * uNight * (1.0 - uCover * 0.5));',
  // mist bands: long flat bars with rounded ends, as a printer would cut them
  '  float az = atan(d.x, d.z);',
  '  for (int i = 0; i < 5; i++) {',
  '    float fi = float(i);',
  '    float row = 0.07 + fi * 0.062 + 0.012 * sin(fi * 5.1);',
  '    float th = (0.010 + 0.011 * hash21(vec2(fi, 3.0))) * (1.0 + uCover * 1.3);',
  '    float n = vnoise(normalize(d.xz + 1e-5) * (2.4 + fi * 0.5) + vec2(fi * 13.0 + uTime * 0.004 * (1.0 + fi * 0.3), fi * 7.0));',
  '    float span = n - mix(0.56, 0.34, uCover);',
  '    float k = span / 0.085;',
  '    float half_ = th * sqrt(clamp(k * (2.0 - k), 0.0, 1.0)) * step(0.0, k);',
  '    half_ = k > 1.0 ? th : half_;',
  '    float inBand = 1.0 - smoothstep(half_ - 0.0012, half_ + 0.0012, abs(d.y - row));',
  '    vec3 bc = mix(mix(uLow, vec3(1.0, 0.97, 0.90), 0.35), mix(uMid, uTop, 0.25), clamp(fi * 0.2 + uNight * 0.5, 0.0, 1.0));',
  '    bc = mix(bc, uTop * 0.85, uCover * uCover * 0.9);',
  '      c = mix(c, bc, inBand * step(0.0005, half_) * 0.62);',
  '  }',
  '  c = cloudBase(c, d, az, uTop, uLow, smoothstep(0.62, 0.86, uCover), uNight, uTime);',
  '  c = stormFront(c, d, uTop, uLow, uNight, uTime);',
  '  c = mix(c, vec3(0.80, 0.88, 1.0), uFlash * (0.10 + 0.42 * (1.0 - smoothstep(0.0, 0.5, y))));',
  '  gl_FragColor = vec4(c, 1.0);',
  '}',
].join('\n');

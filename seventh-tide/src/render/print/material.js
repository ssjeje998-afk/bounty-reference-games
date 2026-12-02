// The one printed material: flat toon tones, vertex ink colours, a wet band near the waterline and optional sway.
import * as THREE from 'three';
import { toneRamp } from './gradient.js';

/** Uniforms shared by every printed surface; the frame loop writes them once. */
export const printUniforms = {
  uTime: { value: 0 },
  uWaterY: { value: -1.7 },
  uWind: { value: new THREE.Vector2(0.6, 0.2) },
  uRim: { value: new THREE.Color(0.2, 0.24, 0.36) },
};

const cache = new Map();

/**
 * printMaterial({ sway, glow, glowPower, side, flat, opacity }) -> a shared MeshToonMaterial reading vertex colours.
 * sway 0..1 bends vertices with the wind by their height above the object's base; glow is an emissive ink (hex).
 */
export function printMaterial(opts = {}) {
  const { sway = 0, glow = null, glowPower = 1, side = THREE.FrontSide, flat = false, opacity = 1 } = opts;
  const key = [sway, glow, glowPower, side, flat, opacity].join('|');
  const hit = cache.get(key);
  if (hit) return hit;
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toneRamp(), side });
  if (flat) m.flatShading = true;
  if (opacity < 1) { m.transparent = true; m.opacity = opacity; }
  if (glow !== null) { m.emissive = new THREE.Color(glow); m.emissiveIntensity = glowPower; }
  m.onBeforeCompile = (shader) => patch(shader, sway);
  m.customProgramCacheKey = () => 'print-' + (sway > 0 ? 'sway' : 'still');
  cache.set(key, m);
  return m;
}

const SWAY = [
  'vec4 wp0 = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);',
  '#ifdef USE_INSTANCING',
  'wp0 = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);',
  '#endif',
  'float bendH = max(0.0, position.y);',
  'float gust = sin(uTime * 1.7 + wp0.x * 0.35 + wp0.z * 0.27) * 0.6 + sin(uTime * 3.1 + wp0.x * 0.9) * 0.25 + 0.5;',
  'transformed.xz += uWind * uSway * gust * bendH * bendH * 0.12;',
].join('\n');

const WORLD_POS = [
  '#include <project_vertex>',
  'vec4 printWorld = vec4(transformed, 1.0);',
  '#ifdef USE_INSTANCING',
  'printWorld = instanceMatrix * printWorld;',
  '#endif',
  'vPrintPos = (modelMatrix * printWorld).xyz;',
].join('\n');

const FINISH = [
  'float wetBand = 1.0 - smoothstep(uWaterY + 0.02, uWaterY + 0.32, vPrintPos.y);',
  'outgoingLight *= mix(1.0, 0.62, clamp(wetBand, 0.0, 1.0));',
  'float facing = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);',
  'outgoingLight += uRim * step(facing, 0.30) * 0.55;',
  '#include <opaque_fragment>',
].join('\n');

function patch(shader, sway) {
  Object.assign(shader.uniforms, printUniforms, { uSway: { value: sway } });
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vPrintPos; uniform float uTime; uniform float uSway; uniform vec2 uWind;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (sway > 0 ? SWAY : ''))
    .replace('#include <project_vertex>', WORLD_POS);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vPrintPos; uniform float uWaterY; uniform vec3 uRim;')
    .replace('#include <opaque_fragment>', FINISH);
}

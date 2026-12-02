// The flats' mesh: one grid, finer near the bank, coloured by the flats shader.
import * as THREE from 'three';
import { groundAt, WORLD_HALF } from '../../world/terrain.js';
import { toneRamp } from '../print/gradient.js';
import { NOISE_GLSL } from '../glsl/noise.js';
import { FLATS_FRAG_COLOR, FLATS_FRAG_HEAD, FLATS_FRAG_OUT, FLATS_VERT_HEAD, FLATS_VERT_POS } from './flatsShader.js';

/** createFlats(shared uniforms) -> THREE.Mesh on layer 1 (left out of the mirror). */
export function createFlats(shared) {
  const n = 300;
  const geo = new THREE.PlaneGeometry(WORLD_HALF * 2, WORLD_HALF * 2, n, n);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, groundAt(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  const mat = new THREE.MeshToonMaterial({ gradientMap: toneRamp() });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', FLATS_VERT_HEAD).replace('#include <project_vertex>', FLATS_VERT_POS);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', FLATS_FRAG_HEAD)
      .replace('#include <color_fragment>', FLATS_FRAG_COLOR)
      .replace('#include <opaque_fragment>', FLATS_FRAG_OUT);
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.layers.set(1);
  return mesh;
}

const FAR_SEA = [
  'float r = length(vFar.xz);',
  'float edge = uSeaEdge + (fbm2(vFar.xz * 0.025) - 0.5) * 34.0 + sin(atan(vFar.x, vFar.z) * 9.0) * 5.0;',
  'vec3 bed = mix(uSand * 0.6, uLow, 0.35);',
  'float swell = step(0.62, fract((r + fbm2(vFar.xz * 0.05) * 14.0) * 0.045 - uTime * 0.05));',
  'vec3 sea = mix(mix(uDeep, uShallow, 0.45), uLow, 0.18 + 0.12 * swell);',
  'float foam = 1.0 - smoothstep(1.6, 3.2, abs(r - edge));',
  'foam = max(foam, 0.75 * (1.0 - smoothstep(0.8, 1.8, abs(r - edge - 11.0))));',
  'sea = mix(sea, uLow, 0.65 * smoothstep(edge + 40.0, edge + 420.0, r));',
  'diffuseColor.rgb = mix(mix(mix(bed, uLow, 0.45), sea, step(edge, r)), vec3(0.97, 0.96, 0.90), foam * 0.92);',
].join('\n');

/** The sea bed beyond the map, so the horizon never shows an edge, and the sea that waits out on it. */
export function createFarBed(shared) {
  const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uSand: shared.uSand, uLow: shared.uLow, uDeep: shared.uDeep, uShallow: shared.uShallow, uTime: shared.uTime, uSeaEdge: shared.uSeaEdge });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFar;').replace('#include <project_vertex>', '#include <project_vertex>\nvFar = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFar; uniform vec3 uSand, uLow, uDeep, uShallow; uniform float uTime, uSeaEdge;\n' + NOISE_GLSL).replace('#include <color_fragment>', FAR_SEA);
  };
  const mesh = new THREE.Mesh(new THREE.RingGeometry(WORLD_HALF * 0.98, 1400, 96, 1), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.95;
  mesh.layers.set(1);
  return mesh;
}

// The sea plane: it rises and falls with the tide and follows the camera.
import * as THREE from 'three';
import { WORLD_HALF } from '../../world/terrain.js';
import { SEA_FRAG, SEA_VERT } from './seaShader.js';

/** createSea(heightTexture, shared uniforms) -> { mesh, setRings(list), setLamps(list), uniforms } */
export function createSea(heights, shared) {
  const uniforms = {
    ...shared,
    uHeights: { value: heights }, uHalf: { value: WORLD_HALF },
    uRings: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, uRingN: { value: 0 },
    uLamps: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uLampN: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: SEA_VERT, fragmentShader: SEA_FRAG, transparent: true, depthWrite: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400, 1, 1), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.layers.set(1);
  mesh.renderOrder = 2;
  mesh.frustumCulled = false;
  const fill = (slot, count, list) => {
    const n = Math.min(uniforms[slot].value.length, list.length);
    for (let i = 0; i < n; i++) uniforms[slot].value[i].set(list[i].x, list[i].z, list[i].r, list[i].k);
    uniforms[count].value = n;
  };
  return { mesh, uniforms, setRings: (l) => fill('uRings', 'uRingN', l), setLamps: (l) => fill('uLamps', 'uLampN', l) };
}

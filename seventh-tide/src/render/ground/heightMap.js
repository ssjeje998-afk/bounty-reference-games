// The ground's heights as a texture, so shaders can ask how deep the water stands.
import * as THREE from 'three';
import { groundAt, WORLD_HALF } from '../../world/terrain.js';

export const HEIGHT_SIZE = 384;

/** heightMap() -> { texture (R16F, linear), sample(x, z) } built once from groundAt. */
export function heightMap() {
  const n = HEIGHT_SIZE;
  const raw = new Float32Array(n * n);
  const half = new Uint16Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * 2 * WORLD_HALF - WORLD_HALF;
      const z = ((j + 0.5) / n) * 2 * WORLD_HALF - WORLD_HALF;
      const y = groundAt(x, z);
      raw[j * n + i] = y;
      half[j * n + i] = THREE.DataUtils.toHalfFloat(y);
    }
  }
  const texture = new THREE.DataTexture(half, n, n, THREE.RedFormat, THREE.HalfFloatType);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return { texture, raw, size: n };
}

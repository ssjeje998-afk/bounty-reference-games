// A forked stroke of lightning, cut as one white zigzag, with the flash it throws on the sky.
import * as THREE from 'three';

/** createLightning() -> { group, strike(x, z, seed), update(dt) -> flash 0..1 } */
export function createLightning() {
  const mat = new THREE.MeshBasicMaterial({ color: '#fffbe6', fog: false, side: THREE.DoubleSide });
  const group = new THREE.Group();
  const bolt = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  bolt.frustumCulled = false;
  group.add(bolt);
  group.visible = false;
  let life = 0;
  function strike(x, z, seed) {
    const pos = [];
    let px = x, py = 120, pz = z, s = seed;
    const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const seg = (ax, ay, az, bx, by, bz, w) => pos.push(ax - w, ay, az, ax + w, ay, az, bx, by, bz);
    while (py > 0) {
      const nx = px + (rand() - 0.5) * 18, ny = py - 8 - rand() * 12, nz = pz + (rand() - 0.5) * 4;
      seg(px, py, pz, nx, ny, nz, 0.9);
      seg(nx + 0.6, ny + 3, nz, nx - 0.4, ny - 3, nz, 0.5);
      if (rand() > 0.72) seg(nx, ny, nz, nx + (rand() - 0.5) * 34, ny - 22, nz, 0.45);
      px = nx; py = ny; pz = nz;
    }
    bolt.geometry.dispose();
    bolt.geometry = new THREE.BufferGeometry();
    bolt.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    life = 0.42;
  }
  function update(dt) {
    life = Math.max(0, life - dt);
    group.visible = life > 0.12;
    return life > 0 ? Math.min(1, life / 0.42) * (Math.floor(life * 24) % 2 ? 0.55 : 1) : 0;
  }
  return { group, strike, update };
}

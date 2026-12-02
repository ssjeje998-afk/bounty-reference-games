// Where the lightning will fall: a pale ring that closes on the tile in the second before it does.
import * as THREE from 'three';
import { DECK_Y } from '../../build/grid.js';
import { groundAt } from '../../world/terrain.js';

/** createBoltMark(scene) -> { update(run) } */
export function createBoltMark(scene) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 28), new THREE.MeshBasicMaterial({ color: '#f4f7ff', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.renderOrder = 4;
  ring.layers.set(1);
  scene.add(ring);
  return {
    update(run) {
      const b = run.bolt;
      ring.visible = !!b;
      if (!b) return;
      const t = run.tiles[b.gx + ',' + b.gz];
      const y = t && t.deck ? DECK_Y[t.deck] : groundAt(b.x, b.z);
      ring.position.set(b.x, y + 0.12, b.z);
      ring.scale.setScalar(0.6 + 3.4 * Math.max(0, 1 - b.t / b.dur));
    },
  };
}

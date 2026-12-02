// Draw the gatherable things near the player; a thing taken empties or goes.
import * as THREE from 'three';
import { printMesh } from '../../render/print/mesh.js';
import { weld } from '../../render/print/weld.js';
import { printMaterial } from '../../render/print/material.js';
import { groundAt } from '../../world/terrain.js';
import { NODE_PARTS } from './kinds.js';

/** createNodeView() -> { group, update(run, time, hoverId) } */
export function createNodeView() {
  const group = new THREE.Group();
  const shapes = {};
  const live = new Map();
  const shape = (kind) => (shapes[kind] ||= weld((NODE_PARTS[kind] || NODE_PARTS.driftwood)()));
  function make(n) {
    const m = new THREE.Mesh(shape(n.kind), printMaterial({ side: THREE.DoubleSide }));
    m.castShadow = true;
    m.receiveShadow = true;
    m.position.set(n.x, groundAt(n.x, n.z) - 0.03, n.z);
    m.rotation.y = (n.x * 13 + n.z * 7) % 6.28;
    group.add(m);
    return m;
  }
  function update(run, time, hoverId) {
    const px = run.player.x, pz = run.player.z;
    for (const n of run.nodes) {
      const near = n.left > 0 && Math.hypot(n.x - px, n.z - pz) < 95;
      let m = live.get(n.id);
      if (!near) { if (m) m.visible = false; continue; }
      if (!m) { m = make(n); live.set(n.id, m); }
      m.visible = true;
      const s = 0.95 + Math.min(1, n.left / 4) * 0.35;
      m.scale.setScalar(n.id === hoverId ? s * (1.06 + Math.sin(time * 8) * 0.04) : s);
    }
  }
  return { group, update };
}
export { printMesh };

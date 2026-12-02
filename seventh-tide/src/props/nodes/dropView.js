// Things lying loose: a small turning bundle over each drop.
import * as THREE from 'three';
import { weld } from '../../render/print/weld.js';
import { printMaterial } from '../../render/print/material.js';
import { NODE_PARTS } from './kinds.js';
import { forget } from '../../render/shapes/forget.js';

/** createDropView() -> { group, update(run, time) } */
export function createDropView() {
  const group = new THREE.Group();
  const shapes = {};
  const live = new Map();
  function update(run, time) {
    const seen = new Set();
    for (const d of run.drops) {
      seen.add(d.id);
      let m = live.get(d.id);
      if (!m) {
        shapes[d.item] ||= weld((NODE_PARTS[d.item] || NODE_PARTS.tallow)());
        m = new THREE.Mesh(shapes[d.item], printMaterial({ side: THREE.DoubleSide }));
        m.scale.setScalar(0.55);
        group.add(m);
        live.set(d.id, m);
      }
      m.position.set(d.x, d.y + 0.25 + Math.sin(time * 3 + d.x) * 0.06, d.z);
      m.rotation.y = time * 1.6;
    }
    for (const [id, m] of live) if (!seen.has(id)) { forget(group, m); live.delete(id); }
  }
  return { group, update };
}

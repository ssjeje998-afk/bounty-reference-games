// Draw the hands from the run: one body for each, where it stands and what it is doing.
import * as THREE from 'three';
import { buildBody } from './body.js';
import { stand } from './stand.js';

const FAR = 150;

/** createHandsView(scene) -> { update(run, time, waterY), lamps, rings } */
export function createHandsView(scene) {
  const live = new Map();
  const v = { lamps: [], rings: [], update };
  const p = new THREE.Vector3();
  let last = null;

  function bodyOf(id) {
    let b = live.get(id);
    if (!b) {
      b = buildBody(id);
      scene.add(b.group);
      live.set(id, b);
    }
    return b;
  }

  function update(run, time, waterY) {
    const dt = last === null ? 0 : Math.max(0, Math.min(0.1, time - last));
    last = time;
    v.lamps.length = 0;
    v.rings.length = 0;
    for (const b of live.values()) b.group.visible = false;
    for (const h of run.hands || []) {
      const at = stand(h, run, time, waterY);
      if (Math.hypot(at.x - run.player.x, at.z - run.player.z) > FAR) continue;
      const b = bodyOf(h.id);
      b.group.visible = true;
      b.update(h, at, dt, time);
      if (at.wet) v.rings.push({ x: at.x, z: at.z, r: at.cask === null ? 0.42 : 0.62, k: 0.9 });
      if (b.wick && h.state === 'home' && h.post === 'light' && (h.pose === 'idle' || h.pose === 'walk' || h.pose === 'tend')) {
        b.wick.getWorldPosition(p);
        v.lamps.push({ x: p.x, y: p.y, z: p.z, r: 3.5, k: 0.4, ink: '#ffb257' });
      }
    }
  }
  return v;
}

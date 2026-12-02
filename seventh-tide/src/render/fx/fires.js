// A firepot's burning patch: a ring of low flames on deck, mud or water.
import * as THREE from 'three';
import { buildFlame } from '../../props/flame.js';
import { groundAt } from '../../world/terrain.js';
import { surfaceAt } from '../../build/deckHeight.js';
import { forget } from '../shapes/forget.js';

/** createFires(scene) -> { lamps, update(run, time, waterY) } */
export function createFires(scene) {
  const live = new Map();
  const api = { lamps: [], update };
  function make(f) {
    const g = new THREE.Group();
    const flames = [];
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39996, r = f.r * Math.sqrt((i + 0.4) / 9) * 0.85;
      const m = buildFlame(0.55 + (i % 3) * 0.18);
      m.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
      m.userData.halo.visible = i % 3 === 0;
      flames.push(m);
      g.add(m);
    }
    scene.add(g);
    return { g, flames };
  }
  function update(run, time, waterY) {
    api.lamps.length = 0;
    const seen = new Set();
    for (const f of run.fires || []) {
      seen.add(f);
      let v = live.get(f);
      if (!v) { v = make(f); live.set(f, v); }
      const s = surfaceAt(run, f.x, f.z);
      const y = Math.max(s.deck ? s.y : groundAt(f.x, f.z), waterY) + 0.05;
      v.g.position.set(f.x, y, f.z);
      v.g.scale.setScalar(Math.min(1, f.t / 0.8));
      v.flames.forEach((m, i) => m.userData.flicker(time + i));
      api.lamps.push({ x: f.x, y: y + 1, z: f.z, r: 6, k: 1 });
    }
    for (const [f, v] of live) if (!seen.has(f)) { forget(scene, v.g); live.delete(f); }
  }
  return api;
}

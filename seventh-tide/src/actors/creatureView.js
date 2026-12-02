// Draw every creature: build its model on arrival, place it, let the model animate itself.
import * as THREE from 'three';
import { MODELS } from '../creatures/models.js';
import { glow } from '../render/lights/glow.js';
import { groundAt } from '../world/terrain.js';
import { forget } from '../render/shapes/forget.js';

// The halo each kind's lit part throws: ink and size.
const HALO = { falselamp: ['#ffb04a', 3.0], undertow: ['#ffd24a', 4.2], tidebell: ['#e07fd0', 3.4], moonmoth: ['#cfe0ff', 2.4] };

/** The blow itself is one instant in the rules; the body holds it for a moment after. */
function shown(c) {
  const blow = c.mode === 'recover' && c.modeT < 0.42;
  if (!blow && !c.shell) return c;
  return { ...c, mode: blow ? 'strike' : c.mode, load: c.shell ? c.shell.piece : null };
}

/** createCreatureView(scene) -> { update(run, dt, time, env), lamps, rings, view(id) } */
export function createCreatureView(scene) {
  const live = new Map();
  const v = { lamps: [], rings: [], update, view: (id) => live.get(id) };
  function make(c) {
    const m = MODELS[c.kind]();
    m.halos = [];
    const eyes = m.root.userData.eyes || [];
    for (const e of eyes) {
      const [ink, size] = HALO[c.kind] || ['#ffd24a', 2.6];
      const h = glow(ink, size);
      e.add(h);
      m.halos.push(h);
    }
    m.eyes = eyes;
    scene.add(m.root);
    return m;
  }
  const p = new THREE.Vector3();
  function update(run, dt, time, env) {
    v.lamps.length = 0;
    v.rings.length = 0;
    const seen = new Set();
    for (const c of run.creatures) {
      seen.add(c.id);
      let m = live.get(c.id);
      if (!MODELS[c.kind]) continue;
      if (!m) { m = make(c); m.root.rotation.y = c.yaw; live.set(c.id, m); }
      m.root.position.set(c.x, c.y, c.z);
      let d = c.yaw - m.root.rotation.y;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      m.root.rotation.y += d * Math.min(1, dt * 7);
      env.groundY = groundAt(c.x, c.z);
      m.update(shown(c), dt, time, env);
      if (c.kind === 'falselamp' && m.eyes[0]) {
        m.eyes[0].getWorldPosition(p);
        v.lamps.push({ x: p.x, y: p.y, z: p.z, r: 6, k: 0.8, ink: run.gear && run.gear.lens ? '#e04a6a' : '#ffb04a' });
        for (const h of m.halos) h.material.uniforms.uInk.value.set(run.gear && run.gear.lens ? '#ff3f6f' : '#ffb04a');
      }
      if (c.kind === 'tidebell' && m.eyes[0]) {
        m.eyes[0].getWorldPosition(p);
        v.lamps.push({ x: p.x, y: p.y + 0.4, z: p.z, r: 4, k: 0.5, ink: '#e07fd0' });
      }
      if (env.waterY > c.y - 0.4 && c.kind !== 'plucker' && v.rings.length < 8) v.rings.push({ x: c.x, z: c.z, r: c.kind === 'undertow' ? 4 : c.kind === 'longshank' ? 0.6 : 0.9, k: 0.9 });
    }
    for (const [id, m] of live) if (!seen.has(id)) { forget(scene, m.root); live.delete(id); }
  }
  return v;
}

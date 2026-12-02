// Decoy floats: a cork ring with a candle under a paper shade, riding the flood.
import * as THREE from 'three';
import { ring } from '../shapes/solid.js';
import { place } from '../shapes/place.js';
import { paint } from '../print/paint.js';
import { printMesh } from '../print/mesh.js';
import { glow } from '../lights/glow.js';
import { forget } from '../shapes/forget.js';

function build() {
  const g = new THREE.Group();
  g.add(printMesh([paint(place(ring(0.34, 0.12, 7, 14), { turn: [Math.PI / 2, 0, 0] }), '#c98a4a')]));
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.44, 8), new THREE.MeshBasicMaterial({ color: '#ffd98a' }));
  shade.position.y = 0.3;
  const halo = glow('#ff9a35', 2.2);
  halo.position.y = 0.35;
  g.add(shade, halo);
  return g;
}

/** createFloats(scene) -> { lamps, update(run, time, waterY) } */
export function createFloats(scene) {
  const live = new Map();
  const api = { lamps: [], update };
  function update(run, time, waterY) {
    api.lamps.length = 0;
    const seen = new Set();
    for (const f of run.floats || []) {
      seen.add(f.id);
      let m = live.get(f.id);
      if (!m) { m = build(); scene.add(m); live.set(f.id, m); }
      m.position.set(f.x, waterY + 0.06 + Math.sin(time * 1.8 + f.x) * 0.05, f.z);
      api.lamps.push({ x: f.x, y: waterY + 0.6, z: f.z, r: 5, k: 0.7 });
    }
    for (const [id, m] of live) if (!seen.has(id)) { forget(scene, m); live.delete(id); }
  }
  return api;
}

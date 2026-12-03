// Rooftop company: pigeons bobbing on the parapet and the chimney stack, bees and a butterfly working the
// flowering cells by day, and the café's ginger cat asleep on the roof hatch.
import * as THREE from 'three';
import { ROOF, PROPS, BEDS, cellPos } from '../sim/layout.js';
import { mat } from './palette.js';

const BALL = new THREE.SphereGeometry(1, 10, 8);
function blob(parent, m, sx, sy, sz, x, y, z) {
  const o = new THREE.Mesh(BALL, m);
  o.scale.set(sx, sy, sz); o.position.set(x, y, z);
  o.castShadow = true;
  parent.add(o);
  return o;
}
const group = (scene, x, y, z, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; };

function pigeon(scene, x, y, z, ry) {
  const g = group(scene, x, y, z, ry), grey = mat(0x8e97a8), dark = mat(0x5d6474), head = group(g, 0, 0.17, 0.09, 0);
  blob(g, grey, 0.08, 0.075, 0.13, 0, 0.09, 0);
  blob(g, dark, 0.05, 0.02, 0.09, 0, 0.1, -0.15).rotation.x = -0.3;
  for (const s of [-1, 1]) { blob(g, dark, 0.02, 0.05, 0.1, s * 0.075, 0.1, -0.01); blob(head, mat(0xe0702e), 0.008, 0.008, 0.008, s * 0.033, 0.035, 0.04); }
  blob(head, mat(0x5f8f80, { metalness: 0.3, roughness: 0.4 }), 0.05, 0.05, 0.05, 0, -0.03, 0);
  blob(head, grey, 0.042, 0.042, 0.045, 0, 0.02, 0.02);
  blob(head, mat(0xe8c48a), 0.012, 0.01, 0.03, 0, 0.015, 0.065);
  return { g, head, phase: Math.random() * 10 };
}

function insect(scene, body, wing, size) {
  const g = group(scene, 0, -9, 0, 0);
  blob(g, body, size, size * 0.8, size * 1.4, 0, 0, 0);
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(size * 2.6, size * 2).rotateX(-Math.PI / 2).translate(s * size * 1.3, 0, 0), wing);
    g.add(w);
    return w;
  });
  return { g, wings };
}

/** Builds the critters; update(dt, hour, weather) animates them. setBlooms(points) moves the insects' flowers. */
export function createCritters(scene) {
  const top = ROOF.parapet + 0.09, st = PROPS.stack;
  const pigeons = [[3.2, top, ROOF.minZ + 0.15, 0.4], [3.75, top, ROOF.minZ + 0.15, -0.5], [ROOF.maxX - 0.15, top, -1.6, -1.2], [st.x + 0.3, st.h + 0.12, st.z + 0.2, 0.3]]
    .map((a) => pigeon(scene, ...a));

  // Ginger cat curled up asleep on the hatch.
  const cat = group(scene, PROPS.hatch.x + 0.1, 0.35, PROPS.hatch.z, 0.6), fur = mat(0xd9893e);
  const belly = blob(cat, fur, 0.24, 0.12, 0.17, 0, 0.1, 0);
  blob(cat, fur, 0.1, 0.085, 0.09, 0.17, 0.09, 0.1);
  blob(cat, mat(0xf2d2a8), 0.05, 0.04, 0.04, 0.24, 0.07, 0.15);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 4), fur);
    ear.position.set(0.17 + s * 0.04, 0.18, 0.1 - s * 0.02);
    cat.add(ear);
  }
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 14, Math.PI * 1.1).rotateX(Math.PI / 2), fur);
  tail.position.set(0, 0.04, 0.02);
  tail.rotation.y = 2.2;
  cat.add(tail);

  const wingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
  const bees = [0, 1, 2, 3].map(() => insect(scene, mat(0xf2b81e), wingMat, 0.03));
  const fly = insect(scene, mat(0x3a2a22), mat(0xf59a2a, { side: THREE.DoubleSide }), 0.035);
  const byId = Object.fromEntries(BEDS.map((b) => [b.id, b])), aim = new THREE.Vector3();
  let blooms = [['B2', 2], ['A2', 5], ['B3', 1], ['A3', 6]].map(([id, c]) => { const p = cellPos(byId[id], c); return new THREE.Vector3(p.x, p.y + 0.7, p.z); });
  let time = 0;
  fly.g.position.copy(blooms[0]);
  const flap = (w, a) => w.forEach((m, j) => (m.rotation.z = (j ? -a : a)));

  return {
    setBlooms(points) { if (points?.length) blooms = points; },
    update(dt, hour = 10, weather = 'sun') {
      time += dt;
      for (const p of pigeons) {
        const k = (time + p.phase) % 6;
        p.head.position.z = 0.09 + (k < 0.6 ? Math.sin(k * 10) * 0.025 : 0);
        p.head.rotation.x = k > 3 && k < 3.5 ? 0.9 : 0;
        p.g.rotation.y += Math.sin(time * 0.3 + p.phase) * dt * 0.1;
      }
      belly.scale.y = 0.12 + Math.sin(time * 1.6) * 0.006;
      const out = hour > 7 && hour < 19.5 && weather !== 'rain' && weather !== 'storm';
      bees.forEach((b, i) => {
        const c = blooms[i % blooms.length], a = time * (1.4 + i * 0.2) + i * 2;
        b.g.visible = out;
        b.g.position.set(c.x + Math.sin(a) * 0.35, c.y + Math.sin(a * 2.3) * 0.12, c.z + Math.sin(a * 2) * 0.2);
        b.g.rotation.y = Math.atan2(Math.cos(a) * 0.35, Math.cos(a * 2) * 0.4);
        flap(b.wings, Math.sin(time * 60) * 0.6);
      });
      const c = blooms[Math.floor(time / 7) % blooms.length], a = time * 0.9;
      fly.g.visible = out;
      fly.g.position.lerp(aim.set(c.x + Math.sin(a) * 0.5, c.y + 0.35 + Math.sin(a * 1.7) * 0.2, c.z + Math.cos(a * 1.3) * 0.4), Math.min(1, dt * 1.5));
      fly.g.rotation.y = a;
      flap(fly.wings, 0.2 + Math.abs(Math.sin(time * 9)) * 1.1);
    },
  };
}

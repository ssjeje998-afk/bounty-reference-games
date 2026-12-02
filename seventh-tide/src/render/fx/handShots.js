// What a hand has in the air: a sling stone on a long warm streak back toward the hand, or Dunn's net opening as it flies.
import * as THREE from 'three';
import { ball, ring } from '../shapes/solid.js';
import { tube } from '../shapes/tube.js';
import { place } from '../shapes/place.js';
import { paint } from '../print/paint.js';
import { printMesh } from '../print/mesh.js';

const FIST = 1.6;
// The rules count the throw from the start of the swing; for this much of it the shot is still in the hand.
const IN_HAND = 0.32;
// The streak: how much of the flight it covers, in how many lengths, and its half width at the stone.
const TRAIL = 0.85;
const LENGTHS = 14;
const WIDE = 0.06;
const COLD = new THREE.Color('#ff5a14');
const HOT = new THREE.Color('#ffc861');
// The sea is drawn second and writes its depth, so a streak drawn before it is painted out.
const OVER_SEA = 5;

/** A stone, and two crossed ribbons laid along the way it came; userData.lay(point(t) -> Vector3, t) bends them. */
function buildStone() {
  const g = new THREE.Group();
  const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshBasicMaterial({ color: '#ffb85c', fog: false }));
  const n = LENGTHS + 1;
  const pos = new THREE.BufferAttribute(new Float32Array(n * 12), 3);
  const col = new Float32Array(n * 16);
  const idx = [];
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    c.lerpColors(COLD, HOT, i / LENGTHS);
    for (let k = 0; k < 4; k++) col.set([c.r, c.g, c.b, 0.95 * (i / LENGTHS) ** 0.8], (i * 4 + k) * 4);
    if (i < LENGTHS) for (const k of [0, 2]) { const a = i * 4 + k; idx.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', pos);
  geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  geo.setIndex(idx);
  const streak = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  streak.frustumCulled = false;
  streak.renderOrder = OVER_SEA;
  g.add(stone, streak);
  const p = new THREE.Vector3();
  g.userData.lay = (point, t) => {
    point(t, stone.position);
    const from = Math.max(0, t - TRAIL);
    const ahead = point(Math.min(1, t + 0.02), p);
    const dx = ahead.x - stone.position.x, dz = ahead.z - stone.position.z;
    const len = Math.hypot(dx, dz) || 1;
    for (let i = 0; i < n; i++) {
      const k = i / LENGTHS;
      point(from + (t - from) * k, p);
      const w = 0.02 + WIDE * k;
      pos.setXYZ(i * 4, p.x, p.y - w, p.z);
      pos.setXYZ(i * 4 + 1, p.x, p.y + w, p.z);
      pos.setXYZ(i * 4 + 2, p.x - (dz / len) * w, p.y, p.z + (dx / len) * w);
      pos.setXYZ(i * 4 + 3, p.x + (dz / len) * w, p.y, p.z - (dx / len) * w);
    }
    pos.needsUpdate = true;
  };
  return g;
}

/** A net of one metre's radius lying flat, its leads hanging a little below. */
function buildNet() {
  const parts = [0.28, 0.52, 0.76, 1].map((r) => paint(place(ring(r, 0.016, 4, 18), { turn: [Math.PI / 2, 0, 0], at: [0, 0.3 - r * 0.3, 0] }), '#f0e2b4'));
  for (let i = 0; i < 12; i++) {
    const x = Math.sin((i / 12) * Math.PI * 2), z = Math.cos((i / 12) * Math.PI * 2);
    parts.push(paint(tube([[0, 0.34, 0], [x * 0.5, 0.15, z * 0.5], [x, 0, z]], 0.014, { seg: 4, sides: 4 }), '#f0e2b4'));
    parts.push(paint(place(ball(0.05, 0), { at: [x, -0.03, z] }), i % 3 ? '#59627a' : '#e8953a'));
  }
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}

/** createHandShots(scene) -> { update(run) } ; hand.aim = { x, y, z: where it will land, t: 0..1 of the throw, net } */
export function createHandShots(scene) {
  const live = new Map();
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const lob = (h, t, out) => out.set(h.x + (h.aim.x - h.x) * t, h.y + FIST + (h.aim.y - h.y - FIST) * t + Math.sin(t * Math.PI) * (h.aim.net ? 1.5 : 0.5), h.z + (h.aim.z - h.z) * t);

  function shot(key, net) {
    if (!live.has(key)) {
      const g = net ? buildNet() : buildStone();
      scene.add(g);
      live.set(key, g);
    }
    return live.get(key);
  }

  function spread(g, h, t) {
    lob(h, Math.max(0, t - 0.03), a);
    lob(h, Math.min(1, t + 0.03), b);
    lob(h, t, g.position);
    const open = 0.25 + Math.min(1, t * 1.5) * 1.3;
    g.scale.set(open, 1 + (1 - t) * 1.2, open);
    g.rotation.set((1 - t) * 0.6, Math.atan2(b.x - a.x, b.z - a.z) + t * 3.2, 0, 'YXZ');
  }

  return {
    update(run) {
      for (const g of live.values()) g.visible = false;
      for (const h of run.hands || []) {
        if (!h.aim || h.aim.t < IN_HAND) continue;
        const t = Math.min(1, (h.aim.t - IN_HAND) / (1 - IN_HAND));
        const g = shot(h.id + (h.aim.net ? ':net' : ':stone'), !!h.aim.net);
        g.visible = true;
        if (h.aim.net) spread(g, h, t);
        else g.userData.lay((k, out) => lob(h, k, out), t);
      }
    },
  };
}

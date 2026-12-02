// The Hollin Light: a tarred tripod mast, a railed lantern room and the great fire in it.
import * as THREE from 'three';
import { box, cone, lathe, post, ring } from '../render/shapes/solid.js';
import { sheet } from '../render/shapes/sheet.js';
import { tube } from '../render/shapes/tube.js';
import { place } from '../render/shapes/place.js';
import { paint, stripe } from '../render/print/paint.js';
import { printMesh } from '../render/print/mesh.js';
import { glow } from '../render/lights/glow.js';
import { buildFlame } from './flame.js';
import { PROP, WOOD } from './inks.js';

/** Origin on the deck it stands on. userData.setLit(lit, time, power). */
export function buildHollinLight() {
  const g = new THREE.Group();
  const parts = [];
  const H = 5.0;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const fx = Math.sin(a) * 0.95, fz = Math.cos(a) * 0.95, tx = Math.sin(a) * 0.5, tz = Math.cos(a) * 0.5;
    const leg = paint(tube([[fx, -0.1, fz], [tx, H, tz]], [0.12, 0.09], { seg: 6, sides: 7 }), '#3b3340', '#6b4c34');
    parts.push(stripe(leg, '#e9dfc6', (x, y) => y > H * 0.46 && y < H * 0.62));
    const b = a + Math.PI / 2;
    for (const [y0, y1] of [[0.4, 1.9], [2.0, 3.4], [3.5, 4.7]]) {
      const k0 = 0.95 - 0.45 * (y0 / H), k1 = 0.95 - 0.45 * (y1 / H);
      parts.push(paint(tube([[Math.sin(a) * k0, y0, Math.cos(a) * k0], [Math.sin(b) * k1, y1, Math.cos(b) * k1]], 0.04, { seg: 2, sides: 5 }), PROP.post));
    }
  }
  parts.push(paint(place(lathe([[0.0, 0], [0.86, 0.0], [0.95, 0.14], [0.8, 0.2], [0, 0.2]], 8), { at: [0, H - 0.05, 0] }), WOOD[1]));
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    parts.push(paint(place(post(0.025, 0.025, 0.5, 5), { at: [Math.sin(a) * 0.86, H + 0.38, Math.cos(a) * 0.86] }), PROP.post));
    parts.push(paint(place(box(0.05, 1.25, 0.05), { at: [Math.sin(a) * 0.5, H + 0.8, Math.cos(a) * 0.5] }), PROP.iron));
  }
  parts.push(paint(place(ring(0.86, 0.03, 5, 16), { turn: [Math.PI / 2, 0, 0], at: [0, H + 0.62, 0] }), PROP.post));
  parts.push(paint(place(lathe([[0.78, 0], [0.5, 0.3], [0.2, 0.62], [0.06, 0.8], [0.04, 1.1], [0, 1.1]], 8), { at: [0, H + 1.42, 0] }), '#8c2f24', PROP.cloth));
  parts.push(paint(place(cone(0.1, 0.2, 6), { at: [0, H + 2.6, 0] }), PROP.bronze));
  for (let y = 0.3; y < H; y += 0.36) parts.push(paint(place(box(0.42, 0.04, 0.05), { at: [0, y, 0.86 - 0.42 * (y / H)] }), WOOD[2]));
  parts.push(paint(tube([[-0.2, 0, 0.92], [-0.2, H, 0.42]], 0.03, { seg: 3, sides: 5 }), PROP.post), paint(tube([[0.2, 0, 0.92], [0.2, H, 0.42]], 0.03, { seg: 3, sides: 5 }), PROP.post));
  g.add(printMesh(parts, { side: THREE.DoubleSide }));
  const flag = printMesh([paint(sheet([[0, 0], [1.1, -0.12], [0.8, -0.24], [1.1, -0.42], [0, -0.4]], 0.02), PROP.cloth)], { side: THREE.DoubleSide });
  flag.position.set(0, H + 2.55, 0);
  g.add(flag);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.15, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#ffdf8f', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.y = H + 0.8;
  const flame = buildFlame(0.85);
  flame.position.y = H + 0.3;
  const halo = glow('#ffa83e', 9);
  halo.position.y = H + 0.85;
  g.add(glass, flame, halo);
  g.userData = {
    top: H + 0.85, flag,
    setLit(lit, time, power = 1) {
      flame.visible = lit;
      halo.visible = lit;
      glass.material.color.set(lit ? '#ffdf8f' : '#5a6a88');
      glass.material.opacity = lit ? 0.6 : 0.35;
      if (lit) flame.userData.flicker(time);
      halo.material.uniforms.uK.value = power * (0.92 + Math.sin(time * 5) * 0.05);
      flag.rotation.y = -0.5 + Math.sin(time * 2.6) * 0.18;
    },
  };
  return g;
}

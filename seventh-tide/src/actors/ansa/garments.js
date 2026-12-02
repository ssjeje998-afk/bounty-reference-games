// What she wears shows on her: the reed mantle, the cork vest, the gloves, the shield on her arm, the eel boots.
import * as THREE from 'three';
import { drape, sheet } from '../../render/shapes/sheet.js';
import { ball, box, lathe, post, ring } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { SLOTS_WORN, wornIn } from '../../inventory/wear.js';

/** buildGarments(joints) -> { show(run) } : every garment built once and hung on its joint, shown when worn. */
export function buildGarments(J) {
  const mantle = printMesh([0, 1, 2].map((i) => paint(place(drape(0.62 + i * 0.12, 0.34, { flare: 0.5, bend: 5.6, cols: 22, rows: 2, wave: 0.05 }), { at: [0, 0.1 - i * 0.16, 0] }), '#8a7a34', '#cdbb62')), { side: THREE.DoubleSide });
  mantle.position.set(0, 1.42, 0);
  J.upper.add(mantle);
  const vest = printMesh([paint(place(lathe([[0.29, 0.98], [0.33, 1.1], [0.31, 1.34], [0.24, 1.42]], 12), { scale: [1, 1, 0.85] }), '#a8703a', '#dba45c'), ...[0, 1, 2, 3, 4].map((i) => paint(place(post(0.07, 0.07, 0.34, 7), { at: [Math.sin(-0.9 + i * 0.45) * 0.31, 1.18, Math.cos(-0.9 + i * 0.45) * 0.27] }), '#c48a4c', '#e6b878'))], { side: THREE.DoubleSide });
  J.upper.add(vest);
  const gloves = [J.armL, J.armR].map((a) => { const m = printMesh([paint(place(ball(0.085, 1), { at: [0, -0.29, 0.03] }), '#3d4a6e'), paint(place(post(0.075, 0.09, 0.12, 8), { at: [0, -0.2, 0.02] }), '#55628a')]); a.userData.elbow.add(m); return m; });
  const shield = printMesh([stripe(paint(place(lathe([[0, 0.12], [0.2, 0.1], [0.44, 0.02], [0.46, -0.02], [0, 0.02]], 14), { turn: [Math.PI / 2, 0, 0] }), '#b08066', '#f0dcc0'), '#7d4a34', (x, y) => Math.sin(Math.atan2(x, y) * 9) > 0.75), paint(place(ring(0.45, 0.035, 5, 18), {}), '#5d4836')], { side: THREE.DoubleSide });
  shield.position.set(0.02, -0.16, 0.14);
  J.armL.userData.elbow.add(shield);
  const boots = [J.legL, J.legR].map((l) => { const m = printMesh([paint(place(post(0.125, 0.12, 0.42, 9), { at: [0, -0.16, 0] }), '#1d3a4a', '#4f8a8a'), paint(place(box(0.17, 0.13, 0.34), { at: [0, -0.38, 0.06] }), '#1d3a4a')]); l.userData.knee.add(m); return m; });
  const all = { mantle: [mantle], corkvest: [vest], gloves, shield: [shield], eelboots: boots };
  return {
    show(run) {
      const worn = new Set(run.wear ? SLOTS_WORN.map((s) => wornIn(run, s)).filter(Boolean) : []);
      for (const [id, list] of Object.entries(all)) for (const m of list) m.visible = worn.has(id);
      return worn;
    },
  };
}

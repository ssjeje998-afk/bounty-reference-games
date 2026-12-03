// The roof of No. 9 Weaver Row: felt deck, timber walkways, brick parapet, chimney stack, rain butts, hatch,
// potting bench and harvest crate, string lights, deckchair, cold frame and ornamental pot plants.
import * as THREE from 'three';
import { ROOF, PROPS } from '../sim/layout.js';
import { C, mat, block, drum, rand, brickTexture, facadeTexture, woodTexture, speckleTexture } from './palette.js';

const BALL = new THREE.SphereGeometry(1, 10, 8), LEAF = new THREE.IcosahedronGeometry(1, 0);
function blob(g, geo, m, r, x, y, z) {
  const o = new THREE.Mesh(geo, m);
  o.scale.setScalar(r); o.position.set(x, y, z); o.rotation.set(x, z, y);
  o.castShadow = true;
  g.add(o);
  return o;
}

/** Builds every fixed thing on the roof and returns its group. */
export function buildRooftop(scene) {
  const g = new THREE.Group();
  scene.add(g);
  const { minX, maxX, minZ, maxZ, parapet: ph } = ROOF, W = maxX - minX, D = maxZ - minZ, wood = woodTexture();
  const timber = mat(0xffffff, { map: wood }), cream = mat(C.cream), terracotta = mat(C.terracotta), legs = mat(0x8a6240);
  const brass = mat(C.brass, { metalness: 0.7, roughness: 0.35 }), iron = mat(C.iron, { roughness: 0.5, metalness: 0.4 });

  // Deck (rain slicks it via scene.userData.deck), the house below and the street.
  const deck = (scene.userData.deck = new THREE.MeshStandardMaterial({ color: C.deck, map: speckleTexture(600, true, 5, 3, 0.3), roughness: 0.9 }));
  block(g, deck, W, 0.3, D, 0, -0.3, 0).castShadow = false;
  block(g, mat(0xc77a5c, { map: facadeTexture(6, 5) }), W + 0.2, 14, D + 0.2, 0, -14.3, 0);
  block(g, cream, W + 0.5, 0.22, D + 0.5, 0, -0.55, 0);
  block(g, mat(0x77706a), 80, 0.1, 80, 0, -14.4, 0);

  // Weathered walkway boards with staggered joints, one instanced mesh.
  const boards = [];
  const walk = (x0, x1, z0, z1, n, alongX) => {
    const len = alongX ? x1 - x0 : z1 - z0, wid = (alongX ? z1 - z0 : x1 - x0) / n;
    for (let i = 0; i < n; i++) for (let a = -((i * 0.83) % 2.4); a < len; a += 2.4) {
      const s0 = Math.max(a, 0), s1 = Math.min(a + 2.4, len), mid = (s0 + s1) / 2, across = (i + 0.5) * wid, l = s1 - s0 - 0.03;
      boards.push(alongX ? [x0 + mid, z0 + across, l, wid - 0.035] : [x0 + across, z0 + mid, wid - 0.035, l]);
    }
  };
  walk(minX + 0.4, maxX - 0.4, -0.8, 0.85, 5, true);
  walk(minX + 0.4, maxX - 0.4, 2.5, 3.45, 3, true);
  for (const x of [-2.15, 2.15]) { walk(x - 0.45, x + 0.45, minZ + 0.4, -0.8, 3, false); walk(x - 0.45, x + 0.45, 0.85, 2.5, 3, false); }
  const plank = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.045, 1).translate(0, 0.0225, 0), timber, boards.length);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  boards.forEach(([x, z, sx, sz], i) => {
    plank.setMatrixAt(i, m4.makeScale(sx, 1, sz).setPosition(x, 0, z));
    plank.setColorAt(i, col.setHex(0xb7a487).multiplyScalar(0.86 + rand() * 0.2));
  });
  plank.receiveShadow = true;
  g.add(plank);

  // Brick parapet with cream coping.
  const wall = (len) => mat(0xffffff, { map: brickTexture(len / 1.15, ph / 0.55) }), t = 0.3;
  for (const z of [minZ + t / 2, maxZ - t / 2]) { block(g, wall(W), W, ph, t, 0, 0, z); block(g, cream, W + 0.08, 0.09, t + 0.12, 0, ph, z); }
  for (const x of [minX + t / 2, maxX - t / 2]) { block(g, wall(D), t, ph, D - 2 * t, x, 0, 0); block(g, cream, t + 0.12, 0.09, D - 0.2, x, ph, 0); }

  // Working chimney stack with three pots.
  const st = PROPS.stack;
  block(g, mat(0xffffff, { map: brickTexture(st.w / 0.9, st.h / 0.6) }), st.w, st.h, st.d, st.x, 0, st.z);
  block(g, cream, st.w + 0.12, 0.12, st.d + 0.12, st.x, st.h, st.z);
  [-0.42, 0, 0.42].forEach((dx, i) => drum(g, terracotta, 0.11, 0.42 + i * 0.07, st.x + dx, st.h + 0.12, st.z));

  // Twin rain butts with bands, taps and a downpipe along the west parapet.
  const butt = mat(C.green, { roughness: 0.6 }), band = mat(0x2a473a, { roughness: 0.5 });
  for (const b of [PROPS.tank, PROPS.tank2]) {
    drum(g, butt, b.r, b.h, b.x, 0, b.z);
    for (const y of [0.18, b.h - 0.22]) drum(g, band, b.r + 0.015, 0.05, b.x, y, b.z);
    drum(g, band, b.r + 0.03, 0.05, b.x, b.h, b.z);
    drum(g, brass, 0.03, 0.14, b.x + b.r, 0.22, b.z).rotation.z = Math.PI / 2;
    drum(g, iron, 0.045, 1.9 - b.h, b.x - 0.2, b.h, b.z);
  }
  drum(g, iron, 0.05, 2.9, PROPS.tank.x - 0.2, 1.9, -5.25).rotation.x = Math.PI / 2;
  drum(g, iron, 0.05, 1.9 - ph, PROPS.tank.x - 0.2, ph, -5.2);

  // Roof hatch down to Café Ondine.
  const h = PROPS.hatch;
  block(g, mat(0x7a5a40), h.w, 0.28, h.d, h.x, 0, h.z);
  block(g, mat(0x4f7d63, { roughness: 0.7 }), h.w + 0.1, 0.07, h.d + 0.1, h.x, 0.28, h.z);
  block(g, brass, 0.2, 0.04, 0.04, h.x, 0.35, h.z + h.d / 2 - 0.05);

  // Potting bench with seed tins, pots and a seed tray; the harvest crate beside it.
  const bn = PROPS.bench;
  block(g, timber, bn.w, 0.06, bn.d, bn.x, 0.84, bn.z);
  block(g, timber, bn.w - 0.1, 0.04, bn.d - 0.1, bn.x, 0.26, bn.z);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(g, legs, 0.07, 0.84, 0.07, bn.x + sx * (bn.w / 2 - 0.06), 0, bn.z + sz * (bn.d / 2 - 0.06));
  [0xc8443a, 0x3f6fb0, 0xe3a73a, 0x6f9a55].forEach((c, i) => {
    drum(g, mat(c, { roughness: 0.45, metalness: 0.3 }), 0.07, 0.17, bn.x - 0.6 + i * 0.17, 0.9, bn.z - 0.15);
    drum(g, cream, 0.072, 0.025, bn.x - 0.6 + i * 0.17, 1.07, bn.z - 0.15);
  });
  for (let i = 0; i < 3; i++) drum(g, terracotta, 0.1, 0.15, bn.x + 0.45, 0.9 + i * 0.06, bn.z + 0.1);
  block(g, mat(0x2d2a28), 0.5, 0.06, 0.32, bn.x + 0.05, 0.9, bn.z + 0.12);
  block(g, mat(0xb98a58, { map: wood }), 0.6, 0.3, 0.42, bn.x + 0.2, 0, bn.z + 0.85);
  [0xd8402e, 0xd8402e, 0xe07a2a, 0x8a3a7a, 0xd8402e, 0xe9c43a].forEach((c, i) =>
    blob(g, BALL, mat(c, { roughness: 0.45 }), 0.065, bn.x + 0.2 + ((i % 3) - 1) * 0.17, 0.33, bn.z + 0.85 + (i < 3 ? -0.08 : 0.08)));

  // String lights on timber posts along the north and east parapets.
  const posts = [[minX + 0.35, minZ + 0.35], [0.6, minZ + 0.35], [maxX - 0.35, minZ + 0.35], [maxX - 0.35, 0.3], [maxX - 0.35, maxZ - 0.35]];
  const wire = [];
  posts.forEach(([x, z], i) => {
    block(g, legs, 0.08, 2.5, 0.08, x, 0, z);
    const [px, pz] = posts[i - 1] ?? [], n = Math.round(Math.hypot(x - px, z - pz) / 0.45);
    for (let k = 0; i && k <= n; k++) wire.push(new THREE.Vector3(px + ((x - px) * k) / n, 2.45 - Math.sin((k / n) * Math.PI) * 0.45, pz + ((z - pz) * k) / n));
  });
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wire), new THREE.LineBasicMaterial({ color: 0x2a2622 })));
  const bulb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0b8 }), wire.length);
  wire.forEach((p, i) => bulb.setMatrixAt(i, m4.makeTranslation(p.x, p.y - 0.07, p.z)));
  g.add(bulb);

  // Seedling crate and a stack of crates on the west side.
  block(g, mat(0xa87c50, { map: wood }), 0.8, 0.22, 0.5, -7.5, 0, 0.75);
  for (let i = 0; i < 6; i++) blob(g, LEAF, mat(0x6fa64a, { flatShading: true }), 0.07, -7.75 + (i % 3) * 0.25, 0.26, 0.63 + (i > 2) * 0.24);
  block(g, mat(0xa87c50, { map: wood }), 0.55, 0.32, 0.4, -7.55, 0, -1.35);
  block(g, mat(0xb98a58, { map: wood }), 0.55, 0.32, 0.4, -7.5, 0.32, -1.3, 0.2);

  // Ornamental pot plants softening the edges: geraniums, lavender and lollipop bay trees.
  const leaf = mat(0x4f8a3a, { flatShading: true }), bay = mat(0x3c6b36, { flatShading: true }), sage = mat(0x8aa37a, { flatShading: true });
  const flower = { geranium: mat(0xe2463c), lavender: mat(0x9a7fd6) }, spike = new THREE.ConeGeometry(0.025, 0.2, 5);
  [['geranium', -5.6, 5.0], ['bay', -4.4, 4.95], ['geranium', 1.6, 5.05], ['lavender', 3.4, 5.0], ['geranium', 8.0, 1.2],
    ['lavender', 8.0, -2.3], ['bay', 3.4, -4.85], ['geranium', 4.6, -4.95], ['geranium', -8.0, 2.3]].forEach(([kind, x, z], i) => {
    const big = kind === 'bay', r = big ? 0.26 : 0.2, ht = big ? 0.42 : 0.3;
    drum(g, terracotta, r, ht, x, 0, z);
    if (big) {
      drum(g, legs, 0.035, 0.7, x, ht, z);
      blob(g, LEAF, bay, 0.42, x, ht + 1.0, z);
      blob(g, LEAF, bay, 0.3, x + 0.15, ht + 1.2, z - 0.1);
      return;
    }
    for (let k = 0; k < 3; k++) blob(g, LEAF, kind === 'lavender' ? sage : leaf, 0.17, x + Math.cos(k * 2.1 + i) * 0.09, ht + 0.1, z + Math.sin(k * 2.1 + i) * 0.09);
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9 + i, rr = 0.06 + (k % 3) * 0.05, f = blob(g, kind === 'lavender' ? spike : BALL, flower[kind], kind === 'lavender' ? 1 : 0.05, x + Math.cos(a) * rr, ht + 0.25 + (k % 2) * 0.06, z + Math.sin(a) * rr);
      f.rotation.set(0, 0, 0);
    }
  });
  return g;
}

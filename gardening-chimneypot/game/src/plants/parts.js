// Shared building blocks for every crop model: a seeded RNG, cached materials that wilt, cached
// geometries, and helpers that place leaves, stems, fruit, flowers and canes.
import * as THREE from 'three';

/** Seeded RNG (mulberry32): the same seed always grows the same plant. */
export function seededRandom(seed) {
  let a = seed >>> 0 || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let wilt = 0;
/** Wilt 0..1 applies to everything built until reset; quantised so materials stay shared. */
export const setWilt = (w) => { wilt = Math.round(Math.min(1, Math.max(0, w || 0)) * 4) / 4; };
export const wiltNow = () => wilt;

const materials = new Map(), geometries = new Map();
const OLIVE = new THREE.Color('#8f7b3e'), WILT_SHARE = { leaf: 1, gloss: 1, tinted: 1, stem: 0.7, fruit: 0.3, wood: 0 };
/** Shared material. kind: leaf, gloss (shiny leaf), tinted (vertex colours), stem, fruit (smooth, glossy), wood (never wilts). */
export function paint(hex, kind = 'leaf') {
  const w = wilt * WILT_SHARE[kind], key = hex + kind + w;
  let m = materials.get(key);
  if (m) return m;
  const color = new THREE.Color(hex), side = THREE.DoubleSide, h0 = {};
  if (kind === 'leaf' || kind === 'gloss') { color.getHSL(h0); color.setHSL(h0.h, Math.min(1, h0.s * 1.12), h0.l); }
  if (w) { const h = {}; color.getHSL(h); color.setHSL(h.h, h.s * (1 - 0.5 * w), h.l).lerp(OLIVE, 0.45 * w); }
  m = kind === 'gloss' || kind === 'fruit'
    ? new THREE.MeshStandardMaterial({ color, side, roughness: kind === 'fruit' ? 0.3 : 0.5, flatShading: kind === 'gloss' })
    : new THREE.MeshLambertMaterial({ color, side, flatShading: true, vertexColors: kind === 'tinted' });
  materials.set(key, m);
  return m;
}

export function cachedGeo(key, make) {
  let g = geometries.get(key);
  if (!g) geometries.set(key, (g = make()));
  return g;
}

function meshGeo(pos, idx, col) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Leaf half-width along its length t (0 = stalk end, 1 = tip), in leaf lengths.
const OUTLINES = {
  oval: (t) => 0.4 * Math.sin(Math.PI * t ** 0.8),
  round: (t) => 0.55 * Math.sqrt(Math.max(0, Math.sin(Math.PI * t ** 0.9))),
  heart: (t) => 0.52 * Math.sin(Math.PI * t ** 0.55),
  spoon: (t) => 0.38 * Math.sin(Math.PI * t ** 1.6) + 0.02,
  frond: (t) => 0.22 * Math.sin(Math.PI * t ** 0.9),
  strap: (t) => 0.075 * (1 - t * t) + 0.008,
};

/** A leaf 1 long along +z: V-folded (fold), curled (bend > 0 up, < 0 droops), toothed (jag < 1),
 *  frilled (ruffle), optionally with a coloured midrib (vein) fading to the edge colour. */
export function leafGeo(shape = 'oval', { n = 6, fold = 0.15, bend = -0.12, jag = 1, ruffle = 0, vein = null, edge = null } = {}) {
  return cachedGeo(`leaf ${shape} ${n} ${fold} ${bend} ${jag} ${ruffle} ${vein} ${edge}`, () => {
    const pos = [], col = [], idx = [], cv = vein && new THREE.Color(vein), ce = vein && new THREE.Color(edge);
    const xs = vein ? [-1, -0.16, 0, 0.16, 1] : [-1, 0, 1], c = xs.length;
    for (let i = 0; i <= n; i++) {
      const t = i / n, odd = i % 2 === 1 && i < n;
      const w = Math.max(0, OUTLINES[shape](t)) * (odd ? 1 : jag), y = bend * t * t, f = (fold + (odd ? ruffle : -ruffle)) * w;
      for (const x of xs) {
        pos.push(x * w, y + f * Math.abs(x), t);
        if (vein) col.push(...(x ? [ce.r, ce.g, ce.b] : [cv.r, cv.g, cv.b]));
      }
      if (i) for (let j = 0; j < c - 1; j++) { const a = (i - 1) * c + j, b = a + c; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    }
    return meshGeo(pos, idx, vein && col);
  });
}

/** Adds a shadow-casting mesh to parent. */
export function put(parent, geo, mat) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** The point d from p along a heading: yaw about y from +z, elev above horizontal. */
export const along = (p, yaw, elev, d) => [p[0] + Math.sin(yaw) * Math.cos(elev) * d, p[1] + Math.sin(elev) * d, p[2] + Math.cos(yaw) * Math.cos(elev) * d];

/** Places a leaf at p heading yaw, raised elev radians; wilt droops it. */
export function leaf(parent, geo, mat, p, yaw, elev, len, wf = 1) {
  const m = put(parent, geo, mat);
  m.position.set(p[0], p[1], p[2]);
  m.rotation.set(-(elev * (1 - 0.45 * wilt) - 0.55 * wilt), yaw, 0, 'YXZ');
  m.scale.set(len * wf, len, len);
  return m;
}

const UP = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
const PROFILES = { stem: [1, 1], taper: [0.3, 1], cone: [0, 1] };
/** A cylinder from a to b of radius r: stem (open), taper (thin at b) or cone (point at b). */
export function stem(parent, a, b, r, mat, shape = 'stem') {
  const m = put(parent, cachedGeo(shape, () => new THREE.CylinderGeometry(...PROFILES[shape], 1, 5, 1, shape === 'stem').translate(0, 0.5, 0)), mat);
  dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = dir.length();
  m.position.set(a[0], a[1], a[2]);
  m.quaternion.setFromUnitVectors(UP, dir.divideScalar(len || 1));
  m.scale.set(r, len, r);
  return m;
}

const BALLS = { ball: () => new THREE.SphereGeometry(1, 8, 6), gem: () => new THREE.IcosahedronGeometry(1, 1), bead: () => new THREE.IcosahedronGeometry(1, 0) };
/** A sphere or ellipsoid (s = axis scales) centred at p: smooth ball, faceted gem or tiny bead. */
export function ball(parent, p, r, mat, s = [1, 1, 1], kind = 'ball') {
  const m = put(parent, cachedGeo(kind, BALLS[kind]), mat);
  m.position.set(p[0], p[1], p[2]);
  m.scale.set(r * s[0], r * s[1], r * s[2]);
  return m;
}

/** An empty group at p whose +y axis points along `to` (flower heads, cobs). */
export function pivot(parent, p, to) {
  const g = new THREE.Group();
  g.position.set(p[0], p[1], p[2]);
  g.quaternion.setFromUnitVectors(UP, dir.set(to[0], to[1], to[2]).normalize());
  parent.add(g);
  return g;
}

/** A cupped flower of round petals with a raised eye, facing `to`. */
export function flower(parent, p, r, petalHex, eyeHex, petals = 5, to = [0, 1, 0]) {
  const geo = cachedGeo('flower' + petals, () => {
    const k = petals * 4, pos = [0, 0, 0], idx = [];
    for (let i = 0; i < k; i++) {
      const a = (i / k) * Math.PI * 2, rr = 0.35 + 0.65 * Math.abs(Math.cos((a * petals) / 2));
      pos.push(Math.cos(a) * rr, 0.2 * rr * rr, Math.sin(a) * rr);
      idx.push(0, 1 + ((i + 1) % k), 1 + i);
    }
    return meshGeo(pos, idx);
  });
  const head = pivot(parent, p, to);
  put(head, geo, paint(petalHex, 'stem')).scale.setScalar(r);
  if (eyeHex) ball(head, [0, r * 0.12, 0], r * 0.3, paint(eyeHex, 'stem'), [1, 0.6, 1], r > 0.1 ? 'gem' : 'bead');
  return head;
}

/** A bamboo cane from a to b. */
export const cane = (parent, a, b, r = 0.01) => stem(parent, a, b, r, paint('#c9a66a', 'wood'));

/** n leaves in a golden-angle spiral: outer ones low and long, inner ones upright and short. */
export function rosette(parent, rnd, { at = [0, 0, 0], n, geo, mat, len, wf = 1, low = 0.3, high = 1.2 }) {
  for (let i = 0; i < n; i++) {
    const f = n > 1 ? i / (n - 1) : 0, yaw = i * 2.4 + rnd() * 0.5;
    leaf(parent, geo, typeof mat === 'function' ? mat(i) : mat, [at[0], at[1] + f * len * 0.1, at[2]], yaw,
      low + (high - low) * f + (rnd() - 0.5) * 0.25, len * (1 - 0.4 * f) * (0.88 + rnd() * 0.24), wf);
  }
}

/** A stalk from p with a leaf on its end (beet, chard, squash). Returns the stalk's end. */
export function stalkLeaf(parent, p, yaw, elev, stalk, r, stalkMat, geo, mat, len, tilt = elev - 0.7, wf = 1) {
  const end = along(p, yaw, elev * (1 - 0.35 * wilt), stalk);
  stem(parent, p, end, r, stalkMat);
  leaf(parent, geo, mat, end, yaw, tilt, len, wf);
  return end;
}

/** Two seed leaves on a short stem, plus an optional first true leaf: most crops' stage 1. */
export function seedling(parent, rnd, hex, { at = [0, 0, 0], shape = 'oval', len = 0.05, h = 0.03, trueLeaf = 0 } = {}) {
  const top = [at[0], at[1] + h, at[2]], yaw = rnd() * 3, mat = paint(hex), geo = leafGeo(shape, { fold: 0.25, bend: 0.1 });
  stem(parent, at, top, 0.005, paint(hex, 'stem'));
  leaf(parent, geo, mat, top, yaw, 0.35, len);
  leaf(parent, geo, mat, top, yaw + Math.PI, 0.35, len);
  if (trueLeaf) leaf(parent, geo, mat, top, yaw + 1.6, 1.1, trueLeaf);
}

/** n planting spots spread across a cell (cells are wider east-west than north-south). */
export function spots(n, d, rnd) {
  if (n === 1) return [[0, 0]];
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.4;
    return [Math.cos(a) * d * 1.3 + (rnd() - 0.5) * 0.03, Math.sin(a) * d * 0.8 + (rnd() - 0.5) * 0.03];
  });
}

/** n planting spots in a staggered row across the cell, as root crops are sown along a drill. */
export function row(n, rnd, w = 0.5) {
  return Array.from({ length: n }, (_, i) => [(i / (n - 1) - 0.5) * w + (rnd() - 0.5) * 0.03, (i % 2 ? 0.05 : -0.05) + (rnd() - 0.5) * 0.03]);
}

/** A branching bush: a trunk, n branches out to their tips, leaves along each. Returns the tips. */
export function bush(parent, rnd, { h, w, n, leaves = 3, geo, mat, stemMat, len, wf = 1, elev = 0.35 }) {
  const fork = [0, h * 0.35, 0], tips = [];
  stem(parent, [0, 0, 0], fork, 0.012, stemMat);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + rnd() * 0.5, d = w * (0.65 + rnd() * 0.35), tip = [Math.sin(a) * d * 1.2, h * (0.72 + rnd() * 0.28), Math.cos(a) * d];
    stem(parent, fork, tip, 0.007, stemMat);
    tips.push(tip);
    for (let j = 1; j <= leaves; j++) {
      leaf(parent, geo, mat, mix(fork, tip, 0.35 + (0.65 * j) / leaves), a + (j % 2 ? 1 : -1) * (0.7 + rnd() * 0.7), elev + rnd() * 0.35, len * (0.8 + rnd() * 0.4), wf);
    }
  }
  return tips;
}

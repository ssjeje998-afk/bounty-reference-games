// The neighbourhood: the St Ives clock tower (morning shade) whose hands tell the game time, the Gasworks block
// (evening shade), terraces with slate roofs and chimney pots, and a water tower on stilts.
import * as THREE from 'three';
import { SHADERS } from '../sim/layout.js';
import { C, mat, block, drum, rand, canvasTexture, brickTexture, facadeTexture } from './palette.js';

const STREET = -14.4, SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

const dialTexture = () => canvasTexture(256, 256, (ctx) => {
  ctx.translate(128, 128);
  for (const [r, c] of [[127, '#c9a24a'], [112, '#fbf4de']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); }
  ctx.strokeStyle = ctx.fillStyle = '#2a2723'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.stroke();
  for (let i = 0; i < 12; i++) { const q = i % 3 ? 1 : 2; ctx.fillRect(-4 * q, -100, 8 * q, 14 + 7 * q); ctx.rotate(Math.PI / 6); }
});

/** The clock tower, filling exactly SHADERS[0].box so its shadow is the sim's shade. Returns setClock. */
function buildTower(g) {
  const [x0, , z0, x1, top, z1] = SHADERS[0].box, spire = SHADERS[0].spire ?? 4;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, H = top - STREET;
  const stone = mat(0xe8dcc0), dark = mat(0x2b2a2e, { roughness: 0.6 }), brick = (h) => mat(0xffffff, { map: brickTexture(w / 1.1, h / 1.1, [170, 82, 60]) });
  block(g, brick(H), w, H - 1, d, cx, STREET, cz);
  block(g, brick(1), w - 0.2, 0.98, d - 0.2, cx, top - 0.98, cz);
  for (const y of [-0.6, 5, top - 8.8, top - 5.4]) block(g, stone, w + 0.16, 0.3, d + 0.16, cx, y, cz);
  block(g, stone, w + 0.5, 0.42, d + 0.5, cx, top - 1.4, cz);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    block(g, stone, 0.34, H - 1, 0.34, cx + sx * (w / 2 - 0.12), STREET, cz + sz * (d / 2 - 0.12));
    const p = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.5, 4), stone);
    p.position.set(cx + (sx * (w - 0.3)) / 2, top + 0.6, cz + (sz * (d - 0.3)) / 2);
    g.add(p);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.min(w, d) * 0.62, spire, 4), mat(0x5f9a86, { flatShading: true, roughness: 0.6 }));
  roof.rotation.y = Math.PI / 4;
  roof.position.set(cx, top + spire / 2, cz);
  roof.castShadow = true;
  g.add(roof);
  drum(g, mat(C.brass, { metalness: 0.8, roughness: 0.3 }), 0.12, 0.25, cx, top + spire - 0.05, cz);
  block(g, dark, 0.05, 1.2, 0.05, cx, top + spire, cz);
  block(g, dark, 0.7, 0.05, 0.05, cx, top + spire + 0.9, cz);

  // Four lit clock faces and the belfry louvres below them.
  const dial = dialTexture(), face = mat(0xffffff, { map: dial, emissiveMap: dial, emissive: 0xfff0c8, emissiveIntensity: 0.45 });
  const hands = [], R = Math.min(w, d) * 0.36;
  for (const [nx, nz] of SIDES) {
    const f = new THREE.Group();
    f.position.set(cx + nx * (w / 2 + 0.03), top - 7.1, cz + nz * (d / 2 + 0.03));
    f.rotation.y = Math.atan2(nx, nz);
    block(f, stone, R * 2.5, R * 2.5, 0.1, 0, -R * 1.25, -0.05);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 32), face);
    disc.position.z = 0.06;
    f.add(disc);
    for (const [len, wid, z] of [[R * 0.55, 0.12, 0.09], [R * 0.85, 0.08, 0.11]]) {
      const hand = new THREE.Mesh(new THREE.BoxGeometry(wid, len, 0.02).translate(0, len / 2 - 0.08, 0), dark);
      hand.position.z = z;
      f.add(hand);
      hands.push(hand);
    }
    for (const o of [-0.2, 0.2]) block(f, dark, 0.55, 2.2, 0.1, o * (nx ? d : w), -5.6, -0.05).castShadow = false;
    g.add(f);
  }
  return (hour) => hands.forEach((h, i) => (h.rotation.z = -(i % 2 ? hour % 1 : (hour % 12) / 12) * Math.PI * 2));
}

function buildGasworks(g) {
  const [x0, , z0, x1, top, z1] = SHADERS[1].box, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  block(g, mat(0x9f5640, { map: facadeTexture(6, 4, true) }), x1 - x0, top - STREET, z1 - z0, cx, STREET, cz);
  block(g, mat(0xd9ccb0), x1 - x0 + 0.4, 0.5, z1 - z0 + 0.4, cx, top - 0.5, cz);
}

/** Rows of terraced houses: instanced bodies, slate roofs, chimney stacks and pots. */
function buildTerraces(g) {
  // [ridge along x?, row line, from, to, depth, eave low, eave high]
  const rows = [[1, -12.5, -11, 34, 7, -5, -1.8], [1, -24, -36, 46, 8, -3.5, 1.5], [1, -38, -50, 60, 9, -1, 5], [1, -58, -80, 90, 10, 1, 9],
    [0, 24, -10, 30, 8, -2, 4], [0, 38, -30, 40, 9, 0, 8], [1, 22, -40, -14, 8, -3, 3], [1, 22, 18, 50, 8, -3, 3]];
  const [tx0, , tz0, tx1, , tz1] = SHADERS[0].box, keepOut = [[-9, -6, 9, 6], [tx0 - 2, tz0 - 2, tx1 + 2, tz1 + 2], [-9, -19.5, 1, -10.5]];
  const houses = [];
  for (const [alongX, c, from, to, depth, lo, hi] of rows) for (let a = from; a < to;) {
    const wid = 4.5 + rand() * 2.5, eave = lo + rand() * (hi - lo), mid = a + wid / 2;
    const [x, z] = alongX ? [mid, c] : [c, mid], [hx, hz] = alongX ? [wid / 2, depth / 2] : [depth / 2, wid / 2];
    if (!keepOut.some(([a0, b0, a1, b1]) => x + hx > a0 && x - hx < a1 && z + hz > b0 && z - hz < b1)) houses.push({ alongX, x, z, wid, depth, eave, pitch: 1.6 + rand() * 1.2 });
    a += wid;
  }
  const n = houses.length, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const body = new THREE.InstancedMesh(box, mat(0xffffff, { map: facadeTexture(2, 5) }), n);
  const prism = new THREE.CylinderGeometry(1, 1, 1, 3).rotateY(-Math.PI / 2).rotateZ(-Math.PI / 2).translate(0, 0.5, 0).scale(1, 1 / 1.5, 1 / 1.732);
  const roof = new THREE.InstancedMesh(prism, mat(0xffffff, { flatShading: true, roughness: 0.7 }), n);
  const stack = new THREE.InstancedMesh(box, mat(0xffffff), n);
  const pots = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.15, 0.5, 6).translate(0, 0.25, 0), mat(C.terracotta), n * 2);
  const bricks = [0xb85a40, 0xa4523c, 0xc46e4c, 0x8f4a38, 0xe2d2b4, 0xb7705a, 0x9a5a48], slates = [0x5d6670, 0x545c66, 0x6b6f78, 0x8a5643, 0x4e5660];
  houses.forEach((h, i) => {
    q.setFromAxisAngle(V(0, 1, 0), h.alongX ? 0 : Math.PI / 2);
    body.setMatrixAt(i, m4.compose(V(h.x, STREET, h.z), q, V(h.wid, h.eave - STREET, h.depth)));
    body.setColorAt(i, col.setHex(bricks[i % 7]));
    roof.setMatrixAt(i, m4.compose(V(h.x, h.eave, h.z), q, V(h.wid, h.pitch, h.depth + 0.3)));
    roof.setColorAt(i, col.setHex(slates[(i * 7) % 5]));
    const sx = h.alongX ? h.x - h.wid / 2 : h.x, sz = h.alongX ? h.z : h.z - h.wid / 2;
    stack.setMatrixAt(i, m4.compose(V(sx, h.eave + h.pitch * 0.5, sz), q, V(0.7, h.pitch * 0.5 + 1, 1.4)));
    stack.setColorAt(i, col.setHex(bricks[(i + 3) % 7]));
    for (const k of [-0.35, 0.35]) pots.setMatrixAt(i * 2 + (k > 0), m4.makeTranslation(sx + (h.alongX ? 0 : k), h.eave + h.pitch + 1, sz + (h.alongX ? k : 0)));
  });
  for (const m of [body, roof, stack]) m.receiveShadow = true;
  g.add(body, roof, stack, pots);
}

function buildWaterTower(g, x, y, z) {
  const iron = mat(C.iron, { metalness: 0.4, roughness: 0.5 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(g, iron, 0.18, 4.2, 0.18, x + sx * 1.2, y, z + sz * 1.2);
  for (const yy of [1.4, 2.8]) for (const sz of [-1.2, 1.2]) block(g, iron, 2.6, 0.1, 0.08, x, y + yy, z + sz);
  block(g, mat(0x6b625a), 3, 0.2, 3, x, y + 4.2, z);
  drum(g, mat(0x9a6a42), 1.55, 3.2, x, y + 4.4, z);
  for (const yy of [0.5, 1.6, 2.7]) drum(g, iron, 1.58, 0.1, x, y + 4.4 + yy, z);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.1, 16), mat(0x4f5a62, { flatShading: true }));
  cap.position.set(x, y + 8.15, z);
  g.add(cap);
}

/** Builds the skyline; returns { group, setClock(hour) } to turn the tower's hands. */
export function buildSkyline(scene) {
  const g = new THREE.Group();
  scene.add(g);
  const setClock = buildTower(g);
  buildGasworks(g);
  buildTerraces(g);
  block(g, mat(0xd9c4a6, { map: facadeTexture(3, 5) }), 9, 14.6, 8, -4, STREET, -15);
  buildWaterTower(g, -2.5, 0.2, -15);
  setClock(10);
  return { group: g, setClock };
}

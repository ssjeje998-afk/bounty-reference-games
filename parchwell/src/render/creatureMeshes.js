import * as THREE from '../../vendor/three.module.min.js';
import { createCanyonToonMaterial } from '../shader/canyonToonShader.js';

export function createCreatureMeshes() {
  return { group: new THREE.Group(), map: new Map() };
}

function addWithInk(parent, geo, mat, inkMat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  const ink = new THREE.Mesh(geo, inkMat);
  ink.position.copy(m.position);
  ink.rotation.copy(m.rotation);
  ink.scale.setScalar(1.07);
  parent.add(m, ink);
  return m;
}

function buildGlassjackal(inkMat) {
  const g = new THREE.Group();
  g.scale.setScalar(2.4);
  const houndMat = createCanyonToonMaterial({ color: '#467399', shadowColor: '#1f3954', rimColor: '#88fff5', rimStrength: 0.96 });
  const crystalMat = new THREE.MeshBasicMaterial({ color: '#7bfcf0' });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#ffbe3b' });
  const fangMat = new THREE.MeshBasicMaterial({ color: '#fff5d6' });

  addWithInk(g, new THREE.CylinderGeometry(0.42, 0.3, 0.74, 7), houndMat, inkMat, 0, 0.72, 0.28, Math.PI * 0.42, 0, 0);
  addWithInk(g, new THREE.CylinderGeometry(0.25, 0.35, 0.68, 7), houndMat, inkMat, 0, 0.64, -0.3, Math.PI * 0.56, 0, 0);
  addWithInk(g, new THREE.CylinderGeometry(0.24, 0.3, 0.44, 6), houndMat, inkMat, 0, 0.94, 0.68, Math.PI * 0.28, 0, 0);
  addWithInk(g, new THREE.ConeGeometry(0.26, 0.76, 5), houndMat, inkMat, 0, 1.0, 1.06, Math.PI * 0.46, 0, 0);
  addWithInk(g, new THREE.ConeGeometry(0.19, 0.58, 4), houndMat, inkMat, 0, 0.73, 1.04, Math.PI * 0.62, 0, 0);

  [-0.09, 0.09].forEach((fx) => {
    const up = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.19, 4), fangMat);
    up.position.set(fx, 0.84, 1.26);
    up.rotation.x = Math.PI;
    const lo = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.14, 4), fangMat);
    lo.position.set(fx, 0.74, 1.22);
    g.add(up, lo);
  });
  [-0.14, 0.14].forEach((sx) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), eyeMat);
    eye.position.set(sx, 1.05, 0.99);
    g.add(eye);
    addWithInk(g, new THREE.ConeGeometry(0.095, 0.4, 4), houndMat, inkMat, sx * 1.15, 1.22, 0.78, -0.5, 0, -sx * 1.2);
  });
  [[-0.31, 0.45, 0.4, 0.3], [0.31, 0.45, 0.4, 0.3], [-0.29, 0.42, -0.45, -0.35], [0.29, 0.42, -0.45, -0.35]].forEach(([lx, ly, lz, ang]) => {
    addWithInk(g, new THREE.CylinderGeometry(0.115, 0.085, 0.48, 5), houndMat, inkMat, lx, ly + 0.1, lz, ang, 0, 0);
    addWithInk(g, new THREE.CylinderGeometry(0.085, 0.075, 0.42, 5), houndMat, inkMat, lx, ly - 0.24, lz + (lz > 0 ? 0.14 : -0.14), -ang * 0.7, 0, 0);
  });
  addWithInk(g, new THREE.CylinderGeometry(0.065, 0.095, 0.74, 5), houndMat, inkMat, 0, 0.78, -0.82, -0.78, 0, 0);

  const spineGroup = new THREE.Group();
  spineGroup.name = 'crystal_shell';
  [-0.32, 0.02, 0.34, 0.6].forEach((sz, idx) => {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.12 - idx * 0.1, 4), crystalMat);
    sp.position.set(0, 1.24, sz);
    sp.rotation.x = -0.35;
    spineGroup.add(sp);
  });
  [-0.38, 0.38].forEach((sx) => {
    const plate = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), crystalMat);
    plate.position.set(sx, 0.94, 0.34);
    plate.scale.set(0.7, 1.2, 1.35);
    spineGroup.add(plate);
  });

  const crackedCrest = new THREE.Group();
  crackedCrest.name = 'cracked_crest';
  [[-0.18, 1.18, 0.26, -0.3, -0.35], [0.18, 1.16, -0.06, -0.4, 0.32]].forEach(([cx, cy, cz, rx, rz]) => {
    const sh = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.62, 4), crystalMat);
    sh.position.set(cx, cy, cz);
    sh.rotation.set(rx, 0, rz);
    crackedCrest.add(sh);
  });

  const shardBurst = new THREE.Group();
  shardBurst.name = 'shatter_shards';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), crystalMat);
    sh.position.set(Math.cos(a) * 0.58, 1.18 + (i % 3) * 0.2, Math.sin(a) * 0.58);
    shardBurst.add(sh);
  }
  shardBurst.visible = false;
  g.add(spineGroup, crackedCrest, shardBurst);
  return g;
}

function buildSandmaw(inkMat) {
  const g = new THREE.Group();
  g.scale.setScalar(2.92);
  const armorMat = createCanyonToonMaterial({ color: '#c24322', shadowColor: '#36130e', rimColor: '#ffdc6b', rimStrength: 0.96 });
  const seamMat = new THREE.MeshBasicMaterial({ color: '#ffcf56' });
  const jawMat = new THREE.MeshBasicMaterial({ color: '#fff0b5' });
  const mawEyeMat = new THREE.MeshBasicMaterial({ color: '#ffe066' });
  const collarMat = createCanyonToonMaterial({ color: '#6b422a', shadowColor: '#29170f', rimColor: '#d99a4e', rimStrength: 0.55 });

  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const r = 0.78 - t * 0.28;
    const py = 0.45 + Math.pow(t, 0.78) * 1.48;
    const pz = -0.95 + t * 1.35;
    addWithInk(g, new THREE.DodecahedronGeometry(r, 0), armorMat, inkMat, 0, py, pz);
    const seam = new THREE.Mesh(new THREE.TorusGeometry(r * 0.94, 0.075, 6, 12), seamMat);
    seam.position.set(0, py, pz + 0.08);
    seam.rotation.x = Math.PI * 0.45;
    g.add(seam);
    addWithInk(g, new THREE.ConeGeometry(0.18, 0.56, 4), armorMat, inkMat, 0, py + r * 0.88, pz - 0.14, -0.45, 0, 0);
  }
  const headY = 1.98;
  const headZ = 0.55;
  addWithInk(g, new THREE.DodecahedronGeometry(0.46, 0), armorMat, inkMat, 0, headY, headZ);
  [-0.22, 0.22].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), mawEyeMat);
    eye.position.set(ex, headY + 0.08, headZ + 0.42);
    g.add(eye);
  });
  [-0.24, 0.24].forEach((hx) => addWithInk(g, new THREE.ConeGeometry(0.12, 0.48, 4), armorMat, inkMat, hx, headY + 0.36, headZ - 0.08, -0.35, 0, -hx * 0.8));
  [[-0.3, 0.06, 0, 0.22], [0.3, 0.06, 0, -0.22], [0, -0.24, 0.06, 0]].forEach(([mx, my, mz, rz]) => {
    const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.76, 4), jawMat);
    jaw.position.set(mx, headY + my, headZ + 0.44 + mz);
    jaw.rotation.set(Math.PI * 0.46, 0, rz);
    g.add(jaw);
  });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.075, 6, 14), collarMat);
  collar.rotation.x = Math.PI * 0.5;
  collar.position.y = 0.22;
  g.add(collar);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 4), collarMat);
    spike.position.set(Math.cos(a) * 0.96, 0.22, Math.sin(a) * 0.96);
    spike.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
    g.add(spike);
  }
  return g;
}

function buildDunewraith(inkMat) {
  const g = new THREE.Group();
  g.scale.setScalar(2.45);
  const shroudMat = createCanyonToonMaterial({ color: '#3d358c', shadowColor: '#1a1540', rimColor: '#8ae8ff', rimStrength: 0.78 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#e5a6ff' });
  addWithInk(g, new THREE.ConeGeometry(0.54, 1.95, 6), shroudMat, inkMat, 0, 1.25, 0);
  addWithInk(g, new THREE.OctahedronGeometry(0.32, 0), shroudMat, inkMat, 0, 2.25, 0.05);
  [-1, 1].forEach((side) => {
    addWithInk(g, new THREE.ConeGeometry(0.11, 0.46, 4), shroudMat, inkMat, side * 0.24, 2.52, 0, -0.2, 0, -side * 0.45);
    const wingGeo = new THREE.ConeGeometry(0.28, 1.35, 4);
    wingGeo.scale(1.0, 1.0, 0.28);
    addWithInk(g, wingGeo, shroudMat, inkMat, side * 0.78, 1.72, -0.18, 0.3, side * 0.28, -side * 0.85);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), eyeMat);
    eye.position.set(side * 0.12, 2.26, 0.3);
    g.add(eye);
  });
  return g;
}

function buildSundrake(inkMat) {
  const g = new THREE.Group();
  g.scale.setScalar(2.4);
  const drakeMat = createCanyonToonMaterial({ color: '#e05832', shadowColor: '#5c1f14', rimColor: '#ffca58', rimStrength: 0.8 });
  const crestMat = new THREE.MeshBasicMaterial({ color: '#ffca58' });
  addWithInk(g, new THREE.CylinderGeometry(0.38, 0.46, 1.32, 6), drakeMat, inkMat, 0, 0.78, 0, Math.PI * 0.44, 0, 0);
  addWithInk(g, new THREE.ConeGeometry(0.28, 0.88, 5), drakeMat, inkMat, 0, 1.12, 0.96, Math.PI * 0.45, 0, 0);
  addWithInk(g, new THREE.ConeGeometry(0.38, 0.85, 5), crestMat, inkMat, 0, 1.42, 0.56, -0.45, 0, 0);
  addWithInk(g, new THREE.ConeGeometry(0.14, 1.32, 5), drakeMat, inkMat, 0, 0.62, -1.06, -Math.PI * 0.42, 0, 0);
  [-1, 1].forEach((side) => {
    addWithInk(g, new THREE.BoxGeometry(1.55, 0.08, 0.7), drakeMat, inkMat, side * 0.92, 1.08, 0.1, 0.2, side * 0.26, side * 0.3);
    addWithInk(g, new THREE.CylinderGeometry(0.09, 0.07, 0.58, 5), drakeMat, inkMat, side * 0.34, 0.3, 0.38);
    addWithInk(g, new THREE.CylinderGeometry(0.09, 0.07, 0.58, 5), drakeMat, inkMat, side * 0.34, 0.3, -0.36);
  });
  return g;
}

function buildCreatureMesh(c) {
  const baseMat = createCanyonToonMaterial({ color: c.color || '#c96d44', shadowColor: '#2a1814', rimColor: c.accent || '#ffba49', rimStrength: 0.65 });
  const inkMat = new THREE.MeshBasicMaterial({ color: '#1b120c', side: THREE.BackSide });
  if (c.type === 'glassjackal') return buildGlassjackal(inkMat);
  if (c.type === 'dunewraith') return buildDunewraith(inkMat);
  if (c.type === 'sandmaw') return buildSandmaw(inkMat);
  if (c.type === 'sundrake') return buildSundrake(inkMat);
  const g = new THREE.Group();
  g.scale.setScalar(1.95 * (c.scale || 1));
  const accentMat = new THREE.MeshBasicMaterial({ color: c.accent || '#ffba49' });
  addWithInk(g, new THREE.DodecahedronGeometry(0.58, 0), baseMat, inkMat, 0, 0.62, 0);
  addWithInk(g, new THREE.ConeGeometry(0.28, 0.82, 5), accentMat, inkMat, 0, 1.15, 0.22, 0.45, 0, 0);
  return g;
}

export function syncCreatureMeshes(manager, creatures = [], time = 0) {
  if (!manager) return;
  const activeIds = new Set();
  for (const c of creatures) {
    if (!c || c.hp <= 0) continue;
    activeIds.add(c.id);
    let mesh = manager.map.get(c.id);
    if (!mesh) {
      mesh = buildCreatureMesh(c);
      manager.map.set(c.id, mesh);
      manager.group.add(mesh);
    }
    const hover = c.type === 'dunewraith' ? Math.sin(time * 3.2) * 0.25 : 0;
    mesh.position.set(c.x, (c.y || 0) + hover, c.z);
    mesh.rotation.y = Math.PI * 0.5 - (c.facingAngle || 0);
    const shell = mesh.getObjectByName('crystal_shell');
    const burst = mesh.getObjectByName('shatter_shards');
    if (shell) shell.visible = !c.shellShattered;
    if (burst) {
      burst.visible = Boolean(c.shellShattered);
      if (burst.visible) burst.rotation.y = time * 1.4;
    }
  }
  for (const [id, mesh] of manager.map.entries()) {
    if (!activeIds.has(id)) {
      manager.group.remove(mesh);
      manager.map.delete(id);
    }
  }
}

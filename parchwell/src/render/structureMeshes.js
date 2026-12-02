import * as THREE from '../../vendor/three.module.min.js';
import { createSteamPlumeMaterial, updateSteamPlumeUniforms } from '../shader/steamPlumeShader.js';
import { sampleTerrainHeight } from '../world/canyonBiomes.js';

export function createStructureMeshes(atlas) {
  const ghostGroup = new THREE.Group();
  const ghostMat = new THREE.MeshBasicMaterial({ color: '#6df2e3', transparent: true, opacity: 0.48, side: THREE.DoubleSide });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.8, 6), ghostMat);
  pole.position.y = 1.4;
  const sail = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.8, 4), ghostMat);
  sail.position.y = 2.35;
  sail.rotation.x = 0.42;
  ghostGroup.add(pole, sail);
  ghostGroup.visible = false;

  const group = new THREE.Group();
  group.add(ghostGroup);
  return { group, map: new Map(), atlas, ghost: ghostGroup, ghostMat };
}

function addInkMesh(parent, geo, mat, inkMat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  const ink = new THREE.Mesh(geo, inkMat);
  ink.position.copy(m.position);
  ink.rotation.copy(m.rotation);
  ink.scale.setScalar(1.06);
  parent.add(m, ink);
  return m;
}

function buildSteamPylon(s, copperMat, inkMat, glowTurquoise) {
  const g = new THREE.Group();
  addInkMesh(g, new THREE.CylinderGeometry(0.75, 0.96, 2.85, 8), copperMat, inkMat, 0, 1.42, 0);
  [0.75, 1.55, 2.35].forEach((by) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.075, 6, 12), copperMat);
    band.rotation.x = Math.PI * 0.5;
    band.position.y = by;
    g.add(band);
  });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.15, 8), inkMat);
  collar.position.y = 2.15;
  const sightGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 1.05, 8), glowTurquoise);
  sightGlass.position.y = 2.15;
  addInkMesh(g, new THREE.ConeGeometry(0.86, 0.95, 8), copperMat, inkMat, 0, 3.24, 0);
  addInkMesh(g, new THREE.CylinderGeometry(0.18, 0.22, 0.4, 6), copperMat, inkMat, 0, 3.76, 0);

  const plumeGroup = new THREE.Group();
  plumeGroup.name = 'steam_plume';
  plumeGroup.visible = false;
  const plumeMat = createSteamPlumeMaterial();
  const col = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.34, 3.1, 16, 1, true), plumeMat);
  col.position.y = 3.95;
  const ringLow = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.09, 8, 20),
    new THREE.MeshBasicMaterial({ color: '#7bfcf0', transparent: true, opacity: 0.48, depthWrite: false }),
  );
  ringLow.rotation.x = Math.PI * 0.5;
  ringLow.position.y = 3.55;
  const ringHigh = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.075, 8, 20),
    new THREE.MeshBasicMaterial({ color: '#a8fff5', transparent: true, opacity: 0.34, depthWrite: false }),
  );
  ringHigh.rotation.x = Math.PI * 0.5;
  ringHigh.position.y = 4.35;
  plumeGroup.add(col, ringLow, ringHigh);
  plumeGroup.userData.plumeMat = plumeMat;

  const toOrigin = Math.hypot(s.x, s.z);
  const pipeLen = Math.max(2.2, toOrigin - 3.4);
  const intakeGroup = new THREE.Group();
  intakeGroup.rotation.y = Math.atan2(-s.x, -s.z);
  addInkMesh(intakeGroup, new THREE.CylinderGeometry(0.15, 0.15, pipeLen, 6), copperMat, inkMat, 0, 0.34, pipeLen * 0.5, Math.PI * 0.5, 0, 0);
  const siphonBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, pipeLen, 6),
    new THREE.MeshBasicMaterial({ color: '#7bfcf0', transparent: true, opacity: 0.78, depthWrite: false }),
  );
  siphonBeam.rotation.x = Math.PI * 0.5;
  siphonBeam.position.set(0, 0.5, pipeLen * 0.5);
  siphonBeam.name = 'siphon_beam';
  siphonBeam.visible = false;
  intakeGroup.add(siphonBeam);

  g.add(collar, sightGlass, plumeGroup, intakeGroup);
  return g;
}

function buildStructureMesh(s, atlas) {
  const copperMat = new THREE.MeshStandardMaterial({ color: '#c9853b', map: atlas?.copper || null, metalness: 0.55, roughness: 0.34, flatShading: true });
  const reedMat = new THREE.MeshStandardMaterial({ color: '#5f9452', map: atlas?.reed || null, roughness: 0.85, flatShading: true });
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#8f5938', map: atlas?.terracotta || null, roughness: 0.9, flatShading: true });
  const inkMat = new THREE.MeshBasicMaterial({ color: '#1b120c', side: THREE.BackSide });
  const glowTurquoise = new THREE.MeshBasicMaterial({ color: '#6df2e3' });
  const glowAmber = new THREE.MeshBasicMaterial({ color: '#ffba49' });

  if (s.type === 'steam_pylon') return buildSteamPylon(s, copperMat, inkMat, glowTurquoise);

  const g = new THREE.Group();
  if (s.type === 'dew_catcher') {
    addInkMesh(g, new THREE.CylinderGeometry(0.14, 0.2, 2.7, 6), stoneMat, inkMat, 0, 1.35, 0);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.7, 4), glowTurquoise);
    sail.position.set(0, 2.25, 0);
    sail.rotation.x = 0.45;
    g.add(sail);
  } else if (s.type === 'mirror_lantern' || s.type === 'prism_beacon') {
    addInkMesh(g, new THREE.CylinderGeometry(0.16, 0.28, 2.5, 6), copperMat, inkMat, 0, 1.25, 0);
    addInkMesh(g, new THREE.CylinderGeometry(0.56, 0.56, 0.92, 8, 1, true), copperMat, inkMat, 0, 2.65, 0);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), glowAmber);
    orb.position.y = 2.65;
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(4.8, 12.2, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: '#ffca49', transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false }),
    );
    beam.rotation.x = -Math.PI * 0.5;
    beam.position.set(0, 0.78, 6.2);
    g.add(orb, beam);
  } else if (s.type === 'reed_palisade' || s.type === 'obsidian_wall' || s.type === 'sand_barricade') {
    const stakeMat = s.type === 'obsidian_wall' ? new THREE.MeshStandardMaterial({ color: '#2b2c3d', roughness: 0.7, flatShading: true }) : reedMat;
    [-0.78, -0.26, 0.26, 0.78].forEach((sx) => {
      addInkMesh(g, new THREE.CylinderGeometry(0.16, 0.2, 1.7, 6), stakeMat, inkMat, sx, 0.85, 0);
      addInkMesh(g, new THREE.ConeGeometry(0.18, 0.46, 5), stakeMat, inkMat, sx, 1.92, 0);
    });
    [0.55, 1.25].forEach((cy) => addInkMesh(g, new THREE.BoxGeometry(2.05, 0.16, 0.42), copperMat, inkMat, 0, cy, 0));
  } else if (s.type === 'hearth_still' || s.type === 'signal_brazier') {
    addInkMesh(g, new THREE.CylinderGeometry(0.85, 0.56, 1.05, 8), copperMat, inkMat, 0, 0.52, 0);
    const ember = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 0), glowAmber);
    ember.position.y = 1.2;
    g.add(ember);
  } else {
    addInkMesh(g, new THREE.CylinderGeometry(0.62, 0.8, 1.55, 7), copperMat, inkMat, 0, 0.78, 0);
    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), glowTurquoise);
    jewel.position.y = 1.8;
    g.add(jewel);
  }
  return g;
}

export function syncStructureMeshes(manager, world, time = 0) {
  if (!manager || !world) return;
  const activeIds = new Set();
  const steamActive = (world.steamNetwork?.activeArcs?.length || 0) > 0;
  for (const s of world.structures || []) {
    if (!s || s.hp <= 0) continue;
    activeIds.add(s.id);
    let mesh = manager.map.get(s.id);
    if (!mesh) {
      mesh = buildStructureMesh(s, manager.atlas);
      manager.map.set(s.id, mesh);
      manager.group.add(mesh);
    }
    mesh.position.set(s.x, s.y || 0, s.z);
    if (s.type !== 'steam_pylon') {
      mesh.rotation.y = Math.PI * 0.5 - (s.rotation || 0);
    }
    const plume = mesh.getObjectByName('steam_plume');
    if (plume) {
      plume.visible = steamActive;
      const pMat = plume.userData?.plumeMat || plume.material;
      if (steamActive && pMat) updateSteamPlumeUniforms(pMat, time, 0.86);
    }
    const siphon = mesh.getObjectByName('siphon_beam');
    if (siphon) siphon.visible = steamActive;
  }
  for (const [id, mesh] of manager.map.entries()) {
    if (!activeIds.has(id)) {
      manager.group.remove(mesh);
      manager.map.delete(id);
    }
  }
}

export function updateBuildPreviewGhost(manager, world, previewOverride = null) {
  if (!manager?.ghost || !world?.player) return;
  const preview = previewOverride || (world.player.buildPreviewId
    ? { x: world.player.x + Math.cos(world.player.aimAngle) * 2.8, z: world.player.z + Math.sin(world.player.aimAngle) * 2.8, valid: true }
    : null);
  if (!preview) {
    manager.ghost.visible = false;
    return;
  }
  manager.ghost.visible = true;
  manager.ghost.position.set(preview.x, sampleTerrainHeight(preview.x, preview.z), preview.z);
  manager.ghostMat.color.set(preview.valid ? '#6df2e3' : '#d9483b');
}

import * as THREE from '../../vendor/three.module.min.js';
import { createCanyonToonMaterial } from '../shader/canyonToonShader.js';

export function createHeroRig(atlas) {
  const root = new THREE.Group();
  root.name = 'hero_rig';
  const model = new THREE.Group();
  model.scale.setScalar(1.8);

  const cloakMat = createCanyonToonMaterial({ color: '#d45a2a', shadowColor: '#692814', rimColor: '#ffba49', rimStrength: 0.65 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: '#2ec4b6', roughness: 0.52, flatShading: true });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#e6be98', roughness: 0.68, flatShading: true });
  const hemMat = new THREE.MeshStandardMaterial({ color: '#f5ebd6', roughness: 0.72, flatShading: true });
  const bootMat = new THREE.MeshStandardMaterial({ color: '#2b1b12', roughness: 0.85, flatShading: true });
  const inkMat = new THREE.MeshBasicMaterial({ color: '#1b120c', side: THREE.BackSide });
  const copperMat = new THREE.MeshStandardMaterial({ color: '#c9853b', map: atlas?.copper || null, metalness: 0.56, roughness: 0.34, flatShading: true });
  const cyanGlow = new THREE.MeshBasicMaterial({ color: '#6df2e3' });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#1f150f' });

  const addOutlined = (parent, geo, mat, px, py, pz, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    const ink = new THREE.Mesh(geo, inkMat);
    ink.position.copy(m.position);
    ink.rotation.copy(m.rotation);
    ink.scale.setScalar(1.07);
    parent.add(m, ink);
    return m;
  };

  const body = new THREE.Group();
  addOutlined(body, new THREE.CylinderGeometry(0.32, 0.54, 0.92, 7), cloakMat, 0, 0.86, 0);
  addOutlined(body, new THREE.CylinderGeometry(0.46, 0.52, 0.24, 7), hemMat, 0, 0.34, 0);
  [-0.18, 0.18].forEach((bx) => addOutlined(body, new THREE.BoxGeometry(0.18, 0.28, 0.3), bootMat, bx, 0.14, 0.05));

  const head = addOutlined(body, new THREE.SphereGeometry(0.28, 10, 8), skinMat, 0, 1.56, 0.04);
  [[-0.1, 1.57, 0.28], [0.1, 1.57, 0.28]].forEach(([ex, ey, ez]) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeMat);
    eye.position.set(ex, ey, ez);
    body.add(eye);
  });
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.08), bootMat);
  brow.position.set(0, 1.65, 0.27);
  body.add(brow);

  addOutlined(body, new THREE.ConeGeometry(0.42, 0.56, 6), cloakMat, 0, 1.82, -0.05, -0.26, 0, 0);
  addOutlined(body, new THREE.TorusGeometry(0.27, 0.045, 6, 12), copperMat, 0, 1.69, 0.04, Math.PI * 0.44, 0, 0);
  [-0.1, 0.1].forEach((gx) => addOutlined(body, new THREE.CylinderGeometry(0.085, 0.085, 0.08, 8), cyanGlow, gx, 1.71, 0.29, Math.PI * 0.5, 0, 0));

  addOutlined(body, new THREE.TorusGeometry(0.32, 0.11, 6, 12), scarfMat, 0, 1.32, 0, Math.PI * 0.5, 0, 0);
  addOutlined(body, new THREE.BoxGeometry(0.16, 0.65, 0.08), scarfMat, -0.22, 1.05, -0.34, 0.24, 0, 0.18);
  addOutlined(body, new THREE.BoxGeometry(0.14, 0.54, 0.08), scarfMat, -0.1, 1.08, -0.37, 0.3, 0, 0.06);

  [-0.15, 0.15].forEach((px) => {
    addOutlined(body, new THREE.CylinderGeometry(0.12, 0.13, 0.62, 7), copperMat, px, 1.02, -0.4);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.12, 6), copperMat);
    cap.position.set(px, 1.37, -0.4);
    body.add(cap);
  });
  const sightGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 8), cyanGlow);
  sightGlass.position.set(0, 1.04, -0.44);
  body.add(sightGlass);

  addOutlined(body, new THREE.CylinderGeometry(0.09, 0.08, 0.46, 6), cloakMat, -0.38, 1.08, 0.2, -0.95, 0.3, 0);
  addOutlined(body, new THREE.CylinderGeometry(0.09, 0.08, 0.46, 6), cloakMat, 0.4, 1.08, 0.16, -0.85, -0.15, 0);

  const lancePivot = new THREE.Group();
  lancePivot.position.set(0.36, 0.98, 0.24);
  addOutlined(lancePivot, new THREE.CylinderGeometry(0.055, 0.065, 2.35, 6), copperMat, 0, 0, 0.85, Math.PI * 0.5, 0, 0);
  addOutlined(lancePivot, new THREE.CylinderGeometry(0.16, 0.09, 0.36, 6), copperMat, 0, 0, 1.88, Math.PI * 0.5, 0, 0);
  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 5), cyanGlow);
  blade.rotation.x = Math.PI * 0.5;
  blade.position.z = 2.18;
  lancePivot.add(blade);

  const jetGroup = new THREE.Group();
  jetGroup.position.set(0, 0, 2.15);
  const jetOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.54, 1.9, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: '#6df2e3', transparent: true, opacity: 0.44, side: THREE.DoubleSide, depthWrite: false }),
  );
  jetOuter.rotation.x = -Math.PI * 0.5;
  jetOuter.position.z = 0.85;
  const jetCore = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 1.75, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: '#fff8cc', transparent: true, opacity: 0.86, side: THREE.DoubleSide, depthWrite: false }),
  );
  jetCore.rotation.x = -Math.PI * 0.5;
  jetCore.position.z = 0.80;
  jetGroup.add(jetOuter, jetCore);

  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.16 + i * 0.06, 8, 8),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#b9fbf2' : '#6df2e3', transparent: true, opacity: 0.42 - i * 0.05, depthWrite: false }),
    );
    puff.position.set((i % 2 === 0 ? 0.08 : -0.08), (i % 3) * 0.06 - 0.04, 0.25 + i * 0.28);
    jetGroup.add(puff);
  }

  const impactBurst = new THREE.Group();
  impactBurst.position.set(0, 0.12, 1.35);
  const flashCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  const haloRing = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 8), new THREE.MeshBasicMaterial({ color: '#6df2e3', transparent: true, opacity: 0.55, depthWrite: false }));
  impactBurst.add(flashCore, haloRing);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.78, 4), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#ffe45e' : '#ffffff' }));
    spike.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0);
    spike.rotation.z = a - Math.PI * 0.5;
    impactBurst.add(spike);
  }
  const swingArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.085, 6, 16, Math.PI * 0.85),
    new THREE.MeshBasicMaterial({ color: '#fff4b8', transparent: true, opacity: 0.9 }),
  );
  swingArc.rotation.set(Math.PI * 0.36, -0.3, -Math.PI * 0.42);
  const swingHalo = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.055, 6, 16, Math.PI * 0.85),
    new THREE.MeshBasicMaterial({ color: '#6df2e3', transparent: true, opacity: 0.78 }),
  );
  swingHalo.rotation.copy(swingArc.rotation);
  impactBurst.add(swingArc, swingHalo);
  for (let s = 0; s < 3; s++) {
    const streak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.05, 1.35, 5),
      new THREE.MeshBasicMaterial({ color: s === 1 ? '#ffd95e' : '#6df2e3', transparent: true, opacity: 0.82 }),
    );
    streak.rotation.x = Math.PI * 0.5;
    streak.position.set((s - 1) * 0.38, (s % 2) * 0.25 - 0.1, -0.75);
    impactBurst.add(streak);
  }
  jetGroup.add(impactBurst);
  jetGroup.visible = false;

  lancePivot.add(jetGroup);
  model.add(body, lancePivot);
  root.add(model);
  return { root, model, body, lancePivot, jetGroup, jetOuter, jetCore, impactBurst };
}

export function updateHeroRig(rig, player, time = 0) {
  if (!rig || !player) return;
  rig.root.position.set(player.x, player.y || 0, player.z);
  rig.root.rotation.y = Math.PI * 0.5 - (player.aimAngle || 0);

  const moving = Math.hypot(player.vx || 0, player.vz || 0) > 0.4;
  rig.body.position.y = moving ? Math.abs(Math.sin(time * 12)) * 0.1 : Math.sin(time * 2.5) * 0.025;
  rig.root.rotation.x = player.dodgeTimer > 0 ? 0.36 : 0;

  const jetActive = Boolean(player.steamJetActive || player.swingTimer > 0);
  rig.jetGroup.visible = jetActive;
  if (jetActive) {
    const pulse = 0.94 + Math.sin(time * 22) * 0.1;
    rig.jetOuter.scale.set(pulse, 1, pulse);
    rig.jetCore.scale.set(pulse, 1, pulse);
    rig.impactBurst.rotation.z = time * 4.5;
    rig.impactBurst.scale.setScalar(1.26 + Math.sin(time * 26) * 0.14);
    rig.lancePivot.position.z = 0.3;
    rig.lancePivot.rotation.y = player.steamJetActive ? 0 : 0.25;
  } else {
    rig.lancePivot.position.z = 0.24;
    rig.lancePivot.rotation.y = 0;
  }
}

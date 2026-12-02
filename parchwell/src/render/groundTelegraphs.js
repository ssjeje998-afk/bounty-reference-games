import * as THREE from '../../vendor/three.module.min.js';
import { getSandmawTelegraph } from '../creatures/sandmawBossAI.js';
import { getLanternBeamDescriptors } from '../crafting/mirrorLantern.js';

export function createGroundTelegraphs() {
  const group = new THREE.Group();

  const bossFissure = new THREE.Group();
  const fissureRim = makeThinRing(1.0, '#d9483b', 0.82);
  const innerGlow = makeThinRing(0.68, '#ffba49', 0.68);
  bossFissure.add(fissureRim, innerGlow);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const crack = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 1.15),
      new THREE.MeshBasicMaterial({ color: '#ff6b3d', transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false }),
    );
    crack.rotation.x = -Math.PI / 2;
    crack.rotation.z = -a;
    crack.position.set(Math.sin(a) * 0.72, 0.02, Math.cos(a) * 0.72);
    bossFissure.add(crack);
  }
  const laneShaft = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 3.8),
    new THREE.MeshBasicMaterial({ color: '#ff7a33', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }),
  );
  laneShaft.rotation.x = -Math.PI / 2;
  laneShaft.position.set(0, 0.03, 2.0);
  bossFissure.add(laneShaft);
  for (let c = 0; c < 3; c++) {
    const chev = new THREE.Mesh(
      new THREE.ConeGeometry(0.52, 0.68, 3),
      new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false }),
    );
    chev.rotation.x = Math.PI / 2;
    chev.position.set(0, 0.04, 1.35 + c * 0.85);
    bossFissure.add(chev);
  }
  bossFissure.visible = false;

  const aimRing = makeThinRing(0.55, '#f5ebd6', 0.55);
  const steamRings = [];
  for (let i = 0; i < 4; i++) {
    const ring = makeThinRing(1.0, '#6df2e3', 0.28);
    ring.visible = false;
    steamRings.push(ring);
    group.add(ring);
  }

  const lanternArcs = [];
  for (let i = 0; i < 3; i++) {
    const arc = makeDashedArc(1.0, '#ffba49', 0.36);
    arc.visible = false;
    lanternArcs.push(arc);
    group.add(arc);
  }

  group.add(bossFissure, aimRing);
  return { group, bossFissure, aimRing, steamRings, lanternArcs };
}

function makeThinRing(radius, colorHex, opacity) {
  const geo = new THREE.RingGeometry(radius * 0.93, radius, 32);
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
  }));
}

function makeDashedArc(radius, colorHex, opacity) {
  const pts = [];
  for (let i = 0; i < 36; i++) {
    if (i % 2 === 1) continue;
    const a0 = (i / 36) * Math.PI * 2;
    const a1 = ((i + 0.85) / 36) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a0) * radius, 0, Math.sin(a0) * radius));
    pts.push(new THREE.Vector3(Math.cos(a1) * radius, 0, Math.sin(a1) * radius));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity,
    depthWrite: false,
  }));
}

export function updateGroundTelegraphs(telegraphs, world, time = 0) {
  if (!telegraphs || !world) return;
  const p = world.player;
  if (p) {
    const ax = p.x + Math.cos(p.aimAngle || 0) * 2.4;
    const az = p.z + Math.sin(p.aimAngle || 0) * 2.4;
    telegraphs.aimRing.position.set(ax, (p.y || 0) + 0.12, az);
    telegraphs.aimRing.scale.setScalar(0.85 + Math.sin(time * 5) * 0.06);
  }

  const bossTel = world.activeBoss ? getSandmawTelegraph(world.activeBoss) : null;
  if (bossTel) {
    telegraphs.bossFissure.visible = true;
    telegraphs.bossFissure.position.set(bossTel.x, 0.14, bossTel.z);
    telegraphs.bossFissure.rotation.y = Math.atan2(-bossTel.x, -bossTel.z);
    telegraphs.bossFissure.scale.setScalar(bossTel.radius * (0.85 + 0.18 * bossTel.progress));
  } else {
    telegraphs.bossFissure.visible = false;
  }

  const arcs = world.steamNetwork?.activeArcs || [];
  telegraphs.steamRings.forEach((ring, idx) => {
    const arc = arcs[idx];
    if (arc) {
      ring.visible = true;
      ring.position.set(arc.x, 0.14, arc.z);
      ring.scale.setScalar(arc.radius * 0.88);
      ring.material.opacity = 0.18 + (arc.life / Math.max(0.1, arc.maxLife)) * 0.16;
    } else {
      ring.visible = false;
    }
  });

  const beams = getLanternBeamDescriptors(world);
  telegraphs.lanternArcs.forEach((arc, idx) => {
    const beam = beams[idx];
    if (beam && world.clock?.phase !== 'day') {
      arc.visible = true;
      arc.position.set(beam.x, 0.16, beam.z);
      arc.scale.setScalar(beam.range * 0.72);
    } else {
      arc.visible = false;
    }
  });
}

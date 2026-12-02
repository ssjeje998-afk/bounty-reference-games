import * as THREE from '../../vendor/three.module.min.js';
import { BALANCE } from '../config/balance.js';
import { createOasisWaterMaterial, updateOasisWaterUniforms } from '../shader/oasisWaterShader.js';
import { createHeatHazeMaterial, updateHeatHazeUniforms } from '../shader/heatHazeShader.js';

export function createOasisMesh(atlas) {
  const group = new THREE.Group();
  group.name = 'oasis_spring';

  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(6.5, 3.8, 0.9, 24),
    new THREE.MeshStandardMaterial({ color: '#1b4042', roughness: 0.88, flatShading: true }),
  );
  basin.position.y = -0.66;
  basin.receiveShadow = true;

  const dryBank = new THREE.Mesh(
    new THREE.RingGeometry(4.0, 6.75, 28),
    new THREE.MeshStandardMaterial({ color: '#d8c5a0', map: atlas?.sand || null, roughness: 0.96, flatShading: true }),
  );
  dryBank.rotation.x = -Math.PI / 2;
  dryBank.position.y = -0.11;
  dryBank.receiveShadow = true;

  const mudCracks = new THREE.Group();
  const fissureMat = new THREE.MeshBasicMaterial({ color: '#2b160b', transparent: true, opacity: 0.86, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.08;
    const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.2), fissureMat);
    crack.rotation.x = -Math.PI / 2;
    crack.rotation.z = -a;
    crack.position.set(Math.sin(a) * 5.25, -0.04, Math.cos(a) * 5.25);
    mudCracks.add(crack);
  }

  const highWaterMark = new THREE.Mesh(
    new THREE.RingGeometry(6.22, 6.62, 36),
    new THREE.MeshBasicMaterial({ color: '#fff7e6', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }),
  );
  highWaterMark.rotation.x = -Math.PI / 2;
  highWaterMark.position.y = 0.02;

  const thresholdRadius = BALANCE.minRadius + (BALANCE.maxRadius - BALANCE.minRadius) * 0.4;
  const minThresholdRing = new THREE.Mesh(
    new THREE.RingGeometry(thresholdRadius - 0.16, thresholdRadius + 0.16, 40),
    new THREE.MeshBasicMaterial({ color: '#ffd25a', transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: false }),
  );
  minThresholdRing.rotation.x = -Math.PI / 2;
  minThresholdRing.position.y = 0.035;

  const waterGeo = new THREE.PlaneGeometry(2, 2, 26, 26);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = createOasisWaterMaterial();
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = BALANCE.maxHeight;

  const rippleA = new THREE.Mesh(
    new THREE.RingGeometry(0.86, 0.94, 28),
    new THREE.MeshBasicMaterial({ color: '#e6fffb', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }),
  );
  rippleA.rotation.x = -Math.PI / 2;
  const rippleB = rippleA.clone();
  rippleB.material = rippleA.material.clone();

  const hazeMat = createHeatHazeMaterial();
  const hazeRing = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.8, 1.9, 24, 1, true), hazeMat);
  hazeRing.position.y = 0.95;

  group.add(basin, dryBank, mudCracks, highWaterMark, minThresholdRing, waterMesh, rippleA, rippleB, hazeRing);
  return { group, waterMesh, waterMat, dryBank, highWaterMark, minThresholdRing, rippleA, rippleB, hazeRing, hazeMat };
}

export function updateOasisMesh(oasis, well, time = 0, tempC = 32) {
  if (!oasis || !well) return;
  const radius = Math.max(BALANCE.minRadius, well.radius || 5.0);
  const surfaceY = well.surfaceY ?? 0.0;
  const wellRatio = (well.level ?? 62) / 100;
  const boil = well.boilPulse ?? 0;

  oasis.waterMesh.scale.set(radius, 1, radius);
  oasis.waterMesh.position.y = surfaceY;
  updateOasisWaterUniforms(oasis.waterMat, time, wellRatio, boil);

  const pA = (time * 0.42) % 1;
  const pB = (time * 0.42 + 0.5) % 1;
  oasis.rippleA.position.y = surfaceY + 0.03;
  oasis.rippleA.scale.setScalar(Math.max(0.4, radius * (0.28 + pA * 0.68)));
  oasis.rippleA.material.opacity = (1 - pA) * 0.48;
  oasis.rippleB.position.y = surfaceY + 0.03;
  oasis.rippleB.scale.setScalar(Math.max(0.4, radius * (0.28 + pB * 0.68)));
  oasis.rippleB.material.opacity = (1 - pB) * 0.48;

  const hazeScale = Math.max(0.55, radius / 6.0);
  oasis.hazeRing.scale.set(hazeScale, 1, hazeScale);
  const hazeStrength = Math.max(boil * 0.85, Math.max(0, (tempC - 34) / 15));
  updateHeatHazeUniforms(oasis.hazeMat, time, hazeStrength, boil);
}

export function getOasisCenterWorld() {
  return { x: 0, y: 0, z: 0 };
}

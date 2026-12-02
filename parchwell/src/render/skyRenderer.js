import * as THREE from '../../vendor/three.module.min.js';
import { createSkyDomeMaterial, updateSkyDomeUniforms } from '../shader/skyDomeShader.js';
import { createSandstormVeilMesh, updateSandstormUniforms, getSandstormTintForPhase } from '../shader/sandstormShader.js';
import { createSeededRng } from '../save/seedPrng.js';

function createStarTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(8, 8, 0, 8, 8, 7.5);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.6, 'rgba(240,247,255,0.75)');
  g.addColorStop(1, 'rgba(240,247,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 16);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createSkyRenderer(seed = 42) {
  const group = new THREE.Group();
  const domeMat = createSkyDomeMaterial();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(112, 28, 18), domeMat);
  dome.name = 'sky_dome';

  const orbGroup = new THREE.Group();
  const orbMat = new THREE.MeshBasicMaterial({ color: '#eef4ff' });
  const celestialOrb = new THREE.Mesh(new THREE.CircleGeometry(4.3, 24), orbMat);
  const maskMat = new THREE.MeshBasicMaterial({ color: '#152246' });
  const crescentMask = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24), maskMat);
  crescentMask.position.set(1.45, 0.95, 0.12);
  const haloMat = new THREE.MeshBasicMaterial({ color: '#9ab9ff', transparent: true, opacity: 0.36 });
  const orbHalo = new THREE.Mesh(new THREE.CircleGeometry(7.6, 24), haloMat);
  orbHalo.position.z = -0.1;
  orbGroup.add(orbHalo, celestialOrb, crescentMask);
  orbGroup.position.set(7.0, 12.6, -56);

  const starCount = 320;
  const starPos = new Float32Array(starCount * 3);
  const rng = createSeededRng(seed + 404);
  for (let i = 0; i < starCount; i++) {
    const theta = rng.range(0, Math.PI * 2);
    const phi = rng.range(0.05, Math.PI * 0.44);
    const rad = 98;
    starPos[i * 3] = Math.cos(theta) * Math.cos(phi) * rad;
    starPos[i * 3 + 1] = Math.sin(phi) * rad;
    starPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * rad;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: '#f2f7ff', size: 1.15, map: createStarTexture(), alphaTest: 0.05, transparent: true, opacity: 0.94, depthWrite: false });
  const starPoints = new THREE.Points(starGeo, starMat);

  const veilA = createSandstormVeilMesh(96, 15);
  veilA.position.set(0, 6.2, -32);
  const veilB = createSandstormVeilMesh(96, 13);
  veilB.position.set(-22, 5.5, 18);
  veilB.rotation.y = Math.PI * 0.45;

  group.add(dome, starPoints, orbGroup, veilA, veilB);
  return { group, domeMat, orbGroup, celestialOrb, orbMat, crescentMask, maskMat, haloMat, starMat, veilA, veilB };
}

export function updateSkyRenderer(sky, world, time = 0) {
  if (!sky) return;
  const phase = world?.clock?.phase ?? 'day';
  const weather = world?.weather || world?.weatherDirector?.current;
  const isNight = phase === 'night';
  let topColor = '#226596';
  let horizonColor = '#f2cc8c';
  let starStrength = 0;

  if (phase === 'night') {
    topColor = '#0c1430';
    horizonColor = weather?.id === 'sandstorm' ? '#2c3463' : '#263668';
    starStrength = 0.96;
    sky.orbMat.color.set('#f0f5ff');
    sky.maskMat.color.set('#0e1738');
    sky.haloMat.color.set('#9bbcff');
    sky.haloMat.opacity = 0.36;
    sky.crescentMask.visible = true;
    sky.orbGroup.position.set(7.0, 12.6, -56);
  } else if (phase === 'dusk') {
    topColor = '#252c59';
    horizonColor = '#e37239';
    starStrength = 0.38;
    sky.orbMat.color.set('#ffba49');
    sky.haloMat.color.set('#ff8e38');
    sky.haloMat.opacity = 0.34;
    sky.crescentMask.visible = false;
    sky.orbGroup.position.set(-20, 12.2, -56);
  } else if (phase === 'dawn') {
    topColor = '#2d4b7a';
    horizonColor = '#ffc26b';
    starStrength = 0.2;
    sky.orbMat.color.set('#ffe5b0');
    sky.haloMat.color.set('#ffba49');
    sky.haloMat.opacity = 0.3;
    sky.crescentMask.visible = false;
    sky.orbGroup.position.set(16, 12.8, -56);
  } else {
    topColor = '#236696';
    horizonColor = '#f2cd8c';
    sky.orbMat.color.set('#fff5cc');
    sky.haloMat.color.set('#ffd47e');
    sky.haloMat.opacity = 0.32;
    sky.crescentMask.visible = false;
    sky.orbGroup.position.set(13, 15.2, -54);
  }

  sky.starMat.opacity = starStrength;
  updateSkyDomeUniforms(sky.domeMat, {
    time,
    topColor,
    horizonColor,
    starStrength,
    moonDir: sky.orbGroup.position.clone().normalize(),
  });
  sky.orbGroup.lookAt(0, 2.2, 0);

  const wind = (weather?.windStrength ?? 0.22) * (isNight ? 0.52 : 0.45);
  const tint = getSandstormTintForPhase(isNight);
  updateSandstormUniforms(sky.veilA.material, time, wind, tint);
  updateSandstormUniforms(sky.veilB.material, time * 1.12, wind * 0.75, tint);
}

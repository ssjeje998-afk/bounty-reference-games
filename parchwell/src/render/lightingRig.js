import * as THREE from '../../vendor/three.module.min.js';
import { getSunMoonAngles } from '../world/dayNightCycle.js';

export function createLightingRig(scene) {
  const hemi = new THREE.HemisphereLight('#ffe5b4', '#7c4128', 0.95);
  const mainDir = new THREE.DirectionalLight('#fff1d0', 1.5);
  mainDir.position.set(18, 28, 14);
  mainDir.castShadow = true;
  mainDir.shadow.mapSize.set(1024, 1024);
  mainDir.shadow.camera.near = 2;
  mainDir.shadow.camera.far = 96;
  const d = 36;
  mainDir.shadow.camera.left = -d;
  mainDir.shadow.camera.right = d;
  mainDir.shadow.camera.top = d;
  mainDir.shadow.camera.bottom = -d;
  mainDir.shadow.bias = -0.0008;

  const oasisLight = new THREE.PointLight('#2ec4b6', 2.6, 28, 1.25);
  oasisLight.position.set(0, 2.4, 0);

  const lanternA = new THREE.PointLight('#ffba49', 2.4, 22, 1.4);
  lanternA.position.set(5, 2.5, -3);
  const lanternB = new THREE.PointLight('#ffba49', 2.1, 22, 1.4);
  lanternB.position.set(-5, 2.5, 3);
  const pylonGlow = new THREE.PointLight('#6df2e3', 1.8, 16, 1.4);
  pylonGlow.position.set(-4, 2.6, 2);

  scene.add(hemi, mainDir, oasisLight, lanternA, lanternB, pylonGlow);
  return { hemi, mainDir, oasisLight, lanternA, lanternB, pylonGlow, sunDir: new THREE.Vector3(0.5, 0.8, 0.3).normalize() };
}

export function updateLightingRig(rig, world, time = 0) {
  if (!rig) return;
  const phase = world?.clock?.phase ?? 'day';
  const angles = getSunMoonAngles(world?.clock);
  const boil = world?.well?.boilPulse ?? 0;
  const wellRatio = Math.max(0.2, (world?.well?.level ?? 62) / 100);

  if (phase === 'night') {
    rig.hemi.color.set('#6f8cd1');
    rig.hemi.groundColor.set('#2c1d28');
    rig.hemi.intensity = 1.08;
    rig.mainDir.color.set('#cadcff');
    rig.mainDir.intensity = 1.38;
    rig.mainDir.position.set(-14, 22, -20);
  } else if (phase === 'dusk' || phase === 'dawn') {
    rig.hemi.color.set('#ffbd75');
    rig.hemi.groundColor.set('#5e2e24');
    rig.hemi.intensity = 0.96;
    rig.mainDir.color.set('#ff9e58');
    rig.mainDir.intensity = 1.35;
    rig.mainDir.position.set(-22, 13, 14);
  } else {
    rig.hemi.color.set('#fff2d4');
    rig.hemi.groundColor.set('#b0693f');
    rig.hemi.intensity = 1.02;
    rig.mainDir.color.set('#fff5da');
    rig.mainDir.intensity = 1.72;
    const sx = Math.cos(angles.sunElevation) * 20;
    rig.mainDir.position.set(sx, 27, 14);
  }
  rig.sunDir.copy(rig.mainDir.position).normalize();
  rig.oasisLight.intensity = (phase === 'night' ? 4.6 : 1.4) * wellRatio + boil * 2.0;
  rig.oasisLight.color.set(boil > 0.25 ? '#6df2e3' : '#2ec4b6');

  const warmSources = (world?.structures || []).filter(
    (s) => s.hp > 0 && (s.type === 'mirror_lantern' || s.type === 'hearth_still' || s.type === 'prism_beacon' || s.type === 'signal_brazier'),
  );
  const flicker = 1.0 + Math.sin(time * 7.5) * 0.08;
  [rig.lanternA, rig.lanternB].forEach((lt, idx) => {
    const src = warmSources[idx];
    if (src) {
      lt.position.set(src.x, (src.y || 0) + 2.5, src.z);
      lt.intensity = (phase === 'night' || phase === 'dusk' ? 4.4 : 0.8) * flicker;
    } else {
      lt.intensity = phase === 'night' ? 0.85 * flicker : 0;
    }
  });

  const pylon = (world?.structures || []).find((s) => s.hp > 0 && s.type === 'steam_pylon');
  if (pylon && (phase === 'night' || phase === 'dusk' || boil > 0.2)) {
    rig.pylonGlow.position.set(pylon.x, (pylon.y || 0) + 2.4, pylon.z);
    rig.pylonGlow.intensity = (1.6 + boil * 1.8) * flicker;
  } else {
    rig.pylonGlow.intensity = 0;
  }
}

export function applyLightingPreset(rig, presetName) {
  if (!rig) return;
  const fakeWorld = { clock: { phase: presetName, hour: presetName === 'night' ? 23 : 14 }, well: { level: 62, boilPulse: 0 }, structures: [] };
  updateLightingRig(rig, fakeWorld, 0);
}

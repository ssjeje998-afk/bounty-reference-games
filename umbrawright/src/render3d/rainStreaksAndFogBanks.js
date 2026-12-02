// Weather you can see: slanted rain streaks that fall with the wind, and low fog banks that drift through the
// clearing and swallow the far edge of the light.
import * as THREE from '../../vendor/three.module.min.js';
import { hashOfPoint } from '../world/seededRandom.js';
import { softGlowTexture } from './woodGrainTexture.js';

export function buildWeather(scene) {
  const streaks = 700;
  const rainGeometry = new THREE.BufferGeometry();
  rainGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(streaks * 6), 3));
  const rain = new THREE.LineSegments(rainGeometry, new THREE.LineBasicMaterial({ color: 0xbfd4ff, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  rain.frustumCulled = false;
  scene.add(rain);
  const banks = [];
  for (let i = 0; i < 14; i += 1) {
    const bank = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: 0xc9cfe0, transparent: true, opacity: 0, depthWrite: false }));
    bank.scale.set(26, 7, 1);
    scene.add(bank);
    banks.push(bank);
  }

  return {
    update(world, time) {
      const weather = world.weather;
      const focusX = world.camera.focusX;
      const focusZ = world.camera.focusZ;
      rain.visible = weather.rain > 0.02;
      if (rain.visible) {
        const at = rainGeometry.attributes.position;
        const slantX = weather.wind.dx * weather.wind.strength * 1.6;
        const slantZ = weather.wind.dz * weather.wind.strength * 1.6;
        for (let i = 0; i < streaks; i += 1) {
          const fall = (time * (1.1 + hashOfPoint(i, 2) * 0.5) + hashOfPoint(i, 7)) % 1;
          const y = 15 - fall * 15;
          const x = focusX + (hashOfPoint(i, 3) - 0.5) * 46 + slantX * (1 - fall) * -6;
          const z = focusZ - 4 + (hashOfPoint(i, 5) - 0.5) * 34 + slantZ * (1 - fall) * -6;
          at.setXYZ(i * 2, x, y, z);
          at.setXYZ(i * 2 + 1, x - slantX * 0.5, y + 1.0, z - slantZ * 0.5);
        }
        at.needsUpdate = true;
        rain.material.opacity = weather.rain * 0.55;
      }
      const dim = 1 - world.light.darkness * 0.72;
      banks.forEach((bank, i) => {
        bank.visible = weather.fog > 0.03;
        const drift = ((time * 0.012 + hashOfPoint(i, 4)) % 1) - 0.5;
        bank.position.set(focusX + drift * 80, 1.4 + hashOfPoint(i, 6) * 1.6, focusZ - 22 + hashOfPoint(i, 8) * 30);
        bank.material.opacity = weather.fog * 0.34;
        bank.material.color.setRGB(0.8 * dim, 0.83 * dim, 0.9 * dim + 0.04);
      });
    },
  };
}

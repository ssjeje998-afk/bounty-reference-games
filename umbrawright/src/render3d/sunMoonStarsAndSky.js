// The sky above the treeline: a dome that fades from deep overhead to a pale misty horizon (the same colour the
// far trees fade into), stars that come out with the dark, a large cream moon with a halo, long clouds that
// drift across it and catch its light, and a low sun that sinks west at dusk. An overcast sky hides the moon and
// the stars; a duskflock wheeling overhead leaves half the starlight.
import * as THREE from '../../vendor/three.module.min.js';
import { starlightUnderTheFlock } from '../creatures/duskflockDimsTheStarlight.js';
import { hashOfPoint } from '../world/seededRandom.js';
import { cloudTexture, moonFaceTexture, softGlowTexture } from './woodGrainTexture.js';

export function buildSky(scene) {
  const domeGeometry = new THREE.SphereGeometry(390, 24, 18);
  domeGeometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(domeGeometry.attributes.position.count * 3), 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  const starCount = 700;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const around = (hashOfPoint(i, 1.7) - 0.5) * 2.6 - Math.PI / 2; // spread across the north
    const up = 0.03 + Math.pow(hashOfPoint(i, 5.3), 1.6) * 0.5;
    positions[i * 3] = Math.cos(around) * Math.cos(up) * 300;
    positions[i * 3 + 1] = Math.sin(up) * 300;
    positions[i * 3 + 2] = Math.sin(around) * Math.cos(up) * 300;
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xe8ecff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  stars.frustumCulled = false;
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonFaceTexture(), fog: false, transparent: true, depthWrite: false }));
  moon.scale.setScalar(MOON_RADIUS * 2);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: 0xaab8ff, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  halo.scale.setScalar(MOON_RADIUS * 8);
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: 0xffd9a0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  sun.scale.setScalar(90);
  const clouds = [0, 1, 2, 3, 4, 5].map((i) => {
    const cloud = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTexture(), fog: false, transparent: true, depthWrite: false }));
    cloud.scale.set(150 + hashOfPoint(i, 3) * 110, 26 + hashOfPoint(i, 4) * 16, 1);
    cloud.renderOrder = -5;
    return cloud;
  });
  halo.renderOrder = -8;
  moon.renderOrder = -7;
  stars.renderOrder = -9;
  scene.add(dome, stars, halo, moon, sun, ...clouds);
  const tint = domeGeometry.attributes.color;
  const at = domeGeometry.attributes.position;

  return {
    update(world, clock, weather, camera, colours) {
      const clear = 1 - Math.max(weather.rain * 0.7, weather.fog * 0.9);
      const dark = clock.darkness;
      const open = 1 - (weather.gloom ?? 0);
      dome.position.copy(camera.position);
      // Overhead it is deeper; the horizon is the misty colour everything far away fades into.
      const low = colours.horizon;
      const high = [colours.sky[0] * (0.62 - dark * 0.3), colours.sky[1] * (0.66 - dark * 0.32), colours.sky[2] * (0.8 - dark * 0.22)];
      for (let i = 0; i < at.count; i += 1) {
        const k = Math.pow(Math.max(0, Math.min(1, at.getY(i) / 150)), 0.6);
        tint.setXYZ(i, low[0] + (high[0] - low[0]) * k, low[1] + (high[1] - low[1]) * k, low[2] + (high[2] - low[2]) * k);
      }
      tint.needsUpdate = true;
      stars.position.set(camera.position.x, 0, camera.position.z);
      stars.material.opacity = dark * clear * open * starlightUnderTheFlock(world) * (0.8 + Math.sin(world.time * 2.3) * 0.08);
      // The moon stays over the north-east, low enough to sit in the band of sky above the trees.
      moon.position.set(camera.position.x + (world.camera.frame?.moonX ?? 150), world.camera.frame?.moonY ?? MOON_HEIGHT, camera.position.z - 265);
      halo.position.copy(moon.position);
      moon.material.opacity = dark * (0.4 + clear * 0.6) * open;
      halo.material.opacity = dark * 0.55 * clear * open;
      moon.visible = halo.visible = dark > 0.02;
      sun.position.set(camera.position.x + clock.sun.x * 240, Math.max(8, clock.sun.y * 110), camera.position.z - 250);
      sun.material.opacity = (1 - dark) * clear * (clock.sun.y < 0.5 ? 0.95 : 0.35);
      sun.visible = dark < 0.95;
      clouds.forEach((cloud, i) => {
        const drift = ((world.time * 0.004 * (0.6 + hashOfPoint(i, 8)) + hashOfPoint(i, 6)) % 1) - 0.5;
        cloud.position.set(camera.position.x + drift * 620 + (i === 0 ? 40 : 0), 22 + hashOfPoint(i, 9) * 62, camera.position.z - 255 + i);
        const lit = 1 - dark * 0.45;
        cloud.material.color.setRGB(lit * (0.86 + (1 - dark) * 0.14), lit * (0.86 + (1 - dark) * 0.1), lit * 1.0 + dark * 0.2);
        cloud.material.opacity = (0.5 + (1 - clear) * 0.45) * (0.55 + (1 - dark) * 0.4);
      });
    },
  };
}

export const MOON_HEIGHT = 46;
export const MOON_RADIUS = 21;

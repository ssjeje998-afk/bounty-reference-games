import * as THREE from '../../vendor/three.module.min.js';
import { createSeededRng } from '../save/seedPrng.js';

function createSoftCircleTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 15);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createParticleSystem(seed = 42, count = 260) {
  const group = new THREE.Group();
  const rng = createSeededRng(seed + 88);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const life = new Float32Array(count);
  const sandColor = new THREE.Color('#e8c589');

  for (let i = 0; i < count; i++) {
    positions[i * 3] = rng.range(-24, 24);
    positions[i * 3 + 1] = rng.range(0.4, 7.5);
    positions[i * 3 + 2] = rng.range(-24, 24);
    velocities[i * 3] = rng.range(2.2, 5.2);
    velocities[i * 3 + 1] = rng.range(-0.15, 0.35);
    velocities[i * 3 + 2] = rng.range(-0.7, 0.7);
    life[i] = rng.range(0.5, 4.0);
    colors[i * 3] = sandColor.r;
    colors[i * 3 + 1] = sandColor.g;
    colors[i * 3 + 2] = sandColor.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.34,
    map: createSoftCircleTexture(),
    alphaTest: 0.04,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  }));

  const streakCount = 44;
  const streakPos = new Float32Array(streakCount * 6);
  for (let i = 0; i < streakCount; i++) {
    const sx = rng.range(-24, 24);
    const sy = rng.range(1.4, 9.5);
    const sz = rng.range(-20, 14);
    streakPos[i * 6] = sx;
    streakPos[i * 6 + 1] = sy;
    streakPos[i * 6 + 2] = sz;
    streakPos[i * 6 + 3] = sx + 2.8;
    streakPos[i * 6 + 4] = sy - 0.55;
    streakPos[i * 6 + 5] = sz + 0.4;
  }
  const streakGeo = new THREE.BufferGeometry();
  streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPos, 3));
  const streakMat = new THREE.LineBasicMaterial({ color: '#d99a5b', transparent: true, opacity: 0.34, depthWrite: false });
  const streaks = new THREE.LineSegments(streakGeo, streakMat);

  group.add(points, streaks);
  return { points: group, geo, positions, colors, velocities, life, count, cursor: 0, rng, streakGeo, streakMat, streakCount };
}

export function emitBurstParticles(sys, x, y, z, colorHex = '#6df2e3', burstCount = 24, mode = 'steam') {
  if (!sys) return;
  const col = new THREE.Color(colorHex);
  for (let n = 0; n < burstCount; n++) {
    const i = sys.cursor;
    sys.cursor = (sys.cursor + 1) % sys.count;
    const angle = (n / Math.max(1, burstCount)) * Math.PI * 2;
    sys.positions[i * 3] = x + Math.cos(angle) * 0.42;
    sys.positions[i * 3 + 1] = y + 0.35;
    sys.positions[i * 3 + 2] = z + Math.sin(angle) * 0.42;
    const speed = mode === 'steam' ? 3.8 : 2.5;
    sys.velocities[i * 3] = Math.cos(angle) * speed;
    sys.velocities[i * 3 + 1] = mode === 'steam' ? 3.0 : 2.2;
    sys.velocities[i * 3 + 2] = Math.sin(angle) * speed;
    sys.life[i] = 1.25;
    sys.colors[i * 3] = col.r;
    sys.colors[i * 3 + 1] = col.g;
    sys.colors[i * 3 + 2] = col.b;
  }
}

export function updateParticleSystem(sys, world, dt = 0.016, time = 0) {
  if (!sys || dt <= 0) return;
  const wind = world?.weather?.windStrength ?? 0.3;
  const isNight = world?.clock?.phase === 'night';
  const ambientTint = new THREE.Color(isNight ? '#a6b6d8' : '#e8c589');

  sys.streakMat.opacity = wind > 0.35 ? Math.min(0.42, wind * 0.4) : 0.08;
  const sArr = sys.streakGeo.attributes.position.array;
  for (let i = 0; i < sys.streakCount; i++) {
    const step = dt * (8 + wind * 12);
    sArr[i * 6] += step;
    sArr[i * 6 + 3] += step;
    if (sArr[i * 6] > 26) {
      sArr[i * 6] -= 52;
      sArr[i * 6 + 3] = sArr[i * 6] + 2.8;
    }
  }
  sys.streakGeo.attributes.position.needsUpdate = true;

  for (let i = 0; i < sys.count; i++) {
    sys.life[i] -= dt;
    sys.positions[i * 3] += sys.velocities[i * 3] * (0.4 + wind) * dt;
    sys.positions[i * 3 + 1] += sys.velocities[i * 3 + 1] * dt;
    sys.positions[i * 3 + 2] += sys.velocities[i * 3 + 2] * dt;
    if (sys.life[i] <= 0 || Math.abs(sys.positions[i * 3]) > 28) {
      const idx = (i * 17 + Math.floor(time * 10)) % 97;
      sys.positions[i * 3] = -24 + (idx / 97) * 48;
      sys.positions[i * 3 + 1] = 0.4 + (i % 9) * 0.65;
      sys.positions[i * 3 + 2] = -20 + ((i * 23) % 40);
      sys.velocities[i * 3] = 2.4 + wind * 4.2;
      sys.velocities[i * 3 + 1] = 0.15;
      sys.velocities[i * 3 + 2] = Math.sin(i) * 0.4;
      sys.life[i] = 2.5 + (i % 5) * 0.4;
      sys.colors[i * 3] = ambientTint.r;
      sys.colors[i * 3 + 1] = ambientTint.g;
      sys.colors[i * 3 + 2] = ambientTint.b;
    }
  }
  sys.geo.attributes.position.needsUpdate = true;
  sys.geo.attributes.color.needsUpdate = true;
}

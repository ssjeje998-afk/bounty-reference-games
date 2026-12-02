import * as THREE from '../../vendor/three.module.min.js';
import { createSeededRng } from '../save/seedPrng.js';

export function createTextureAtlas(seed = 42) {
  return {
    sand: createSandTexture(seed + 1),
    terracotta: createTerracottaTexture(seed + 2),
    reed: createReedTexture(seed + 3),
    copper: createCopperTexture(seed + 4),
  };
}

function makeCanvasTexture(size, painter, repeat = 1) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  painter(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.needsUpdate = true;
  return tex;
}

export function createSandTexture(seed = 43) {
  const rng = createSeededRng(seed);
  return makeCanvasTexture(128, (ctx, size) => {
    ctx.fillStyle = '#e5c185';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? 'rgba(201, 133, 68, 0.16)' : 'rgba(247, 224, 178, 0.14)';
      ctx.fillRect(0, y, size, 2);
    }
    for (let i = 0; i < 280; i++) {
      const x = rng.int(0, size - 2);
      const y = rng.int(0, size - 2);
      ctx.fillStyle = rng.chance(0.5) ? 'rgba(124, 65, 40, 0.18)' : 'rgba(255, 244, 214, 0.22)';
      ctx.fillRect(x, y, 2, 2);
    }
  }, 6);
}

export function createTerracottaTexture(seed = 44) {
  const rng = createSeededRng(seed);
  return makeCanvasTexture(128, (ctx, size) => {
    ctx.fillStyle = '#c96d44';
    ctx.fillRect(0, 0, size, size);
    const strata = ['#b85e38', '#8f472c', '#d78458', '#7c4128'];
    for (let y = 0; y < size; y += 10) {
      ctx.fillStyle = strata[Math.floor(y / 10) % strata.length];
      ctx.globalAlpha = 0.28;
      ctx.fillRect(0, y, size, rng.int(4, 9));
    }
    ctx.globalAlpha = 0.2;
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = '#2b1912';
      ctx.fillRect(rng.int(0, size - 3), rng.int(0, size - 2), rng.int(2, 5), 2);
    }
    ctx.globalAlpha = 1;
  }, 2);
}

export function createReedTexture(seed = 45) {
  const rng = createSeededRng(seed);
  return makeCanvasTexture(128, (ctx, size) => {
    ctx.fillStyle = '#538a4b';
    ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 6) {
      ctx.fillStyle = x % 12 === 0 ? '#6aa85d' : '#3d6938';
      ctx.fillRect(x, 0, 3, size);
    }
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = 'rgba(232, 197, 137, 0.22)';
      ctx.fillRect(rng.int(0, size - 4), rng.int(0, size - 2), 4, 2);
    }
  }, 1);
}

export function createCopperTexture(seed = 46) {
  const rng = createSeededRng(seed);
  return makeCanvasTexture(128, (ctx, size) => {
    ctx.fillStyle = '#c9853b';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 140; i++) {
      const r = rng.int(3, 8);
      ctx.fillStyle = rng.chance(0.5) ? 'rgba(255, 206, 138, 0.16)' : 'rgba(92, 48, 22, 0.18)';
      ctx.beginPath();
      ctx.arc(rng.int(0, size), rng.int(0, size), r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1);
}

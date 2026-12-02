import { BALANCE } from '../config/balance.js';
import { sampleBiomeAt } from '../config/biomes.js';

export function sampleTerrainHeight(x, z) {
  const r = Math.hypot(x, z);
  const angle = Math.atan2(z, x);
  if (r < 6.8) {
    const basinNorm = r / 6.8;
    return -0.75 + basinNorm * basinNorm * 0.78;
  }
  if (r < 16.5) {
    const terraceRipple = Math.sin(x * 0.22) * Math.cos(z * 0.22) * 0.08;
    return 0.05 + terraceRipple;
  }
  const duneWave =
    Math.sin(x * 0.14 + z * 0.09) * 0.55 +
    Math.cos(z * 0.17 - x * 0.06) * 0.42;
  const canyonPass = Math.sin(angle * 3.0 + 0.6) * 0.45 + 0.55;
  const outerRim = Math.max(0, (r - 36) / 14);
  const mesaLift = outerRim * outerRim * (2.6 + canyonPass * 2.4);
  const ridgeBump = sampleBiomeAt(x, z).id === 'obsidian_ridge' ? Math.max(0, (r - 22) * 0.06) : 0;
  return Number((0.12 + duneWave * 0.6 + mesaLift + ridgeBump).toFixed(3));
}

export function sampleTerrainSlope(x, z) {
  const eps = 0.5;
  const hx = sampleTerrainHeight(x + eps, z) - sampleTerrainHeight(x - eps, z);
  const hz = sampleTerrainHeight(x, z + eps) - sampleTerrainHeight(x, z - eps);
  return Number(Math.hypot(hx, hz).toFixed(3));
}

export function getBiomeInfoAt(x, z) {
  return sampleBiomeAt(x, z);
}

export function isWalkablePoint(x, z, wellRadius = 4.5) {
  const r = Math.hypot(x, z);
  if (r < Math.max(1.8, wellRadius * 0.72)) return false;
  if (r > BALANCE.arenaRadius - 2.0) return false;
  return true;
}

export function clampToArena(x, z, wellRadius = 4.5) {
  let rx = x;
  let rz = z;
  const r = Math.hypot(rx, rz);
  const minR = Math.max(1.8, wellRadius * 0.74);
  const maxR = BALANCE.arenaRadius - 2.2;
  if (r < 0.001) {
    return { x: minR, z: 0 };
  }
  if (r < minR) {
    const s = minR / r;
    rx *= s;
    rz *= s;
  } else if (r > maxR) {
    const s = maxR / r;
    rx *= s;
    rz *= s;
  }
  return { x: Number(rx.toFixed(3)), z: Number(rz.toFixed(3)) };
}

import { clampToArena, sampleTerrainHeight } from '../world/canyonBiomes.js';
import { getStatusSpeedMult } from '../combat/statusEffects.js';

export function isMirageBeetleSpooked(creature, playerX, playerZ) {
  if (!creature) return false;
  return Math.hypot(creature.x - playerX, creature.z - playerZ) <= 8.2;
}

export function stepMirageBeetleAI(creature, world, dt) {
  if (!creature || !world?.player || creature.hp <= 0 || dt <= 0) return;
  const p = world.player;
  const speed = (creature.speed || 3.9) * getStatusSpeedMult(creature);
  const dx = creature.x - p.x;
  const dz = creature.z - p.z;
  const dist = Math.max(0.01, Math.hypot(dx, dz));

  if (isMirageBeetleSpooked(creature, p.x, p.z)) {
    const fleeSpeed = speed * 1.45;
    const nx = dx / dist;
    const nz = dz / dist;
    const clamped = clampToArena(creature.x + nx * fleeSpeed * dt, creature.z + nz * fleeSpeed * dt, world.well?.radius ?? 4.5);
    creature.x = clamped.x;
    creature.z = clamped.z;
    creature.y = sampleTerrainHeight(creature.x, creature.z);
    creature.facingAngle = Math.atan2(nz, nx);
    creature.spooked = true;
    return;
  }

  creature.spooked = false;
  const wanderAngle = (world.clock?.totalElapsed || 0) * 0.38 + (creature.seedOffset || 0);
  const wx = Math.cos(wanderAngle) * speed * 0.5 * dt;
  const wz = Math.sin(wanderAngle) * speed * 0.5 * dt;
  const clamped = clampToArena(creature.x + wx, creature.z + wz, world.well?.radius ?? 4.5);
  creature.x = clamped.x;
  creature.z = clamped.z;
  creature.y = sampleTerrainHeight(creature.x, creature.z);
  creature.facingAngle = wanderAngle;
}

export function getMirageBeetleLootHint(creature) {
  if (!creature) return '';
  return creature.spooked ? 'FLEEING SCARAB · DROPS SUN-GLASS' : 'MIRAGE BEETLE · SUN-GLASS CARRIER';
}

export function shouldMirageBeetleBurrow(creature, clock) {
  if (!creature || !clock) return false;
  return clock.phase === 'night' && !creature.spooked;
}

export function getMirageBeetleDistance(creature, playerX, playerZ) {
  if (!creature) return Infinity;
  return Number(Math.hypot(creature.x - playerX, creature.z - playerZ).toFixed(1));
}

export function getMirageBeetleGlowFactor(creature, elapsed = 0) {
  if (!creature) return 0.5;
  const base = creature.spooked ? 0.9 : 0.55;
  return Number((base + Math.sin(elapsed * 4.5 + (creature.seedOffset || 0)) * 0.1).toFixed(3));
}

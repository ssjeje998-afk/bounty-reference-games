import { applyStatusEffect } from '../combat/statusEffects.js';
import { damageStructure } from './buildingPlacement.js';

const WALL_TYPES = new Set(['reed_palisade', 'obsidian_wall', 'sand_barricade']);

export function resolveWallCollisions(entity, structures = [], entityRadius = 0.65) {
  if (!entity || !structures.length) return null;
  let hitWall = null;
  for (const s of structures) {
    if (!s || s.hp <= 0 || !WALL_TYPES.has(s.type)) continue;
    const dx = entity.x - s.x;
    const dz = entity.z - s.z;
    const dist = Math.hypot(dx, dz);
    const minDist = (s.radius || 1.1) + entityRadius;
    if (dist < minDist) {
      const nx = dist > 0.001 ? dx / dist : 1;
      const nz = dist > 0.001 ? dz / dist : 0;
      entity.x = s.x + nx * minDist;
      entity.z = s.z + nz * minDist;
      hitWall = s;
    }
  }
  return hitWall;
}

export function findBlockingWall(structures = [], x, z, maxRange = 2.6) {
  let best = null;
  let bestDist = maxRange;
  for (const s of structures) {
    if (!s || s.hp <= 0 || !WALL_TYPES.has(s.type)) continue;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best;
}

export function triggerBrineTrap(world, creature, dt) {
  if (!world?.structures?.length || !creature || creature.hp <= 0) return false;
  for (const s of world.structures) {
    if (!s || s.hp <= 0 || s.type !== 'brine_trap') continue;
    const d = Math.hypot(creature.x - s.x, creature.z - s.z);
    if (d <= (s.radius || 1.0) + 0.7) {
      applyStatusEffect(creature, 'brine_slow', 3.5, 1.0);
      creature.hp = Math.max(0, creature.hp - 6.5 * dt);
      damageStructure(world, s, 4.0 * dt);
      return true;
    }
  }
  return false;
}

export function stepBarricades(world, dt) {
  if (!world?.structures?.length || dt <= 0) return;
  for (const c of world.creatures || []) {
    if (!c || c.hp <= 0) continue;
    triggerBrineTrap(world, c, dt);
  }
  world.structures = world.structures.filter((s) => s.hp > 0);
}

export function countDefensiveWalls(structures = []) {
  return structures.filter((s) => s && s.hp > 0 && WALL_TYPES.has(s.type)).length;
}

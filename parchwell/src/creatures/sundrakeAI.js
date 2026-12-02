import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { applyPlayerDamage } from '../combat/playerVitals.js';
import { getStatusSpeedMult } from '../combat/statusEffects.js';

export function isSundrakeProvoked(creature, playerX, playerZ) {
  if (!creature) return false;
  const distToPlayer = Math.hypot(creature.x - playerX, creature.z - playerZ);
  return distToPlayer <= 15.5 || creature.hp < creature.maxHp;
}

export function stepSundrakeAI(creature, world, dt, audio = null) {
  if (!creature || !world?.player || creature.hp <= 0 || dt <= 0) return;
  const p = world.player;
  if (creature.attackCooldown > 0) creature.attackCooldown = Math.max(0, creature.attackCooldown - dt);

  const isNight = world.clock?.phase === 'night';
  const speed = (creature.speed || 5.0) * getStatusSpeedMult(creature);
  if (isNight) {
    const outDist = Math.max(0.01, Math.hypot(creature.x, creature.z));
    if (outDist < 36) {
      creature.x += (creature.x / outDist) * speed * dt;
      creature.z += (creature.z / outDist) * speed * dt;
      creature.y = sampleTerrainHeight(creature.x, creature.z);
    }
    return;
  }

  const dx = p.x - creature.x;
  const dz = p.z - creature.z;
  const dist = Math.max(0.01, Math.hypot(dx, dz));
  creature.facingAngle = Math.atan2(dz, dx);

  if (isSundrakeProvoked(creature, p.x, p.z)) {
    if (dist > 1.9) {
      creature.x += (dx / dist) * speed * dt;
      creature.z += (dz / dist) * speed * dt;
      creature.y = sampleTerrainHeight(creature.x, creature.z);
    } else if (creature.attackCooldown <= 0) {
      applyPlayerDamage(world, creature.damage || 15, audio, false);
      creature.attackCooldown = 1.4;
    }
  } else {
    const homeX = creature.homeX ?? creature.x;
    const homeZ = creature.homeZ ?? creature.z;
    const patrolAngle = (world.clock?.totalElapsed || 0) * 0.45 + (creature.seedOffset || 0);
    const tx = homeX + Math.cos(patrolAngle) * 4.5;
    const tz = homeZ + Math.sin(patrolAngle) * 4.5;
    const pdx = tx - creature.x;
    const pdz = tz - creature.z;
    const pdist = Math.max(0.01, Math.hypot(pdx, pdz));
    if (pdist > 0.4) {
      creature.x += (pdx / pdist) * speed * 0.55 * dt;
      creature.z += (pdz / pdist) * speed * 0.55 * dt;
      creature.y = sampleTerrainHeight(creature.x, creature.z);
      creature.facingAngle = Math.atan2(pdz, pdx);
    }
  }
}

export function getSundrakeCallout(creature, playerX, playerZ) {
  if (!creature) return '';
  const d = Math.round(Math.hypot(creature.x - playerX, creature.z - playerZ));
  return `SUN-DRAKE ${d}m · RIDGE PREDATOR`;
}

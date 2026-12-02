import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { isRepelledByLight } from '../signature/mirrorLightGrid.js';
import { getCachedMirrorCones } from '../crafting/mirrorLantern.js';
import { applyPlayerDamage } from '../combat/playerVitals.js';
import { getStatusSpeedMult } from '../combat/statusEffects.js';

export function stepDunewraithAI(creature, world, dt, audio = null) {
  if (!creature || !world?.player || creature.hp <= 0 || dt <= 0) return;
  const p = world.player;
  if (creature.attackCooldown > 0) creature.attackCooldown = Math.max(0, creature.attackCooldown - dt);

  const cones = getCachedMirrorCones(world);
  const lightCheck = isRepelledByLight(cones, creature.x, creature.z, 0.24);
  const speed = (creature.speed || 6.1) * getStatusSpeedMult(creature);

  if (lightCheck.repelled) {
    if (!creature.repelledCounted) {
      creature.repelledCounted = true;
      if (world.stats) world.stats.wraithsRepelled = (world.stats.wraithsRepelled || 0) + 1;
    }
    creature.fleeingLight = true;
    creature.x += lightCheck.pushX * speed * 1.25 * dt;
    creature.z += lightCheck.pushZ * speed * 1.25 * dt;
    creature.y = sampleTerrainHeight(creature.x, creature.z);
    creature.facingAngle = Math.atan2(lightCheck.pushZ, lightCheck.pushX);
    return;
  }

  creature.fleeingLight = false;
  const dx = p.x - creature.x;
  const dz = p.z - creature.z;
  const dist = Math.max(0.01, Math.hypot(dx, dz));
  creature.facingAngle = Math.atan2(dz, dx);

  if (dist > 1.6) {
    const glideWave = Math.sin((world.clock?.totalElapsed || 0) * 3.2 + (creature.seedOffset || 0)) * 0.28;
    const nx = dx / dist;
    const nz = dz / dist;
    creature.x += (nx - nz * glideWave) * speed * dt;
    creature.z += (nz + nx * glideWave) * speed * dt;
    creature.y = sampleTerrainHeight(creature.x, creature.z) + 0.35;
  }

  if (dist <= 1.8 && creature.attackCooldown <= 0) {
    applyPlayerDamage(world, creature.damage || 12, audio, false);
    creature.attackCooldown = 1.35;
  }
}

export function computeWraithShadowState(creature, world) {
  if (!creature || !world) return { illuminated: false, intensity: 0 };
  const cones = getCachedMirrorCones(world);
  const check = isRepelledByLight(cones, creature.x, creature.z, 0.2);
  return { illuminated: check.repelled, intensity: check.light };
}

export function getDunewraithCallout(creature, playerX, playerZ) {
  if (!creature) return '';
  const d = Math.round(Math.hypot(creature.x - playerX, creature.z - playerZ));
  if (creature.fleeingLight) return `DUNEWRAITH ${d}m · RECOILING`;
  return `DUNEWRAITH ${d}m · FEARS LANTERN`;
}

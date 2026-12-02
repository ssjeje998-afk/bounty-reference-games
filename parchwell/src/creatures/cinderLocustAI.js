import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { damageStructure } from '../crafting/buildingPlacement.js';
import { applyPlayerDamage } from '../combat/playerVitals.js';
import { getStatusSpeedMult } from '../combat/statusEffects.js';

export function pickLocustTarget(creature, world) {
  const priorityTypes = new Set(['dew_catcher', 'steam_pylon', 'reed_palisade', 'mirror_lantern']);
  let bestStruct = null;
  let bestDist = 26;
  for (const s of world?.structures || []) {
    if (!s || s.hp <= 0) continue;
    const bonus = priorityTypes.has(s.type) ? 0.75 : 1.1;
    const d = Math.hypot(s.x - creature.x, s.z - creature.z) * bonus;
    if (d < bestDist) {
      bestDist = d;
      bestStruct = s;
    }
  }
  return bestStruct || world?.player || null;
}

export function getLocustSwarmOffset(creature, elapsed = 0) {
  const phase = elapsed * 5.2 + (creature?.seedOffset || 0);
  return {
    ox: Math.cos(phase) * 0.9,
    oz: Math.sin(phase * 1.3) * 0.9,
    hoverY: 0.75 + Math.sin(phase * 2.0) * 0.25,
  };
}

export function stepCinderLocustAI(creature, world, dt, audio = null) {
  if (!creature || !world?.player || creature.hp <= 0 || dt <= 0) return;
  if (creature.attackCooldown > 0) creature.attackCooldown = Math.max(0, creature.attackCooldown - dt);

  const target = pickLocustTarget(creature, world);
  if (!target) return;
  const elapsed = world.clock?.totalElapsed || 0;
  const swarm = getLocustSwarmOffset(creature, elapsed);
  const dx = target.x + swarm.ox - creature.x;
  const dz = target.z + swarm.oz - creature.z;
  const dist = Math.max(0.01, Math.hypot(dx, dz));
  creature.facingAngle = Math.atan2(dz, dx);

  const speed = (creature.speed || 6.8) * getStatusSpeedMult(creature);
  if (dist > 1.45) {
    creature.x += (dx / dist) * speed * dt;
    creature.z += (dz / dist) * speed * dt;
  }
  creature.y = sampleTerrainHeight(creature.x, creature.z) + swarm.hoverY;

  if (dist <= 1.75 && creature.attackCooldown <= 0) {
    if (target === world.player) {
      applyPlayerDamage(world, creature.damage || 9, audio, false);
    } else {
      damageStructure(world, target, creature.damage || 9);
    }
    creature.attackCooldown = 0.95;
  }
}

export function getCinderLocustCallout(creature, playerX, playerZ) {
  if (!creature) return '';
  const d = Math.round(Math.hypot(creature.x - playerX, creature.z - playerZ));
  return `CINDER LOCUST ${d}m · TARGETS PYLONS`;
}

import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { findActiveThumperTarget } from '../crafting/thumperDecoy.js';
import { findBlockingWall } from '../crafting/palisadeWall.js';
import { damageStructure } from '../crafting/buildingPlacement.js';
import { applyPlayerDamage } from '../combat/playerVitals.js';
import { getStatusSpeedMult } from '../combat/statusEffects.js';
import { triggerCameraShake } from '../combat/hitFeel.js';

export function getSandmawPhase(creature) {
  if (!creature) return 'prowl';
  return creature.bossState || 'prowl';
}

export function stepSandmawBossAI(creature, world, dt, audio = null) {
  if (!creature || !world?.player || creature.hp <= 0 || dt <= 0) return;
  if (creature.attackCooldown > 0) creature.attackCooldown = Math.max(0, creature.attackCooldown - dt);
  creature.stateTimer = (creature.stateTimer || 0) + dt;

  const thumper = findActiveThumperTarget(world.structures, creature.x, creature.z, 30);
  const target = thumper || world.player;
  const dx = target.x - creature.x;
  const dz = target.z - creature.z;
  const dist = Math.max(0.01, Math.hypot(dx, dz));
  creature.facingAngle = Math.atan2(dz, dx);

  const speed = (creature.speed || 4.1) * getStatusSpeedMult(creature);
  const state = creature.bossState || 'prowl';

  if (state === 'prowl') {
    if (dist > 2.2) {
      creature.x += (dx / dist) * speed * dt;
      creature.z += (dz / dist) * speed * dt;
    }
    creature.y = sampleTerrainHeight(creature.x, creature.z);
    if (creature.stateTimer >= 4.2 && dist <= 16) {
      creature.bossState = 'burrow_charge';
      creature.stateTimer = 0;
      creature.telegraphX = target.x;
      creature.telegraphZ = target.z;
    }
  } else if (state === 'burrow_charge') {
    const tx = (creature.telegraphX ?? target.x) - creature.x;
    const tz = (creature.telegraphZ ?? target.z) - creature.z;
    const td = Math.max(0.01, Math.hypot(tx, tz));
    creature.x += (tx / td) * speed * 1.95 * dt;
    creature.z += (tz / td) * speed * 1.95 * dt;
    creature.y = sampleTerrainHeight(creature.x, creature.z) - 0.85;
    if (creature.stateTimer >= 1.45 || td < 1.2) {
      creature.bossState = 'emerge_slam';
      creature.stateTimer = 0;
      creature.y = sampleTerrainHeight(creature.x, creature.z);
      triggerCameraShake(world, 0.55);
      if (Math.hypot(world.player.x - creature.x, world.player.z - creature.z) <= 3.6) {
        applyPlayerDamage(world, creature.damage || 24, audio, false);
      }
      if (thumper && Math.hypot(thumper.x - creature.x, thumper.z - creature.z) <= 3.4) {
        damageStructure(world, thumper, 36);
      }
    }
  } else {
    creature.y = sampleTerrainHeight(creature.x, creature.z);
    if (creature.stateTimer >= 1.2) {
      creature.bossState = 'prowl';
      creature.stateTimer = 0;
    }
  }

  const wall = findBlockingWall(world.structures, creature.x, creature.z, 2.8);
  if (wall && creature.attackCooldown <= 0) {
    damageStructure(world, wall, 32);
    creature.attackCooldown = 1.4;
  } else if (!thumper && state === 'prowl' && dist <= 2.4 && creature.attackCooldown <= 0) {
    applyPlayerDamage(world, creature.damage || 24, audio, false);
    creature.attackCooldown = 1.5;
  }
}

export function getSandmawTelegraph(creature) {
  if (!creature || creature.bossState !== 'burrow_charge') return null;
  return {
    x: creature.telegraphX ?? creature.x,
    z: creature.telegraphZ ?? creature.z,
    radius: 3.6,
    progress: Math.min(1, (creature.stateTimer || 0) / 1.45),
  };
}

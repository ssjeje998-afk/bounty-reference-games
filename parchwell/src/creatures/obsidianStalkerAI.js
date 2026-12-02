import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { applyPlayerDamage } from '../combat/playerVitals.js';
import { findBlockingWall } from '../crafting/palisadeWall.js';
import { damageStructure } from '../crafting/buildingPlacement.js';
import { getStatusSpeedMult } from '../combat/statusEffects.js';

export function computeStalkerFlankPos(player, creature) {
  const behindAngle = (player.aimAngle || 0) + Math.PI + (creature.strafeSign || 1) * 0.45;
  return {
    tx: player.x + Math.cos(behindAngle) * 2.2,
    tz: player.z + Math.sin(behindAngle) * 2.2,
  };
}

export function stepObsidianStalkerAI(creature, world, dt, audio = null) {
  if (!creature || !world?.player || creature.hp <= 0 || dt <= 0) return;
  const p = world.player;
  if (creature.attackCooldown > 0) creature.attackCooldown = Math.max(0, creature.attackCooldown - dt);

  const speed = (creature.speed || 5.6) * getStatusSpeedMult(creature);
  const directDist = Math.hypot(p.x - creature.x, p.z - creature.z);
  const goal = directDist > 4.5 ? computeStalkerFlankPos(p, creature) : { tx: p.x, tz: p.z };
  const dx = goal.tx - creature.x;
  const dz = goal.tz - creature.z;
  const dist = Math.max(0.01, Math.hypot(dx, dz));
  creature.facingAngle = Math.atan2(p.z - creature.z, p.x - creature.x);

  if (directDist > 1.85) {
    const dashMult = directDist < 5.5 && creature.attackCooldown <= 0 ? 1.25 : 1.0;
    creature.x += (dx / dist) * speed * dashMult * dt;
    creature.z += (dz / dist) * speed * dashMult * dt;
    creature.y = sampleTerrainHeight(creature.x, creature.z);
  }

  const wall = findBlockingWall(world.structures, creature.x, creature.z, 2.3);
  if (wall && creature.attackCooldown <= 0) {
    damageStructure(world, wall, (creature.damage || 18) * 1.1);
    creature.attackCooldown = 1.25;
    return;
  }

  if (directDist <= 2.1 && creature.attackCooldown <= 0) {
    applyPlayerDamage(world, creature.damage || 18, audio, false);
    creature.attackCooldown = 1.4;
  }
}

export function getObsidianStalkerState(creature, playerX, playerZ) {
  if (!creature) return 'prowling';
  const d = Math.hypot(creature.x - playerX, creature.z - playerZ);
  if (d <= 2.2) return 'cleaving';
  if (d <= 6.0) return 'flanking';
  return 'prowling';
}

export function getObsidianStalkerCallout(creature, playerX, playerZ) {
  if (!creature) return '';
  const d = Math.round(Math.hypot(creature.x - playerX, creature.z - playerZ));
  if (creature.shellShattered) return `OBSIDIAN STALKER ${d}m · SHATTERED`;
  return `OBSIDIAN STALKER ${d}m · FLANKING ALPHA`;
}

import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { getStatusSpeedMult } from '../combat/statusEffects.js';
import { applyPlayerDamage } from '../combat/playerVitals.js';
import { findBlockingWall } from '../crafting/palisadeWall.js';
import { damageStructure } from '../crafting/buildingPlacement.js';

export function stepGlassjackalAI(creature, world, dt, audio = null) {
  if (!creature || !world?.player || creature.hp <= 0 || dt <= 0) return;
  const p = world.player;
  if (creature.attackCooldown > 0) creature.attackCooldown = Math.max(0, creature.attackCooldown - dt);
  if (creature.staggerTimer > 0) {
    creature.staggerTimer = Math.max(0, creature.staggerTimer - dt);
    return;
  }

  const dx = p.x - creature.x;
  const dz = p.z - creature.z;
  const dist = Math.max(0.01, Math.hypot(dx, dz));
  creature.facingAngle = Math.atan2(dz, dx);

  const speedMult = getStatusSpeedMult(creature) * (creature.shellShattered ? 0.88 : 1.0);
  const speed = (creature.speed || 5.4) * speedMult;

  if (dist > 1.7) {
    const flankSign = creature.strafeSign || 1;
    const strafe = dist < 5.5 ? 0.35 * flankSign : 0.12 * flankSign;
    const nx = dx / dist;
    const nz = dz / dist;
    creature.x += (nx - nz * strafe) * speed * dt;
    creature.z += (nz + nx * strafe) * speed * dt;
    creature.y = sampleTerrainHeight(creature.x, creature.z);
  }

  const wall = findBlockingWall(world.structures, creature.x, creature.z, 2.2);
  if (wall && creature.attackCooldown <= 0) {
    damageStructure(world, wall, (creature.damage || 14) * 0.9);
    creature.attackCooldown = 1.1;
    return;
  }

  if (dist <= 1.85 && creature.attackCooldown <= 0) {
    applyPlayerDamage(world, creature.damage || 14, audio, false);
    creature.attackCooldown = 1.25;
  }
}

export function applyGlassjackalShellHit(creature) {
  if (!creature || creature.shellShattered) return false;
  creature.shellShattered = true;
  creature.armor = 0;
  creature.staggerTimer = 0.75;
  return true;
}

export function getGlassjackalCallout(creature, playerX, playerZ) {
  if (!creature) return '';
  const d = Math.round(Math.hypot(creature.x - playerX, creature.z - playerZ));
  if (creature.shellShattered) return `GLASSJACKAL ${d}m · SHELL SHATTERED`;
  return `GLASSJACKAL ${d}m · STEAM SHATTERS SHELL`;
}

export function isGlassjackalArmored(creature) {
  return Boolean(creature && !creature.shellShattered && (creature.armor || 0) > 0);
}

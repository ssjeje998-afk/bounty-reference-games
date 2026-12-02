import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { applyPlayerDamage } from '../combat/playerVitals.js';
import { applyStatusEffect, getStatusSpeedMult } from '../combat/statusEffects.js';
import { spawnDamageNumber } from '../combat/damageNumbers.js';

export function applyViperVenom(world, player) {
  if (!world || !player) return;
  applyStatusEffect(player, 'venom', 4.5, 1.0);
  player.water = Math.max(0, (player.water || 0) - 6);
  spawnDamageNumber(world, player.x, player.y + 1.5, player.z, 'SALT VENOM -6 H2O', 'hurt');
}

export function stepSaltViperAI(creature, world, dt, audio = null) {
  if (!creature || !world?.player || creature.hp <= 0 || dt <= 0) return;
  const p = world.player;
  if (creature.attackCooldown > 0) creature.attackCooldown = Math.max(0, creature.attackCooldown - dt);
  if (creature.lungeTimer > 0) creature.lungeTimer = Math.max(0, creature.lungeTimer - dt);

  const dx = p.x - creature.x;
  const dz = p.z - creature.z;
  const dist = Math.max(0.01, Math.hypot(dx, dz));
  const speed = (creature.speed || 6.3) * getStatusSpeedMult(creature);

  if (dist > 14.5) {
    const coilAngle = (world.clock?.totalElapsed || 0) * 1.1 + (creature.seedOffset || 0);
    creature.x += Math.cos(coilAngle) * 1.2 * dt;
    creature.z += Math.sin(coilAngle) * 1.2 * dt;
    creature.y = sampleTerrainHeight(creature.x, creature.z);
    creature.facingAngle = coilAngle;
    return;
  }

  creature.facingAngle = Math.atan2(dz, dx);
  const lungeBoost = dist < 5.0 && creature.attackCooldown <= 0 ? 1.45 : 0.85;
  if (dist > 1.5) {
    const slither = Math.sin((world.clock?.totalElapsed || 0) * 8.0 + (creature.seedOffset || 0)) * 0.35;
    const nx = dx / dist;
    const nz = dz / dist;
    creature.x += (nx - nz * slither) * speed * lungeBoost * dt;
    creature.z += (nz + nx * slither) * speed * lungeBoost * dt;
    creature.y = sampleTerrainHeight(creature.x, creature.z);
  }

  if (dist <= 1.7 && creature.attackCooldown <= 0) {
    const hit = applyPlayerDamage(world, creature.damage || 11, audio, false);
    if (hit > 0) applyViperVenom(world, p);
    creature.attackCooldown = 1.6;
    creature.lungeTimer = 0.4;
  }
}

export function getSaltViperThreat(creature, playerX, playerZ) {
  if (!creature) return 'distant';
  const d = Math.hypot(creature.x - playerX, creature.z - playerZ);
  if (d <= 5.0) return 'lunging';
  if (d <= 14.5) return 'stalking';
  return 'coiled';
}

export function getSaltViperCallout(creature, playerX, playerZ) {
  if (!creature) return '';
  const d = Math.round(Math.hypot(creature.x - playerX, creature.z - playerZ));
  return `SALT VIPER ${d}m · VENOM LUNGE`;
}

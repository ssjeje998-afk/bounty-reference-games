import { BALANCE } from '../config/balance.js';
import { clampToArena, sampleTerrainHeight } from '../world/canyonBiomes.js';
import { playDodgeWhoosh } from '../audio/combatStingers.js';
import { spawnDamageNumber } from './damageNumbers.js';

export function canDodgeRoll(world) {
  const p = world?.player;
  if (!p || world.outcome) return false;
  return p.dodgeTimer <= 0 && p.dodgeCooldown <= 0 && p.stamina >= BALANCE.dodgeStaminaCost;
}

export function getDodgeDirection(player, moveX = 0, moveZ = 0) {
  const len = Math.hypot(moveX, moveZ);
  if (len > 0.1) {
    return { dx: moveX / len, dz: moveZ / len };
  }
  const angle = player?.aimAngle ?? 0;
  return { dx: Math.cos(angle), dz: Math.sin(angle) };
}

export function startDodgeRoll(world, moveX = 0, moveZ = 0, audio = null) {
  if (!canDodgeRoll(world)) return false;
  const p = world.player;
  const dir = getDodgeDirection(p, moveX, moveZ);
  p.stamina = Math.max(0, p.stamina - BALANCE.dodgeStaminaCost);
  p.dodgeTimer = BALANCE.dodgeDuration;
  p.dodgeCooldown = BALANCE.dodgeCooldown;
  p.invulnTimer = Math.max(p.invulnTimer || 0, BALANCE.dodgeDuration + 0.06);
  const speed = BALANCE.dodgeDistance / BALANCE.dodgeDuration;
  p.dodgeVx = dir.dx * speed;
  p.dodgeVz = dir.dz * speed;
  p.aimAngle = Math.atan2(dir.dz, dir.dx);
  if (world.stats) world.stats.dodges = (world.stats.dodges || 0) + 1;
  spawnDamageNumber(world, p.x, p.y + 1.0, p.z, 'DASH', 'stamina');
  if (audio) playDodgeWhoosh(audio);
  return true;
}

export function stepDodgeRoll(world, dt) {
  const p = world?.player;
  if (!p || dt <= 0) return false;
  if (p.dodgeCooldown > 0) {
    p.dodgeCooldown = Math.max(0, p.dodgeCooldown - dt);
  }
  if (p.dodgeTimer <= 0) return false;

  p.dodgeTimer = Math.max(0, p.dodgeTimer - dt);
  const nextX = p.x + (p.dodgeVx || 0) * dt;
  const nextZ = p.z + (p.dodgeVz || 0) * dt;
  const clamped = clampToArena(nextX, nextZ, world.well?.radius ?? 4.5);
  p.x = clamped.x;
  p.z = clamped.z;
  p.y = sampleTerrainHeight(p.x, p.z);
  if (p.dodgeTimer <= 0) {
    p.dodgeVx = 0;
    p.dodgeVz = 0;
  }
  return true;
}

export function isDodging(player) {
  return Boolean(player && player.dodgeTimer > 0);
}

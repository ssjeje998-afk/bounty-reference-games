import { BALANCE } from '../config/balance.js';
import { playLanceStrike, playKillConfirm } from '../audio/combatStingers.js';
import { spawnDamageNumber } from './damageNumbers.js';
import { applyCritImpactFeel, applyLightImpactFeel } from './hitFeel.js';

export function computeWeaponStats(world) {
  const hasPrism = (world?.inventory?.prism_spear || 0) > 0;
  return {
    damage: hasPrism ? 27 : BALANCE.lanceDamage,
    range: hasPrism ? 3.55 : BALANCE.lanceRange,
    arcRad: BALANCE.lanceArcRad,
    cooldown: BALANCE.lanceCooldown,
    staminaCost: BALANCE.lanceStaminaCost,
  };
}

export function isPointInLanceArc(originX, originZ, aimAngle, targetX, targetZ, range, arcRad) {
  const dx = targetX - originX;
  const dz = targetZ - originZ;
  const dist = Math.hypot(dx, dz);
  if (dist > range + 0.85) return false;
  if (dist < 0.75) return true;
  let diff = Math.atan2(dz, dx) - aimAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= arcRad * 0.65;
}

export function performLanceAttack(world, audio = null) {
  const p = world?.player;
  if (!p || world.outcome) return { hitCount: 0, critCount: 0 };
  const weapon = computeWeaponStats(world);
  if (p.attackCooldown > 0 || p.stamina < weapon.staminaCost) {
    return { hitCount: 0, critCount: 0 };
  }

  p.stamina = Math.max(0, p.stamina - weapon.staminaCost);
  p.attackCooldown = weapon.cooldown;
  p.swingTimer = 0.24;

  let hitCount = 0;
  let critCount = 0;
  let bossHit = false;
  for (const c of world.creatures || []) {
    if (!c || c.hp <= 0) continue;
    const hitRange = weapon.range + (c.scale || 1) * 0.45;
    if (!isPointInLanceArc(p.x, p.z, p.aimAngle, c.x, c.z, hitRange, weapon.arcRad)) continue;

    const isScalded = Boolean(c.shellShattered || (c.scaldTimer || 0) > 0);
    const armorFactor = isScalded ? 1.0 : Math.max(0.28, 1 - (c.armor || 0));
    const dmg = Math.round(weapon.damage * (isScalded ? BALANCE.scaldCritMult : armorFactor));
    c.hp = Math.max(0, c.hp - dmg);
    c.hitFlash = 0.22;

    const dx = c.x - p.x;
    const dz = c.z - p.z;
    const len = Math.max(0.01, Math.hypot(dx, dz));
    c.x += (dx / len) * (c.role === 'boss' ? 0.35 : 0.85);
    c.z += (dz / len) * (c.role === 'boss' ? 0.35 : 0.85);

    hitCount += 1;
    if (c.role === 'boss') bossHit = true;
    if (isScalded) {
      critCount += 1;
      if (world.stats) world.stats.scaldCrits = (world.stats.scaldCrits || 0) + 1;
      spawnDamageNumber(world, c.x, (c.y || 0) + 1.8, c.z, `-${dmg} SCALD CRIT!`, 'crit');
    } else {
      spawnDamageNumber(world, c.x, (c.y || 0) + 1.4, c.z, `-${dmg}`, 'normal');
    }
    if (c.hp <= 0 && audio) playKillConfirm(audio, c.role === 'boss');
  }

  if (critCount > 0) applyCritImpactFeel(world, bossHit);
  else if (hitCount > 0) applyLightImpactFeel(world);
  if (audio) playLanceStrike(audio, critCount > 0);
  return { hitCount, critCount };
}

export function stepAttackTimers(world, dt) {
  const p = world?.player;
  if (!p || dt <= 0) return;
  if (p.attackCooldown > 0) p.attackCooldown = Math.max(0, p.attackCooldown - dt);
  if (p.swingTimer > 0) p.swingTimer = Math.max(0, p.swingTimer - dt);
}

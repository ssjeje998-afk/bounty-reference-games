import { computeVentWellCost, stepSteamArcs, ventSteamPylons, getActivePylons } from '../signature/steamNetwork.js';
import { playSteamVent, playArmorShatter } from '../audio/steamFoley.js';
import { applyStatusEffect } from '../combat/statusEffects.js';
import { spawnDamageNumber, spawnWorldCallout } from '../combat/damageNumbers.js';
import { triggerCameraShake } from '../combat/hitFeel.js';

export function triggerPylonDefense(world, audio = null) {
  if (!world?.well || !world?.steamNetwork) return { ok: false, reason: 'invalid' };
  const origin = world.player ? { x: world.player.x, z: world.player.z } : { x: 0, z: 0 };
  const res = ventSteamPylons(world.steamNetwork, world.well, world.structures, origin);
  if (!res.ok) {
    if (res.reason === 'dry_well' && world.player) {
      spawnDamageNumber(world, world.player.x, world.player.y + 1.5, world.player.z, 'WELL TOO LOW', 'hurt');
    }
    return res;
  }

  if (world.stats) world.stats.pylonVents = (world.stats.pylonVents || 0) + 1;
  triggerCameraShake(world, 0.32);
  if (audio) playSteamVent(audio);
  const pylons = getActivePylons(world.structures);
  const callOrigin = pylons[0] || origin;
  spawnWorldCallout(world, callOrigin.x, 1.8, callOrigin.z, `-${res.cost}% WELL · SCALDING STEAM`, 'steam', 1.8);
  return res;
}

export function stepPylons(world, dt, audio = null) {
  if (!world?.steamNetwork || dt <= 0) return;
  for (const s of world.structures || []) {
    if (s.type === 'steam_pylon' && s.hp > 0) {
      s.pulseTimer = (s.pulseTimer || 0) + dt;
    }
  }
  let anyShattered = false;
  stepSteamArcs(world.steamNetwork, dt, world.creatures, (creature, dmg, shattered) => {
    applyStatusEffect(creature, 'scald', 3.5, 1.0);
    if (shattered) {
      applyStatusEffect(creature, 'shattered', 6.0, 1.0);
      anyShattered = true;
      spawnDamageNumber(world, creature.x, (creature.y || 0) + 1.8, creature.z, 'SHELL SHATTERED!', 'steam');
    }
  });
  if (anyShattered && audio) playArmorShatter(audio);
}

export function getPylonStatusSummary(world) {
  const pylons = getActivePylons(world?.structures || []);
  const ventCost = computeVentWellCost(world?.structures || []);
  const cooldown = world?.steamNetwork?.cooldown ?? 0;
  const wellLevel = world?.well?.level ?? 0;
  return {
    pylonCount: pylons.length,
    ventCost,
    cooldown: Number(cooldown.toFixed(1)),
    ready: cooldown <= 0 && wellLevel >= ventCost,
    label: `[E] VENT PYLON -${ventCost}% WELL`,
  };
}

export function findNearestPylon(structures = [], x, z) {
  let best = null;
  let bestDist = Infinity;
  for (const s of structures) {
    if (!s || s.type !== 'steam_pylon' || s.hp <= 0) continue;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best;
}

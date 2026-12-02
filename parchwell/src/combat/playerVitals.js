import { BALANCE } from '../config/balance.js';
import { getItemDef } from '../config/items.js';
import { computeSolarTemperature, computeShadeProtection, computeThermalStress } from '../signature/solarHeatModel.js';
import { evaluateHazardAt } from '../world/hazardZones.js';
import { getBiomeDef, sampleBiomeAt } from '../config/biomes.js';
import { consumeInventoryItem } from '../world/worldState.js';
import { playFlaskDrink } from '../audio/steamFoley.js';
import { playPlayerHurt } from '../audio/combatStingers.js';
import { applyStatusEffect, stepStatusEffects } from './statusEffects.js';
import { spawnDamageNumber } from './damageNumbers.js';
import { triggerCameraShake } from './hitFeel.js';

export function stepPlayerVitals(world, dt, audio = null) {
  if (!world?.player || world.outcome || dt <= 0) return;
  const p = world.player;
  const biome = sampleBiomeAt(p.x, p.z) || getBiomeDef('oasis_heart');
  const weather = world.weather || world.weatherDirector?.current;
  const tempC = computeSolarTemperature(world.clock, weather, biome);
  const protection = computeShadeProtection(p.x, p.z, world.structures);
  const stress = computeThermalStress(tempC, protection);
  p.tempC = stress.tempC;
  p.thermalLabel = stress.label;

  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  if (p.hurtFlash > 0) p.hurtFlash = Math.max(0, p.hurtFlash - dt);
  p.hunger = Math.max(0, p.hunger - BALANCE.hungerDrainPerSec * dt);
  p.water = Math.max(0, p.water - BALANCE.baseWaterDrainPerSec * stress.waterDrainMult * dt);
  p.stamina = Math.min(BALANCE.maxStamina, p.stamina + BALANCE.staminaRegen * stress.staminaRegenMult * dt);

  if (stress.frostChipPerSec > 0) {
    p.health = Math.max(0, p.health - stress.frostChipPerSec * dt);
  }
  if (p.hunger <= 0 || p.water <= 0) {
    p.health = Math.max(0, p.health - 2.6 * dt);
  }
  const haz = evaluateHazardAt(world.hazards, p.x, p.z);
  if (haz.damagePerSec > 0) {
    applyPlayerDamage(world, haz.damagePerSec * dt, audio, true);
  }
  stepStatusEffects(p, dt);
  checkDefeatCondition(world);
}

export function drinkWaterFlask(world, audio = null) {
  if (!world?.player) return { ok: false, reason: 'invalid' };
  if (!consumeInventoryItem(world, 'flask', 1)) {
    return { ok: false, reason: 'no_flask' };
  }
  const p = world.player;
  p.water = Math.min(BALANCE.maxWater, p.water + BALANCE.flaskHydration);
  p.stamina = Math.min(BALANCE.maxStamina, p.stamina + 15);
  applyStatusEffect(p, 'hydrated_boost', 8.0, 1.0);
  if (world.stats) world.stats.flasksDrunk = (world.stats.flasksDrunk || 0) + 1;
  spawnDamageNumber(world, p.x, p.y + 1.5, p.z, `+${BALANCE.flaskHydration} H2O`, 'water');
  if (audio) playFlaskDrink(audio);
  return { ok: true, water: p.water };
}

export function eatProvision(world, itemId, audio = null) {
  if (!world?.player || !itemId) return { ok: false, reason: 'invalid' };
  const def = getItemDef(itemId);
  if (!def || def.category !== 'consumable') return { ok: false, reason: 'not_consumable' };
  if (itemId === 'flask') return drinkWaterFlask(world, audio);
  if (!consumeInventoryItem(world, itemId, 1)) return { ok: false, reason: 'empty' };

  const p = world.player;
  if (def.feed) p.hunger = Math.min(BALANCE.maxHunger, p.hunger + def.feed);
  if (def.hydrate) p.water = Math.max(0, Math.min(BALANCE.maxWater, p.water + def.hydrate));
  if (def.heal) p.health = Math.min(p.maxHealth, p.health + def.heal);
  spawnDamageNumber(world, p.x, p.y + 1.5, p.z, `+${def.feed || def.heal || def.hydrate} ${def.name.split(' ')[0].toUpperCase()}`, 'gather');
  if (audio) playFlaskDrink(audio);
  return { ok: true };
}

export function applyPlayerDamage(world, amount, audio = null, continuous = false) {
  const p = world?.player;
  if (!p || amount <= 0 || world.outcome) return 0;
  if (!continuous && (p.invulnTimer > 0 || p.dodgeTimer > 0)) return 0;
  const hasShield = (world.inventory?.mirror_shield || 0) > 0;
  const reduced = hasShield ? amount * 0.78 : amount;
  p.health = Math.max(0, p.health - reduced);
  if (!continuous) {
    p.invulnTimer = 0.45;
    p.hurtFlash = 0.35;
    triggerCameraShake(world, 0.38);
    spawnDamageNumber(world, p.x, p.y + 1.4, p.z, `-${Math.round(reduced)}`, 'hurt');
    if (audio) playPlayerHurt(audio);
  }
  checkDefeatCondition(world);
  return reduced;
}

export function checkDefeatCondition(world) {
  if (!world || world.outcome) return null;
  if ((world.well?.level ?? 1) <= 0) {
    world.outcome = 'well_dry';
    world.mode = 'summary';
    return 'well_dry';
  }
  if ((world.player?.health ?? 1) <= 0) {
    world.outcome = 'slain';
    world.mode = 'summary';
    return 'slain';
  }
  return null;
}

import { BALANCE } from '../config/balance.js';
import { drawWellWater } from '../signature/wellHydrology.js';
import { addInventoryItem, getInventoryCount } from '../world/worldState.js';
import { playWellRefillSplash } from '../audio/steamFoley.js';
import { spawnDamageNumber } from '../combat/damageNumbers.js';

export function canRefillAtOasis(world) {
  const p = world?.player;
  if (!p || !world.well) return false;
  const distToWell = Math.hypot(p.x, p.z);
  const nearSpring = distToWell <= (world.well.radius || 5.0) + 3.4;
  const nearStill = (world.structures || []).some(
    (s) => s && s.type === 'hearth_still' && s.hp > 0 && Math.hypot(s.x - p.x, s.z - p.z) <= 3.6,
  );
  return nearSpring || nearStill;
}

export function distillOasisFlask(world, audio = null) {
  if (!world?.well || !world?.player) return { ok: false, reason: 'invalid' };
  if (!canRefillAtOasis(world)) return { ok: false, reason: 'too_far' };
  const currentFlasks = getInventoryCount(world, 'flask');
  if (currentFlasks >= 6) return { ok: false, reason: 'flasks_full' };

  const draw = drawWellWater(world.well, BALANCE.flaskDrawCost, 'drink');
  if (!draw.ok) return { ok: false, reason: 'well_dry' };

  addInventoryItem(world, 'flask', 1);
  const p = world.player;
  spawnDamageNumber(world, p.x, p.y + 1.5, p.z, `-7% WELL · +1 FLASK`, 'water');
  if (audio) playWellRefillSplash(audio);
  return { ok: true, flasks: getInventoryCount(world, 'flask') };
}

export function stepHearthStills(world, dt) {
  if (!world?.structures?.length || dt <= 0) return;
  for (const s of world.structures) {
    if (!s || s.hp <= 0) continue;
    if (s.type === 'hearth_still' || s.type === 'signal_brazier') {
      s.pulseTimer = (s.pulseTimer || 0) + dt;
    }
  }
  const p = world.player;
  if (!p) return;
  const warmed = (world.structures || []).some(
    (s) => s && (s.type === 'hearth_still' || s.type === 'signal_brazier') && s.hp > 0 && Math.hypot(s.x - p.x, s.z - p.z) <= 8.5,
  );
  if (warmed && (p.tempC ?? 20) <= 6) {
    p.health = Math.min(p.maxHealth, p.health + 0.65 * dt);
  }
}

export function getWarmthAuraSummary(world) {
  const count = (world?.structures || []).filter(
    (s) => s && (s.type === 'hearth_still' || s.type === 'signal_brazier') && s.hp > 0,
  ).length;
  return {
    hearths: count,
    active: count > 0,
    canRefill: canRefillAtOasis(world),
  };
}

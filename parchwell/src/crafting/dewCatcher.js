import { applyDawnHarvest, calculateDawnDewYield, previewDewPlacement } from '../signature/dewHarvesting.js';
import { playDewChime } from '../audio/steamFoley.js';
import { spawnWorldCallout } from '../combat/damageNumbers.js';

export function stepDewCatchers(world, dt) {
  if (!world?.structures?.length || dt <= 0) return;
  const phase = world.clock?.phase ?? 'day';
  const rate = phase === 'dawn' ? 1.4 : phase === 'night' ? 0.55 : 0.15;
  for (const s of world.structures) {
    if (!s || s.type !== 'dew_catcher' || s.hp <= 0) continue;
    s.pulseTimer = (s.pulseTimer || 0) + dt * rate;
    s.mistFill = Math.min(1, (s.mistFill || 0) + dt * 0.018 * rate);
  }
}

export function triggerDawnDewCollection(world, audio = null) {
  if (!world) return { gained: 0, catchers: 0 };
  const result = applyDawnHarvest(world);
  if (result.gained > 0) {
    spawnWorldCallout(world, 0, 1.9, 0, `+${Math.round(result.gained)}% DAWN DEW HARVEST`, 'water', 2.2);
    if (audio) playDewChime(audio);
  }
  for (const s of world.structures || []) {
    if (s.type === 'dew_catcher') s.mistFill = 0;
  }
  return result;
}

export function getDewCatcherPlacementPreview(world, x, z) {
  return previewDewPlacement(
    x,
    z,
    world?.structures || [],
    world?.well?.radius ?? 5.5,
  );
}

export function getDewCatcherSummary(world) {
  const weather = world?.weather || world?.weatherDirector?.current;
  const info = calculateDawnDewYield(world?.structures || [], weather);
  return {
    catchers: info.catchers,
    totalGain: info.totalGain,
    perCatcher: info.perCatcher,
    label: info.catchers > 0 ? `+${info.totalGain}% DAWN WELL` : 'BUILD DEW CATCHER (+12%)',
  };
}

export function countDewCatchers(structures = []) {
  return structures.filter((s) => s && s.type === 'dew_catcher' && s.hp > 0).length;
}

export function hasNearbyDewCatcher(structures = [], x, z, range = 4.0) {
  return structures.some((s) => s && s.type === 'dew_catcher' && s.hp > 0 && Math.hypot(s.x - x, s.z - z) <= range);
}

export function getAverageMistFill(structures = []) {
  const catchers = structures.filter((s) => s && s.type === 'dew_catcher' && s.hp > 0);
  if (catchers.length === 0) return 0;
  const total = catchers.reduce((sum, s) => sum + (s.mistFill || 0), 0);
  return Number((total / catchers.length).toFixed(3));
}

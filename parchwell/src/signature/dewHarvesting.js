import { BALANCE } from '../config/balance.js';
import { rechargeWellWater } from './wellHydrology.js';

export function calculateDawnDewYield(structures = [], weather) {
  const catchers = structures.filter((s) => s.type === 'dew_catcher' && s.hp > 0);
  if (catchers.length === 0) return { catchers: 0, totalGain: 0, perCatcher: 0 };
  const weatherMult = weather?.dewYieldMult ?? 1.0;
  let total = 0;
  for (const c of catchers) {
    const dist = Math.hypot(c.x, c.z);
    const proximityBonus = dist <= 13 ? 1.15 : 0.95;
    total += BALANCE.dewCatcherDawnGain * weatherMult * proximityBonus;
  }
  const totalGain = Math.round(total);
  return {
    catchers: catchers.length,
    totalGain,
    perCatcher: Number((totalGain / catchers.length).toFixed(1)),
  };
}

export function applyDawnHarvest(world) {
  if (!world || !world.well) return { gained: 0, catchers: 0 };
  const yieldInfo = calculateDawnDewYield(world.structures, world.weather);
  let gained = 0;
  if (yieldInfo.totalGain > 0) {
    const res = rechargeWellWater(world.well, yieldInfo.totalGain, 'dew');
    gained = res.added;
    if (world.stats) {
      world.stats.dewRecovered = (world.stats.dewRecovered || 0) + gained;
    }
  }
  const trellises = (world.structures || []).filter((s) => s.type === 'date_trellis' && s.hp > 0).length;
  if (trellises > 0 && world.inventory) {
    world.inventory.dates = (world.inventory.dates || 0) + trellises * 2;
  }
  return { gained, catchers: yieldInfo.catchers, bonusDates: trellises * 2 };
}

export function previewDewPlacement(x, z, structures = [], wellRadius = 5.5) {
  const dist = Math.hypot(x, z);
  const tooCloseToWell = dist < wellRadius + 1.4;
  const tooFar = dist > 22;
  const overlapping = structures.some((s) => s.hp > 0 && Math.hypot(s.x - x, s.z - z) < 2.2);
  const valid = !tooCloseToWell && !tooFar && !overlapping;
  const expectedGain = dist <= 13 ? BALANCE.dewCatcherDawnGain + 2 : BALANCE.dewCatcherDawnGain;
  return {
    valid,
    reason: tooCloseToWell ? 'TOO CLOSE TO SPRING' : tooFar ? 'OUTSIDE OASIS MIST' : overlapping ? 'SPACE OCCUPIED' : 'VALID PLACEMENT',
    expectedGain,
    label: `BUILD DEW CATCHER · 4 REEDS 2 FLINT · +${expectedGain}% DAWN WELL`,
  };
}

export function listDewCatcherPositions(structures = []) {
  return structures
    .filter((s) => s.type === 'dew_catcher' && s.hp > 0)
    .map((s) => ({ id: s.id, x: s.x, z: s.z }));
}

export function getDewForecastLabel(structures = [], weather) {
  const info = calculateDawnDewYield(structures, weather);
  if (info.catchers === 0) return 'NO DEW CATCHERS (+0% DAWN)';
  return `${info.catchers} CATCHER${info.catchers > 1 ? 'S' : ''} · +${info.totalGain}% DAWN WELL`;
}

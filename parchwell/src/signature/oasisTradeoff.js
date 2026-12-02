import { BALANCE } from '../config/balance.js';
import { computeVentWellCost } from './steamNetwork.js';

export function computeWaterBudget(world) {
  const wellLevel = Math.max(0, Math.min(100, world?.well?.level ?? 62));
  const flasksLeft = world?.inventory?.flask ?? 0;
  const ventCostPct = computeVentWellCost(world?.structures || []);
  const playerWater = world?.player?.water ?? 50;
  const nightNum = world?.clock?.nightNumber ?? 1;

  const drinkNeed = Math.max(18, Math.round(42 - playerWater * 0.14 + Math.max(0, 2 - flasksLeft) * 6));
  const steamNeed = Math.min(54, Math.round(28 + nightNum * 3.5));
  let drinkPct = drinkNeed;
  let steamPct = steamNeed;
  let reservePct = 100 - drinkPct - steamPct;

  if (reservePct < 14) {
    const excess = 14 - reservePct;
    const trimSteam = Math.min(excess, Math.max(0, steamPct - 24));
    steamPct -= trimSteam;
    drinkPct = Math.max(20, drinkPct - (excess - trimSteam));
    reservePct = 100 - drinkPct - steamPct;
  }

  const canAffordVent = wellLevel >= ventCostPct;
  const canAffordFlaskDraw = wellLevel >= BALANCE.flaskDrawCost;
  let recommendation = 'HOLD RESERVE';
  let urgency = 'normal';

  if (wellLevel <= 22) {
    recommendation = 'CRITICAL WELL · BUILD DEW CATCHER';
    urgency = 'critical';
  } else if (playerWater <= 35 && flasksLeft > 0) {
    recommendation = 'DRINK FLASK [Q] BEFORE NIGHTFALL';
    urgency = 'warn';
  } else if (canAffordVent) {
    recommendation = 'STEAM PYLON READY [E]';
  }

  return {
    wellLevel: Math.round(wellLevel),
    drinkPct,
    steamPct,
    reservePct,
    flasksLeft,
    ventCostPct,
    canAffordVent,
    canAffordFlaskDraw,
    recommendation,
    urgency,
  };
}

export function getTradeoffHeadline(budget) {
  if (!budget) return 'LAST 2 FLASKS';
  if (budget.flasksLeft <= 0) return 'EMPTY FLASKS · DRAW WELL';
  if (budget.flasksLeft === 1) return 'LAST FLASK';
  return `LAST ${budget.flasksLeft} FLASKS`;
}

export function evaluateSurvivalRisk(world) {
  const budget = computeWaterBudget(world);
  const hp = world?.player?.health ?? 100;
  const water = world?.player?.water ?? 100;
  if (budget.wellLevel <= 15 || hp <= 25 || water <= 20) return 'high';
  if (budget.wellLevel <= 38 || hp <= 50 || water <= 45) return 'moderate';
  return 'stable';
}

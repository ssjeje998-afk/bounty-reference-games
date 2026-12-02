export const BALANCE = {
  maxHealth: 100,
  maxHunger: 100,
  maxWater: 100,
  maxStamina: 100,
  moveSpeed: 7.4,
  sprintMult: 1.45,
  sprintStaminaCost: 14,
  staminaRegen: 18,
  dodgeDistance: 4.8,
  dodgeDuration: 0.28,
  dodgeCooldown: 1.15,
  dodgeStaminaCost: 22,
  lanceDamage: 19,
  lanceRange: 3.1,
  lanceArcRad: 1.35,
  lanceCooldown: 0.36,
  lanceStaminaCost: 9,
  gatherStaminaCost: 6,
  scaldCritMult: 2.0,
  initialWell: 100,
  minWell: 0,
  maxWell: 100,
  minRadius: 2.2,
  maxRadius: 6.4,
  minHeight: -0.55,
  maxHeight: 0.18,
  pylonVentCost: 18,
  minVentCost: 9,
  bellowsVentReduction: 3,
  steamArcDuration: 3.2,
  steamArcRadius: 6.8,
  steamTickDamage: 14,
  flaskDrawCost: 7,
  flaskHydration: 35,
  dateHungerGain: 24,
  dateWaterGain: 8,
  dewCatcherDawnGain: 12,
  dayDurationSec: 95,
  duskDurationSec: 18,
  nightDurationSec: 85,
  dawnDurationSec: 14,
  totalNights: 12,
  dayPeakTempC: 46,
  nightMinTempC: -4,
  hungerDrainPerSec: 0.38,
  baseWaterDrainPerSec: 0.44,
  heatWaterDrainMult: 1.85,
  arenaRadius: 48,
  campRadius: 14.5,
  cameraPitchDeg: 15,
  cameraRadius: 20,
  gradeCutoffs: {
    S: { minNights: 12, minWell: 25, minScore: 2200 },
    A: { minNights: 12, minWell: 10, minScore: 1700 },
    B: { minNights: 8, minWell: 5, minScore: 1100 },
    C: { minNights: 4, minWell: 0, minScore: 500 },
  },
};

export function getDifficultyScale(nightNumber) {
  const n = Math.max(1, Math.min(BALANCE.totalNights, Math.floor(nightNumber || 1)));
  const progress = (n - 1) / Math.max(1, BALANCE.totalNights - 1);
  return {
    night: n,
    hpMult: 1 + progress * 0.95,
    speedMult: 1 + progress * 0.28,
    damageMult: 1 + progress * 0.55,
    spawnCountBonus: Math.floor(progress * 5.5),
    evaporationMult: 1 + progress * 0.35,
  };
}

export function computeSurvivalGrade(summary) {
  const nights = summary?.nightsSurvived ?? 0;
  const well = summary?.wellLevel ?? 0;
  const score =
    nights * 120 +
    Math.round(well * 5) +
    (summary?.felled ?? 0) * 10 +
    (summary?.built ?? 0) * 16 +
    (summary?.gathered ?? 0) * 2 +
    (summary?.featsCount ?? 0) * 22;

  const { gradeCutoffs } = BALANCE;
  let grade = 'D';
  if (nights >= gradeCutoffs.S.minNights && well >= gradeCutoffs.S.minWell && score >= gradeCutoffs.S.minScore) {
    grade = 'S';
  } else if (nights >= gradeCutoffs.A.minNights && well >= gradeCutoffs.A.minWell && score >= gradeCutoffs.A.minScore) {
    grade = 'A';
  } else if (nights >= gradeCutoffs.B.minNights && score >= gradeCutoffs.B.minScore) {
    grade = 'B';
  } else if (nights >= gradeCutoffs.C.minNights || score >= gradeCutoffs.C.minScore) {
    grade = 'C';
  }
  return { grade, score };
}

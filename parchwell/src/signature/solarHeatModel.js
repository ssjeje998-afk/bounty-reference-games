import { BALANCE } from '../config/balance.js';

export function computeSolarTemperature(clock, weather, biome) {
  const hour = clock?.hour ?? 12;
  const phaseAngle = ((hour - 4) / 24) * Math.PI * 2;
  const wave = 0.5 - 0.5 * Math.cos(phaseAngle);
  const baseTemp = BALANCE.nightMinTempC + (BALANCE.dayPeakTempC - BALANCE.nightMinTempC) * wave;
  const weatherOffset = weather?.tempOffsetC ?? 0;
  const biomeOffset = biome?.heatMod ?? 0;
  return Math.round(baseTemp + weatherOffset + biomeOffset);
}

export function computeShadeProtection(playerX, playerZ, structures = []) {
  const distToOasis = Math.hypot(playerX, playerZ);
  let shade = distToOasis <= 7.8 ? 0.32 : 0;
  let warmth = 0;
  for (const s of structures) {
    if (!s || s.hp <= 0) continue;
    const d = Math.hypot(playerX - s.x, playerZ - s.z);
    if (s.type === 'sun_canopy' && d <= 6.5) {
      shade = Math.max(shade, 0.55);
    }
    if ((s.type === 'hearth_still' || s.type === 'signal_brazier') && d <= 8.5) {
      warmth = Math.max(warmth, 1.0);
    }
  }
  return { shade, warmth };
}

export function computeThermalStress(tempC, protection) {
  const shade = protection?.shade ?? 0;
  const warmth = protection?.warmth ?? 0;
  let waterDrainMult = 1.0;
  let staminaRegenMult = 1.0;
  let frostChipPerSec = 0;
  let label = 'TEMPERATE';

  if (tempC >= 38) {
    const heatFactor = Math.min(1.2, (tempC - 36) / 14);
    const mitigated = heatFactor * (1 - shade);
    waterDrainMult = 1 + mitigated * (BALANCE.heatWaterDrainMult - 1);
    staminaRegenMult = Math.max(0.62, 1 - mitigated * 0.34);
    label = shade >= 0.45 ? 'SHADED' : 'HEATWAVE';
  } else if (tempC <= 2) {
    const coldFactor = Math.min(1.0, (4 - tempC) / 10);
    const mitigated = coldFactor * (1 - warmth * 0.85);
    staminaRegenMult = Math.max(0.7, 1 - mitigated * 0.25);
    frostChipPerSec = mitigated > 0.35 ? mitigated * 0.45 : 0;
    label = warmth > 0.5 ? 'HEARTH WARM' : 'FROST CHILL';
  }

  return {
    tempC,
    waterDrainMult: Number(waterDrainMult.toFixed(2)),
    staminaRegenMult: Number(staminaRegenMult.toFixed(2)),
    frostChipPerSec: Number(frostChipPerSec.toFixed(3)),
    label,
  };
}

export function formatThermalBadge(tempC, weatherLabel = 'CLEAR SUN') {
  const rounded = Math.round(tempC ?? 32);
  const sign = rounded > 0 ? '' : '';
  return `${sign}${rounded}°C ${weatherLabel}`;
}

export function isExtremeTemperature(tempC) {
  return tempC >= 40 || tempC <= 0;
}

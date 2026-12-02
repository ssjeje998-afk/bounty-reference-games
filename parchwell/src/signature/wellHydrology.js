import { BALANCE } from '../config/balance.js';

export function createWellHydrology(initialLevel = BALANCE.initialWell) {
  const level = Math.max(BALANCE.minWell, Math.min(BALANCE.maxWell, initialLevel));
  const geom = computeWellGeometry(level);
  return {
    level,
    radius: geom.radius,
    surfaceY: geom.surfaceY,
    depthM: geom.depthM,
    drawnDrink: 0,
    drawnSteam: 0,
    totalEvaporated: 0,
    totalRecharged: 0,
    boilPulse: 0,
    lastReason: 'SPRING FULL',
  };
}

export function computeWellGeometry(level) {
  const ratio = Math.max(0, Math.min(1, level / BALANCE.maxWell));
  const eased = Math.pow(ratio, 0.72);
  const radius = BALANCE.minRadius + (BALANCE.maxRadius - BALANCE.minRadius) * eased;
  const surfaceY = BALANCE.minHeight + (BALANCE.maxHeight - BALANCE.minHeight) * ratio;
  const depthM = Math.max(0.4, Number((0.4 + ratio * 1.45).toFixed(2)));
  return {
    ratio,
    radius: Number(radius.toFixed(3)),
    surfaceY: Number(surfaceY.toFixed(3)),
    depthM,
  };
}

export function drawWellWater(well, amount, reason = 'drink') {
  if (!well || amount <= 0) return { ok: false, drawn: 0, depleted: well?.level <= 0 };
  if (well.level < amount) {
    return { ok: false, drawn: 0, depleted: well.level <= 0 };
  }
  well.level = Math.max(BALANCE.minWell, Number((well.level - amount).toFixed(2)));
  if (reason === 'steam') {
    well.drawnSteam += amount;
    well.boilPulse = 1.0;
    well.lastReason = 'STEAM VENT';
  } else {
    well.drawnDrink += amount;
    well.lastReason = 'FLASK DRAW';
  }
  const geom = computeWellGeometry(well.level);
  well.radius = geom.radius;
  well.surfaceY = geom.surfaceY;
  well.depthM = geom.depthM;
  return { ok: true, drawn: amount, depleted: well.level <= 0 };
}

export function rechargeWellWater(well, amount, reason = 'dew') {
  if (!well || amount <= 0) return { added: 0, level: well?.level ?? 0 };
  const prev = well.level;
  well.level = Math.min(BALANCE.maxWell, Number((well.level + amount).toFixed(2)));
  const added = Number((well.level - prev).toFixed(2));
  well.totalRecharged += added;
  well.lastReason = reason === 'dew' ? 'DAWN DEW' : 'RECHARGE';
  const geom = computeWellGeometry(well.level);
  well.radius = geom.radius;
  well.surfaceY = geom.surfaceY;
  well.depthM = geom.depthM;
  return { added, level: well.level };
}

export function stepWellEvaporation(well, dt, weather, structures = []) {
  if (!well || dt <= 0) return;
  if (well.boilPulse > 0) {
    well.boilPulse = Math.max(0, well.boilPulse - dt * 0.45);
  }
  const canopyCount = structures.filter((s) => s.type === 'sun_canopy' && s.hp > 0).length;
  const cisternCount = structures.filter((s) => s.type === 'cistern_basin' && s.hp > 0).length;
  const canopyShield = Math.max(0.35, 1 - canopyCount * 0.25);
  const cisternShield = Math.max(0.55, 1 - cisternCount * 0.15);
  const weatherMult = weather?.evaporationMult ?? 1.0;
  const evapPerSec = 0.045 * weatherMult * canopyShield * cisternShield;
  const loss = evapPerSec * dt;
  if (loss > 0 && well.level > 0) {
    const next = Math.max(0, well.level - loss);
    well.totalEvaporated += well.level - next;
    well.level = next;
    const geom = computeWellGeometry(well.level);
    well.radius = geom.radius;
    well.surfaceY = geom.surfaceY;
    well.depthM = geom.depthM;
  }
}

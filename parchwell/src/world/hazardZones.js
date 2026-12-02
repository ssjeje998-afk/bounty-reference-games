import { sampleTerrainHeight } from './canyonBiomes.js';

export function createHazardZones(rng) {
  const zones = [];
  const specs = [
    { kind: 'brine_geyser', x: 25, z: 9, radius: 3.4, dps: 8, period: 7.5 },
    { kind: 'thermal_vent', x: -24, z: -10, radius: 3.6, dps: 10, period: 6.5 },
    { kind: 'brine_geyser', x: 18, z: -21, radius: 3.2, dps: 8, period: 8.0 },
    { kind: 'scree_pit', x: -8, z: 26, radius: 4.0, dps: 5, period: 9.0 },
  ];
  specs.forEach((s, idx) => {
    const jitterX = rng ? rng.range(-2.2, 2.2) : 0;
    const jitterZ = rng ? rng.range(-2.2, 2.2) : 0;
    const x = Number((s.x + jitterX).toFixed(1));
    const z = Number((s.z + jitterZ).toFixed(1));
    zones.push({
      id: `hazard_${idx + 1}`,
      kind: s.kind,
      x,
      y: sampleTerrainHeight(x, z),
      z,
      radius: s.radius,
      dps: s.dps,
      period: s.period,
      timer: idx * 1.4,
      erupting: false,
    });
  });
  return zones;
}

export function stepHazards(zones = [], dt) {
  if (dt <= 0) return;
  for (const z of zones) {
    z.timer = (z.timer + dt) % z.period;
    z.erupting = z.kind === 'scree_pit' ? true : z.timer >= z.period - 2.1;
  }
}

export function evaluateHazardAt(zones = [], x, z) {
  let damagePerSec = 0;
  let speedMult = 1.0;
  let activeHazard = null;
  for (const hz of zones) {
    const d = Math.hypot(x - hz.x, z - hz.z);
    if (d > hz.radius) continue;
    if (hz.kind === 'scree_pit') {
      speedMult = Math.min(speedMult, 0.72);
      activeHazard = hz;
    } else if (hz.erupting) {
      damagePerSec += hz.dps;
      activeHazard = hz;
    }
  }
  return { damagePerSec, speedMult, activeHazard };
}

export function getActiveEruptingHazards(zones = []) {
  return zones.filter((z) => z && z.erupting);
}

export function getHazardLabel(kind) {
  if (kind === 'brine_geyser') return 'BRINE GEYSER';
  if (kind === 'thermal_vent') return 'THERMAL VENT';
  if (kind === 'scree_pit') return 'LOOSE SCREE';
  return 'CANYON HAZARD';
}

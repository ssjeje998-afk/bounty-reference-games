export function getActiveThumpers(structures = []) {
  return structures.filter((s) => s && s.type === 'thumper_decoy' && s.hp > 0);
}

export function stepThumperDecoys(world, dt) {
  if (!world?.structures?.length || dt <= 0) return;
  const period = 2.2;
  for (const s of world.structures) {
    if (!s || s.type !== 'thumper_decoy' || s.hp <= 0) continue;
    s.pulseTimer = ((s.pulseTimer || 0) + dt) % period;
    s.thumpActive = s.pulseTimer < 0.45;
  }
}

export function findActiveThumperTarget(structures = [], fromX, fromZ, maxRange = 28) {
  let best = null;
  let bestDist = maxRange;
  for (const s of structures) {
    if (!s || s.type !== 'thumper_decoy' || s.hp <= 0) continue;
    const d = Math.hypot(s.x - fromX, s.z - fromZ);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best;
}

export function getThumperPulseState(thumper) {
  if (!thumper || thumper.hp <= 0) return { active: false, phase: 0 };
  const t = (thumper.pulseTimer || 0) / 2.2;
  return {
    active: Boolean(thumper.thumpActive),
    phase: Number(Math.max(0, Math.min(1, t)).toFixed(3)),
    ringRadius: 1.2 + t * 5.5,
  };
}

export function countActiveThumpers(structures = []) {
  return getActiveThumpers(structures).length;
}

export function isCreatureLuredByThumper(creature, structures = []) {
  if (!creature || creature.hp <= 0) return false;
  return Boolean(findActiveThumperTarget(structures, creature.x, creature.z, 26));
}

export function listThumperRings(structures = []) {
  const rings = [];
  for (const s of getActiveThumpers(structures)) {
    const state = getThumperPulseState(s);
    rings.push({
      id: s.id,
      x: s.x,
      y: s.y,
      z: s.z,
      radius: state.ringRadius,
      phase: state.phase,
      active: state.active,
    });
  }
  return rings;
}

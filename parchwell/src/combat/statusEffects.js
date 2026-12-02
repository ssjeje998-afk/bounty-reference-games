export function applyStatusEffect(entity, kind, duration = 3.0, potency = 1.0) {
  if (!entity || !kind) return null;
  if (!entity.statuses) entity.statuses = {};
  const prev = entity.statuses[kind];
  entity.statuses[kind] = {
    kind,
    remaining: Math.max(prev?.remaining || 0, duration),
    potency: Math.max(prev?.potency || 0, potency),
  };
  if (kind === 'scald') entity.scaldTimer = Math.max(entity.scaldTimer || 0, duration);
  if (kind === 'shattered') entity.shellShattered = true;
  return entity.statuses[kind];
}

export function stepStatusEffects(entity, dt, onTick) {
  if (!entity?.statuses || dt <= 0) return;
  const activeKeys = Object.keys(entity.statuses);
  for (const key of activeKeys) {
    const eff = entity.statuses[key];
    if (!eff) continue;
    eff.remaining -= dt;
    if (key === 'scald' && typeof entity.hp === 'number') {
      const burn = 3.5 * eff.potency * dt;
      entity.hp = Math.max(0, entity.hp - burn);
      if (onTick) onTick('scald', burn);
    } else if (key === 'venom' && typeof entity.health === 'number') {
      const poison = 2.4 * eff.potency * dt;
      entity.health = Math.max(0, entity.health - poison);
      if (typeof entity.water === 'number') {
        entity.water = Math.max(0, entity.water - 1.2 * dt);
      }
      if (onTick) onTick('venom', poison);
    }
    if (eff.remaining <= 0) {
      delete entity.statuses[key];
    }
  }
  if (entity.scaldTimer > 0) {
    entity.scaldTimer = Math.max(0, entity.scaldTimer - dt);
  }
}

export function hasStatusEffect(entity, kind) {
  return Boolean(entity?.statuses?.[kind] && entity.statuses[kind].remaining > 0);
}

export function getStatusSpeedMult(entity) {
  if (!entity?.statuses) return 1.0;
  let mult = 1.0;
  if (hasStatusEffect(entity, 'brine_slow')) mult *= 0.55;
  if (hasStatusEffect(entity, 'scald')) mult *= 0.85;
  if (hasStatusEffect(entity, 'hydrated_boost')) mult *= 1.12;
  return Number(mult.toFixed(2));
}

export function clearStatusEffects(entity) {
  if (!entity) return;
  entity.statuses = {};
  if (typeof entity.scaldTimer === 'number') entity.scaldTimer = 0;
}

export function listActiveStatusLabels(entity) {
  if (!entity?.statuses) return [];
  return Object.keys(entity.statuses).map((k) => k.toUpperCase());
}

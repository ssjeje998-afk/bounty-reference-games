export function spawnDamageNumber(world, x, y, z, text, tone = 'normal') {
  if (!world) return null;
  if (!Array.isArray(world.damageNumbers)) world.damageNumbers = [];
  const entry = {
    id: `dmg_${world.nextEntityId++}`,
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    z: Number(z.toFixed(2)),
    text: String(text),
    tone,
    life: tone === 'crit' ? 1.35 : 1.05,
    maxLife: tone === 'crit' ? 1.35 : 1.05,
    vy: tone === 'crit' ? 1.9 : 1.4,
  };
  world.damageNumbers.push(entry);
  if (world.damageNumbers.length > 36) world.damageNumbers.shift();
  return entry;
}

export function spawnWorldCallout(world, x, y, z, text, kind = 'info', duration = 1.6) {
  if (!world) return null;
  if (!Array.isArray(world.callouts)) world.callouts = [];
  const existing = world.callouts.find((c) => c.text === text && Math.hypot(c.x - x, c.z - z) < 3.0);
  if (existing) {
    existing.life = Math.max(existing.life, duration);
    existing.x = x;
    existing.y = y;
    existing.z = z;
    return existing;
  }
  const entry = {
    id: `call_${world.nextEntityId++}`,
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    z: Number(z.toFixed(2)),
    text: String(text),
    kind,
    life: duration,
    maxLife: duration,
  };
  world.callouts.push(entry);
  if (world.callouts.length > 18) world.callouts.shift();
  return entry;
}

export function stepDamageNumbers(world, dt) {
  if (!world || dt <= 0) return;
  if (Array.isArray(world.damageNumbers)) {
    for (const item of world.damageNumbers) {
      item.life -= dt;
      item.y += item.vy * dt;
    }
    world.damageNumbers = world.damageNumbers.filter((item) => item.life > 0);
  }
  if (Array.isArray(world.callouts)) {
    for (const call of world.callouts) {
      call.life -= dt;
    }
    world.callouts = world.callouts.filter((call) => call.life > 0);
  }
}

export function clearExpiredCallouts(world) {
  if (!world) return;
  world.damageNumbers = [];
  world.callouts = [];
}

export function spawnGatherBanner(world, x, y, z, itemLabel, amount, staminaCost = 6) {
  spawnDamageNumber(world, x, y + 1.1, z, `+${amount} ${itemLabel}`, 'gather');
  if (staminaCost > 0) {
    spawnDamageNumber(world, x + 0.5, y + 0.65, z, `-${staminaCost} STAMINA`, 'stamina');
  }
}

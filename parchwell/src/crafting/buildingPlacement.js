import { BALANCE } from '../config/balance.js';
import { getBuildableById } from '../config/recipes.js';
import { getItemDef } from '../config/items.js';
import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { consumeInventoryItem } from '../world/worldState.js';
import { playBuildPlace } from '../audio/uiChimes.js';
import { spawnDamageNumber } from '../combat/damageNumbers.js';

export function validateStructurePlacement(world, buildId, x, z) {
  const def = getBuildableById(buildId);
  if (!def || !world) return { valid: false, reason: 'UNKNOWN STRUCTURE' };
  const r = Math.hypot(x, z);
  const wellClear = (world.well?.radius ?? 4.5) + 1.1;
  if (r < wellClear) return { valid: false, reason: 'TOO CLOSE TO OASIS SPRING' };
  if (r > BALANCE.arenaRadius - 3.5) return { valid: false, reason: 'OUTSIDE CANYON BASIN' };
  const minSpacing = (def.radius || 1.0) + 1.15;
  const blocked = (world.structures || []).some((s) => s.hp > 0 && Math.hypot(s.x - x, s.z - z) < minSpacing);
  if (blocked) return { valid: false, reason: 'SPACE OCCUPIED' };
  return { valid: true, reason: 'READY TO BUILD', def };
}

export function placeStructure(world, buildId, x, z, rotation = 0, audio = null, kitItemId = null) {
  const check = validateStructurePlacement(world, buildId, x, z);
  if (!check.valid) return { ok: false, reason: check.reason };
  const def = check.def;

  if (kitItemId && getItemDef(kitItemId)?.buildId === buildId) {
    if (!consumeInventoryItem(world, kitItemId, 1)) {
      return { ok: false, reason: 'MISSING KIT' };
    }
  } else {
    const canPay = Object.entries(def.cost).every(([id, amt]) => (world.inventory?.[id] || 0) >= amt);
    if (!canPay) return { ok: false, reason: 'MISSING MATERIALS' };
    for (const [id, amt] of Object.entries(def.cost)) {
      consumeInventoryItem(world, id, amt);
    }
  }

  const struct = {
    id: `struct_${world.nextEntityId++}`,
    type: def.id,
    name: def.name,
    category: def.category,
    x: Number(x.toFixed(2)),
    y: sampleTerrainHeight(x, z),
    z: Number(z.toFixed(2)),
    rotation,
    radius: def.radius,
    hp: def.hp,
    maxHp: def.hp,
    pulseTimer: 0,
  };
  world.structures.push(struct);
  if (world.stats) world.stats.built = (world.stats.built || 0) + 1;
  spawnDamageNumber(world, struct.x, struct.y + 1.6, struct.z, `BUILT ${def.name.toUpperCase()}`, 'gather');
  if (audio) playBuildPlace(audio);
  return { ok: true, structure: struct };
}

export function repairStructure(world, structId, amount = 45) {
  const s = (world?.structures || []).find((item) => item.id === structId && item.hp > 0);
  if (!s) return false;
  s.hp = Math.min(s.maxHp, s.hp + amount);
  return true;
}

export function damageStructure(world, struct, amount) {
  if (!struct || struct.hp <= 0 || amount <= 0) return false;
  struct.hp = Math.max(0, struct.hp - amount);
  if (struct.hp <= 0 && world) {
    spawnDamageNumber(world, struct.x, struct.y + 1.2, struct.z, `${struct.name.toUpperCase()} BROKEN`, 'hurt');
  }
  return struct.hp <= 0;
}

export function getNearestStructure(structures = [], x, z, maxDist = 4.0) {
  let best = null;
  let bestDist = maxDist;
  for (const s of structures) {
    if (!s || s.hp <= 0) continue;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best;
}

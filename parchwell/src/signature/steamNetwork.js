import { BALANCE } from '../config/balance.js';
import { drawWellWater } from './wellHydrology.js';

export function createSteamNetwork() {
  return {
    activeArcs: [],
    cooldown: 0,
    totalVents: 0,
    totalShattered: 0,
  };
}

export function getActivePylons(structures = []) {
  return structures.filter((s) => s.type === 'steam_pylon' && s.hp > 0);
}

export function computeVentWellCost(structures = []) {
  const bellowsCount = structures.filter((s) => s.type === 'bellows_vent' && s.hp > 0).length;
  const reduction = bellowsCount * BALANCE.bellowsVentReduction;
  return Math.max(BALANCE.minVentCost, BALANCE.pylonVentCost - reduction);
}

export function computeSteamArcRadius(structures = []) {
  const conduitCount = structures.filter((s) => s.type === 'steam_conduit' && s.hp > 0).length;
  return BALANCE.steamArcRadius + Math.min(2, conduitCount) * 2.5;
}

export function ventSteamPylons(network, well, structures = [], originFallback = { x: 0, z: 0 }) {
  if (!network || !well) return { ok: false, reason: 'invalid' };
  if (network.cooldown > 0) return { ok: false, reason: 'cooldown' };
  const pylons = getActivePylons(structures);
  const cost = computeVentWellCost(structures);
  const draw = drawWellWater(well, cost, 'steam');
  if (!draw.ok) return { ok: false, reason: 'dry_well', cost };

  const radius = computeSteamArcRadius(structures);
  const sources = pylons.length > 0
    ? pylons.map((p) => ({ x: p.x, z: p.z, sourceId: p.id }))
    : [{ x: originFallback.x, z: originFallback.z, sourceId: 'well_core' }];

  for (const src of sources) {
    network.activeArcs.push({
      x: src.x,
      z: src.z,
      radius,
      life: BALANCE.steamArcDuration,
      maxLife: BALANCE.steamArcDuration,
      sourceId: src.sourceId,
    });
  }
  network.cooldown = 1.6;
  network.totalVents += 1;
  return { ok: true, cost, arcCount: sources.length, radius };
}

export function testPointInSteam(network, x, z) {
  if (!network || !network.activeArcs.length) return { hit: false, intensity: 0 };
  let maxIntensity = 0;
  for (const arc of network.activeArcs) {
    const d = Math.hypot(x - arc.x, z - arc.z);
    if (d <= arc.radius) {
      const falloff = 1 - (d / arc.radius) * 0.45;
      const lifeRatio = Math.min(1, arc.life / Math.max(0.01, arc.maxLife));
      maxIntensity = Math.max(maxIntensity, falloff * (0.4 + 0.6 * lifeRatio));
    }
  }
  return { hit: maxIntensity > 0, intensity: Number(maxIntensity.toFixed(3)) };
}

export function stepSteamArcs(network, dt, creatures = [], onScald) {
  if (!network) return;
  if (network.cooldown > 0) network.cooldown = Math.max(0, network.cooldown - dt);
  for (const arc of network.activeArcs) {
    arc.life -= dt;
  }
  network.activeArcs = network.activeArcs.filter((arc) => arc.life > 0);
  if (network.activeArcs.length === 0) return;

  for (const c of creatures) {
    if (!c || c.hp <= 0) continue;
    const probe = testPointInSteam(network, c.x, c.z);
    if (!probe.hit) continue;
    const wasArmored = (c.armor ?? 0) > 0 && !c.shellShattered;
    if (wasArmored) {
      c.shellShattered = true;
      c.armor = 0;
      c.scaldTimer = 4.5;
      network.totalShattered += 1;
    } else {
      c.scaldTimer = Math.max(c.scaldTimer || 0, 2.5);
    }
    const tickDmg = BALANCE.steamTickDamage * dt * probe.intensity;
    c.hp = Math.max(0, c.hp - tickDmg);
    if (onScald) onScald(c, tickDmg, wasArmored);
  }
}

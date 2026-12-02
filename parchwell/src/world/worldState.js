import { BALANCE } from '../config/balance.js';
import { DEFAULT_BELT_ORDER, getItemDef } from '../config/items.js';
import { createSeededRng } from '../save/seedPrng.js';
import { createJournalArchive } from '../save/journalArchive.js';
import { loadRunLedger } from '../save/runStorage.js';
import { createWellHydrology } from '../signature/wellHydrology.js';
import { createSteamNetwork } from '../signature/steamNetwork.js';
import { createDayNightCycle } from './dayNightCycle.js';
import { createWeatherDirector } from './weatherDirector.js';
import { generateResourceNodes } from './resourceNodes.js';
import { createFogOfWarMap } from './fogOfWarMap.js';
import { createExpeditionLandmarks } from './expeditionLandmarks.js';
import { createHazardZones } from './hazardZones.js';

export function createWorldState(seed = 42) {
  const rng = createSeededRng(seed);
  const ledger = loadRunLedger();
  const nodes = generateResourceNodes(rng.fork('nodes'));
  const hazards = createHazardZones(rng.fork('hazards'));
  const fogMap = createFogOfWarMap(32);

  return {
    seed: rng.seed,
    rng,
    mode: 'title',
    outcome: null,
    paused: false,
    almanacOpen: false,
    mapOpen: false,
    shotMode: null,
    well: createWellHydrology(BALANCE.initialWell),
    steamNetwork: createSteamNetwork(),
    clock: createDayNightCycle(),
    weatherDirector: createWeatherDirector('clear_sun'),
    weather: null,
    nodes,
    hazards,
    fogMap,
    landmarks: createExpeditionLandmarks(),
    journal: createJournalArchive(ledger.unlockedFeats),
    chartedPct: fogMap.chartedPct,
    player: {
      x: 0,
      y: 0.05,
      z: 8.6,
      vx: 0,
      vz: 0,
      aimAngle: -Math.PI * 0.5,
      health: BALANCE.maxHealth,
      maxHealth: BALANCE.maxHealth,
      hunger: 88,
      water: 86,
      stamina: BALANCE.maxStamina,
      dodgeTimer: 0,
      dodgeCooldown: 0,
      attackCooldown: 0,
      swingTimer: 0,
      hurtFlash: 0,
      invulnTimer: 0,
      selectedSlot: 7,
      buildPreviewId: null,
      tempC: 32,
      thermalLabel: 'TEMPERATE',
    },
    belt: [...DEFAULT_BELT_ORDER],
    inventory: {
      reeds: 6,
      flint: 4,
      copper: 3,
      sunglass: 1,
      salt: 2,
      obsidian: 0,
      chitin: 0,
      amber_resin: 1,
      silk_wire: 0,
      cinder_ash: 0,
      flask: 2,
      dates: 3,
      salted_jerky: 0,
      cactus_nectar: 0,
      spiced_broth: 0,
      cooling_salve: 0,
      steam_lance: 1,
      copper_pick: 0,
      mirror_shield: 0,
      prism_spear: 0,
      pylon_kit: 1,
      dew_kit: 0,
      lantern_kit: 0,
      palisade_kit: 0,
    },
    structures: [],
    creatures: [],
    damageNumbers: [],
    particles: [],
    callouts: [],
    hitStopTimer: 0,
    cameraShake: 0,
    activeBoss: null,
    waveCursor: { night: 0, waveIdx: 0 },
    stats: {
      gathered: 0,
      built: 0,
      felled: 0,
      crafted: 0,
      pylonVents: 0,
      scaldCrits: 0,
      dewRecovered: 0,
      wraithsRepelled: 0,
      bossesFelled: 0,
      dodges: 0,
      flasksDrunk: 0,
    },
    nextEntityId: 1,
  };
}

export function resetWorldState(world, nextSeed = null) {
  const seed = nextSeed !== null ? nextSeed : world?.seed ?? 42;
  const fresh = createWorldState(seed);
  Object.assign(world, fresh);
  world.mode = 'playing';
  world.weather = world.weatherDirector.current;
  return world;
}

export function getInventoryCount(world, itemId) {
  return Math.max(0, Number(world?.inventory?.[itemId] ?? 0));
}

export function addInventoryItem(world, itemId, amount = 1) {
  if (!world?.inventory || !itemId || amount <= 0) return 0;
  const def = getItemDef(itemId);
  const cap = def?.stack ?? 99;
  const prev = getInventoryCount(world, itemId);
  const next = Math.min(cap, prev + amount);
  world.inventory[itemId] = next;
  return next - prev;
}

export function consumeInventoryItem(world, itemId, amount = 1) {
  if (!world?.inventory || !itemId || amount <= 0) return false;
  const prev = getInventoryCount(world, itemId);
  if (prev < amount) return false;
  world.inventory[itemId] = prev - amount;
  return true;
}

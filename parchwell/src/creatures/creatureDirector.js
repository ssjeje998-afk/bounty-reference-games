import { getDifficultyScale } from '../config/balance.js';
import { getCreatureDef } from '../config/creatures.js';
import { getNightPlan } from '../config/nights.js';
import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { addInventoryItem } from '../world/worldState.js';
import { recordDiscovery } from '../save/journalArchive.js';
import { stepStatusEffects } from '../combat/statusEffects.js';
import { spawnDamageNumber } from '../combat/damageNumbers.js';
import { resolveWallCollisions } from '../crafting/palisadeWall.js';
import { playBossRoar } from '../audio/combatStingers.js';
import { stepGlassjackalAI } from './glassjackalAI.js';
import { stepDunewraithAI } from './dunewraithAI.js';
import { stepSandmawBossAI } from './sandmawBossAI.js';
import { stepSundrakeAI } from './sundrakeAI.js';
import { stepSaltViperAI } from './saltViperAI.js';
import { stepMirageBeetleAI } from './mirageBeetleAI.js';
import { stepCinderLocustAI } from './cinderLocustAI.js';
import { stepObsidianStalkerAI } from './obsidianStalkerAI.js';

const AI_DISPATCH = {
  glassjackal: stepGlassjackalAI,
  dunewraith: stepDunewraithAI,
  sandmaw: stepSandmawBossAI,
  dune_stalker: stepSandmawBossAI,
  silt_seraph: stepSandmawBossAI,
  salt_colossus: stepSandmawBossAI,
  sundrake: stepSundrakeAI,
  salt_viper: stepSaltViperAI,
  mirage_beetle: stepMirageBeetleAI,
  cinder_locust: stepCinderLocustAI,
  obsidian_stalker: stepObsidianStalkerAI,
  mirage_hyena: stepGlassjackalAI,
  brine_hound: stepGlassjackalAI,
  sirocco_moth: stepDunewraithAI,
  glass_scorpion: stepSaltViperAI,
  ash_crawler: stepCinderLocustAI,
};

export function spawnCreature(world, defId, x, z, nightNumber = 1) {
  const def = getCreatureDef(defId);
  if (!def || !world) return null;
  const scale = getDifficultyScale(nightNumber);
  const maxHp = Math.round(def.hp * (def.role === 'boss' ? 1 : scale.hpMult));
  const entity = {
    id: `mob_${world.nextEntityId++}`,
    type: def.id,
    name: def.name,
    role: def.role,
    lordOrder: def.lordOrder || 0,
    phase: def.phase,
    x: Number(x.toFixed(2)),
    y: sampleTerrainHeight(x, z),
    z: Number(z.toFixed(2)),
    homeX: Number(x.toFixed(2)),
    homeZ: Number(z.toFixed(2)),
    hp: maxHp,
    maxHp,
    speed: def.speed * scale.speedMult,
    damage: Math.round(def.damage * scale.damageMult),
    armor: def.armor,
    scale: def.scale,
    color: def.color,
    accent: def.accent,
    calloutTag: def.calloutTag,
    drops: { ...def.drops },
    shellShattered: false,
    scaldTimer: 0,
    attackCooldown: 0.6,
    hitFlash: 0,
    facingAngle: 0,
    strafeSign: (world.nextEntityId % 2 === 0) ? 1 : -1,
    seedOffset: (world.nextEntityId * 1.37) % (Math.PI * 2),
    statuses: {},
  };
  world.creatures.push(entity);
  if (entity.role === 'boss') world.activeBoss = entity;
  return entity;
}

export function spawnNightWave(world, nightNumber, waveIndex, audio = null) {
  if (!world?.rng) return 0;
  const plan = getNightPlan(nightNumber);
  const wave = plan?.waves?.[waveIndex];
  if (!wave) return 0;
  let spawned = 0;
  for (const entry of wave.spawns) {
    for (let i = 0; i < entry.count; i++) {
      const angle = world.rng.range(0, Math.PI * 2);
      const radius = entry.id === 'sandmaw' ? 28 : world.rng.range(24, 34);
      const mob = spawnCreature(world, entry.id, Math.cos(angle) * radius, Math.sin(angle) * radius, nightNumber);
      if (mob) {
        spawned += 1;
        if (mob.role === 'boss' && audio) playBossRoar(audio);
      }
    }
  }
  return spawned;
}

export function spawnDayFauna(world) {
  if (!world?.rng) return 0;
  const activeDay = (world.creatures || []).filter((c) => c.hp > 0 && c.phase === 'day').length;
  if (activeDay >= 5) return 0;
  const spots = [
    { id: 'sundrake', x: -25, z: -8 },
    { id: 'salt_viper', x: 24, z: 7 },
    { id: 'mirage_beetle', x: -17, z: 19 },
  ];
  let added = 0;
  for (const s of spots) {
    if (spawnCreature(world, s.id, s.x + world.rng.range(-3, 3), s.z + world.rng.range(-3, 3), world.clock?.nightNumber || 1)) {
      added += 1;
    }
  }
  return added;
}

export function findActiveBoss(world) {
  return (world?.creatures || []).find((c) => c.hp > 0 && c.role === 'boss') || null;
}

export function clearDeadCreatures(world) {
  if (!world?.creatures) return;
  const survivors = [];
  for (const c of world.creatures) {
    if (c.hp > 0) {
      survivors.push(c);
      continue;
    }
    if (world.stats) {
      world.stats.felled = (world.stats.felled || 0) + 1;
      if (c.role === 'boss') world.stats.bossesFelled = (world.stats.bossesFelled || 0) + 1;
    }
    recordDiscovery(world.journal, 'creature', c.type);
    for (const [itemId, amt] of Object.entries(c.drops || {})) {
      addInventoryItem(world, itemId, amt);
      spawnDamageNumber(world, c.x, (c.y || 0) + 1.2, c.z, `+${amt} ${itemId.toUpperCase()}`, 'gather');
    }
  }
  world.creatures = survivors;
  world.activeBoss = findActiveBoss(world);
}

export function stepCreatureDirector(world, dt, audio = null) {
  if (!world || world.outcome || dt <= 0) return;
  if (world.clock?.phase === 'night') {
    const plan = getNightPlan(world.clock.nightNumber);
    if (world.waveCursor.night !== world.clock.nightNumber) {
      world.waveCursor = { night: world.clock.nightNumber, waveIdx: 0 };
    }
    const nextWave = plan?.waves?.[world.waveCursor.waveIdx];
    if (nextWave && world.clock.phaseElapsed >= nextWave.timeOffset) {
      spawnNightWave(world, world.clock.nightNumber, world.waveCursor.waveIdx, audio);
      world.waveCursor.waveIdx += 1;
    }
  }

  for (const c of world.creatures || []) {
    if (!c || c.hp <= 0) continue;
    if (c.hitFlash > 0) c.hitFlash = Math.max(0, c.hitFlash - dt);
    stepStatusEffects(c, dt);
    const aiFn = AI_DISPATCH[c.type];
    if (aiFn) aiFn(c, world, dt, audio);
    if (c.type !== 'cinder_locust' && c.type !== 'dunewraith') {
      resolveWallCollisions(c, world.structures, 0.55 * (c.scale || 1));
    }
  }
  clearDeadCreatures(world);
}

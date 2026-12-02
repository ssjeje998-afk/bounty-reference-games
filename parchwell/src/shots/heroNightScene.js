import { computeWellGeometry } from '../signature/wellHydrology.js';
import { setClockToMoment } from '../world/dayNightCycle.js';
import { setWeatherImmediate, getCurrentWeather } from '../world/weatherDirector.js';
import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { spawnCreature } from '../creatures/creatureDirector.js';
import { spawnDamageNumber, spawnWorldCallout } from '../combat/damageNumbers.js';
import { setCameraShotPose } from '../render/cameraRig.js';
import { emitBurstParticles } from '../render/particleSystem.js';

export function setupHeroNightScene(world, sceneBundle) {
  if (!world) return;
  world.mode = 'playing';
  world.shotMode = 'hero';
  world.almanacOpen = false;
  world.mapOpen = false;
  world.paused = false;
  world.buildForecast = null;
  world.tonightIntel = '▶ BURROW AT WELL 14s · VENT PYLON TO STAGGER · 3 JACKALS + 1 WRAITH · DAWN 05:42';
  world.tonightCounters = [
    { name: '▶ BURROW AT WELL · 14s', counter: 'VENT PYLON', tone: 'boss' },
    { name: '• SHATTER SOUTH WALL · 28s', counter: 'SCALD LANCE', tone: 'steam' },
    { name: '• RETREAT DAWN · 3 JACKALS', counter: 'LANTERN', tone: 'warn' },
  ];

  setClockToMoment(world.clock, 4, 'night', 23.3);
  setWeatherImmediate(world.weatherDirector, 'sandstorm');
  world.weather = getCurrentWeather(world.weatherDirector);

  world.well.level = 62;
  world.well.boilPulse = 0.88;
  const geom = computeWellGeometry(62);
  world.well.radius = geom.radius;
  world.well.surfaceY = geom.surfaceY;
  world.well.depthM = geom.depthM;

  Object.assign(world.player, {
    x: -3.2,
    y: sampleTerrainHeight(-3.2, 6.2),
    z: 6.2,
    aimAngle: -0.11,
    health: 74,
    hunger: 52,
    water: 48,
    stamina: 78,
    swingTimer: 0.14,
    steamJetActive: true,
    selectedSlot: 7,
    tempC: 4,
    thermalLabel: 'SANDSTORM',
  });

  Object.assign(world.inventory, {
    reeds: 14, flint: 7, copper: 5, sunglass: 3, flask: 2, dates: 4, pylon_kit: 1, steam_lance: 1,
  });

  world.structures = [
    { id: 's1', type: 'steam_pylon', name: 'Steam Pylon', category: 'defense', x: -6.6, y: sampleTerrainHeight(-6.6, 3.4), z: 3.4, rotation: 0.2, radius: 1.1, hp: 160, maxHp: 160 },
    { id: 's2', type: 'steam_pylon', name: 'Steam Pylon', category: 'defense', x: 7.6, y: sampleTerrainHeight(7.6, 3.2), z: 3.2, rotation: -0.4, radius: 1.1, hp: 160, maxHp: 160 },
    { id: 's3', type: 'mirror_lantern', name: 'Mirror Lantern', category: 'light', x: -7.4, y: sampleTerrainHeight(-7.4, -2.2), z: -2.2, rotation: 2.35, radius: 0.7, hp: 110, maxHp: 110 },
    { id: 's4', type: 'reed_palisade', name: 'Reed Palisade', category: 'wall', x: -11.8, y: sampleTerrainHeight(-11.8, 2.2), z: 2.2, rotation: 1.5, radius: 1.2, hp: 120, maxHp: 140 },
    { id: 's5', type: 'dew_catcher', name: 'Dew Catcher', category: 'hydrology', x: 4.8, y: sampleTerrainHeight(4.8, -6.2), z: -6.2, rotation: 0.6, radius: 1.0, hp: 90, maxHp: 90 },
    { id: 's6', type: 'hearth_still', name: 'Hearth Still', category: 'utility', x: -2.5, y: sampleTerrainHeight(-2.5, -5.6), z: -5.6, rotation: 0, radius: 1.1, hp: 130, maxHp: 130 },
  ];

  world.steamNetwork.activeArcs = [
    { x: -6.6, z: 3.4, radius: 6.4, life: 2.6, maxLife: 3.2, sourceId: 's1' },
    { x: 7.6, z: 3.2, radius: 6.4, life: 2.4, maxLife: 3.2, sourceId: 's2' },
  ];

  world.creatures = [];
  const jackal = spawnCreature(world, 'glassjackal', 3.2, 5.5, 4);
  jackal.shellShattered = true;
  jackal.scaldTimer = 3.2;
  jackal.hp = 34;
  jackal.facingAngle = Math.PI * 0.96;

  const wraith = spawnCreature(world, 'dunewraith', -8.4, -2.4, 4);
  wraith.fleeingLight = true;
  wraith.facingAngle = 2.2;

  const sandmaw = spawnCreature(world, 'sandmaw', 5.0, -3.5, 4);
  sandmaw.hp = 165;
  sandmaw.maxHp = 240;
  sandmaw.lordOrder = 2;
  sandmaw.bossPhase = 2;
  sandmaw.staggered = true;
  sandmaw.bossState = 'burrow_charge';
  sandmaw.stateTimer = 0.85;
  sandmaw.telegraphX = 3.2;
  sandmaw.telegraphZ = -2.2;
  sandmaw.facingAngle = 2.35;
  world.activeBoss = sandmaw;

  world.damageNumbers = [];
  world.callouts = [];
  spawnDamageNumber(world, 1.1, 3.0, 5.4, '-38 SCALD CRIT! · HIT-STOP', 'crit');
  spawnWorldCallout(world, 0.0, 0.4, 4.1, 'SPRING 3.1 m · 1.1 m ABOVE DRY', 'water', 3.0);
  spawnWorldCallout(world, -8.4, 4.6, -2.4, 'DUNEWRAITH 13m · FLEEING LIGHT', 'warn', 3.0);
  spawnWorldCallout(world, 6.2, 5.4, -3.5, 'SANDMAW · BURROWING 14s', 'boss', 3.0);

  if (sceneBundle?.cameraRig) {
    setCameraShotPose(sceneBundle.cameraRig, { targetX: 0.3, targetY: 2.2, targetZ: 0.8, radius: 20.0, yaw: 0.11, pitchDeg: 15.0 });
  }
  if (sceneBundle?.particles) {
    emitBurstParticles(sceneBundle.particles, 3.2, 1.6, 5.5, '#6df2e3', 32, 'steam');
    emitBurstParticles(sceneBundle.particles, -6.6, 3.1, 3.4, '#6df2e3', 24, 'steam');
  }
  return { shotTime: 4.2, previewOverride: null };
}

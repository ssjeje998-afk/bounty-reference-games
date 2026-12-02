import { computeWellGeometry } from '../signature/wellHydrology.js';
import { setClockToMoment } from '../world/dayNightCycle.js';
import { setWeatherImmediate, getCurrentWeather } from '../world/weatherDirector.js';
import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { spawnCreature } from '../creatures/creatureDirector.js';
import { spawnDamageNumber, spawnWorldCallout } from '../combat/damageNumbers.js';
import { setCameraShotPose } from '../render/cameraRig.js';
import { emitBurstParticles } from '../render/particleSystem.js';

export function setupDayGatherScene(world, sceneBundle) {
  if (!world) return;
  world.mode = 'playing';
  world.shotMode = 'day';
  world.almanacOpen = false;
  world.mapOpen = false;
  world.paused = false;
  world.tonightIntel = null;
  world.tonightCounters = null;
  world.buildForecast = {
    title: 'PLACE DEW CATCHER · NOW → AFTER',
    rows: [
      ['WELL RECHARGE', '+4%/h → +14%/h'],
      ['SAFE GROUND', '44m² → 132m²'],
      ['KEEPS OUT', '9/16 → 14/16'],
      ['DAWN RESERVE', '34% → 58%'],
    ],
  };

  setClockToMoment(world.clock, 4, 'day', 14 + 20 / 60);
  setWeatherImmediate(world.weatherDirector, 'heatwave');
  world.weather = getCurrentWeather(world.weatherDirector);

  world.well.level = 76;
  world.well.boilPulse = 0.08;
  const geom = computeWellGeometry(76);
  world.well.radius = geom.radius;
  world.well.surfaceY = geom.surfaceY;
  world.well.depthM = geom.depthM;

  Object.assign(world.player, {
    x: -5.0,
    y: sampleTerrainHeight(-5.0, 5.6),
    z: 5.6,
    aimAngle: -2.45,
    health: 88,
    hunger: 68,
    water: 64,
    stamina: 62,
    swingTimer: 0.14,
    steamJetActive: false,
    selectedSlot: 3,
    buildPreviewId: 'dew_catcher',
    tempC: 46,
    thermalLabel: 'HEATWAVE',
  });

  Object.assign(world.inventory, {
    reeds: 11, flint: 6, copper: 4, sunglass: 5, flask: 2, dates: 5, pylon_kit: 1, steam_lance: 1,
  });

  const vein = world.nodes.find((n) => n.kind === 'sunglass_vein');
  if (vein) {
    vein.x = -7.8;
    vein.z = 3.8;
    vein.y = sampleTerrainHeight(vein.x, vein.z);
    vein.scale = 1.55;
    vein.depleted = false;
    vein.hp = 14;
  }

  world.structures = [
    { id: 'd1', type: 'steam_pylon', name: 'Steam Pylon', category: 'defense', x: 5.4, y: sampleTerrainHeight(5.4, 3.8), z: 3.8, rotation: 0, radius: 1.1, hp: 160, maxHp: 160 },
    { id: 'd2', type: 'sun_canopy', name: 'Sun Canopy', category: 'utility', x: -3.6, y: sampleTerrainHeight(-3.6, -5.8), z: -5.8, rotation: 0.4, radius: 1.5, hp: 95, maxHp: 95 },
  ];
  world.steamNetwork.activeArcs = [];

  world.creatures = [];
  const drake = spawnCreature(world, 'sundrake', 6.4, -2.8, 4);
  drake.facingAngle = -2.45;
  world.activeBoss = null;

  world.damageNumbers = [];
  world.callouts = [];
  spawnDamageNumber(world, -7.8, 3.2, 3.8, '+2 SUN-GLASS', 'gather');
  spawnDamageNumber(world, -5.0, 3.4, 5.6, '-6 STAMINA', 'stamina');
  spawnWorldCallout(world, 6.4, 3.4, -2.8, 'SUN-DRAKE 11m · TERRITORIAL', 'warn', 3.0);
  spawnWorldCallout(world, 3.6, 2.5, 5.4, 'DEW CATCHER PREVIEW · +14%/h', 'water', 3.0);

  if (sceneBundle?.cameraRig) {
    setCameraShotPose(sceneBundle.cameraRig, { targetX: -1.6, targetY: 2.1, targetZ: 2.2, radius: 19.2, yaw: -0.58, pitchDeg: 17.5 });
  }
  if (sceneBundle?.particles) {
    emitBurstParticles(sceneBundle.particles, -7.8, 1.2, 3.8, '#f3b654', 24, 'spark');
  }
  return { shotTime: 2.8, previewOverride: { x: 4.0, z: 5.8, valid: true } };
}

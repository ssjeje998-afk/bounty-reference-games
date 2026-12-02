import { computeWellGeometry } from '../signature/wellHydrology.js';
import { setClockToMoment } from '../world/dayNightCycle.js';
import { setWeatherImmediate, getCurrentWeather } from '../world/weatherDirector.js';
import { seedChartedProgress } from '../world/fogOfWarMap.js';
import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { setCameraShotPose } from '../render/cameraRig.js';

export function setupCanyonDawnScene(world, sceneBundle) {
  if (!world) return;
  world.mode = 'summary';
  world.outcome = 'victory';
  world.shotMode = 'map';
  world.almanacOpen = false;
  world.mapOpen = true;
  world.paused = false;

  setClockToMoment(world.clock, 12, 'dawn', 5 + 55 / 60);
  world.clock.completed = true;
  setWeatherImmediate(world.weatherDirector, 'dawn_mist');
  world.weather = getCurrentWeather(world.weatherDirector);

  world.well.level = 58;
  world.well.boilPulse = 0.22;
  const geom = computeWellGeometry(58);
  world.well.radius = geom.radius;
  world.well.surfaceY = geom.surfaceY;
  world.well.depthM = geom.depthM;

  Object.assign(world.player, {
    x: -1.6,
    y: sampleTerrainHeight(-1.6, 5.4),
    z: 5.4,
    aimAngle: -1.1,
    health: 84,
    hunger: 72,
    water: 66,
    stamina: 100,
    swingTimer: 0,
    steamJetActive: false,
    tempC: 14,
    thermalLabel: 'DAWN MIST',
  });

  seedChartedProgress(world.fogMap);
  world.fogMap.chartedPct = 84;
  world.chartedPct = 84;
  for (const lm of world.landmarks) {
    lm.discovered = true;
    world.journal.discoveredLandmarks.add(lm.id);
  }

  const reserves = [94, 86, 78, 72, 66, 58, 52, 47, 41, 36, 32, 28];
  world.journal.nightLogs = reserves.map((lvl, idx) => ({ night: idx + 1, wellLevel: lvl, felled: 5 + (idx % 3) }));

  Object.assign(world.stats, {
    gathered: 184,
    built: 24,
    felled: 68,
    crafted: 24,
    pylonVents: 12,
    scaldCrits: 16,
    dewRecovered: 48,
    wraithsRepelled: 9,
    bossesFelled: 4,
    dodges: 18,
    flasksDrunk: 14,
  });
  world.structures = [
    { id: 'v1', type: 'steam_pylon', name: 'Steam Pylon', category: 'defense', x: 1.8, y: sampleTerrainHeight(1.8, 3.6), z: 3.6, rotation: 0.2, radius: 1.1, hp: 160, maxHp: 160 },
    { id: 'v2', type: 'dew_catcher', name: 'Dew Catcher', category: 'hydrology', x: -4.8, y: sampleTerrainHeight(-4.8, 3.0), z: 3.0, rotation: 0.4, radius: 1.0, hp: 90, maxHp: 90 },
    { id: 'v3', type: 'mirror_lantern', name: 'Mirror Lantern', category: 'light', x: -4.4, y: sampleTerrainHeight(-4.4, -2.2), z: -2.2, rotation: 2.35, radius: 0.7, hp: 110, maxHp: 110 },
    { id: 'v4', type: 'hearth_still', name: 'Hearth Still', category: 'utility', x: 2.4, y: sampleTerrainHeight(2.4, -2.6), z: -2.6, rotation: 0, radius: 1.1, hp: 130, maxHp: 130 },
  ];
  world.creatures = [];
  world.activeBoss = null;
  world.damageNumbers = [];
  world.callouts = [];

  if (sceneBundle?.cameraRig) {
    setCameraShotPose(sceneBundle.cameraRig, { targetX: 4.6, targetY: 2.0, targetZ: 0.8, radius: 19.0, yaw: 0.28, pitchDeg: 14.5 });
  }
  return { shotTime: 6.0, previewOverride: null };
}

export function getVictoryShotHighlights() {
  return {
    headline: 'DAWN OF DAY 13 — THE WELL HELD',
    nights: '12/12 NIGHTS · 4 DUNE LORDS',
    grade: 'S GRADE',
    chartedPct: 84,
  };
}

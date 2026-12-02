import { computeWellGeometry } from '../signature/wellHydrology.js';
import { setClockToMoment } from '../world/dayNightCycle.js';
import { setWeatherImmediate, getCurrentWeather } from '../world/weatherDirector.js';
import { sampleTerrainHeight } from '../world/canyonBiomes.js';
import { spawnCreature } from '../creatures/creatureDirector.js';
import { setCameraShotPose } from '../render/cameraRig.js';

export function setupCraftPlanScene(world, sceneBundle) {
  if (!world) return;
  world.mode = 'playing';
  world.shotMode = 'craft';
  world.almanacOpen = true;
  world.mapOpen = false;
  world.paused = false;
  world.selectedRecipeId = 'build_steam_pylon';

  setClockToMoment(world.clock, 4, 'dusk', 18 + 35 / 60);
  setWeatherImmediate(world.weatherDirector, 'copper_eclipse');
  world.weather = getCurrentWeather(world.weatherDirector);

  world.well.level = 62;
  world.well.boilPulse = 0.42;
  const geom = computeWellGeometry(62);
  world.well.radius = geom.radius;
  world.well.surfaceY = geom.surfaceY;
  world.well.depthM = geom.depthM;

  Object.assign(world.player, {
    x: -3.2,
    y: sampleTerrainHeight(-3.2, 6.2),
    z: 6.2,
    aimAngle: -0.6,
    health: 82,
    hunger: 64,
    water: 28,
    stamina: 92,
    swingTimer: 0,
    steamJetActive: false,
    selectedSlot: 6,
    buildPreviewId: null,
    tempC: 22,
    thermalLabel: 'COPPER ECLIPSE',
  });

  Object.assign(world.inventory, {
    reeds: 14, flint: 7, copper: 5, sunglass: 3, salt: 4, obsidian: 2, flask: 2, dates: 4, pylon_kit: 1, steam_lance: 1,
  });

  world.structures = [
    { id: 'c1', type: 'steam_pylon', name: 'Steam Pylon', category: 'defense', x: 3.8, y: sampleTerrainHeight(3.8, 3.6), z: 3.6, rotation: 0.2, radius: 1.1, hp: 160, maxHp: 160 },
    { id: 'c2', type: 'dew_catcher', name: 'Dew Catcher', category: 'hydrology', x: -5.8, y: sampleTerrainHeight(-5.8, -4.2), z: -4.2, rotation: 0.5, radius: 1.0, hp: 90, maxHp: 90 },
    { id: 'c3', type: 'mirror_lantern', name: 'Mirror Lantern', category: 'light', x: 5.2, y: sampleTerrainHeight(5.2, -3.2), z: -3.2, rotation: 2.3, radius: 0.7, hp: 110, maxHp: 110 },
    { id: 'c4', type: 'hearth_still', name: 'Hearth Still', category: 'utility', x: -2.0, y: sampleTerrainHeight(-2.0, 5.4), z: 5.4, rotation: 0, radius: 1.1, hp: 130, maxHp: 130 },
  ];
  world.creatures = [];
  const jackal = spawnCreature(world, 'glassjackal', -7.8, 1.4, 4);
  jackal.hp = 48;
  jackal.facingAngle = 0.3;
  world.activeBoss = null;
  world.steamNetwork.activeArcs = [];
  world.damageNumbers = [];
  world.callouts = [];

  if (sceneBundle?.cameraRig) {
    setCameraShotPose(sceneBundle.cameraRig, { targetX: 7.0, targetY: 2.0, targetZ: 1.0, radius: 20.0, yaw: 0.34, pitchDeg: 14.5 });
  }
  return { shotTime: 3.4, previewOverride: null };
}

export function getCraftPlanWaterBudget() {
  return { drinkPct: 38, steamPct: 42, reservePct: 20 };
}

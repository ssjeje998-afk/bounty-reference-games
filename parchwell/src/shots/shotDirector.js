import { setupHeroNightScene } from './heroNightScene.js';
import { setupDayGatherScene } from './dayGatherScene.js';
import { setupCraftPlanScene } from './craftPlanScene.js';
import { setupCanyonDawnScene } from './canyonDawnScene.js';
import { setCameraShotPose } from '../render/cameraRig.js';
import { syncSceneToWorld } from '../render/sceneSetup.js';

const SHOT_SETUP = {
  hero: setupHeroNightScene,
  day: setupDayGatherScene,
  craft: setupCraftPlanScene,
  map: setupCanyonDawnScene,
};

export function parseShotQuery(searchStr = '') {
  const params = new URLSearchParams(searchStr || '');
  const shot = params.get('shot');
  const rawSeed = params.get('seed');
  const seed = rawSeed !== null && !Number.isNaN(Number(rawSeed)) ? Number(rawSeed) : 42;
  return {
    shot: shot && SHOT_SETUP[shot] ? shot : null,
    seed,
  };
}

export function listShotNames() {
  return Object.keys(SHOT_SETUP);
}

export function isShotModeActive(world) {
  return Boolean(world && world.shotMode);
}

export function applyShotPreset(world, sceneBundle, shotName, seed = 42) {
  if (!world) return null;
  world.seed = seed;
  const setupFn = SHOT_SETUP[shotName];
  if (!setupFn) {
    world.shotMode = null;
    if (sceneBundle?.cameraRig) setCameraShotPose(sceneBundle.cameraRig, null);
    return null;
  }
  const meta = setupFn(world, sceneBundle) || { shotTime: 3.0, previewOverride: null };
  if (sceneBundle) {
    syncSceneToWorld(sceneBundle, world, 0.016, meta.shotTime, meta.previewOverride);
  }
  return meta;
}

export function getShotBannerCaption(shotName) {
  if (shotName === 'hero') return 'NIGHT 4 OF 12 · SANDSTORM · SCALDING STEAM';
  if (shotName === 'day') return 'DAY 4 OF 12 · 46°C HEATWAVE · SUN-GLASS GATHER';
  if (shotName === 'craft') return 'DUSK OASIS · ARTIFICER ALMANAC & WATER BUDGET';
  if (shotName === 'map') return 'DAWN OF DAY 13 · CANYON CHART & VICTORY LEDGER';
  return 'PARCHWELL OASIS SURVIVAL';
}

export function getShotViewportConfig(shotName) {
  return {
    shot: shotName || 'live',
    width: 1024,
    height: 640,
    hideTitle: Boolean(shotName && SHOT_SETUP[shotName]),
  };
}

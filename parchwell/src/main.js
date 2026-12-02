import { BALANCE } from './config/balance.js';
import './config/items.js';
import './config/creatures.js';
import './config/weathers.js';
import './config/biomes.js';
import './config/feats.js';
import './config/nights.js';
import './config/recipes.js';
import { stepWellEvaporation } from './signature/wellHydrology.js';
import './signature/steamNetwork.js';
import './signature/oasisTradeoff.js';
import './signature/solarHeatModel.js';
import './signature/dewHarvesting.js';
import './signature/mirrorLightGrid.js';
import { createSoundEngine, unlockAudio } from './audio/soundEngine.js';
import { createDesertAmbience, startDesertAmbience, updateDesertAmbience } from './audio/desertAmbience.js';
import { playDawnFanfare, playUiClick } from './audio/uiChimes.js';
import './audio/steamFoley.js';
import './audio/combatStingers.js';
import { saveRunResult } from './save/runStorage.js';
import { buildDawnLedgerSummary, recordNightSurvived } from './save/journalArchive.js';
import './save/seedPrng.js';
import './shader/oasisWaterShader.js';
import './shader/canyonToonShader.js';
import './shader/sandstormShader.js';
import './shader/steamPlumeShader.js';
import './shader/skyDomeShader.js';
import './shader/heatHazeShader.js';
import { createWorldState, resetWorldState } from './world/worldState.js';
import { stepDayNightCycle } from './world/dayNightCycle.js';
import { stepWeatherDirector, transitionWeatherForPhase, getCurrentWeather } from './world/weatherDirector.js';
import { clampToArena, sampleTerrainHeight } from './world/canyonBiomes.js';
import { revealFogAt, recordTrailPoint } from './world/fogOfWarMap.js';
import { updateLandmarkDiscovery } from './world/expeditionLandmarks.js';
import { stepHazards } from './world/hazardZones.js';
import { respawnDepletedNodes } from './world/resourceNodes.js';
import { stepCreatureDirector, spawnDayFauna } from './creatures/creatureDirector.js';
import './creatures/sandmawBossAI.js';
import './creatures/glassjackalAI.js';
import './creatures/dunewraithAI.js';
import { stepPylons, triggerPylonDefense } from './crafting/pylonDefense.js';
import { stepBarricades, resolveWallCollisions } from './crafting/palisadeWall.js';
import { stepDewCatchers, triggerDawnDewCollection } from './crafting/dewCatcher.js';
import { stepHearthStills } from './crafting/hearthStill.js';
import { stepThumperDecoys } from './crafting/thumperDecoy.js';
import { stepMirrorLanterns } from './crafting/mirrorLantern.js';
import { craftRecipe } from './crafting/workbenchRecipes.js';
import { stepPlayerVitals, drinkWaterFlask } from './combat/playerVitals.js';
import { stepDodgeRoll } from './combat/dodgeRoll.js';
import { stepDamageNumbers } from './combat/damageNumbers.js';
import { stepAttackTimers } from './combat/lanceAttack.js';
import { createKeyboardState, attachKeyboardControls, getMoveVector } from './input/keyboardControls.js';
import { createMouseState, attachMouseAiming, updateAimFromScreen } from './input/mouseAiming.js';
import { processQuickActions, selectBeltSlot } from './input/quickActions.js';
import { createSceneBundle, resizeSceneBundle, syncSceneToWorld, renderSceneFrame } from './render/sceneSetup.js';
import './render/heroRig.js';
import './render/creatureMeshes.js';
import './render/oasisMesh.js';
import { createHudController, updateHudController } from './ui/hudController.js';
import { parseShotQuery, applyShotPreset } from './shots/shotDirector.js';

export function bootParchwell() {
  const canvas = document.getElementById('sunwell-canvas');
  const hudRoot = document.getElementById('hud-root');
  const query = parseShotQuery(window.location.search);
  const world = createWorldState(query.seed);
  const audio = createSoundEngine();
  const ambience = createDesertAmbience();
  const kb = createKeyboardState();
  const mouse = createMouseState();
  const scene = createSceneBundle(canvas, query.seed);
  let runSaved = false;
  const startRun = () => { unlockAudio(audio); startDesertAmbience(audio, ambience); if (world.mode === 'title') world.mode = 'playing'; spawnDayFauna(world); playUiClick(audio); };
  const restartRun = () => { runSaved = false; resetWorldState(world, query.seed); spawnDayFauna(world); playUiClick(audio); };
  const hud = createHudController(hudRoot, {
    onStart: startRun, onResume: () => { world.paused = false; }, onRestart: restartRun,
    onDrink: () => drinkWaterFlask(world, audio), onVent: () => triggerPylonDefense(world, audio),
    onSelectSlot: (idx) => selectBeltSlot(world, idx, audio), onClose: () => { world.almanacOpen = false; },
    onCraft: (id) => craftRecipe(world, id, audio), onFilterChange: () => updateHudController(hud, world, scene),
  });
  attachKeyboardControls(kb, window);
  attachMouseAiming(mouse, canvas);
  window.addEventListener('resize', () => resizeSceneBundle(scene, window.innerWidth, window.innerHeight));
  resizeSceneBundle(scene, window.innerWidth, window.innerHeight);
  if (query.shot) {
    const meta = applyShotPreset(world, scene, query.shot, query.seed);
    updateHudController(hud, world, scene);
    renderSceneFrame(scene);
    window.__SUNWELL_READY__ = { shot: query.shot, seed: query.seed, time: meta?.shotTime ?? 0 };
    return { world, scene, hud };
  }
  world.weather = getCurrentWeather(world.weatherDirector);
  const stepPlay = (dt) => {
    updateAimFromScreen(mouse, world, scene.cameraRig);
    if (!stepDodgeRoll(world, dt)) {
      const mv = getMoveVector(kb);
      const speed = BALANCE.moveSpeed * (mv.sprinting && world.player.stamina > 8 ? BALANCE.sprintMult : 1);
      world.player.vx = mv.x * speed; world.player.vz = mv.z * speed;
      const c = clampToArena(world.player.x + world.player.vx * dt, world.player.z + world.player.vz * dt, world.well.radius);
      world.player.x = c.x; world.player.z = c.z;
      resolveWallCollisions(world.player, world.structures, 0.55);
      world.player.y = sampleTerrainHeight(world.player.x, world.player.z);
    }
    revealFogAt(world.fogMap, world.player.x, world.player.z, 10);
    recordTrailPoint(world.fogMap, world.player.x, world.player.z);
    world.chartedPct = world.fogMap.chartedPct;
    updateLandmarkDiscovery(world.landmarks, world.player.x, world.player.z);
    stepDayNightCycle(world.clock, dt, {
      onPhaseChange: (phase, night) => { transitionWeatherForPhase(world.weatherDirector, phase, night, world.rng); if (phase === 'day') spawnDayFauna(world); },
      onNightSurvived: (night) => { recordNightSurvived(world.journal, night, world.well.level); triggerDawnDewCollection(world, audio); playDawnFanfare(audio); },
      onCampaignVictory: () => { world.outcome = 'victory'; world.mode = 'summary'; },
    });
    stepWeatherDirector(world.weatherDirector, dt);
    world.weather = getCurrentWeather(world.weatherDirector);
    stepWellEvaporation(world.well, dt, world.weather, world.structures);
    stepHazards(world.hazards, dt);
    stepPlayerVitals(world, dt, audio);
    stepAttackTimers(world, dt);
    stepPylons(world, dt, audio); stepBarricades(world, dt); stepDewCatchers(world, dt);
    stepHearthStills(world, dt); stepThumperDecoys(world, dt); stepMirrorLanterns(world, dt);
    stepCreatureDirector(world, dt, audio);
    respawnDepletedNodes(world.nodes, dt);
    stepDamageNumbers(world, dt);
    updateDesertAmbience(audio, ambience, world.weather, world.well.level);
  };
  let lastTime = performance.now();
  const stepFrame = (now) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    processQuickActions(world, kb, mouse, audio, { onStart: startRun, onRestart: restartRun });
    if (world.mode === 'playing' && !world.paused && !world.almanacOpen && !world.mapOpen && !world.outcome) stepPlay(dt);
    if (world.mode === 'summary' && !runSaved) { runSaved = true; saveRunResult(buildDawnLedgerSummary(world, world.outcome || 'victory')); }
    syncSceneToWorld(scene, world, dt, now / 1000);
    renderSceneFrame(scene);
    updateHudController(hud, world, scene);
    requestAnimationFrame(stepFrame);
  };
  requestAnimationFrame(stepFrame);
  return { world, scene, hud };
}
if (typeof document !== 'undefined') bootParchwell();

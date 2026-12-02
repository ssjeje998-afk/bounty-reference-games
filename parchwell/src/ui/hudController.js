import { createVitalsPanel, updateVitalsPanel } from './hudVitals.js';
import { createClockPanel, updateClockPanel } from './hudClock.js';
import { createTradeoffPanel, updateTradeoffPanel, createIntelPanel, updateIntelPanel } from './hudTradeoff.js';
import { createBossBannerPanel, updateBossBannerPanel } from './hudBossBar.js';
import { createInventoryBelt, updateInventoryBelt } from './hudInventory.js';
import { createCalloutsLayer, updateDiegeticCallouts } from './diegeticCallouts.js';
import { createCraftAlmanacView, updateCraftAlmanacView } from './craftAlmanacView.js';
import { createCanyonMapView, updateCanyonMapView } from './canyonMapView.js';
import { createDawnLedgerView, updateDawnLedgerView } from './dawnLedgerView.js';
import { createTitleOverlay, updateTitleOverlay } from './titleOverlay.js';

export function createHudController(rootEl, callbacks = {}) {
  const vitals = createVitalsPanel();
  const clock = createClockPanel();
  const tradeoff = createTradeoffPanel(callbacks);
  const intel = createIntelPanel();
  const banner = createBossBannerPanel();
  const belt = createInventoryBelt(callbacks);
  const callouts = createCalloutsLayer();
  const almanac = createCraftAlmanacView(callbacks);
  const liveMap = createCanyonMapView(true);
  liveMap.root.classList.add('hidden');
  const dawnLedger = createDawnLedgerView(callbacks);
  const titleOverlay = createTitleOverlay(callbacks);

  const rightCol = document.createElement('div');
  rightCol.className = 'hud-right-col';
  rightCol.append(clock.root, intel.root);

  rootEl.innerHTML = '';
  rootEl.append(
    vitals.root,
    banner.root,
    rightCol,
    belt.root,
    tradeoff.root,
    callouts.root,
    almanac.root,
    liveMap.root,
    dawnLedger.root,
    titleOverlay.root,
  );

  return {
    rootEl,
    vitals,
    clock,
    tradeoff,
    intel,
    rightCol,
    banner,
    belt,
    callouts,
    almanac,
    liveMap,
    dawnLedger,
    titleOverlay,
  };
}

export function updateHudController(ctrl, world, sceneBundle) {
  if (!ctrl || !world) return;
  const isPlaying = world.mode === 'playing';
  const showFullHud = isPlaying && !world.almanacOpen && !world.mapOpen;

  ctrl.vitals.root.classList.toggle('hidden', !isPlaying || world.mapOpen);
  ctrl.banner.root.classList.toggle('hidden', !showFullHud);
  ctrl.rightCol.classList.toggle('hidden', !showFullHud);
  ctrl.tradeoff.root.classList.toggle('hidden', !showFullHud);
  ctrl.belt.root.classList.toggle('hidden', !showFullHud);
  ctrl.callouts.root.classList.toggle('hidden', !showFullHud);

  if (isPlaying) {
    updateVitalsPanel(ctrl.vitals, world);
    if (showFullHud) {
      updateClockPanel(ctrl.clock, world);
      updateTradeoffPanel(ctrl.tradeoff, world);
      updateIntelPanel(ctrl.intel, world);
      updateBossBannerPanel(ctrl.banner, world);
      updateInventoryBelt(ctrl.belt, world);
      updateDiegeticCallouts(
        ctrl.callouts,
        world,
        sceneBundle?.cameraRig,
        sceneBundle?.width || 1024,
        sceneBundle?.height || 640,
      );
    }
  }

  updateCraftAlmanacView(ctrl.almanac, world);
  const showLiveMap = isPlaying && world.mapOpen;
  ctrl.liveMap.root.classList.toggle('hidden', !showLiveMap);
  if (showLiveMap) updateCanyonMapView(ctrl.liveMap, world);

  updateDawnLedgerView(ctrl.dawnLedger, world);
  updateTitleOverlay(ctrl.titleOverlay, world);
}

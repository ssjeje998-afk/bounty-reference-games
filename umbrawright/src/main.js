// UMBRAWRIGHT: they live in shadow, and everything you build casts one. This file only wires the parts together:
// keys -> intents -> one fixed step of the world -> the 3D view and the HUD drawn over it, and the three screens
// (title, pause, death) around the run. The rules live in the folders beside it.
import { refreshLight } from './light/fireLightIsTheSafeGround.js';
import { STEP, stepWorld } from './world/stepWorld.js';
import { newWorldFromSeed } from './world/newWorldFromSeed.js';
import { buildWorldView, drawWorld3d } from './render3d/drawWorld3d.js';
import { createStage } from './render3d/sceneAndRenderer.js';
import { buildLineUp } from './render3d/bestiaryLineUp.js';
import { drawHud } from './hud/drawHud.js';
import { intentsFromKeys, listenToKeys } from './controls/keysToIntents.js';
import { setTimeOfDay } from './daynight/duskCountdownAndLongShadows.js';
import { addToBelt } from './inventory/beltOfSixSlots.js';
import { drawDeathScreen } from './screens/deathScreenWithRunSummary.js';
import { drawFieldNotes } from './screens/fieldNotesOfWhatStopsWhat.js';
import { drawPause } from './screens/pauseScreen.js';
import { drawTitle } from './screens/titleWithHowToPlay.js';
import { createSoundDesk } from './sound/soundDesk.js';
import { isStagedScene, stageScene } from './staged/stagedScenesFromRealState.js';

function startApp() {
  const stage = createStage(document.getElementById('world3d'));
  const ctx = document.getElementById('hud').getContext('2d');
  const keys = listenToKeys(window);
  const sound = createSoundDesk();
  const status = document.getElementById('status');
  const query = new URLSearchParams(location.search);
  const shot = new URLSearchParams(location.hash.slice(1)).get('shot');
  const app = { screen: 'title', world: null, view: null, frozenAt: null, stage };
  window.umbrawright = app;
  window.addEventListener('hashchange', () => location.reload());

  const show = (world) => {
    app.world = world;
    refreshLight(world);
    app.view = buildWorldView(stage, world);
  };
  const newRun = () => {
    const world = newWorldFromSeed(Number(query.get('seed')) || Math.floor(Math.random() * 1e9));
    // You arrive with the makings of one small fire and a handful of berries.
    addToBelt(world.belt, 'wood', 3);
    addToBelt(world.belt, 'flint', 1);
    addToBelt(world.belt, 'berries', 3);
    world.banner = { text: 'DAY 1: MAKE CAMP', sub: 'CHOP WOOD, FIND FLINT, LIGHT THE FIRE BEFORE DUSK.', age: 0 };
    show(world);
    app.screen = 'play';
  };

  if (shot && isStagedScene(shot)) {
    const staged = stageScene(shot);
    show(staged.world);
    app.screen = staged.screen;
    app.frozenAt = staged.time;
  } else {
    // Behind the title: a small camp at dusk with the fire lit.
    const backdrop = stageScene('cover').world;
    backdrop.banner = null;
    backdrop.creatures = [];
    backdrop.warnings = [];
    setTimeOfDay(backdrop, 0, 0.6);
    show(backdrop);
  }

  let last = performance.now();
  let owed = 0;
  let frames = 0;
  // Presses that arrived on a frame too short to owe the world a step: kept, so no key is ever dropped.
  let unspent = null;
  const frame = (now) => {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    const time = app.frozenAt ?? now / 1000;
    const pressed = intentsFromKeys(keys);
    const intents = unspent ? { ...pressed, ...Object.fromEntries(ONE_PRESS.map((name) => [name, pressed[name] || unspent[name]])) } : pressed;
    unspent = null;
    if (intents.any) sound.wake();
    if (intents.mute) status.textContent = sound.toggleMute() ? 'Sound off' : 'Sound on';
    if (app.frozenAt === null) {
      if (app.screen === 'title' && intents.confirm) newRun();
      else if (app.screen === 'pause' && intents.confirm) newRun();
      else if ((app.screen === 'play' || app.screen === 'pause') && intents.pause) app.screen = app.screen === 'play' ? 'pause' : 'play';
      else if ((app.screen === 'play' || app.screen === 'notes') && intents.notes && !app.world.over) app.screen = app.screen === 'play' ? 'notes' : 'play';
      else if (app.screen === 'play') {
        owed += elapsed;
        let first = true;
        while (owed >= STEP) {
          // A step held by hit-stop does not use up a key press: the press lands on the first step that runs.
          const ran = stepWorld(app.world, first ? intents : { ...intents, hit: false, feed: false, burn: false, choiceZ: false, choiceX: false, eat: false, craft: false, turn: false, confirm: false, cancel: false, number: 0 }, STEP);
          if (ran !== false) first = false;
          owed -= STEP;
        }
        if (first && ONE_PRESS.some((name) => intents[name])) unspent = intents;
        if (app.world.over) {
          if (app.world.time - app.world.over.at > 1.2 && intents.confirm) newRun();
          if (status.textContent === '') status.textContent = `${app.world.over.won ? 'You held the light for seven nights.' : 'You died.'} ${app.world.stats.nights} nights survived. Press Enter for a new camp.`;
        } else status.textContent = '';
      }
      sound.play(app.world, elapsed);
    }
    if (app.screen === 'notes') (app.lineUp ??= buildLineUp()).draw(stage, time);
    else drawWorld3d(stage, app.view, time);
    if (app.screen === 'title') drawTitle(ctx, time);
    else {
      if (app.screen !== 'notes') drawHud(ctx, app.world, stage, time);
      if (app.world.over && app.world.time - app.world.over.at > 1.2) drawDeathScreen(ctx, app.world, time);
      if (app.screen === 'pause') drawPause(ctx);
      if (app.screen === 'notes') drawFieldNotes(ctx, app.world, time);
    }
    frames += 1;
    if (frames === 3) window.__shotReady = true;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/** The intents that are one press, one act (the rest are held keys or handled outside the world's step). */
const ONE_PRESS = ['hit', 'feed', 'burn', 'choiceZ', 'choiceX', 'eat', 'craft', 'turn', 'confirm', 'cancel', 'number'];

startApp();

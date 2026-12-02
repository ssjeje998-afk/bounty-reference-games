// The game put together: world, hud, screens, sound, and the loop that runs them.
import { createWorldView } from '../render/worldView.js';
import { createHud } from '../hud/hud.js';
import { createScreens, HOLDS } from '../screens/stack.js';
import { createAudio } from '../audio/audio.js';
import { createKeyboard } from './keyboard.js';
import { createPointer } from './pointer.js';
import { readInput } from './readInput.js';
import { createBuildMode } from './buildMode.js';
import { createEventFx } from './eventFx.js';
import { createFrameRead } from './frameRead.js';
import { createStorm } from './storm.js';
import { createSession } from './session.js';
import { createKeyActions } from './keyActions.js';
import { createScreenHooks } from './screenHooks.js';
import { createStory } from './story.js';
import { createLoop } from './loop.js';
import { createHudView } from './hudView.js';
import { loadSettings, saveSettings } from './settings.js';
import { createAttract } from './attract.js';
import { createPortraits } from '../render/bestiary/portraits.js';
import { createPlateQueue } from '../render/bestiary/plateQueue.js';
import { setTextSize } from '../hud/scale.js';

/** How far the picture slides right while a page covers its left side. */
const SLIDE = { title: 0.2, dawn: 0.27, end: 0.27 };

/** createGame(canvas, page) -> every part by name (the screenshot scenes drive the same parts). */
export function createGame(canvas, page) {
  const settings = loadSettings();
  const session = createSession();
  const view = createWorldView(canvas, 1);
  const build = createBuildMode();
  const hudView = createHudView(view);
  const audio = createAudio();
  const frameRead = createFrameRead();
  const fx = createEventFx(view);
  const storm = createStorm(view);
  const attract = createAttract(view, session);
  const plates = createPlateQueue(createPortraits(view.stage.renderer));
  let screens = null;
  const hud = createHud(page, { onPick: (id) => { build.pick(id); setMode('build'); } });
  let plain = false;
  function setMode(m, flip = false) {
    if (flip) plain = !plain;
    if (m !== 'build') build.off();
    hud.setMode((m === 'play' || m === 'quiet') ? (plain || (m === 'quiet' && !flip) ? 'quiet' : 'play') : m);
  }
  const begin = () => { screens.close(); setMode('play'); attract.off(); view.follow.yaw = 2.9; };
  const leave = () => { session.playing = false; attract.on(); setMode('hidden'); };
  const onSettings = () => { saveSettings(settings); audio.setVolume(settings.volume); setTextSize(settings.textSize); };
  screens = createScreens(page, createScreenHooks({ session, build, settings, onSettings, setMode, begin, leave, getScreens: () => screens, onScreen: (name) => view.stage.shift(SLIDE[name] || 0), portrait: plates.ask }));
  const story = createStory({ session, screens, build });
  const press = createKeyActions({ session, screens, build, setMode });
  const keys = createKeyboard((e) => { audio.unlock(); press(e); });
  const pointer = createPointer(canvas, {
    onTurn: (dx, dy) => { view.follow.turn(-dx * 0.006); view.follow.tilt(dy * 0.004); },
    onZoom: (d) => { if (build.on) build.step(d); else view.follow.zoom(d * 1.2); },
    onPress: (b) => { audio.unlock(); if (b === 0 && build.on && session.run) build.set(session.run); },
  });
  const aim = { x: 0, z: 0 };
  const held = () => !!(screens.current && HOLDS.has(screens.current) && session.playing);
  function input(run) {
    const hit = view.pick(pointer.x, pointer.y, run.player.y);
    if (hit) { aim.x = hit.x; aim.z = hit.z; }
    build.aim(run, hit);
    if (keys.down('ArrowLeft')) view.follow.turn(0.03);
    if (keys.down('ArrowRight')) view.follow.turn(-0.03);
    return readInput({ keys, pointer, aim, yaw: view.follow.yaw, busy: !!screens.current || build.on === 'hold' });
  }
  function gated(run) {
    const i = input(run);
    if (build.on) i.attack = false;
    return i;
  }
  function draw(run, dt, time) {
    if (!session.playing) attract.update(run, dt);
    story.read(run, dt);
    fx.play(run, settings);
    storm(run, dt, view.follow.yaw, settings.reduceFlashes);
    const f = frameRead(run, dt, time, build.on ? build.ghost : null, settings);
    if (!session.playing) { f.threat = null; f.hoverId = null; }
    view.update(run, dt, f);
    hud.update(run, hudView(build.on ? build.ghost : null), dt);
    screens.update(dt);
    plates.next();
    audio.handle(run.events, run);
    audio.update(run, dt, view.follow.yaw);
    view.render();
  }
  const loop = createLoop({ session, held, input: gated, draw });
  const fit = () => view.stage.resize(Math.max(320, innerWidth), Math.max(240, innerHeight));
  window.addEventListener('resize', fit);
  fit();
  onSettings();
  return { session, view, hud, screens, plates, fx, build, audio, loop, settings, setMode, begin, leave, attract, keys, pointer, hudView, frameRead };
}

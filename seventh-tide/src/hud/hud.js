// The play HUD: builds every part once, then feeds them the run each frame.
import { make } from './dom/make.js';
import { layGrain } from './dom/grain.js';
import { fitHud } from './scale.js';
import { createVitals } from './vitals/vitals.js';
import { createTideScroll } from './tideScroll/tideScroll.js';
import { createWeatherSlip } from './weather/weatherSlip.js';
import { createGoalSlip } from './weather/goalSlip.js';
import { createBelt } from './belt/belt.js';
import { createKeyHints } from './belt/keyHints.js';
import { createThreatTags } from './tags/threatTags.js';
import { createLifeBars } from './tags/lifeBars.js';
import { createHandTags, createDutyTags } from './tags/handTags.js';
import { createBossSlip } from './tags/bossSlip.js';
import { createFloaters } from './floaters/floaters.js';
import { createBuiltTags } from './tags/builtTags.js';
import { createUsePrompt } from './prompt/usePrompt.js';
import { createMakingRing } from './prompt/makingRing.js';
import { createToolPrompt } from './prompt/toolPrompt.js';
import { createChoiceSlip } from './prompt/choiceSlip.js';
import { createPuntSlip } from './punt/puntSlip.js';
import { createTurnBackSlip } from './turnBack/turnBackSlip.js';
import { createBuildBar } from './build/buildBar.js';
import { createInkBlot } from './hurt/inkBlot.js';
import { createFrostEdge } from './hurt/frostEdge.js';
import { createWarnLine } from './hurt/warnLine.js';
import { lookAbout } from './read/metRead.js';

/** Parts shown in each mode. */
const IN_MODE = {
  play: ['frost', 'blot', 'bars', 'folk', 'tags', 'floaters', 'made', 'duty', 'vitals', 'tide', 'weather', 'goal', 'belt', 'keys', 'use', 'making', 'tool', 'choice', 'turn', 'punt', 'boss', 'warn'],
  build: ['frost', 'blot', 'bars', 'folk', 'tags', 'floaters', 'made', 'duty', 'vitals', 'tide', 'build', 'boss', 'warn'],
  quiet: ['frost', 'blot', 'bars', 'folk', 'tags', 'floaters', 'made', 'vitals', 'tide', 'weather', 'belt', 'turn', 'punt', 'boss', 'use'],
  hidden: [],
};

/** createHud(root, { onPick(pieceId) }) -> { update(run, view, dt), setMode(name), mode, root } */
export function createHud(root, hooks = {}) {
  const el = make('div', 'hud');
  root.appendChild(el);
  layGrain(document.documentElement);
  let mode = '';
  let live = [];
  let look = 0;
  const parts = {
    frost: createFrostEdge(), blot: createInkBlot(), bars: createLifeBars(), folk: createHandTags(), tags: createThreatTags(slipsUp), floaters: createFloaters(), made: createBuiltTags(() => parts.tags.boxes.concat(parts.floaters.boxes)), duty: createDutyTags(() => parts.tags.boxes.concat(parts.floaters.boxes, parts.made.boxes, parts.folk.boxes)), vitals: createVitals(),
    tide: createTideScroll(), weather: createWeatherSlip(), goal: createGoalSlip(), belt: createBelt(), keys: createKeyHints(), use: createUsePrompt(() => parts.tags.boxes.concat(parts.made.boxes, parts.duty.boxes)),
    making: createMakingRing(), tool: createToolPrompt(), choice: createChoiceSlip(), turn: createTurnBackSlip(), punt: createPuntSlip(), build: createBuildBar((id) => hooks.onPick && hooks.onPick(id)), boss: createBossSlip(), warn: createWarnLine(),
  };
  for (const p of Object.values(parts)) el.appendChild(p.el);

  /** Which passing slips are up, for the tags to keep clear of. */
  function slipsUp() {
    const play = mode === 'play';
    return { boss: parts.boss.shown, warn: parts.warn.shown, choice: play && parts.choice.shown, turn: play && parts.turn.shown, build: mode === 'build', extra: parts.folk.boxes };
  }

  function setMode(name) {
    if (mode === name || !IN_MODE[name]) return;
    mode = name;
    live = IN_MODE[name];
    for (const k in parts) parts[k].el.classList.toggle('off', !live.includes(k));
  }

  setMode('play');
  return {
    root: el,
    setMode,
    get mode() { return mode; },
    update(run, view, dt) {
      fitHud(el, view.width, view.height);
      look -= dt;
      if (look <= 0) { look = 0.5; lookAbout(run); }
      for (const k of live) parts[k].update(run, view, dt);
    },
  };
}

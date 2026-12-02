// Step every creature: stagger, shove, telegraph, think, stand.
import { think as longshank } from './longshank/brain.js';
import { think as falselamp } from './falselamp/brain.js';
import { think as rakecrab } from './rakecrab/brain.js';
import { think as brinehound } from './brinehound/brain.js';
import { think as siftworm } from './siftworm/brain.js';
import { think as plucker } from './plucker/brain.js';
import { think as undertow } from './undertow/brain.js';
import { think as ebbstag } from './ebbstag/brain.js';
import { think as mudskip } from './mudskip/brain.js';
import { think as tidebell } from './tidebell/brain.js';
import { think as ropefish } from './ropefish/brain.js';
import { think as hermit } from './hermit/brain.js';
import { think as dartshoal } from './dartshoal/brain.js';
import { think as fogwalker } from './fogwalker/brain.js';
import { think as moonmoth } from './moonmoth/brain.js';
import { think as keener } from './keener/brain.js';
import { tramplings } from '../build/gardens.js';
import { modeAfterStagger } from './afterStagger.js';
import { stepTell, setMode } from './mind.js';
import { setHeight } from './height.js';
import { commonSenses, aimSenses } from './senses.js';
import { stepSpawn } from './spawn.js';
import { stepWeatherly } from './weatherly.js';
import { inSmoke } from '../combat/smoke.js';
import { ringBells } from './bells.js';
import { STATS } from './stats.js';
import { hourOfDay } from '../clock/dayClock.js';

const BRAINS = { longshank, falselamp, rakecrab, brinehound, siftworm, plucker, undertow, ebbstag, mudskip, tidebell, ropefish, hermit, dartshoal, fogwalker, moonmoth, keener };
const SLEEP_FAR = 75;

/** Advance all creatures by dt seconds. */
export function stepCreatures(run, dt) {
  stepSpawn(run);
  stepWeatherly(run);
  const s = commonSenses(run);
  const h = hourOfDay(run.t);
  const goHome = h > 5.4 && h < 12;
  for (let i = run.creatures.length - 1; i >= 0; i--) {
    const c = run.creatures[i];
    c.modeT += dt;
    c.flash = Math.max(0, c.flash - dt);
    if (c.mode === 'dead') {
      if (c.modeT > 3.5) run.creatures.splice(i, 1);
      continue;
    }
    c.cool = Math.max(0, c.cool - dt);
    c.angry = Math.max(0, c.angry - dt);
    c.poise = Math.max(0, c.poise - dt * 6);
    aimSenses(run, c, s);
    if (c.gone || (c.fading && c.modeT > 6) || (c.nightly && goHome && leaveAtDawn(run, c, s))) { drop(run, i); continue; }
    shove(c, dt);
    if (c.daily && s.d > SLEEP_FAR && c.mode !== 'flee') continue;
    c.gait = 0;
    stepOne(run, c, dt, s);
    if (c.mode !== 'dead') setHeight(run, c);
  }
  ringBells(run);
  tramplings(run);
}

function drop(run, i) {
  if (run.player.heldBy === run.creatures[i].id) run.player.heldBy = null;
  run.creatures.splice(i, 1);
}

function stepOne(run, c, dt, s) {
  if (c.mode === 'stagger') {
    c.stagger -= dt;
    if (c.stagger > 0) return;
    setMode(c, modeAfterStagger(c.kind));
  }
  if (!STATS[c.kind].misty && c.mode !== 'lurk' && inSmoke(run, c.x, c.z)) choke(c);
  if (stepTell(c, dt)) return;
  BRAINS[c.kind](run, c, dt, s);
}

function choke(c) {
  if (c.mode === 'flee') return;
  setMode(c, c.kind === 'undertow' ? 'recover' : 'flee');
  c.fleeFor = c.kind === 'moonmoth' ? 45 : 4;
  c.tell = null;
}

function shove(c, dt) {
  c.x += c.kx * dt;
  c.z += c.kz * dt;
  const k = Math.max(0, 1 - dt * 7);
  c.kx *= k;
  c.kz *= k;
}

function leaveAtDawn(run, c, s) {
  if (c.shell) return false;
  if (c.mode !== 'flee') { setMode(c, 'flee'); c.fleeFor = 99; c.tell = null; c.hx = c.x * 2 - s.px; c.hz = c.z * 2 - s.pz; }
  return s.d > 45 || c.modeT > 16;
}

// Stage a scene: a run dressed for a given night and hour, then advanced by the game's own rules.
import { newRun } from '../run/newRun.js';
import { stepRun, IDLE_INPUT } from '../run/stepRun.js';
import { surfaceAt } from '../build/deckHeight.js';
import { waterLevel } from '../tide/tideTable.js';
import { makeCreature } from '../creatures/make.js';
import { dressCamp } from './dressCamp.js';
import { HANDS } from '../hands/roster.js';
import { newHand } from '../hands/arrive.js';
import { comeHome } from '../hands/walk.js';
import { postHand } from '../hands/commands.js';
import { spotOf } from '../hands/spots.js';
import { dealOrders } from '../orders/deal.js';
import { stepFeats } from '../feats/step.js';
import { place } from '../build/placement.js';

/** stageRun({ seed, night, hour, dress, belt, gear, player, weather, quiet }) -> run */
export function stageRun({ seed = 7, night = 1, hour = 12, dress = night, belt = [], store = {}, gear = {}, player = {}, weather = null, light = {} }) {
  const run = newRun({ seed, mode: 'working' });
  if (dress) dressCamp(run, dress);
  run.t = (night - 1) * 24 + ((hour - 6 + 24) % 24);
  run.dayMark = night;
  run.duskMark = night;
  run.highMark = night - 1;
  run.belt = Array.from({ length: 8 }, (_, i) => (belt[i] ? { id: belt[i][0], n: belt[i][1] } : null));
  run.store = { ...store };
  Object.assign(run.gear, gear);
  Object.assign(run.player, player);
  Object.assign(run.light, light);
  const s = surfaceAt(run, run.player.x, run.player.z);
  run.player.y = s.y;
  run.player.onDeck = s.deck > 0;
  if (weather) Object.assign(run.weather, weather);
  run.creatures.length = 0;
  run.events.length = 0;
  run.waterNow = waterLevel(run);
  return run;
}

/** Hands already fetched home and at their posts: { corrie: 'light', isk: 'guard' }. */
export function bringHome(run, posts) {
  for (const h of HANDS) {
    if (!posts[h.id]) continue;
    const hand = newHand(h);
    run.hands.push(hand);
    comeHome(run, hand);
    postHand(run, h.id, posts[h.id]);
    const at = spotOf(run, hand);
    Object.assign(hand, { x: at.x, z: at.z, yaw: at.yaw, y: surfaceAt(run, at.x, at.z).y, cool: 0, pose: 'idle' });
  }
  run.events.length = 0;
}

/** The night's three orders, dealt as dusk deals them. */
export function giveOrders(run, night) {
  dealOrders(run, night);
  stepFeats(run);
  run.events.length = 0;
}

/** Put a piece up by the rules, from a full store, standing beside it. */
export function putUp(run, id, gx, gz, edge = null) {
  const at = { x: run.player.x, z: run.player.z, store: run.store };
  Object.assign(run.player, { x: gx * 2, z: gz * 2 });
  run.store = { driftwood: 9, rope: 9, shell: 9, reed: 9 };
  const done = place(run, id, gx, gz, edge);
  run.store = at.store;
  Object.assign(run.player, { x: at.x, z: at.z });
  return done;
}

/** Put a creature on the scene, set in a mode. */
export function cast(run, kind, x, z, extra) {
  const c = makeCreature(run, kind, x, z, extra);
  if (extra && extra.yaw !== undefined) c.yaw = extra.yaw;
  return c;
}

/** Advance the run by the rules for some seconds with a held input. */
export function play(run, seconds, input = {}) {
  const n = Math.round(seconds * 60);
  for (let i = 0; i < n; i++) stepRun(run, { ...IDLE_INPUT, ...input }, 1 / 60);
}

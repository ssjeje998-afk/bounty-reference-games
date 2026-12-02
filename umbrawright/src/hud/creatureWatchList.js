// THE WATCH LIST: the creatures that are out there right now, most pressing first, three lines at most. Each line
// is a creature's outline and name, what it is doing this second, and the one crafted thing that stops it:
// "PACK ×3 · IN THE SOUTH-EAST SHADOW LANE · A LANTERN LIGHTS ITS LANE". The state words are read from the same
// fields the creature code steps (waiting, inLane, ramming, turnedFor, spikedFor, stunned, doing), not written by hand.
import { nameOfPiece } from '../build/everythingBuiltCastsAShadow.js';
import { ALL_KINDS, CREATURE_KINDS } from '../creatures/creatureKinds.js';
import { compassWord } from '../world/compassWords.js';
import { CHALK, CHARCOAL, FIRELIGHT, chalkWords, chalkWordsToFit, plank } from './charcoalAndChalkInk.js';
import { drawSilhouette } from './creatureRosterDrawn.js';

/** The crafted answer to each creature. Each is a rule in creatures/, light/ or gather/. */
export const COUNTERS = Object.fromEntries(ALL_KINDS.map((kind) => [kind, { words: CREATURE_KINDS[kind].counter, made: CREATURE_KINDS[kind].made }]));

export function watchRows(world, everyKind = false) {
  const player = world.player;
  const rows = ALL_KINDS.map((kind) => {
    const all = world.creatures.filter((creature) => creature.kind === kind && !creature.gone && !creature.posing);
    all.sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z));
    const said = all.length ? stateOf(world, all[0]) : { words: absentWords(world, kind), urgent: false, absent: true };
    return { kind, name: CREATURE_KINDS[kind].warnAs, count: all.length, state: said.words, urgent: said.urgent, absent: Boolean(said.absent), counter: COUNTERS[kind].words };
  });
  if (everyKind) return rows;
  return rows.filter((row) => !row.absent).sort((a, b) => Number(b.urgent) - Number(a.urgent)).slice(0, WATCH_LINES);
}

export const WATCH_LINES = 3;

function absentWords(world, kind) {
  if (kind === 'pilfer') return world.light.dark ? 'ASLEEP TILL DAY' : 'NOT ABOUT YET';
  return world.light.dark ? 'NOT SEEN YET TONIGHT' : 'IN THE TREES TILL DUSK';
}

/** What one creature is doing right now, in words. */
export function stateOf(world, creature) {
  const from = compassWord(creature.x - world.fire.x, creature.z - world.fire.z);
  const say = (words, urgent = false) => ({ words, urgent });
  if (creature.scorch > 0 && creature.kind !== 'lampeater') return say('BURNING IN THE LIGHT');
  if (creature.kind === 'stilt') {
    if (creature.turnedFor > 0) return say('TURNED BY YOUR TORCH');
    if (creature.state === 'windup') return say('REACHING IN!', true);
    if (creature.state === 'strike' || creature.state === 'recoil') return say('STRUCK AT YOU', true);
    if (creature.waiting) return say(`WAITING AT THE ${from} EDGE`);
    return say(`COMING FROM THE ${from}`);
  }
  if (creature.kind === 'runner') {
    const lane = laneNearest(world, creature);
    if (creature.stunned > 0) return say('TRIPPED IN YOUR SNARE');
    if (creature.state === 'windup') return say('ABOUT TO LUNGE!', true);
    if (lane && creature.inLane) return say(`IN THE ${lane.from} SHADOW LANE`, true);
    if (lane) return say(`RUNNING FOR THE ${lane.from} LANE`);
    return say('CIRCLING: NO LANE IS OPEN');
  }
  if (creature.kind === 'brunt') {
    if (creature.spikedFor > 0) return say('STOPPED BY YOUR SPIKES');
    if (creature.retreating) return say('SCORCHED, BACKING OFF');
    if (creature.state === 'ramming' && creature.target) return say(`BREAKING THE ${nameOfPiece(world, creature.target)}`, true);
    if (creature.target) return say(`HEADING FOR THE ${nameOfPiece(world, creature.target)}`);
    return say('COMING FOR YOU');
  }
  if (creature.kind === 'pilfer') {
    if (creature.carrying) return say('RUNNING OFF WITH YOUR FOOD', true);
    if (creature.state === 'bolt') return say('BOLTING FOR THE TREES');
    if (creature.nibble > 0) return say('EATING AT YOUR RACK', true);
    return say('SNEAKING UP ON YOUR FOOD');
  }
  // The other four say for themselves, each in its own file, what they are doing.
  return say(creature.doing || `OUT TO THE ${from}`, Boolean(creature.urgent));
}

/** The open lane a runner is in or making for: the one whose line from mouth to wall passes nearest to it. */
function laneNearest(world, creature) {
  let best = null;
  let bestGap = Infinity;
  for (const lane of world.lanesNow ?? []) {
    const ex = lane.outerX - lane.innerX;
    const ez = lane.outerZ - lane.innerZ;
    const along = Math.max(0, Math.min(1.4, ((creature.x - lane.innerX) * ex + (creature.z - lane.innerZ) * ez) / (ex * ex + ez * ez || 1)));
    const gap = Math.hypot(creature.x - lane.innerX - ex * along, creature.z - lane.innerZ - ez * along);
    if (gap < bestGap) {
      best = lane;
      bestGap = gap;
    }
  }
  return best;
}

export const WATCH_ROW = 58;
/** The outlines too tall or too wide for a row at the usual size. */
const TALL = { stilt: true, stockstill: true, dimwalker: true, mireback: true, duskflock: true };

export function drawCreatureWatchList(ctx, world, x, y, width, time) {
  const rows = watchRows(world);
  const height = 30 + Math.max(1, rows.length) * WATCH_ROW + 4;
  plank(ctx, x, y, width, height, { round: 10 });
  chalkWords(ctx, world.light.dark ? 'IN THE DARK' : 'ABOUT THE CAMP', x + 12, y + 17, 19, { colour: FIRELIGHT });
  chalkWords(ctx, '▸ WHAT STOPS IT', x + width - 12, y + 17, 14, { align: 'right', colour: '#d9c9a8', outlineWidth: 2.5 });
  if (rows.length === 0) chalkWords(ctx, world.light.dark ? 'NOTHING IN SIGHT. [N] BESTIARY' : 'QUIET TILL DUSK. [N] BESTIARY', x + 14, y + 30 + WATCH_ROW / 2, 16, { colour: '#d9c9a8', outlineWidth: 2.5 });
  rows.forEach((row, i) => {
    const top = y + 30 + i * WATCH_ROW;
    const ink = CREATURE_KINDS[row.kind].ink;
    const alarm = row.urgent && Math.sin(time * 9) > 0;
    plank(ctx, x + 6, top, width - 12, WATCH_ROW - 4, { fill: row.urgent ? '#3a1c14' : '#1c120e', rim: row.urgent ? 2.5 : 1.5, rimColour: row.urgent ? ink : CHARCOAL, round: 7, alpha: 0.96, glow: false });
    drawSilhouette(ctx, row.kind, x + 37, top + WATCH_ROW - 12, TALL[row.kind] ? 0.54 : row.kind === 'pilfer' ? 0.9 : 0.7);
    const tx = x + 74;
    const named = chalkWords(ctx, row.name, tx, top + 13, 20, { colour: ink });
    if (row.count > 1) chalkWords(ctx, `×${row.count}`, tx + named + 7, top + 13, 17, { colour: CHALK });
    chalkWordsToFit(ctx, row.state, tx, top + 30, 14.5, x + width - 12 - tx, { colour: alarm ? '#ff8a70' : CHALK, outlineWidth: 2.5 });
    chalkWordsToFit(ctx, `▸ ${row.counter}`, tx, top + 45, 14, x + width - 12 - tx, { colour: FIRELIGHT, outlineWidth: 2.5 });
  });
  return height;
}

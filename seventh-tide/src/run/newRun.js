// A new run: dawn of the first day, the sea just gone out.
import { startTiles } from './startTiles.js';
import { spawnNodes } from '../gather/spawnNodes.js';
import { newStats } from '../score/nightStats.js';
import { watchFields } from '../save/upgrade.js';
import { settleDay } from '../creatures/spawn.js';
import { surfaceAt } from '../build/deckHeight.js';

const newPlayer = () => ({
  x: 1, y: 1.3, z: 1, yaw: 0, vx: 0, vz: 0, kx: 0, kz: 0, dvx: 0, dvz: 0, health: 100, hunger: 82, warmth: 90, stamina: 100, wet: 0,
  lampFuel: 5, lampLit: false, brandFuel: 0, tool: 'spear', pose: 'idle', poseT: 0, hurtT: 0, dodgeT: 0, swingT: 0, throwT: 0, sinceSwing: 9, combo: 2,
  restT: 9, onDeck: true, depth: 0, quiet: false, gatherId: null, gatherT: 0, usePrev: false, throwPrev: false, dodgePrev: false, lastHurt: null, heldBy: null, pullX: 0, pullZ: 0, toddy: 0, tea: 0,
});

/** newRun({ seed, mode }) */
export function newRun({ seed = 1, mode = 'working' } = {}) {
  const run = {
    version: 4, ...watchFields(), seed, mode, t: 0.5, tick: 0, dice: seed * 7919 + 13, nextId: 0, over: null, endless: false, hold: 0, player: newPlayer(),
    belt: [{ id: 'clam', n: 3 }, { id: 'tallow', n: 2 }, { id: 'driftwood', n: 4 }, null, null, null, null, null],
    store: { rope: 1, reed: 2 },
    gear: { boards: false, oilskin: false, lens: false, sled: false, staff: false, ironspear: false, harpoon: false, brand: false, plates: false, corkvest: false, eelboots: false, gloves: false, mantle: false, shield: false, sling: false, gaff: false, wick: false, spyglass: false, antlerspear: false, whistle: false, twinlamp: false, hood: false, waxcoat: false },
    wear: { head: null, body: null, hands: null, feet: null }, supplies: { smokepot: 0, decoy: 0, pitch: 0, bolas: 0, firepot: 0 }, spear: null, punt: null, whistleT: 0, fires: [],
    stones: [], smokes: [], floats: [], bolt: null, boltIn: 0.5,
    nodes: spawnNodes(seed), drops: [], tiles: startTiles(), creatures: [],
    weather: { now: 'clear', next: 'clear', nextAt: 12, wind: 4, windYaw: 0.6, surge: 0, rain: 0, fog: 0 },
    light: { fuel: 7, lit: true, hp: 100 }, beacons: { chapel: false, wreck: false, farstake: false }, harpoons: [], making: null,
    made: {}, placed: {}, seen: {}, met: {}, warned: {}, spawned: {}, stats: newStats(), log: [], events: [], dayMark: 1, duskMark: 0, highMark: 0,
  };
  run.player.y = surfaceAt(run, run.player.x, run.player.z).y;
  settleDay(run, 1);
  return run;
}

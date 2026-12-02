// The builder's list: twenty-eight pieces in the order they are offered.
import { deck } from './pieces/deck.js';
import { ladder } from './pieces/ladder.js';
import { wall } from './pieces/wall.js';
import { roof } from './pieces/roof.js';
import { awning } from './pieces/awning.js';
import { lamppost } from './pieces/lamppost.js';
import { brazier } from './pieces/brazier.js';
import { smokerack } from './pieces/smokerack.js';
import { saltrack } from './pieces/saltrack.js';
import { chest } from './pieces/chest.js';
import { bench } from './pieces/bench.js';
import { bunk } from './pieces/bunk.js';
import { bell } from './pieces/bell.js';
import { horn } from './pieces/horn.js';
import { stormrod } from './pieces/stormrod.js';
import { netfence } from './pieces/netfence.js';
import { gate } from './pieces/gate.js';
import { spikes } from './pieces/spikes.js';
import { weir } from './pieces/weir.js';
import { eeltrap } from './pieces/eeltrap.js';
import { crabpot } from './pieces/crabpot.js';
import { kite } from './pieces/kite.js';
import { watchtower } from './pieces/watchtower.js';
import { lampline } from './pieces/lampline.js';
import { breakwater } from './pieces/breakwater.js';
import { garden } from './pieces/garden.js';
import { punt } from './pieces/punt.js';
import { stove } from './pieces/stove.js';

export const PIECES = [
  deck, ladder, wall, roof, lamppost, brazier, netfence, gate, spikes, eeltrap, crabpot,
  smokerack, saltrack, chest, bench, bunk, bell, horn, stormrod, kite, awning, weir,
  stove, watchtower, lampline, breakwater, garden, punt,
];
export const pieceById = Object.fromEntries(PIECES.map((p) => [p.id, p]));

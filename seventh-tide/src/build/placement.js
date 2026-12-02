// Where a piece may go, and putting it there.
import { pieceById } from './catalog.js';
import { costOf } from './cost.js';
import { moor, moorBlock } from '../punt/moor.js';
import { rigLine } from './lampLines.js';
import { tileOf, claimTile, EDGES, GRID_HALF, TILE, DECK_Y } from './grid.js';
import { groundAt } from '../world/terrain.js';
import { waterLevel } from '../tide/tideTable.js';
import { haveAtHand, spendAtHand } from '../inventory/store.js';
import { push, note } from '../run/events.js';
import { tally } from '../score/nightStats.js';

export const BUILD_REACH = 8;

const deckBeside = (run, gx, gz) => Object.values(EDGES).some(([dx, dz]) => {
  const t = tileOf(run, gx + dx, gz + dz);
  return t && t.deck > 0;
});

/** Why a piece cannot go on a tile, or null when it can. */
export function placeBlock(run, id, gx, gz, edge = null) {
  const piece = pieceById[id];
  if (!piece) return 'unknown piece';
  if (Math.abs(gx) > GRID_HALF || Math.abs(gz) > GRID_HALF) return 'too far from Hollin';
  const p = run.player;
  if (Math.hypot(gx * TILE - p.x, gz * TILE - p.z) > BUILD_REACH) return 'out of reach';
  const tile = tileOf(run, gx, gz);
  const g = groundAt(gx * TILE, gz * TILE);
  const deckLevel = tile ? tile.deck : 0;
  if (id === 'punt') {
    const no = moorBlock(run, gx, gz);
    if (no) return no;
  }
  if (id === 'garden' && g < 0.02) return 'plant it on the bank';
  if (piece.kind === 'deck') {
    if (deckLevel >= 3) return 'as high as posts will stand';
    if (tile && tile.ground) return 'ground is taken';
    if (deckLevel === 0 && g < -1.2) return 'mud too soft for posts';
    if (deckLevel === 0 && g < 0.05 && !deckBeside(run, gx, gz)) return 'start on the bank or beside a deck';
  } else if (piece.kind === 'edge') {
    if (!deckLevel) return 'needs a deck';
    if (!edge || !EDGES[edge]) return 'choose an edge';
    if (tile.edges[edge]) return 'edge is taken';
  } else if (piece.kind === 'roof') {
    if (!deckLevel) return 'needs a deck';
    if (tile.roof) return 'already roofed';
  } else if (piece.kind === 'fixture') {
    const onBank = id === 'lamppost' && !deckLevel && g > 0 && !(tile && tile.ground);
    if (!deckLevel && !onBank) return 'needs a deck';
    if (tile && (tile.fixture || (gx === 0 && gz === 0))) return 'tile is taken';
  } else if (piece.kind === 'ground') {
    if (deckLevel) return 'needs bare ground';
    if (tile && (tile.ground || tile.fixture)) return 'ground is taken';
    if (g < -1.5) return 'mud too soft';
    if (waterLevel(run) - g > 1) return 'water too deep to set it';
  }
  if (!haveAtHand(run, costOf(run, id, gx, gz))) return 'missing materials';
  return null;
}

export const canPlace = (run, id, gx, gz, edge) => placeBlock(run, id, gx, gz, edge) === null;

/** Put a piece up. */
export function place(run, id, gx, gz, edge = null) {
  if (!canPlace(run, id, gx, gz, edge)) return false;
  const piece = pieceById[id];
  spendAtHand(run, costOf(run, id, gx, gz));
  if (id === 'punt') {
    moor(run, gx, gz);
    return built(run, piece, gx, gz, edge);
  }
  const tile = claimTile(run, gx, gz);
  if (piece.kind === 'deck') {
    tile.deck += 1;
    tile.hp = piece.hp + 30 * (tile.deck - 1);
    liftPlayer(run, gx, gz, tile);
  } else if (piece.kind === 'edge') {
    tile.edges[edge] = id;
    if (id === 'lampline') rigLine(tile, edge);
  }
  else if (piece.kind === 'roof') tile.roof = id === 'awning' ? 'awning' : true;
  else if (piece.kind === 'fixture') { tile.fixture = id; tile.fuel = piece.fuel || 0; tile.stock = 0; if (!tile.hp) tile.hp = piece.hp; }
  else { tile.ground = id; tile.hp = piece.hp; tile.stock = 0; }
  return built(run, piece, gx, gz, edge);
}

function built(run, piece, gx, gz, edge) {
  const id = piece.id;
  run.placed[id] = (run.placed[id] || 0) + 1;
  tally(run, 'built', 1);
  if (run.placed[id] === 1) note(run, 'Built the first ' + piece.name.toLowerCase() + '.');
  push(run, { type: 'built', piece: id, gx, gz, edge });
  return true;
}

function liftPlayer(run, gx, gz, tile) {
  const p = run.player;
  if (Math.round(p.x / TILE) === gx && Math.round(p.z / TILE) === gz) p.y = DECK_Y[tile.deck];
}

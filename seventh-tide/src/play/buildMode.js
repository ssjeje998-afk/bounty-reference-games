// Build mode: the ghost under the mouse, which edge it takes, and setting it down.
import { EDGES, TILE, tileOf } from '../build/grid.js';
import { PIECES, pieceById } from '../build/catalog.js';
import { place, placeBlock } from '../build/placement.js';
import { ON_LEAF, leafOf, nextLeafPiece } from '../hud/build/buildLeaf.js';

const NEAREST_EDGE = (fx, fz) => (Math.abs(fx) > Math.abs(fz) ? (fx > 0 ? 'e' : 'w') : fz > 0 ? 's' : 'n');
const ORDER = Object.keys(EDGES);

/** createBuildMode() -> { on, piece, pick(id), off(), step(d), turn(), aim(run, point), set(run) } */
export function createBuildMode() {
  const s = { on: false, piece: 'deck', turnBy: 0, ghost: null };
  function aim(run, pt) {
    if (!s.on || !pt) { s.ghost = null; return null; }
    const gx = Math.round(pt.x / TILE), gz = Math.round(pt.z / TILE);
    const kind = pieceById[s.piece].kind;
    const tile = tileOf(run, gx, gz);
    const deck = tile ? tile.deck : 0;
    const near = NEAREST_EDGE(pt.x / TILE - gx, pt.z / TILE - gz);
    const edge = kind === 'edge' ? ORDER[(ORDER.indexOf(near) + s.turnBy) % 4] : null;
    const why = placeBlock(run, s.piece, gx, gz, edge);
    s.ghost = { piece: s.piece, gx, gz, edge, rot: s.turnBy, deck: kind === 'deck' ? Math.min(3, deck + 1) : deck, ok: !why, why };
    return s.ghost;
  }
  return {
    get on() { return s.on; },
    get piece() { return s.piece; },
    get ghost() { return s.ghost; },
    pick(id) { s.piece = id; s.on = true; },
    off() { s.on = false; s.ghost = null; },
    step(d) { const i = PIECES.findIndex((p) => p.id === s.piece); s.piece = PIECES[(i + d + PIECES.length) % PIECES.length].id; },
    nth(n) { const p = PIECES[leafOf(s.piece) * ON_LEAF + n]; if (p) s.piece = p.id; },
    leaf() { s.piece = nextLeafPiece(s.piece); },
    turn() { s.turnBy = (s.turnBy + 1) % 4; },
    aim,
    set(run) { return s.ghost ? place(run, s.ghost.piece, s.ghost.gx, s.ghost.gz, s.ghost.edge) : false; },
  };
}

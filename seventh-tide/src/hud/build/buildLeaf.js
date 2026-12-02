// Which leaf of the build bar is open: fourteen pieces a leaf, following the piece in hand.
import { PIECES } from '../read/pieceRead.js';

export const ON_LEAF = 14;
export const LEAVES = () => Math.max(1, Math.ceil(PIECES.length / ON_LEAF));

/** The leaf a piece is printed on. */
export const leafOf = (id) => Math.max(0, Math.floor(PIECES.findIndex((p) => p.id === id) / ON_LEAF));

/** The first piece of the next leaf, going round. */
export const nextLeafPiece = (id) => PIECES[((leafOf(id) + 1) % LEAVES()) * ON_LEAF].id;

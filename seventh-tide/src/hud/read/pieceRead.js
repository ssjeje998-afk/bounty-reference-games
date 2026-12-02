// Read the fourteen build pieces and what one costs on a given tile.
import { PIECES, pieceById } from '../../build/catalog.js';
import { costOf } from '../../build/cost.js';

export { PIECES, pieceById };

/** needsOf(run, 'deck', ghost) -> { item: n } */
export function needsOf(run, id, ghost = null) {
  return ghost && ghost.gx !== undefined ? costOf(run, id, ghost.gx, ghost.gz) : pieceById[id].needs;
}

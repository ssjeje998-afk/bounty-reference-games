// One page of the Almanac from either book: a recipe made in the hands or a piece built on the bank.
import { recipeById, craftBlock } from '../../craft/book.js';
import { pieceById } from '../../build/catalog.js';
import { costList } from '../../hud/read/beltRead.js';
import { otherUse } from './otherUse.js';

/** What a recipe makes, for its picture when it has none of its own. */
const made = (r) => (r.makes ? r.makes.item || r.makes.gear || r.makes.supply : null);

/** pageRead(run, id) -> { id, pic, name, answers, cost, kind, block, other } or null */
export function pageRead(run, id) {
  const r = recipeById[id] || pieceById[id];
  if (!r) return null;
  const cost = costList(run, r.needs);
  const piece = !!pieceById[id];
  const short = cost.some(([, n, have]) => have < n);
  return { id, pic: made(r) || id, name: r.name, answers: r.answers, cost, kind: piece ? 'build' : 'craft', block: piece ? (short ? 'missing materials' : null) : craftBlock(run, id), other: otherUse(cost, r.name) };
}

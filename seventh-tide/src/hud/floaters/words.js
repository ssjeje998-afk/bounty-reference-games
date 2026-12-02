// What each event says as it floats off: damage to the beast large with its kind small under it, pickups, dodges;
// for a piece put up, what it cost (its name and what it answers hang on its own slip).
import { itemName } from '../../inventory/items.js';
import { recipeById } from '../../craft/book.js';
import { pieceById } from '../../build/catalog.js';
import { costOf } from '../../build/cost.js';
import { tileOf, keyOf } from '../../build/grid.js';

const label = (id) => ((recipeById[id] || pieceById[id] || {}).name || id || '').toUpperCase();

/** What a piece just put up cost: a deck is priced by the level it was raised from. */
function paid(run, e) {
  let needs = pieceById[e.piece] ? pieceById[e.piece].needs : {};
  if (e.piece === 'deck' && run) {
    const t = tileOf(run, e.gx, e.gz);
    const before = t ? { ...run, tiles: { ...run.tiles, [keyOf(e.gx, e.gz)]: { ...t, deck: Math.max(0, t.deck - 1) } } } : run;
    needs = costOf(before, 'deck', e.gx, e.gz);
  }
  return Object.entries(needs).map(([id, n]) => '-' + n + ' ' + itemName(id).toUpperCase()).join('  ');
}

/** wordsFor(event, run) -> { text, under, cls, me } or null when the event says nothing. */
export function wordsFor(e, run) {
  switch (e.type) {
    case 'pickup': return { text: '+' + e.n + ' ' + itemName(e.item).toUpperCase(), cls: 'f-pick' };
    case 'hit': return { text: '-' + Math.round(e.n), under: e.crit ? 'clean hit' : '', cls: e.crit ? 'f-crit' : 'f-hit' };
    case 'hurt': return { text: '-' + Math.round(e.n), under: 'you', cls: 'f-hurt', me: true };
    case 'dodge': return e.saved ? { text: 'DODGED', cls: 'f-good', me: true } : null;
    case 'block': return { text: 'PLATED', under: 'get behind it', cls: 'f-dull' };
    case 'kill': return { text: 'DOWN', cls: 'f-crit' };
    case 'built': return { text: paid(run, e), cls: 'f-cost', me: true };
    case 'crafted': return { text: 'MADE ' + label(e.id), cls: 'f-good', me: true };
    case 'full': return { text: 'BELT FULL', cls: 'f-hurt', me: true };
    case 'eat': return { text: 'ATE ' + itemName(e.item).toUpperCase(), cls: 'f-pick', me: true };
    case 'steal': return { text: 'STOLE ' + itemName(e.item).toUpperCase(), cls: 'f-hurt' };
    case 'broke': return { text: label(e.piece) + ' BROKE', cls: 'f-hurt', me: true };
    default: return null;
  }
}

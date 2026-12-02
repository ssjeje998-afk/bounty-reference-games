// The build bar: fourteen pieces in two rows of seven, a page mark for the rest; above them the verdict on the chosen piece,
// and on a tab of its own at the bar's right end, the keys.
import { slip } from '../dom/slip.js';
import { make, hang } from '../dom/make.js';
import { text, flag, show, style } from '../dom/keep.js';
import { PIECES, pieceById } from '../read/pieceRead.js';
import { KEYS } from '../keys.js';
import { textWidth } from '../../screens/watch/nightScale.js';
import { buildCard } from './buildCard.js';
import { ghostVerdict } from './ghostVerdict.js';
import { LEAVES, leafOf, nextLeafPiece, ON_LEAF } from './buildLeaf.js';

const ROOM = 1000;
const SAYS = 26;
const LEAST = 19;

/** The verdict's size: as large as fits beside the name, never under the least. */
function saysSize(name, says) {
  const room = ROOM - textWidth(name, 28) - 46;
  return Math.max(LEAST, Math.min(SAYS, (SAYS * room) / Math.max(1, textWidth(says, SAYS)))).toFixed(1) + 'px';
}

/** createBuildBar(onPick) -> { el, update, turnLeaf() }: turnLeaf picks the first piece of the next leaf. */
export function createBuildBar(onPick) {
  const { el, body } = slip('buildbar', { w: 1204, h: 106, seed: 41 });
  const row = make('div', 'bcards');
  const cards = PIECES.map((p) => buildCard(p, onPick));
  for (const c of cards) row.appendChild(c.el);
  const mark = make('button', 'leafmark', '<b></b><span>' + KEYS.tools + ' / wheel</span>');
  mark.type = 'button';
  const verdict = make('div', 'verdict');
  const name = make('b', 'verdict-name');
  const says = make('span', 'verdict-says');
  const keys = make('div', 'build-keys', '<span><b>CLICK</b> build</span><span><b>' + KEYS.turn + '</b> turn</span><span><b>' + KEYS.tools + '</b> leaf</span><span><b>' + KEYS.build + '</b> done</span>');
  hang(verdict, name, says);
  hang(body, row, mark);
  hang(el, verdict, keys);
  let chosen = PIECES[0].id;
  const turnLeaf = () => onPick(nextLeafPiece(chosen));
  mark.addEventListener('mousedown', (e) => { e.stopPropagation(); turnLeaf(); });
  el.addEventListener('wheel', (e) => { e.preventDefault(); turnLeaf(); }, { passive: false });
  return {
    el,
    turnLeaf,
    update(run, view) {
      const id = (view.ghost && view.ghost.piece) || null;
      if (id) chosen = id;
      const leaf = leafOf(chosen);
      cards.forEach((c, i) => {
        const here = Math.floor(i / ON_LEAF) === leaf;
        show(c.el, here);
        if (here) c.update(run, id, view.ghost);
      });
      text(mark.firstChild, (leaf + 1) + '/' + LEAVES());
      const piece = pieceById[id] || null;
      const v = ghostVerdict(run, piece, view.ghost);
      const call = piece ? piece.name.toUpperCase() : 'BUILD';
      text(name, call);
      text(says, v.text);
      style(says, 'font-size', saysSize(call, v.text));
      flag(verdict, 'bad', v.bad);
    },
  };
}

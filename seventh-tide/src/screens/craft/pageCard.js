// A card of the Almanac: picture, name, what it answers, what it costs, and the stamp that makes it or what is lacking.
import { make } from '../../hud/dom/make.js';
import { picture } from '../../hud/icons/picture.js';
import { itemName } from '../../inventory/items.js';
import { textWidth } from '../watch/nightScale.js';

const ROOM = 548;
const ANSWER = 28;
const OTHER = 21;

/** The largest size, up to a most, at which a line keeps to one row. */
const fit = (s, most, least) => Math.max(least, Math.min(most, (most * ROOM) / Math.max(1, textWidth(s, most) * 0.98))).toFixed(1);

const bill = ([id, n, have]) => '<i class="' + (have >= n ? '' : 'short') + '">' + picture(id) + '<b>×' + n + '</b>' + (have >= n ? '<em class="tick">✓</em>' : '<em class="lack">have ' + have + '</em>') + '</i>';

/** What stands in the way, as words: the goods still to find, or the thing it needs. */
function lacking(page) {
  if (page.block !== 'missing materials') return page.block;
  return 'lacks ' + page.cost.filter(([, n, have]) => have < n).map(([id, n, have]) => (n - have) + ' ' + itemName(id).toLowerCase()).join(', ');
}

/** pageCard(page, onMake) -> element */
export function pageCard(page, onMake) {
  const el = make('div', 'page' + (page.block ? ' blocked' : ''));
  el.innerHTML = '<span class="page-pic">' + (picture(page.id) || picture(page.pic)) + '</span><div class="page-words"><b class="page-name">' + page.name + '</b><span class="page-cost">' + page.cost.map(bill).join('') + '</span>'
    + '<span class="page-answers" style="font-size:' + fit(page.answers, ANSWER, 20) + 'px">' + page.answers + '</span><span class="page-other" style="font-size:' + fit(page.other, OTHER, 17) + 'px">' + page.other + '</span></div>';
  if (page.block) {
    el.appendChild(make('span', 'page-lack', lacking(page)));
    return el;
  }
  const b = make('button', 'page-make', page.kind === 'build' ? 'BUILD' : 'MAKE');
  b.type = 'button';
  b.addEventListener('click', () => onMake(page));
  el.appendChild(b);
  return el;
}

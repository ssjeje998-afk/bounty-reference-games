// The people of the watch: who stands which post and what that does; those still out on the flats are drawn in outline.
import { make, hang } from '../../hud/dom/make.js';
import { picture } from '../../hud/icons/picture.js';
import { crewOf, nextPost, workLine } from '../../hud/read/watchRead.js';
import { column, stamp } from './column.js';

/** What to say of someone who is not standing a post. */
function away(h, night) {
  if (h.state === 'down') return 'hurt until dawn';
  if (h.state === 'following') return 'walking behind you';
  if (h.state === 'aboard') return 'aboard the punt';
  if (h.state === 'unseen' && night < h.day) return 'not seen before day ' + h.day;
  return 'waves at ' + h.where.replace(/^The |^Wreck of the /, '');
}

function row(h, night, act) {
  const home = h.state === 'home';
  const el = make('div', 'wb-row' + (home ? (h.fed === false ? ' unfed' : '') : h.state === 'down' ? ' down' : ' away'));
  el.innerHTML = '<span class="wb-pic">' + picture(h.id) + '</span><span class="wb-words"><b>' + h.name + '</b><em>' + (home ? workLine(h) : away(h, night)) + '</em></span>';
  return home ? hang(el, stamp(h.post.toUpperCase(), true, () => act('postHand', h.id, nextPost(h.post)))) : el;
}

/** handsColumn(act) -> { el, draw(bill) } */
export function handsColumn(act) {
  const c = column('hands', 'HANDS');
  return {
    el: c.el,
    draw(bill) {
      const crew = crewOf(bill);
      c.set(crew.filter((h) => h.state === 'home' || h.state === 'down').length + ' of ' + crew.length, crew.map((h) => row(h, bill.night, act)));
    },
  };
}

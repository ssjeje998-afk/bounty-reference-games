// The Light and supper: what one more of each would buy, before and after, and the stamp that spends it.
import { make, hang } from '../../hud/dom/make.js';
import { picture } from '../../hud/icons/picture.js';
import { column, stamp } from './column.js';
import { clockOf } from './nightScale.js';

const DAWN = 29.95;
const LIT = 17.5;
const till = (h) => (h >= DAWN ? 'dawn' : clockOf(h));
const tenth = (n) => String(Math.round(n * 10) / 10);

function row(item, n, what, before, after, button) {
  const el = make('div', 'wb-row');
  el.innerHTML = '<span class="wb-pic">' + picture(item) + '<i>×' + n + '</i></span><span class="wb-words"><em>' + what + '</em><b>' + before + '<s></s>' + after + '</b></span>';
  return hang(el, button);
}

const bare = (say) => make('p', 'wb-bare', say);

/** What one more of a fuel buys: a later hour while the Light dies before dawn, and fuel to spare once it does not. */
function feedRow(l, f, act) {
  const can = l.near && f.ok !== false;
  const spare = l.burnsTill >= DAWN;
  return row(f.item, f.n, spare ? 'burn one: fuel, hours' : 'burn one: lit till', spare ? tenth(l.fuel) : till(l.burnsTill), spare ? tenth(l.fuel + f.adds) : till(f.till),
    stamp(l.near ? (can ? 'BURN' : 'FULL') : 'AT THE LIGHT', can, () => act('feedFromBill', f.item)));
}

/** What stands where the fuels would, when none of them can help. */
function noFuel(l) {
  if (l.sea) return 'The sea puts it out at ' + clockOf(l.burnsTill) + ': raise its deck.';
  return l.burnsTill >= DAWN ? 'It will see the dawn as it is.' : 'Nothing at hand to burn.';
}

/** lightColumn(act) -> { el, draw(bill) }; act(command, item) does it and redraws. */
export function lightColumn(act) {
  const c = column('light', 'THE LIGHT');
  return {
    el: c.el,
    draw(bill) {
      const l = bill.light;
      const rows = l.sea ? [] : l.feeds.slice(0, 2).map((f) => feedRow(l, f, act));
      if (!rows.length) rows.push(bare(noFuel(l)));
      const s = bill.supper;
      const f = s.feeds[0];
      rows.push(f ? row(f.item, f.n, 'eat one: fed at dawn', Math.round(s.atDawn), Math.round(f.after), stamp('EAT', true, () => act('eatFromBill', f.item))) : bare('Fed at dawn ' + Math.round(s.atDawn) + ': no food at hand.'));
      c.set(tenth(Math.max(0, l.burnsTill - Math.max(LIT, bill.now ?? LIT))) + ' h of light', rows);
    },
  };
}

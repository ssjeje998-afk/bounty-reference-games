// What else the scarcest thing on a bill could have been, in the goods' own words.
import { ITEMS, itemName } from '../../inventory/items.js';

const words = (s) => s.toLowerCase().replace(/[^a-z ]/g, ' ').split(' ').filter((w) => w.length > 3);

/** The uses of a thing, one by one: "a spear head, a harpoon, or a storm rod" -> three. */
const usesOf = (spend) => spend.split(/,\s*(?:or\s+)?|\s+or\s+(?=a |an |the )/).map((s) => s.trim()).filter(Boolean);

/** "Rope instead: a harpoon line": the other uses of the scarcest thing this costs, never the thing itself. */
export function otherUse(cost, name = '') {
  if (!cost.length) return '';
  const [id] = [...cost].sort((a, b) => (a[2] - a[1]) - (b[2] - b[1]))[0];
  const spend = ITEMS[id] && ITEMS[id].spend;
  if (!spend) return '';
  const own = words(name);
  const left = usesOf(spend).filter((u) => !words(u).some((w) => own.includes(w)));
  return left.length ? itemName(id) + ' instead: ' + left.slice(0, 2).join(', or ') : '';
}

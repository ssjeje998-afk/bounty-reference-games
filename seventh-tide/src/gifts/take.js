// Taking one gift of the three; the others go back.
import { giftById, has } from './table.js';
import { push, note } from '../run/events.js';

/** Take a gift that has been laid out; the log of the night that earned it names it. */
export function takeGift(run, id) {
  const { offer } = run.gifts;
  if (!offer || !offer.includes(id) || has(run, id)) return false;
  run.gifts.taken.push(id);
  run.gifts.offer = null;
  const earned = run.stats.nights[run.gifts.night];
  if (earned) earned.gift = id;
  note(run, 'Took a gift: ' + giftById[id].name + '.');
  push(run, { type: 'gift', id, name: giftById[id].name });
  return true;
}

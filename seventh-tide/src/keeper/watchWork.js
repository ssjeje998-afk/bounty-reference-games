// The keeper and the watch bill: hands at the posts they are best at, the Light fed till dawn, a gift taken.
import * as cmd from '../run/commands.js';
import { handById } from '../hands/roster.js';
import { lightBill } from '../watch/lightBill.js';
import { dayOf, hourOfDay } from '../clock/dayClock.js';

const WISHES = ['keenedge', 'tarredposts', 'longwick', 'quickfoot', 'seablood', 'saltfed', 'surehands', 'broadback', 'widelamp', 'quietcoat', 'ebbstride', 'dryfeet'];
const TIRED = 25;

/** Post every hand that is home, take what is laid out, and feed the Light what the bill says it needs. */
export function watchWork(run) {
  for (const h of run.hands) {
    if (h.state !== 'home') continue;
    const post = h.hp < TIRED ? 'rest' : h.post === 'rest' && h.hp < 45 ? 'rest' : handById[h.id].best;
    if (h.post !== post) cmd.postHand(run, h.id, post);
  }
  const { offer } = run.gifts;
  if (offer) cmd.takeGift(run, WISHES.find((id) => offer.includes(id)));
  const h = hourOfDay(run.t);
  if (h > 16 || h < 5) feedTillDawn(run);
}

function feedTillDawn(run) {
  const bill = lightBill(run, dayOf(run.t));
  if (!bill.near || !bill.dark) return;
  const better = bill.feeds.filter((f) => f.ok && f.till > bill.burnsTill + 0.1 && (f.item !== 'tallow' || f.n > 2));
  if (better.length) cmd.feedFromBill(run, better[better.length - 1].item);
}

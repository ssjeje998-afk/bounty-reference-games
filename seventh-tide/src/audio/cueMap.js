// Which sound each event makes.
import * as hits from './cues/hits.js';
import * as hands from './cues/hands.js';
import * as sea from './cues/sea.js';
import * as hours from './cues/hours.js';
import { CALLS } from './calls/calls.js';

const HAND = { found: hands.hail, home: hands.made, fed: hands.eat, unfed: hands.grumble, hurt: hits.thud, down: hits.fell, post: hands.knock, fish: hands.pickup };

/** playEvent(bus, event, { pan, k }) */
export function playEvent(b, e, h) {
  switch (e.type) {
    case 'swing': case 'throw': return hits.whoosh(b, e);
    case 'hit': return hits.thud(b, e, h.pan);
    case 'block': return hits.ring(b, e, h.pan);
    case 'hurt': return hits.hurt(b);
    case 'kill': return hits.fell(b, e, h.pan);
    case 'dodge': return hits.whoosh(b, { step: -1 });
    case 'tell': return CALLS[e.kind] && CALLS[e.kind].tell(b, h.pan, Math.max(0.35, h.k));
    case 'pickup': return hands.pickup(b, e);
    case 'crafted': return hands.made(b);
    case 'built': case 'repaired': return hands.knock(b);
    case 'broke': return hands.crash(b, e, h.pan);
    case 'eat': return hands.eat(b);
    case 'heal': return hands.mend(b);
    case 'fuel': return hands.flame(b);
    case 'splash': return sea.splash(b, e, h.pan);
    case 'bell': return sea.bell(b, e, h.pan);
    case 'weather': return e.kind === 'squall' ? sea.thunder(b) : undefined;
    case 'thunder': case 'lightning': return sea.thunder(b);
    case 'horn': return sea.hornCall(b);
    case 'smoke': return hands.flame(b);
    case 'hand': return HAND[e.what] && HAND[e.what](b, e, h.pan);
    case 'stone': return e.net ? hits.netThrow(b, e, h.pan) : hits.slingCrack(b, e, h.pan);
    case 'order': return e.state === 'done' ? hands.made(b) : hands.grumble(b);
    case 'notch': return hours.notch(b);
    case 'gift': return hours.beacon(b);
    case 'phase': return sea.backOpens(b, h.pan);
    case 'dawn': return hours.dawn(b);
    case 'dusk': return hours.dusk(b);
    case 'high': return hours.high(b);
    case 'beacon': case 'light': return e.lit === false ? hours.lost(b) : hours.beacon(b);
    case 'over': return e.won ? hours.won(b) : hours.lost(b);
    default: return undefined;
  }
}

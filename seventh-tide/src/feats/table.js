// Twenty-four notches for the doorpost: things a keeper may be proud of, each read off the run itself.
import { SLOTS_WORN, wornIn } from '../inventory/wear.js';

const kills = (run, kind) => run.stats.total.kinds[kind] || 0;
const got = (run, id) => run.stats.total.items[id] || 0;
const deck = (run) => (run.tiles['0,0'] ? run.tiles['0,0'].deck : 0);
const lit = (run) => Object.values(run.beacons).filter(Boolean).length;
const home = (run) => run.hands.filter((h) => h.state === 'home' || (h.state === 'down' && Math.hypot(h.x, h.z) < 12)).length;
const nights = (run) => Object.values(run.stats.nights);
const dodged = (run) => nights(run).reduce((n, s) => n + s.dodged, run.stats.night.dodged);

export const FEATS = [
  { id: 'rope', name: 'Rope-maker', text: 'Twist a rope', test: (r) => r.made.rope > 0 },
  { id: 'raised', name: 'Above the neaps', text: 'Raise the Light to the second deck', test: (r) => deck(r) >= 2 },
  { id: 'springs', name: 'Above the springs', text: 'Raise the Light to the third deck', test: (r) => deck(r) >= 3 },
  { id: 'builder', name: 'Wharfwright', text: 'Put up 20 pieces', test: (r) => r.stats.total.built >= 20 },
  { id: 'maker', name: 'Never idle', text: 'Make 25 things', test: (r) => r.stats.total.crafted >= 25 },
  { id: 'gatherer', name: 'Wrack-picker', text: 'Gather 200 goods', test: (r) => r.stats.total.gathered >= 200 },
  { id: 'walker', name: 'Flat-foot', text: 'Walk 3000 metres', test: (r) => r.stats.total.walked >= 3000 },
  { id: 'dressed', name: 'Dressed for it', text: 'Wear all 4 slots', test: (r) => SLOTS_WORN.every((s) => wornIn(r, s)) },
  { id: 'pack', name: 'Pack-breaker', text: 'Strike down 8 brinehounds', test: (r) => kills(r, 'brinehound') >= 8 },
  { id: 'plate', name: 'Plate-cracker', text: 'Strike down 3 rakecrabs', test: (r) => kills(r, 'rakecrab') >= 3 },
  { id: 'shank', name: 'Taller than a house', text: 'Strike down a longshank', test: (r) => kills(r, 'longshank') >= 1 },
  { id: 'lamp', name: 'No window', text: 'Put out a false lamp', test: (r) => kills(r, 'falselamp') >= 1 },
  { id: 'rope2', name: 'Off the hook', text: 'Strike down a ropefish', test: (r) => kills(r, 'ropefish') >= 1 },
  { id: 'undertow', name: 'Turned the sea', text: 'Strike down the undertow', test: (r) => kills(r, 'undertow') >= 1 },
  { id: 'feet', name: 'Light feet', text: 'Dodge 12 blows', test: (r) => dodged(r) >= 12 },
  { id: 'quiet', name: 'A quiet night', text: 'A night without a wound', test: (r) => nights(r).some((s) => s.damage < 0.5) },
  { id: 'burning', name: 'Dusk to dawn', text: 'Keep the Light lit 12 hours of one night', test: (r) => nights(r).some((s) => s.lightHours >= 12) },
  { id: 'beacon', name: 'One light out there', text: 'Light an outer beacon', test: (r) => lit(r) >= 1 },
  { id: 'beacons', name: 'Three lights out there', text: 'Light all 3 beacons', test: (r) => lit(r) >= 3 },
  { id: 'afloat', name: 'Afloat', text: 'Board the punt', test: (r) => (r.stats.total.boarded || 0) >= 1 },
  { id: 'pearl', name: 'Reef-walker', text: 'Bring pearl from the Glass Reef', test: (r) => got(r, 'pearl') >= 1 },
  { id: 'company', name: 'Company', text: 'Bring a castaway home', test: (r) => home(r) >= 1 },
  { id: 'watch', name: 'A full watch', text: 'Bring all 3 castaways home', test: (r) => home(r) >= 3 },
  { id: 'letter', name: 'To the letter', text: 'Do all 3 orders of one night', test: (r) => (r.stats.total.fullOrders || 0) >= 1 },
];

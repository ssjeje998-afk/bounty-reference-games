// The end of a run, told plainly: what killed you, and what would have saved you.
import { push, note } from '../run/events.js';
import { ROSTER } from '../creatures/roster.js';

const PLAIN = {
  cold: ['The cold took you.', 'A brazier (3 clay, 2 driftwood) or a roof would have held your warmth.'],
  hunger: ['You starved on the flats.', 'Three clams and one driftwood make broth: 34 hunger and 30 warmth.'],
  drowned: ['The flood took you with your strength spent.', 'Turn back when the margin falls under half a minute, or build a deck above high water.'],
  fire: ['You burned in your own fire.', 'Throw the pot further than you can reach.'],
  lightning: ['Lightning found the deck you stood on.', 'A storm rod (2 iron, 1 rope, 1 amber) takes every bolt within ten metres.'],
  light: ['The Hollin Light was broken.', 'Raise its deck, spike the approach and keep the crabs off its posts.'],
  dark: ['The fleet came up the channel and the Hollin Light was dark.', 'Keep eight hours of fuel for the seventh night.'],
};

/** { cause, hint } for a thing that killed the player. */
export function causeOf(from) {
  if (PLAIN[from]) return { cause: PLAIN[from][0], hint: PLAIN[from][1] };
  const r = ROSTER[from];
  if (r) return { cause: 'Taken by the ' + r.name.toLowerCase().replace(/^the /, '') + '.', hint: r.saved };
  return { cause: 'Lost on the flats.', hint: 'Be home before the flood.' };
}

/** End the run as a loss. */
export function die(run, from) {
  if (run.over) return;
  const { cause, hint } = causeOf(from);
  run.over = { won: false, cause, hint, from, t: run.t };
  run.player.pose = 'dead';
  run.player.poseT = 0;
  note(run, cause);
  push(run, { type: 'over', won: false });
}

// The event list: rules push, the hud, the sound and the particles read, the loop clears once a frame.
//
// hit      { x, y, z, n, kind, crit }      a blow landed on a creature
// block    { x, y, z, kind }               a blow rang off a plate or a net
// hurt     { n, from, x, z }               the player was hurt
// dodge    {}                              a dodge began; { saved: true } when it avoided a strike
// kill     { kind, x, y, z }               a creature died
// tell     { kind, id }                    a creature began to telegraph a strike
// strike   { kind, x, z, r }               a telegraphed strike came down
// swing    { step }  throw {}  recall {}   the player's own moves
// pickup   { item, n, x, y, z }            something went into the belt
// full     { item }                        the belt has no room for it
// eat      { item }  heal {}  fuel { n }   something was spent on the body or a lamp
// built    { piece, gx, gz, edge }         a piece went up
// broke    { piece, gx, gz }               a piece came down
// repaired { gx, gz }                      a tile was mended
// crafted  { id }                          a recipe was finished
// beacon   { id }                          an outer beacon was lit
// light    { lit }                         the Hollin Light caught or went out
// phase    { kind, n, name, x, y, z }      the undertow crossed into its next phase, and reels
// snap     { gx, gz, x, z }                its slam snapped a post beside the one it fell on
// splash   { x, z, big }                   something entered the water
// steal    { item, x, z }                  a plucker took something
// bell     { x, z, kind }                  the bell line rang
// weather  { kind, text }  dawn { day }  dusk { day }  high { day, level }
// warn     { text }                        a line for the warning slip
// hitstop  { s }                           hold the picture for s seconds
// open     { what }                        ask the screens to open a panel ('craft', 'store', 'map')
// hand     { id, what }                    'found' 'home' 'fed' 'unfed' 'hurt' 'down' 'post' 'fish': a hand, and what befell it
// stone    { id, net, from, to }           a hand slung a stone or threw a net
// order    { id, text, state }             an order of the night was done or failed
// orders   { done, of, gift }              the night's orders were settled at dawn
// gift     { id, name }  notch { id, name } a gift was taken, a feat was cut
// over     { won }                         the run ended

/** Push an event and keep the list bounded when nothing drains it. */
export function push(run, e) {
  run.events.push(e);
  if (run.events.length > 240) run.events.splice(0, run.events.length - 240);
}

/** Write a line in the keeper's log. */
export function note(run, text) {
  run.log.push({ t: run.t, text });
  if (run.log.length > 60) run.log.shift();
}

/** A warning that will not repeat itself for `gap` game hours. */
export function warn(run, key, text, gap = 3) {
  if (run.warned[key] !== undefined && run.t - run.warned[key] < gap) return;
  run.warned[key] = run.t;
  push(run, { type: 'warn', text });
}

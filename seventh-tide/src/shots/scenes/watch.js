// Dusk of the fourth day: the watch bill open on the table, two hands home, the net fence up, the Light short of fuel and the night drawn out.
import { bringHome, giveOrders, play, putUp, stageRun } from '../stage.js';
import { show } from '../frame.js';
import { newHand } from '../../hands/arrive.js';
import { handById } from '../../hands/roster.js';

export function watch(game) {
  const run = stageRun({
    seed: 93, night: 4, hour: 18.2, dress: 4,
    belt: [['driftwood', 9], ['tallow', 2], ['rope', 5], ['clam', 4], ['iron', 2], ['shell', 3], ['smoked', 1], ['reed', 5]],
    gear: { ironspear: true, sling: true }, player: { x: 1.4, z: 1.6, yaw: 2.6, health: 82, hunger: 58, warmth: 76, lampFuel: 5, lampLit: true },
    weather: { now: 'clear', next: 'squall', wind: 6, windYaw: 0.12, rain: 0, fog: 0 },
    light: { fuel: 5, lit: true, hp: 96 },
  });
  bringHome(run, { corrie: 'light', isk: 'guard' });
  run.hands.push(newHand(handById.dunn));
  giveOrders(run, 4);
  putUp(run, 'netfence', -4, 3);
  play(run, 0.2);
  show(game, run, { yaw: 2.6, pitch: 0.22, dist: 13, screen: { name: 'watch' } });
}

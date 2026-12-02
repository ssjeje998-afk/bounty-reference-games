// Build mode at dusk: raising the deck above tonight's water, the cost and the answer on the bar.
import { play, stageRun } from '../stage.js';
import { show } from '../frame.js';

export function buildUp(game) {
  const run = stageRun({
    night: 4, hour: 17.4, dress: 4,
    belt: [['driftwood', 14], ['rope', 6], ['reed', 9], ['tallow', 3], ['iron', 4], ['shell', 5]],
    gear: { ironspear: true }, player: { x: 5.5, z: 5.2, yaw: 2.9, health: 88, hunger: 66, warmth: 80, lampFuel: 6, lampLit: true },
    weather: { now: 'haze', next: 'rain', wind: 5, windYaw: 0.8, rain: 0, fog: 0.2 },
  });
  play(run, 0.3);
  game.build.pick('netfence');
  show(game, run, { yaw: 2.6, pitch: 0.34, dist: 13, fov: 43, mode: 'build', each: (r) => game.build.aim(r, { x: 6.1, z: 4.1 }) });
}

// Screens over the live scene: the almanac of recipes, the chart, the dawn report.
import { play, stageRun } from '../stage.js';
import { show } from '../frame.js';
import { keptUntil } from '../keptUntil.js';
import { wonRun } from '../wonRun.js';
import { STATS } from '../../creatures/stats.js';

const base = (night, hour) => stageRun({
  night, hour, dress: night,
  belt: [['driftwood', 9], ['rope', 5], ['reed', 8], ['tallow', 3], ['iron', 3], ['glass', 2], ['shell', 4], ['clam', 5]],
  gear: { ironspear: true }, player: { x: 4.5, z: 8.5, yaw: 2.6, health: 82, hunger: 64, warmth: 76, lampFuel: 5, lampLit: true },
  weather: { now: 'clear', next: 'squall', wind: 5, windYaw: 0.8, rain: 0, fog: 0 },
});

export function craftBook(game) {
  const run = base(4, 17.8);
  play(run, 0.2);
  show(game, run, { yaw: 2.6, pitch: 0.22, dist: 13, screen: { name: 'craft' } });
}

export function chart(game) {
  const run = base(4, 16.4);
  play(run, 0.2);
  show(game, run, { yaw: 2.6, pitch: 0.22, dist: 13, screen: { name: 'map' } });
}

export function dawn(game) {
  const run = keptUntil(5, 6, 0.6);
  show(game, run, { yaw: 2.25, pitch: 0.1, dist: 17, fov: 46, height: 3.2, screen: { name: 'dawn', data: { night: 6 } } });
}

export function won(game) {
  const run = wonRun();
  run.weather.rain = 0; // the squall ended at this dawn; show the clear weather it gave way to, not its last drops
  const p = run.player;
  show(game, run, { yaw: Math.atan2(24 - p.x, 57 - p.z) + 0.23, pitch: 0.22, dist: 26, fov: 40, height: 4.5, mode: 'quiet', settle: 8, screen: { name: 'end', data: {} } });
}

export function bestiary(game) {
  const run = base(5, 18.6);
  play(run, 0.2);
  show(game, run, { yaw: 2.76, pitch: 0.13, dist: 13, screen: { name: 'bestiary', data: { kind: 'longshank', met: Object.keys(STATS) } } });
}

export function wear(game) {
  const run = base(5, 18.6);
  run.gear.oilskin = true;
  run.wear = { head: null, body: 'oilskin', hands: 'gloves', feet: 'eelboots' };
  play(run, 0.2);
  show(game, run, { yaw: 2.76, pitch: 0.13, dist: 13, screen: { name: 'wear' } });
}

export function title(game) {
  game.leave();
  game.screens.open('title');
  for (let i = 0; i < 40; i++) game.loop.tick(1 / 30);
  setTimeout(() => { document.title = 'shot-ready'; }, 500);
}

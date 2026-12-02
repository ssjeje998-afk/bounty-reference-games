// The cover: night four, the flood at the knees, the camp lit behind her, hounds on the rush and a longshank at the edge of the light.
import { bringHome, cast, giveOrders, play, putUp, stageRun } from '../stage.js';
import { show } from '../frame.js';

export function cover(game) {
  const run = stageRun({
    seed: 93, night: 4, hour: 20.9, dress: 5,
    belt: [['driftwood', 6], ['tallow', 2], ['rope', 3], ['clam', 4], ['iron', 2], ['shell', 3], ['poultice', 1], ['reed', 5]],
    gear: { ironspear: true, boards: false },
    player: { x: 3.4, z: 10.5, yaw: 1.3, health: 71, hunger: 46, warmth: 58, stamina: 62, lampFuel: 2.6, lampLit: true, tool: 'spear' },
    weather: { now: 'clear', next: 'squall', wind: 6, windYaw: 0.12, rain: 0, fog: 0 },
    light: { fuel: 9, lit: true, hp: 88 },
  });
  bringHome(run, { corrie: 'light', isk: 'guard' });
  giveOrders(run, 4);
  putUp(run, 'netfence', -4, 3);
  play(run, 0.4);
  run.events.length = 0;
  cast(run, 'longshank', 14.6, 5.2, { mode: 'stalk', modeT: 1, yaw: -1.0 });
  const a = cast(run, 'brinehound', 6.72, 11.25, { mode: 'recover', modeT: -0.08, cool: 2, yaw: -1.6, pack: 1 });
  cast(run, 'brinehound', -1.2, 12.4, { mode: 'circle', modeT: 1.3, cool: 0, yaw: 1.9, pack: 2 });
  play(run, 0.1);
  play(run, 0.06, { attack: true, aimX: a.x, aimZ: a.z });
  play(run, 0.2, { aimX: a.x, aimZ: a.z });
  run.weather.windYaw = 0.02;
  show(game, run, { yaw: 2.76, pitch: 0.095, dist: 12, fov: 48, height: 2.3, time: 6.4 });
}

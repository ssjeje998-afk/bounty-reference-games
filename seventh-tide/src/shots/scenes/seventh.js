// Night seven: the squall, the spring tide at the deck, and the Undertow come for the Light.
import { cast, play, stageRun } from '../stage.js';
import { show } from '../frame.js';

export function seventh(game) {
  const run = stageRun({
    seed: 12, night: 7, hour: 22.4, dress: 7,
    belt: [['driftwood', 7], ['tallow', 3], ['rope', 2], ['smoked', 2], ['iron', 2], ['shell', 4], ['poultice', 2], ['glass', 1]],
    gear: { ironspear: true, harpoon: true, oilskin: true },
    player: { x: 2.8, z: 2.4, yaw: 1.9, health: 64, hunger: 52, warmth: 41, stamina: 80, lampFuel: 3.1, lampLit: true, tool: 'spear' },
    weather: { now: 'squall', next: 'squall', wind: 15, windYaw: 1.0, rain: 1, fog: 0.15, surge: 0.3 },
    light: { fuel: 7, lit: true, hp: 71 },
  });
  run.spawned['7undertow0'] = true;
  play(run, 0.2);
  run.events.length = 0;
  const beast = cast(run, 'undertow', 12.4, -4.2, { mode: 'circle', modeT: 2, yaw: -1.2, cool: 0.3 });
  beast.hp = Math.round(beast.max * 0.58);
  beast.phase = 2;
  play(run, 1.6);
  run.events.length = 0;
  play(run, 0.1, { attack: true, aimX: beast.x, aimZ: beast.z });
  play(run, 0.1, { aimX: beast.x, aimZ: beast.z });
  show(game, run, {
    yaw: 2.3, pitch: 0.05, dist: 11.5, fov: 50, height: 2.3, settle: 6, mode: 'quiet',
    each: (r, i, n) => { if (i === n - 8) game.view.bolt.strike(r.player.x + 30, r.player.z - 180, 23); },
  });
}

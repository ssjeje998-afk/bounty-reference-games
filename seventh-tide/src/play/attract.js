// Behind the title: a kept camp at blue hour, slowly circled, with a longshank far out on the flats.
import { newRun } from '../run/newRun.js';
import { dressCamp } from '../shots/dressCamp.js';

/** createAttract(view, session) -> { on(), off(), update(run, dt) } */
export function createAttract(view, session) {
  let live = false;
  function on() {
    const run = newRun({ seed: 7, mode: 'calm' });
    dressCamp(run, 5);
    run.t = 24 * 4 + 14.7;
    run.dayMark = 5;
    run.duskMark = 5;
    run.highMark = 4;
    run.player.x = 3.4;
    run.player.z = 10.5;
    run.player.y = 0.3;
    run.player.onDeck = false;
    run.player.lampLit = true;
    run.player.lampFuel = 6;
    run.player.yaw = 2.6;
    session.run = run;
    session.playing = false;
    view.follow.yaw = 2.9;
    view.follow.pitch = 0.13;
    view.follow.dist = 14;
    live = true;
  }
  function update(run, dt) {
    if (!live) return;
    view.follow.turn(dt * 0.012);
    run.t = 24 * 4 + 14.7;
    const p = run.player;
    p.health = 100; p.hunger = 80; p.warmth = 80; p.lampFuel = 6; run.light.hp = 100; run.light.fuel = 10;
    if (run.creatures.length > 3) run.creatures.length = 3;
  }
  return { on, off: () => { live = false; view.follow.dist = 12.5; view.follow.pitch = 0.21; }, update };
}

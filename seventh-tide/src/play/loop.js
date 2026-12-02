// The frame loop: fixed steps of the rules, then one drawn frame of everything that watches them.
import { stepRun, IDLE_INPUT } from '../run/stepRun.js';

const STEP = 1 / 60;

/** createLoop({ session, held, input, draw }) -> { start(), tick(dt) } */
export function createLoop({ session, held, input, draw }) {
  let last = 0;
  let bank = 0;
  let time = 0;
  function tick(dt) {
    time += dt;
    const run = session.run;
    if (run) {
      if (!held()) {
        bank = Math.min(bank + dt, 0.12);
        while (bank >= STEP) { stepRun(run, session.playing ? input(run) : IDLE_INPUT, STEP); bank -= STEP; }
      } else run.player.poseT += dt * 0.5;
      draw(run, dt, time);
      run.events.length = 0;
    }
  }
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now;
    tick(dt);
    requestAnimationFrame(frame);
  }
  return { start: () => requestAnimationFrame(frame), tick, get time() { return time; } };
}

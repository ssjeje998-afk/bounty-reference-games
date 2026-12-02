// One step of the whole game, in a fixed order.
import { HOURS_PER_SECOND } from '../clock/dayClock.js';
import { SLEEP_RATE, stepSleep } from '../body/sleep.js';
import { stepWeather } from '../weather/stepWeather.js';
import { stepBody } from '../body/stepBody.js';
import { stepMaking } from '../craft/stepMaking.js';
import { stepTiles } from '../build/stepTiles.js';
import { stepLamp } from '../light/lampFuel.js';
import { stepGreatLight } from '../light/greatLight.js';
import { stepCreatures } from '../creatures/step.js';
import { stepLightning } from '../weather/lightning.js';
import { stepStones } from '../combat/slingShot.js';
import { stepFires } from '../combat/firepot.js';
import { stepWhistle } from '../combat/whistle.js';
import { stepPunt } from '../punt/stepPunt.js';
import { stepSmoke } from '../combat/smoke.js';
import { stepDecoys } from '../light/decoys.js';
import { checkTool } from './tools.js';
import { stepHarpoons } from '../combat/harpoon.js';
import { stepPickups } from '../gather/pickups.js';
import { stepHands } from '../hands/step.js';
import { stepOrders } from '../orders/step.js';
import { stepFeats } from '../feats/step.js';
import { stepGoals } from '../goals/arc.js';
import { stepEnding } from '../goals/ending.js';
import { movePlayer } from './movePlayer.js';
import { act } from './act.js';
import { setPose } from './pose.js';
import { stepDaily } from './daily.js';

export const IDLE_INPUT = { mx: 0, mz: 0, aimX: 0, aimZ: 0, attack: false, throw: false, use: false, dodge: false, sprint: false, quiet: false };

/** Advance the run by dt seconds (keep dt under 0.05). */
export function stepRun(run, input = IDLE_INPUT, dt = 1 / 60) {
  if (run.over) { run.player.poseT += dt; return; }
  run.tick += 1;
  if (run.hold > 0) { run.hold -= dt; return; }
  const asleep = run.player.pose === 'sleep';
  if (asleep && (Math.abs(input.mx) + Math.abs(input.mz) > 0.3 || input.attack)) run.player.pose = 'idle';
  const sdt = asleep ? dt * SLEEP_RATE : dt;
  const hours = sdt * HOURS_PER_SECOND;
  run.t += hours;
  stepDaily(run);
  stepWeather(run, hours);
  timers(run, sdt);
  const p = run.player;
  let drain = 0;
  let gathering = false;
  if (p.pose !== 'sleep') {
    gathering = act(run, input, dt);
    drain = movePlayer(run, gathering ? { ...input, mx: 0, mz: 0 } : input, dt);
    setPose(run, gathering, dt);
    stepPickups(run);
  }
  stepMaking(run, sdt);
  stepTiles(run, hours);
  stepLamp(run, hours);
  stepGreatLight(run, hours);
  stepDecoys(run, hours);
  stepHarpoons(run, sdt);
  stepStones(run, sdt);
  stepSmoke(run, sdt);
  stepFires(run, sdt);
  stepWhistle(run, sdt);
  stepPunt(run);
  stepLightning(run, sdt, hours);
  checkTool(run);
  stepCreatures(run, sdt);
  stepHands(run, sdt, hours);
  stepBody(run, sdt, hours, drain);
  stepSleep(run);
  if (run.tick % 15 === 0) stepGoals(run);
  if (run.tick % 6 === 0) stepOrders(run);
  if (run.tick % 30 === 0) stepFeats(run);
  stepEnding(run);
}

function timers(run, dt) {
  const p = run.player;
  p.hurtT = Math.max(0, p.hurtT - dt);
  p.dodgeT = Math.max(0, p.dodgeT - dt);
  p.swingT = Math.max(0, p.swingT - dt);
  p.throwT = Math.max(0, p.throwT - dt);
  p.sinceSwing += dt;
}

// What the drawn world needs to know this frame that is not in the run itself.
import { hourOfDay } from '../clock/dayClock.js';
import { moonFullness } from '../clock/moonPhase.js';
import { waterLevel } from '../tide/tideTable.js';
import { worstThreat } from '../creatures/threats.js';
import { nearestUse } from '../run/interact.js';
import { isCold } from './coldEdge.js';
import { stormAhead } from './stormAhead.js';

/** createFrameRead() -> read(run, dt, time, ghost, settings) */
export function createFrameRead() {
  let hurt = 0;
  let weatherK = 1;
  let kind = null;
  return function read(run, dt, time, ghost, settings) {
    if (run.weather.now !== kind) { kind = run.weather.now; weatherK = weatherK === 1 && time < 0.5 ? 1 : 0; }
    weatherK = Math.min(1, weatherK + dt * 0.25);
    for (const e of run.events) if (e.type === 'hurt') hurt = 1;
    hurt = Math.max(0, hurt - dt * 1.6);
    const use = nearestUse(run);
    const t = worstThreat(run);
    const hour = hourOfDay(run.t);
    const water = waterLevel(run);
    run.waterNow = water;
    return {
      time, hour, waterY: water, full: moonFullness(run.t), weatherK, wetness: hour > 6 && hour < 10 ? 1 - (hour - 6) / 6 : 0.35,
      hurt: settings.reduceFlashes ? hurt * 0.4 : hurt, cold: isCold(run), hoverId: use && use.kind === 'node' ? use.id : null,
      threat: t ? t.c : null, lean: settings.cameraLean === false ? 0 : 1, ghost, flash: 0, front: stormAhead(run),
    };
  };
}

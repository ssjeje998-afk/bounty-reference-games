// All the sound: beds, steps, calls, cues and the melody, silent until the first key or click.
import { createBus } from './bus.js';
import { createWind } from './beds/wind.js';
import { createSurf } from './beds/surf.js';
import { createRain } from './beds/rain.js';
import { createDrone } from './beds/drone.js';
import { createFootsteps } from './footsteps.js';
import { createGatherTicks } from './gatherTicks.js';
import { createDistantCalls } from './distantCalls.js';
import { createMelody } from './melody.js';
import { playEvent } from './cueMap.js';
import { ear, setEarYaw } from './ear.js';
import { threatLevel } from './threatLevel.js';
import { phaseOf, daylight } from '../clock/dayClock.js';
import { waterLevel } from '../tide/tideTable.js';

const CUES_A_FRAME = 8;

/** createAudio() -> { unlock(), update(run, dt, camYaw), handle(events, run), setVolume(0..1), hush(on) } */
export function createAudio() {
  let bus = null;
  let parts = null;
  let time = 0;
  let volume = 0.7;

  function unlock() {
    if (bus) { if (bus.ctx.state === 'suspended') bus.ctx.resume(); return; }
    try { bus = createBus(); } catch { return; }
    bus.master.gain.value = volume;
    parts = {
      wind: createWind(bus), surf: createSurf(bus), rain: createRain(bus), drone: createDrone(bus),
      steps: createFootsteps(bus), ticks: createGatherTicks(bus), calls: createDistantCalls(bus, ear), melody: createMelody(bus),
    };
  }

  function update(run, dt, camYaw = 0) {
    if (!bus || !run) return;
    time += dt;
    setEarYaw(camYaw);
    const level = waterLevel(run);
    const threat = threatLevel(run);
    parts.wind(run, time);
    parts.surf(run, time, level);
    parts.rain(run);
    parts.drone(run, time, level, 1 - daylight(run.t), threat);
    parts.steps(run, dt);
    parts.ticks(run, dt);
    parts.calls(run, dt);
    parts.melody(phaseOf(run.t), threat, dt);
  }

  function handle(events, run) {
    if (!bus) return;
    let n = 0;
    for (const e of events) {
      if (n >= CUES_A_FRAME) return;
      const at = e.x !== undefined ? e : e.from && e.from.x !== undefined ? e.from : null;
      playEvent(bus, e, at && run ? ear(run, at.x, at.z) : { pan: 0, k: 1 });
      n += 1;
    }
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    if (bus) bus.master.gain.setTargetAtTime(volume, bus.ctx.currentTime, 0.05);
  }

  return { unlock, update, handle, setVolume, hush: (on) => { if (bus) bus.master.gain.setTargetAtTime(on ? volume * 0.3 : volume, bus.ctx.currentTime, 0.2); } };
}

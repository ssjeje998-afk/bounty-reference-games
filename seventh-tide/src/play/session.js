// The run being played: start one, pick one up, save it at dawn.
import { newRun } from '../run/newRun.js';
import { loadRun, saveRun, savedRuns } from '../save/slots.js';

/** createSession() -> { run, start(mode, seed), resume(), save(), hasSave() } */
export function createSession() {
  const s = { run: null, playing: false };
  return {
    get run() { return s.run; },
    set run(r) { s.run = r; },
    get playing() { return s.playing; },
    set playing(v) { s.playing = v; },
    start(mode, seed = Math.floor(Math.random() * 1e6) + 1) { s.run = newRun({ seed, mode }); s.playing = true; return s.run; },
    resume() {
      const saves = savedRuns();
      if (!saves.length) return null;
      const last = saves.sort((a, b) => b.run.t - a.run.t)[0];
      s.run = loadRun(last.mode);
      s.playing = !!s.run;
      return s.run;
    },
    save() { if (s.run && s.playing) saveRun(s.run); },
    hasSave: () => savedRuns().length > 0,
  };
}

// A sparse plucked melody that wanders its scale; threats close by thin it to single low notes.
import { SCALES, PACE } from './scales.js';
import { pluck } from './pluck.js';

/** createMelody(bus) -> (phase, threat, dt) */
export function createMelody(bus) {
  let wait = 2;
  let at = 3;
  let seed = 4177;
  let phrase = 0;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return (phase, threat, dt) => {
    wait -= dt;
    if (wait > 0) return;
    const scale = SCALES[phase] || SCALES.day;
    at = Math.max(0, Math.min(scale.length - 1, at + Math.round((r() - 0.5) * 3.4)));
    if (threat > 0.6) at = Math.min(at, 1);
    pluck(bus, scale[at], { peak: 0.1 + r() * 0.07, pan: (r() - 0.5) * 0.5 });
    if (r() < 0.22) pluck(bus, scale[Math.max(0, at - 2)], { peak: 0.07, at: 0.012 });
    phrase += 1;
    const rest = phrase % 5 === 0 ? 2.2 : 0;
    wait = (PACE[phase] || 1.6) * (r() < 0.34 ? 0.5 : 1) + rest + threat * 1.2;
  };
}

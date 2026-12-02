// One swept oscillator note.
import { envelope } from './envelope.js';

/** tone(bus, { type, from, to, peak, attack, release, at, pan, wet }) */
export function tone(bus, { type = 'sine', from = 220, to = from, peak = 0.2, attack = 0.01, release = 0.3, at = 0, pan = 0, wet = 0, vibrato = 0 }) {
  const t = bus.ctx.currentTime + at;
  const o = bus.ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(12, to), t + attack + release);
  if (vibrato) {
    const l = bus.ctx.createOscillator();
    const lg = bus.ctx.createGain();
    l.frequency.value = 6.2;
    lg.gain.value = vibrato;
    l.connect(lg).connect(o.frequency);
    l.start(t);
    l.stop(t + attack + release + 0.1);
  }
  o.connect(envelope(bus, t, peak, attack, release, { pan, wet }));
  o.start(t);
  o.stop(t + attack + release + 0.1);
}

// One burst of filtered noise.
import { envelope } from './envelope.js';

/** burst(bus, { type, from, to, q, peak, attack, release, at, pan, wet }) */
export function burst(bus, { type = 'bandpass', from = 800, to = from, q = 1, peak = 0.2, attack = 0.005, release = 0.12, at = 0, pan = 0, wet = 0 }) {
  const t = bus.ctx.currentTime + at;
  const s = bus.ctx.createBufferSource();
  s.buffer = bus.noise;
  const f = bus.ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + attack + release);
  s.connect(f).connect(envelope(bus, t, peak, attack, release, { pan, wet }));
  s.start(t, (from * 7.13) % 3);
  s.stop(t + attack + release + 0.1);
}

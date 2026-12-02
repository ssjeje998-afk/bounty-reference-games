// A plucked string: one period of noise, averaged round and round until it is a note.
import { envelope } from './envelope.js';

const made = new Map();
const SECONDS = 1.7;
const DAMP = 0.994;

function string(bus, freq) {
  const key = Math.round(freq * 4);
  if (made.has(key)) return made.get(key);
  const rate = bus.ctx.sampleRate;
  const n = Math.round(rate * SECONDS);
  const period = Math.max(2, Math.round(rate / freq));
  const buf = bus.ctx.createBuffer(1, n, rate);
  const d = buf.getChannelData(0);
  const src = bus.noise.getChannelData(0);
  for (let i = 0; i < period; i++) d[i] = src[(i * 3 + key) % src.length];
  for (let i = period; i < n; i++) d[i] = (d[i - period] + d[i - period + 1]) * 0.5 * DAMP;
  made.set(key, buf);
  return buf;
}

/** pluck(bus, freq, { peak, at, pan, wet }) */
export function pluck(bus, freq, { peak = 0.22, at = 0, pan = 0, wet = 0.5 } = {}) {
  const t = bus.ctx.currentTime + at;
  const s = bus.ctx.createBufferSource();
  s.buffer = string(bus, freq);
  s.connect(envelope(bus, t, peak, 0.003, 1.5, { pan, wet }));
  s.start(t);
  s.stop(t + SECONDS - 0.05);
}

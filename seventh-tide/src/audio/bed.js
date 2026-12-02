// A bed: looped noise through a filter whose level and colour follow the weather.
/** createBed(bus, { type, freq, q }) -> { set(level, freq) } */
export function createBed(bus, { type = 'lowpass', freq = 500, q = 0.6 }) {
  const s = bus.ctx.createBufferSource();
  s.buffer = bus.noise;
  s.loop = true;
  const f = bus.ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = bus.ctx.createGain();
  g.gain.value = 0;
  s.connect(f).connect(g).connect(bus.out);
  s.start();
  return {
    set(level, fr = freq) {
      const t = bus.ctx.currentTime;
      g.gain.setTargetAtTime(level, t, 0.6);
      f.frequency.setTargetAtTime(fr, t, 0.8);
    },
  };
}

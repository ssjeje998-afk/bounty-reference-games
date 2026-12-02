// A gain that rises and falls once.
/** envelope(bus, at, peak, attack, release, { pan, wet }) -> a GainNode wired to the desk */
export function envelope(bus, at, peak, attack, release, { pan = 0, wet = 0 } = {}) {
  const g = bus.ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + release);
  const p = bus.ctx.createStereoPanner();
  p.pan.value = Math.max(-1, Math.min(1, pan));
  g.connect(p).connect(bus.out);
  if (wet > 0) {
    const s = bus.ctx.createGain();
    s.gain.value = wet;
    p.connect(s).connect(bus.wet);
  }
  return g;
}

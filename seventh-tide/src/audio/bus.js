// The mixing desk: one context, a master fader, a limiter, and a short echo the calls are sent through.
/** createBus() -> { ctx, out, wet, master, noise } */
export function createBus() {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0.7;
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -10;
  limit.ratio.value = 8;
  master.connect(limit).connect(ctx.destination);
  const out = ctx.createGain();
  out.connect(master);
  const wet = ctx.createGain();
  const delay = ctx.createDelay(1);
  const back = ctx.createGain();
  const dull = ctx.createBiquadFilter();
  delay.delayTime.value = 0.31;
  back.gain.value = 0.36;
  dull.frequency.value = 1500;
  wet.gain.value = 0.5;
  wet.connect(delay).connect(dull).connect(back).connect(delay);
  dull.connect(master);
  return { ctx, out, wet, master, noise: noiseBuffer(ctx) };
}

/** Four seconds of noise every bed and hit is filtered from. */
function noiseBuffer(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let a = 22222;
  for (let i = 0; i < d.length; i++) {
    a = (Math.imul(a, 16807) >>> 0) % 2147483647;
    d[i] = (a / 2147483647) * 2 - 1;
  }
  return buf;
}

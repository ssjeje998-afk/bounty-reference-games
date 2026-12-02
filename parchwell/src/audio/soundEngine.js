export function createSoundEngine() {
  return {
    ctx: null,
    master: null,
    sfxBus: null,
    ambienceBus: null,
    noiseBuffer: null,
    muted: false,
    unlocked: false,
    noiseSeed: 0x51a3c9,
  };
}

export function unlockAudio(engine) {
  if (!engine) return false;
  if (typeof window === 'undefined') return false;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return false;
  if (!engine.ctx) {
    try {
      const ctx = new AudioCtx();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 4;
      const master = ctx.createGain();
      master.gain.value = engine.muted ? 0 : 0.72;
      const sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.85;
      const ambienceBus = ctx.createGain();
      ambienceBus.gain.value = 0.38;
      sfxBus.connect(comp);
      ambienceBus.connect(comp);
      comp.connect(master);
      master.connect(ctx.destination);
      engine.ctx = ctx;
      engine.master = master;
      engine.sfxBus = sfxBus;
      engine.ambienceBus = ambienceBus;
      engine.noiseBuffer = createNoiseBuffer(engine, 1.5);
    } catch {
      return false;
    }
  }
  if (engine.ctx.state === 'suspended') {
    engine.ctx.resume().catch(() => {});
  }
  engine.unlocked = true;
  return true;
}

export function setAudioMuted(engine, muted) {
  if (!engine) return;
  engine.muted = Boolean(muted);
  if (engine.master && engine.ctx) {
    engine.master.gain.setTargetAtTime(engine.muted ? 0 : 0.72, engine.ctx.currentTime, 0.03);
  }
}

export function createNoiseBuffer(engine, durationSec = 1.0) {
  if (!engine?.ctx) return null;
  const rate = engine.ctx.sampleRate || 44100;
  const len = Math.max(1024, Math.floor(rate * durationSec));
  const buffer = engine.ctx.createBuffer(1, len, rate);
  const data = buffer.getChannelData(0);
  let state = (engine.noiseSeed >>> 0) || 1337;
  for (let i = 0; i < len; i++) {
    state = (state * 1664525 + 1013904223) >>> 0;
    data[i] = (state / 0x7fffffff) - 1.0;
  }
  engine.noiseSeed = state;
  return buffer;
}

export function getAudioTime(engine) {
  return engine?.ctx ? engine.ctx.currentTime : 0;
}

export function playTone(engine, opts = {}) {
  if (!engine?.ctx || !engine.sfxBus || engine.muted) return;
  const {
    type = 'triangle',
    freq = 440,
    endFreq = freq,
    duration = 0.16,
    gain = 0.2,
    delay = 0,
  } = opts;
  const now = engine.ctx.currentTime + delay;
  const osc = engine.ctx.createOscillator();
  const amp = engine.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freq), now);
  if (endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(amp);
  amp.connect(engine.sfxBus);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

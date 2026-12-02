import { playTone } from './soundEngine.js';

export function playSteamVent(engine) {
  if (!engine?.ctx || !engine.sfxBus || engine.muted) return;
  const ctx = engine.ctx;
  const now = ctx.currentTime;
  if (engine.noiseBuffer) {
    const src = ctx.createBufferSource();
    src.buffer = engine.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.exponentialRampToValueAtTime(3200, now + 0.35);
    bp.frequency.exponentialRampToValueAtTime(750, now + 1.1);
    bp.Q.value = 1.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.45, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(engine.sfxBus);
    src.start(now);
    src.stop(now + 1.2);
  }
  playTone(engine, { type: 'sawtooth', freq: 165, endFreq: 72, duration: 0.42, gain: 0.22 });
}

export function playArmorShatter(engine) {
  if (!engine?.ctx || engine.muted) return;
  const freqs = [920, 1280, 1740, 2190];
  freqs.forEach((f, idx) => {
    playTone(engine, {
      type: 'triangle',
      freq: f,
      endFreq: f * 0.55,
      duration: 0.14,
      gain: 0.16,
      delay: idx * 0.025,
    });
  });
}

export function playFlaskDrink(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'sine', freq: 290, endFreq: 420, duration: 0.12, gain: 0.18, delay: 0 });
  playTone(engine, { type: 'sine', freq: 380, endFreq: 540, duration: 0.13, gain: 0.16, delay: 0.09 });
  playTone(engine, { type: 'sine', freq: 520, endFreq: 680, duration: 0.16, gain: 0.14, delay: 0.18 });
}

export function playDewChime(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'sine', freq: 660, endFreq: 660, duration: 0.28, gain: 0.14, delay: 0 });
  playTone(engine, { type: 'sine', freq: 880, endFreq: 880, duration: 0.34, gain: 0.12, delay: 0.08 });
  playTone(engine, { type: 'sine', freq: 1175, endFreq: 1175, duration: 0.42, gain: 0.1, delay: 0.16 });
}

export function playWellRefillSplash(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'sine', freq: 240, endFreq: 490, duration: 0.15, gain: 0.14, delay: 0 });
  playTone(engine, { type: 'sine', freq: 360, endFreq: 640, duration: 0.18, gain: 0.11, delay: 0.07 });
}

export function playSteamHissTick(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'triangle', freq: 780, endFreq: 520, duration: 0.09, gain: 0.09 });
}

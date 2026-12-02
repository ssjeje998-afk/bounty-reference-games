import { playTone } from './soundEngine.js';

export function playLanceStrike(engine, isCrit = false) {
  if (!engine?.ctx || engine.muted) return;
  if (isCrit) {
    playTone(engine, { type: 'sawtooth', freq: 260, endFreq: 95, duration: 0.18, gain: 0.28 });
    playTone(engine, { type: 'triangle', freq: 720, endFreq: 1080, duration: 0.14, gain: 0.22, delay: 0.03 });
  } else {
    playTone(engine, { type: 'triangle', freq: 210, endFreq: 85, duration: 0.13, gain: 0.22 });
  }
}

export function playPlayerHurt(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'sawtooth', freq: 140, endFreq: 58, duration: 0.22, gain: 0.26 });
  playTone(engine, { type: 'square', freq: 98, endFreq: 46, duration: 0.18, gain: 0.14, delay: 0.04 });
}

export function playDodgeWhoosh(engine) {
  if (!engine?.ctx || !engine.sfxBus || engine.muted) return;
  if (engine.noiseBuffer) {
    const ctx = engine.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = engine.noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1600, now);
    lp.frequency.exponentialRampToValueAtTime(320, now + 0.22);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(lp);
    lp.connect(gain);
    gain.connect(engine.sfxBus);
    src.start(now);
    src.stop(now + 0.24);
  } else {
    playTone(engine, { type: 'sine', freq: 340, endFreq: 140, duration: 0.16, gain: 0.14 });
  }
}

export function playBossRoar(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'sawtooth', freq: 92, endFreq: 44, duration: 0.65, gain: 0.3 });
  playTone(engine, { type: 'triangle', freq: 138, endFreq: 66, duration: 0.55, gain: 0.22, delay: 0.08 });
}

export function playGatherHit(engine, material = 'stone') {
  if (!engine?.ctx || engine.muted) return;
  const baseFreq = material === 'sunglass' ? 880 : material === 'reeds' ? 310 : 540;
  playTone(engine, { type: 'triangle', freq: baseFreq, endFreq: baseFreq * 0.68, duration: 0.11, gain: 0.18 });
}

export function playStructureHit(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'square', freq: 155, endFreq: 80, duration: 0.14, gain: 0.15 });
  playTone(engine, { type: 'triangle', freq: 240, endFreq: 130, duration: 0.1, gain: 0.12, delay: 0.02 });
}

export function playKillConfirm(engine, isBoss = false) {
  if (!engine?.ctx || engine.muted) return;
  if (isBoss) {
    playTone(engine, { type: 'triangle', freq: 330, endFreq: 660, duration: 0.24, gain: 0.22 });
    playTone(engine, { type: 'sine', freq: 660, endFreq: 990, duration: 0.34, gain: 0.2, delay: 0.1 });
  } else {
    playTone(engine, { type: 'triangle', freq: 420, endFreq: 630, duration: 0.14, gain: 0.16 });
  }
}

import { playTone } from './soundEngine.js';

export function playCraftSuccess(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'triangle', freq: 440, endFreq: 440, duration: 0.12, gain: 0.16, delay: 0 });
  playTone(engine, { type: 'triangle', freq: 554, endFreq: 554, duration: 0.14, gain: 0.16, delay: 0.07 });
  playTone(engine, { type: 'sine', freq: 659, endFreq: 659, duration: 0.22, gain: 0.18, delay: 0.14 });
}

export function playBuildPlace(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'triangle', freq: 185, endFreq: 110, duration: 0.15, gain: 0.24, delay: 0 });
  playTone(engine, { type: 'sine', freq: 495, endFreq: 590, duration: 0.16, gain: 0.14, delay: 0.06 });
}

export function playDawnFanfare(engine) {
  if (!engine?.ctx || engine.muted) return;
  const notes = [392, 493.88, 587.33, 783.99];
  notes.forEach((freq, i) => {
    playTone(engine, {
      type: 'triangle',
      freq,
      endFreq: freq,
      duration: 0.28 + i * 0.05,
      gain: 0.16,
      delay: i * 0.1,
    });
  });
}

export function playUiClick(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'sine', freq: 620, endFreq: 480, duration: 0.06, gain: 0.11 });
}

export function playAlertPing(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'square', freq: 520, endFreq: 680, duration: 0.1, gain: 0.12, delay: 0 });
  playTone(engine, { type: 'square', freq: 680, endFreq: 520, duration: 0.12, gain: 0.12, delay: 0.12 });
}

export function playVictoryChord(engine) {
  if (!engine?.ctx || engine.muted) return;
  const triad = [523.25, 659.25, 783.99, 1046.5];
  triad.forEach((freq, idx) => {
    playTone(engine, {
      type: 'triangle',
      freq,
      endFreq: freq,
      duration: 0.48,
      gain: 0.15,
      delay: idx * 0.08,
    });
  });
}

export function playDefeatChord(engine) {
  if (!engine?.ctx || engine.muted) return;
  const tones = [220, 196, 164.81, 130.81];
  tones.forEach((freq, idx) => {
    playTone(engine, {
      type: 'sawtooth',
      freq,
      endFreq: freq * 0.92,
      duration: 0.36,
      gain: 0.13,
      delay: idx * 0.12,
    });
  });
}

export function playButtonHover(engine) {
  if (!engine?.ctx || engine.muted) return;
  playTone(engine, { type: 'sine', freq: 740, endFreq: 780, duration: 0.04, gain: 0.06 });
}

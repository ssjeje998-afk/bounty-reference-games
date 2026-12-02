export function createDesertAmbience() {
  return {
    running: false,
    windSource: null,
    windFilter: null,
    windGain: null,
    oasisOsc: null,
    oasisGain: null,
  };
}

export function startDesertAmbience(engine, state) {
  if (!engine?.ctx || !engine.ambienceBus || !engine.noiseBuffer || !state) return false;
  if (state.running) return true;
  try {
    const ctx = engine.ctx;
    const windSource = ctx.createBufferSource();
    windSource.buffer = engine.noiseBuffer;
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 1.4;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.09;

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(engine.ambienceBus);
    windSource.start();

    const oasisOsc = ctx.createOscillator();
    oasisOsc.type = 'sine';
    oasisOsc.frequency.value = 110;
    const oasisGain = ctx.createGain();
    oasisGain.gain.value = 0.025;
    oasisOsc.connect(oasisGain);
    oasisGain.connect(engine.ambienceBus);
    oasisOsc.start();

    state.windSource = windSource;
    state.windFilter = windFilter;
    state.windGain = windGain;
    state.oasisOsc = oasisOsc;
    state.oasisGain = oasisGain;
    state.running = true;
    return true;
  } catch {
    return false;
  }
}

export function updateDesertAmbience(engine, state, weather, wellLevel = 60) {
  if (!engine?.ctx || !state?.running) return;
  const now = engine.ctx.currentTime;
  const windStrength = weather?.windStrength ?? 0.25;
  const targetFreq = 260 + windStrength * 640;
  const targetGain = 0.06 + windStrength * 0.22;
  state.windFilter.frequency.setTargetAtTime(targetFreq, now, 0.25);
  state.windGain.gain.setTargetAtTime(targetGain, now, 0.25);
  const oasisScale = Math.max(0.005, (wellLevel / 100) * 0.045);
  state.oasisGain.gain.setTargetAtTime(oasisScale, now, 0.4);
}

export function stopDesertAmbience(state) {
  if (!state?.running) return;
  try {
    state.windSource?.stop();
    state.oasisOsc?.stop();
  } catch {
    // Ignore already stopped audio nodes
  }
  state.running = false;
  state.windSource = null;
  state.oasisOsc = null;
}

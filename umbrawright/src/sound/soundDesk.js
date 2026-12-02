// The sound desk: starts WebAudio on the first key press, keeps the fire and weather beds running from the
// world's state, and plays a short voice for every event the rules queued this step (chop, pickup, hit, call).
import { creatureCall, tone } from './creatureCallsByKind.js';
import { startFireVoice } from './fireCrackleThinsWithFuel.js';
import { startWeatherBeds } from './windAndRainBeds.js';

export function createSoundDesk() {
  let audio = null;
  let master = null;
  let fire = null;
  let beds = null;
  let muted = false;
  return {
    wake() {
      if (audio) return;
      const Audio = window.AudioContext ?? window.webkitAudioContext;
      if (!Audio) return;
      audio = new Audio();
      master = audio.createGain();
      master.gain.value = 0.8;
      master.connect(audio.destination);
      fire = startFireVoice(audio, master);
      beds = startWeatherBeds(audio, master);
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.8;
      return muted;
    },
    /** Plays everything queued in world.sounds and empties the queue. */
    play(world, dt) {
      const queued = world.sounds;
      world.sounds = [];
      if (!audio || muted) return;
      fire.step(world, dt);
      beds.step(world);
      for (const name of queued.slice(0, 6)) {
        if (name.startsWith('call-')) creatureCall(audio, master, name.slice(5));
        else if (name.startsWith('far-')) creatureCall(audio, master, name.slice(4), true);
        else if (name.startsWith('die-')) tone(audio, master, 'sawtooth', 300, 40, 0.5, 0.15);
        else if (VOICES[name]) VOICES[name](audio, master);
      }
    },
  };
}

const VOICES = {
  chop: (a, o) => { tone(a, o, 'square', 180, 70, 0.08, 0.2); tone(a, o, 'triangle', 900, 300, 0.04, 0.1); },
  fall: (a, o) => tone(a, o, 'sawtooth', 120, 35, 0.6, 0.2),
  pick: (a, o) => tone(a, o, 'triangle', 660, 990, 0.09, 0.14),
  knock: (a, o) => tone(a, o, 'square', 1300, 700, 0.05, 0.14),
  splash: (a, o) => tone(a, o, 'sine', 500, 150, 0.2, 0.12),
  craft: (a, o) => { tone(a, o, 'triangle', 520, 780, 0.1, 0.14); tone(a, o, 'triangle', 780, 1040, 0.12, 0.14, 0.1); },
  build: (a, o) => { tone(a, o, 'square', 140, 80, 0.1, 0.2); tone(a, o, 'square', 160, 90, 0.1, 0.2, 0.14); },
  feed: (a, o) => tone(a, o, 'sawtooth', 200, 600, 0.35, 0.1),
  light: (a, o) => tone(a, o, 'sawtooth', 150, 900, 0.5, 0.12),
  snuff: (a, o) => tone(a, o, 'sine', 400, 60, 0.7, 0.16),
  sizzle: (a, o) => tone(a, o, 'square', 3000, 2400, 0.3, 0.04),
  eat: (a, o) => { tone(a, o, 'triangle', 300, 220, 0.07, 0.14); tone(a, o, 'triangle', 320, 230, 0.07, 0.14, 0.12); },
  thrust: (a, o) => tone(a, o, 'sawtooth', 900, 200, 0.1, 0.1),
  shove: (a, o) => tone(a, o, 'sine', 200, 100, 0.1, 0.12),
  hit: (a, o) => tone(a, o, 'square', 240, 60, 0.12, 0.2),
  hurt: (a, o) => { tone(a, o, 'sawtooth', 220, 70, 0.3, 0.26); tone(a, o, 'square', 110, 50, 0.3, 0.2); },
  ram: (a, o) => tone(a, o, 'square', 90, 40, 0.25, 0.28),
  steal: (a, o) => tone(a, o, 'triangle', 1200, 600, 0.15, 0.1),
  snap: (a, o) => tone(a, o, 'square', 2000, 400, 0.06, 0.16),
  tick: (a, o) => tone(a, o, 'triangle', 880, 880, 0.03, 0.06),
  no: (a, o) => tone(a, o, 'square', 160, 120, 0.12, 0.08),
  nightfall: (a, o) => { tone(a, o, 'sine', 220, 110, 1.4, 0.16); tone(a, o, 'sine', 165, 82, 1.6, 0.14, 0.2); },
  dawn: (a, o) => { tone(a, o, 'sine', 330, 440, 0.5, 0.12); tone(a, o, 'sine', 440, 660, 0.7, 0.12, 0.35); },
  death: (a, o) => tone(a, o, 'sawtooth', 200, 30, 1.6, 0.25),
};

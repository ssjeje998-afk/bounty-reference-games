// What every mind shares: changing mode, and telegraphing a blow before it falls.
import { push } from '../run/events.js';

/** Enter a mode. */
export function setMode(c, mode) {
  c.mode = mode;
  c.modeT = 0;
}

/** Begin a telegraph: { shape, x, z, r, yaw, arc, dur, beat } (beat 2 is the second of a pair). The strike follows when it runs out. */
export function startTell(run, c, tell) {
  c.tell = { shape: tell.shape, x: tell.x, z: tell.z, r: tell.r, yaw: tell.yaw, arc: tell.arc, t: 0, dur: tell.dur, beat: tell.beat || 1 };
  c.yaw = tell.yaw;
  setMode(c, 'tell');
  push(run, { type: 'tell', kind: c.kind, id: c.id, x: tell.x, z: tell.z });
}

/** Advance a telegraph. Returns true while the creature is telegraphing. */
export function stepTell(c, dt) {
  if (c.mode !== 'tell' || !c.tell) return false;
  c.tell.t += dt;
  if (c.tell.t < c.tell.dur) return true;
  c.last = { ...c.tell };
  c.tell = null;
  setMode(c, 'strike');
  return false;
}

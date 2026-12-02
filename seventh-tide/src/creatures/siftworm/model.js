// The siftworm: nothing but bubbles until it bursts out of soft mud mouth first.
import * as THREE from 'three';
import { joint, bone } from '../shared/joint.js';
import { chase, smooth, easeOut } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { flasher } from '../shared/flash.js';
import { ringParts, LENGTH } from './rings.js';
import { petalParts } from './petal.js';
import { moundParts, bubbleParts } from './mound.js';

const UNDER = -3.3;

/** buildSiftworm() -> { root, height, update(c, dt, time, env) } */
export function buildSiftworm() {
  const root = new THREE.Group();
  const mound = bone(root, moundParts());
  const bubbles = bone(root, bubbleParts());
  const rise = joint(root, [0, UNDER, 0]);
  const spine = [];
  let at = rise;
  for (let i = 0; i < 5; i++) {
    const b = bone(at, ringParts(i), [0, i ? LENGTH : 0, 0]);
    spine.push(b);
    at = b;
  }
  const mouth = joint(at, [0, LENGTH, 0]);
  const petals = [0, 1, 2, 3].map((i) => {
    const turn = joint(mouth);
    turn.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
    return bone(turn, petalParts(), [0, 0, 0.16]);
  });
  const flash = flasher(root);
  let y = UNDER;
  let bloom = 0;
  let swell = 0;

  function update(c, dt, time) {
    const mode = c.mode || 'lurk';
    const k = windup(c);
    const t = c.modeT || 0;
    const up = { strike: -0.42, recover: -0.8, stagger: -0.6, dead: -1.1, flee: UNDER }[mode] ?? UNDER;
    y = chase(y, up, mode === 'strike' ? 18 : mode === 'recover' ? 2.5 : 4, dt);
    rise.position.y = y;
    const open = mode === 'strike' ? (t < 0.3 ? 1.25 : 0.25) : mode === 'recover' ? 0.75 : mode === 'stagger' ? 1.4 : mode === 'dead' ? 1.5 : 0.08;
    bloom = chase(bloom, open, 14, dt);
    petals.forEach((p, i) => { p.rotation.x = bloom + Math.sin(time * 5 + i * 1.7) * 0.05; });
    spine.forEach((b, i) => {
      const sway = Math.sin(time * 2.4 - i * 0.8) * 0.1;
      const lean = mode === 'strike' ? easeOut(t / 0.25) * 0.14 : mode === 'recover' ? 0.16 : mode === 'stagger' ? -0.2 : mode === 'dead' ? 0.32 * smooth(t) : 0;
      b.rotation.x = lean + sway * 0.5;
      b.rotation.z = sway;
    });
    const stir = mode === 'lurk' || mode === 'idle' ? 0.42 : mode === 'tell' ? 0.5 + 0.6 * k : y > -2 ? 1.0 : 0.3;
    swell = chase(swell, stir, 8, dt);
    mound.scale.set(0.8 + swell * 0.3, swell, 0.8 + swell * 0.3);
    bubbles.visible = y < -1.2;
    bubbles.scale.setScalar(0.7 + swell * 0.55 + Math.sin(time * 9) * (mode === 'tell' ? 0.08 : 0.03));
    bubbles.rotation.y = time * 0.4;
    rise.visible = y > UNDER + 0.3;
    flash((c.flash || 0) > 0);
  }
  return { root, height: 2.5, update };
}

// The tidebell: a bell jelly that drifts in with the flood, soft as a lamp until it swells.
import * as THREE from 'three';
import { bone, joint } from '../shared/joint.js';
import { chase, smooth, easeOut } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { flasher } from '../shared/flash.js';
import { bellParts, litParts, heartParts, strandParts, frillParts } from './parts.js';
import { INK } from './inks.js';

/** buildTidebell() -> { root, height, update(c, dt, time, env) } ; y = 0 is the water line */
export function buildTidebell() {
  const root = new THREE.Group();
  const float = joint(root);
  const bell = bone(float, bellParts(), [0, 0, 0], { glow: '#7a2f8a', glowPower: 0.32, side: THREE.DoubleSide });
  const rim = bone(bell, litParts(), [0, 0, 0], { glow: INK.glow, glowPower: 0.95 });
  bone(bell, heartParts(), [0, 0, 0], { glow: INK.glow, glowPower: 0.8 });
  const strands = [0, 1, 2, 3].map((q) => bone(float, strandParts(q), [0, -0.05, 0], { glow: INK.glow, glowPower: 0.3 }));
  const frill = bone(float, frillParts(), [0, -0.05, 0], { side: THREE.DoubleSide });
  const heart = joint(float, [0, 0.3, 0]);
  root.userData.eyes = [heart];
  root.userData.lure = INK.glow;
  const flash = flasher(root);
  let swell = 0;
  let rise = 0;

  function update(c, dt, time) {
    const mode = c.mode || 'lurk';
    const t = time + (c.id || 0) * 1.9;
    const k = windup(c);
    const strike = mode === 'strike' ? Math.sin(easeOut((c.modeT || 0) / 0.42) * Math.PI) : 0;
    swell = chase(swell, mode === 'tell' ? smooth(k) : mode === 'strike' ? 1 : mode === 'stagger' ? -0.35 : 0, mode === 'strike' ? 14 : 6, dt);
    rise = chase(rise, mode === 'flee' ? -1.5 : mode === 'dead' ? -0.25 : mode === 'tell' ? 0.34 + 0.4 * k : mode === 'strike' ? 0.85 : mode === 'lurk' ? 0.1 : 0.32, 5, dt);
    const beat = Math.sin(t * (2.1 + swell * 5));
    const open = 1 + beat * 0.07 + swell * 0.32 + strike * 0.4;
    float.position.y = rise + Math.sin(t * 1.05) * 0.06 + Math.max(0, -beat) * 0.05;
    float.rotation.z = Math.sin(t * 0.6) * 0.09 + (mode === 'dead' ? 0.5 : 0);
    float.rotation.x = Math.sin(t * 0.47) * 0.08;
    bell.scale.set(open, (1 - beat * 0.08) * (1 + swell * 0.22 - strike * 0.5), open);
    rim.scale.set(1, 1 + swell * 1.3, 1);
    heart.scale.setScalar(mode === 'dead' ? 0.01 : 0.62 + beat * 0.06 + swell * 0.6 + strike * 0.4);
    strands.forEach((s, i) => {
      s.rotation.x = Math.sin(t * 1.1 + i * 1.6) * 0.16 - strike * 0.3;
      s.rotation.z = Math.cos(t * 0.9 + i * 1.6) * 0.16 + Math.sin(i * 1.571 + 0.8) * strike * 0.35;
      s.scale.set(1 + swell * 0.3 + strike * 0.45, 1 + swell * 0.2, 1 + swell * 0.3 + strike * 0.45);
    });
    frill.rotation.y = Math.sin(t * 0.5) * 0.3;
    flash((c.flash || 0) > 0);
  }
  return { root, height: 0.8, update };
}

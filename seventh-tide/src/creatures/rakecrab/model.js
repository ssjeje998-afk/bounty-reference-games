// The rakecrab: a cart-sized crab that rakes and hammers at whatever you have built.
import * as THREE from 'three';
import { bone } from '../shared/joint.js';
import { chase, smooth, easeOut } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { pace } from '../shared/pace.js';
import { flasher } from '../shared/flash.js';
import { plateParts } from './plate.js';
import { HIP, limbParts } from './limbs.js';
import { armParts, combParts, hammerParts, WRIST } from './claws.js';
import { eyeParts } from './eyes.js';

const LEGS = [[-0.42, -0.5], [0, 0.0], [0.42, 0.42]];
// The plate is carried low, its belly a hand off the mud.
const LOW = -0.18;

/** The dark it makes on the ground it stands on, whatever way the sun is. */
function footShade() {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: '#231a2c', transparent: true, opacity: 0.42, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.scale.set(1.75, 1.15, 1);
  m.position.y = 0.035;
  return m;
}

/** buildRakecrab() -> { root, height, update(c, dt, time, env) } */
export function buildRakecrab() {
  const root = new THREE.Group();
  const body = bone(root, plateParts(), [0, LOW, 0]);
  const eyes = bone(body, eyeParts(), [0, 0.72, 0.72]);
  const legs = [];
  for (const s of [1, -1]) LEGS.forEach(([z, splay], i) => {
    const g = bone(root, limbParts(s), [s * 0.86, HIP, z]);
    legs.push({ g, s, splay, i });
  });
  const arms = [1, -1].map((s) => {
    const arm = bone(body, armParts(s, s > 0 ? 0.17 : 0.21), [s * 0.78, 0.56, 0.5]);
    const claw = bone(arm, s > 0 ? combParts() : hammerParts(), [s * WRIST[0], WRIST[1], WRIST[2]]);
    return { arm, claw, s };
  });
  const speedOf = pace();
  const flash = flasher(root);
  // Added after the flasher has taken its list: the ground does not flash when the crab is hit.
  root.add(footShade());
  let step = 0;
  let rear = 0;
  let comb = 0;
  let hammer = 0;

  function update(c, dt, time) {
    const v = speedOf(c, dt);
    const mode = c.mode || 'idle';
    const k = windup(c);
    step += dt * (2 + v * 3.2) * (v > 0.05 || mode === 'dig' ? 1 : 0);
    const raise = mode === 'tell' ? smooth(k) : mode === 'stagger' ? 0.9 : 0;
    const slam = mode === 'strike' ? easeOut((c.modeT || 0) / 0.12) : 0;
    const dig = mode === 'dig' ? Math.sin(time * 5) : 0;
    rear = chase(rear, mode === 'strike' ? 0.18 : raise * -0.3, mode === 'strike' ? 22 : 8, dt);
    comb = chase(comb, slam ? 1.15 : raise * -0.55 + (dig ? 0.45 + dig * 0.5 : 0), slam ? 26 : 9, dt);
    hammer = chase(hammer, slam ? 0.9 : raise * -0.8 + (dig ? 0.3 - dig * 0.5 : 0), slam ? 26 : 9, dt);
    body.position.y = LOW + raise * 0.12 + Math.sin(step * 2) * 0.025 - (mode === 'dead' ? smooth((c.modeT || 0) / 0.8) * 0.28 : 0);
    body.rotation.x = rear;
    body.rotation.z = Math.sin(step) * 0.03 + (mode === 'dead' ? smooth((c.modeT || 0) / 0.8) * 0.5 : 0);
    eyes.rotation.x = Math.sin(time * 1.7) * 0.08;
    eyes.rotation.z = Math.sin(time * 1.1) * 0.06;
    for (const l of legs) {
      const p = step + l.i * 2.1 + (l.s > 0 ? 0 : Math.PI);
      const limp = mode === 'dead' ? 0.5 : 0;
      l.g.rotation.y = -l.s * l.splay + Math.sin(p) * 0.16;
      l.g.rotation.z = l.s * (Math.max(0, Math.cos(p)) * 0.2 * Math.min(1, v + (dig ? 0.3 : 0)) + limp);
    }
    for (const a of arms) {
      const bend = a.s > 0 ? comb : hammer;
      a.arm.rotation.x = bend * 0.7;
      a.arm.rotation.y = a.s * -0.15 + Math.sin(time * 1.2 + a.s) * 0.04;
      a.claw.rotation.x = bend * 0.6 + Math.sin(time * 1.5 + a.s) * 0.04;
      a.claw.rotation.z = a.s * 0.12;
    }
    flash((c.flash || 0) > 0);
  }
  return { root, height: 1.9, update };
}

// One hand's body: built and dressed once, then set to its pose, its tool and its place every frame.
import * as THREE from 'three';
import { buildSling } from '../ansa/toolsLate.js';
import { buildCask } from './cask.js';
import { dressCorrie } from './corrie.js';
import { dressDunn } from './dunn.js';
import { dressIsk } from './isk.js';
import { buildFrame } from './frame.js';
import { PEOPLE } from './people.js';
import { handJoints, haste, LOOSE } from './pose.js';
import { buildHaulNet, buildMallet } from './tools.js';

const DRESS = { corrie: dressCorrie, isk: dressIsk, dunn: dressDunn };
// The poses in which an empty hand still carries its own tool.
const CARRIES = new Set(['idle', 'walk', 'tend']);
// A guard winds up while the last of its rest runs out.
const WINDUP = 0.5;
// Dunn's net is out on the water until its long rest has run down this far.
const NET_BACK = 8;

/** { pose, t } as it is shown: where the state decides, or a guard is about to throw, that comes before h.pose. */
function shown(h) {
  if (h.state === 'down') return { pose: 'down', t: h.poseT || 0 };
  if (h.state === 'aboard') return { pose: 'sit', t: h.poseT || 0 };
  const near = h.state === 'home' && h.post === 'guard' && h.pose === 'idle' && h.cool > 0 && h.cool < WINDUP;
  return near ? { pose: 'ready', t: WINDUP - h.cool } : { pose: h.pose || 'idle', t: h.poseT || 0 };
}

/** buildBody(id) -> { group, wick, update(hand, at, dt, time) } */
export function buildBody(id) {
  const person = PEOPLE[id] || PEOPLE.corrie;
  const { root, joints: J } = buildFrame(person);
  const { own, net, sway } = (DRESS[id] || dressCorrie)(J, person);
  const whirl = new THREE.Group();
  whirl.add(buildSling());
  const mallet = buildMallet();
  const haul = buildHaulNet();
  J.armR.userData.grip.add(whirl, mallet);
  J.upper.add(haul);
  const cask = buildCask();
  const group = new THREE.Group();
  group.add(root, cask);
  let soft = null;

  function tools(h, pose, t) {
    const netman = id === 'dunn' && h.post === 'guard';
    const slings = !netman && (pose === 'sling' || pose === 'ready');
    whirl.visible = slings || (id === 'isk' && CARRIES.has(pose));
    // Carried, the sling hangs from the fist whatever the grip's tilt; slung, it turns about the grip.
    whirl.rotation.set(slings ? 0 : -soft.aim, 0, slings && (pose === 'ready' || t < LOOSE) ? soft.spin : 0);
    mallet.visible = pose === 'mend';
    haul.visible = pose === 'haul';
    if (own.pole) {
      own.pole.visible = CARRIES.has(pose);
      own.pole.userData.lit(h.state === 'home' && h.post === 'light');
    }
    if (net) net.visible = !(netman && h.state === 'home' && (h.cool > NET_BACK || (pose === 'sling' && t >= LOOSE)));
  }

  function update(h, at, dt, time) {
    const { pose, t } = shown(h);
    const want = handJoints(pose, t);
    const k = soft ? Math.min(1, dt * haste(pose)) : 1;
    const turn = soft ? Math.min(1, dt * 10) : 1;
    soft = soft || { ...want };
    for (const n of Object.keys(want)) soft[n] += (want[n] - soft[n]) * k;
    soft.spin = want.spin;
    const off = Math.atan2(Math.sin(at.yaw - root.rotation.y), Math.cos(at.yaw - root.rotation.y));
    root.position.set(at.x, at.y, at.z);
    root.rotation.y += off * turn;
    J.hips.position.set(0, -soft.drop, soft.push);
    J.hips.rotation.z = soft.roll;
    J.legL.rotation.x = soft.hipL;
    J.legR.rotation.x = soft.hipR;
    J.legL.userData.knee.rotation.x = soft.kneeL;
    J.legR.userData.knee.rotation.x = soft.kneeR;
    J.spine.rotation.set(soft.lean, soft.twist, 0);
    J.armL.rotation.set(soft.shL, 0, soft.shLz);
    J.armR.rotation.set(soft.shR, 0, soft.shRz);
    J.armL.userData.elbow.rotation.x = soft.elL;
    J.armR.userData.elbow.rotation.x = soft.elR;
    J.armR.userData.grip.rotation.x = soft.aim - soft.shR - soft.elR - soft.lean;
    J.head.rotation.x = soft.head - soft.lean * 0.5;
    sway(time + h.x, pose === 'walk' ? 1 : 0);
    tools(h, pose, t);
    cask.visible = at.cask !== null;
    if (!cask.visible) return;
    cask.position.set(at.x, at.cask, at.z);
    cask.rotation.set(0, at.yaw, at.wet ? Math.sin(time * 1.5 + h.x) * 0.03 : 0.02);
    cask.userData.flap(time);
  }
  return { group, wick: own.pole ? own.pole.userData.wick : null, update };
}

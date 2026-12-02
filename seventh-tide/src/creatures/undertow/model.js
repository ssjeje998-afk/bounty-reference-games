// The undertow: the thing that comes on the seventh night for the Hollin Light.
import * as THREE from 'three';
import { weld } from '../../render/print/weld.js';
import { joint, bone } from '../shared/joint.js';
import { chase, clamp } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { flasher } from '../shared/flash.js';
import { armourParts, backParts, riggingParts, woundParts } from './back.js';
import { EYES, HINGE, NAPE, eyeParts, headParts, jawParts, neckParts } from './face.js';
import { ELBOW, SHOULDER, WRIST, clawParts, lowerParts, upperParts } from './rake.js';
import { BLOW, haste, hold } from './pose.js';
import { PHASES } from './phase.js';
import { INK } from './inks.js';

// The share of its strength at which the rules open its back: there its right-hand plates are off.
const OPEN = PHASES[PHASES.length - 1].from;
// What a wind-up may turn into when its blow falls; a reel is not one of them.
const STRUCK = new Set(['strike', 'recover', 'stalk', 'circle', 'dig']);
const HOT = new THREE.Color(INK.eyeHot);
const AMBER = new THREE.Color(INK.eye);
const SPENT = new THREE.Color(INK.eyeSpent);
// Each halo stands just proud of the face, so that the eye itself covers its white heart and only the amber shows round it.
const PROUD = 0.28;

function buildArm(heave, s) {
  const upper = bone(heave, upperParts(s), [s * SHOULDER[0], SHOULDER[1], SHOULDER[2]]);
  const lower = bone(upper, lowerParts(s), [s * ELBOW[0], ELBOW[1], ELBOW[2]]);
  return { upper, lower, claw: bone(lower, clawParts(s), [s * WRIST[0], WRIST[1], WRIST[2]]), s };
}

/** The eyes' light: their own ink, and whatever halo has been hung on each of their joints. */
function lanterns(head) {
  const ink = new THREE.MeshBasicMaterial({ color: INK.eye, fog: false });
  const balls = new THREE.Mesh(weld(eyeParts()), ink);
  head.add(balls);
  const joints = EYES.map(([x, y, z]) => joint(head, [x, y, z + PROUD]));
  function shine(k) {
    if (k > 1) ink.color.lerpColors(AMBER, HOT, clamp((k - 1) * 1.1));
    else ink.color.lerpColors(SPENT, AMBER, clamp(k));
    for (const j of joints) for (const halo of j.children) {
      const u = halo.material && halo.material.uniforms;
      if (!u || !u.uK || !u.uSize) continue;
      u.uInk.value.set(INK.eye);
      u.uK.value = Math.min(1.5, 0.95 * k);
      u.uSize.value = 5.4 + Math.min(1.6, k) * 1.6;
    }
  }
  return { joints, shine };
}

/** The rules strike in one instant: this remembers which blow was drawn back, and for how long one has been swinging. */
function blows() {
  const b = { wind: { shape: 'cone', beat: 1 }, swung: { shape: 'cone', beat: 1 }, blowT: BLOW, lead: 0 };
  let last = 'lurk';
  let was = 0;
  function swing() {
    b.swung = b.wind;
    b.blowT = 0;
  }
  b.follow = (c, mode, dt) => {
    b.blowT += dt;
    if (last === 'tell' && STRUCK.has(mode)) swing();
    if (mode === 'tell' && c.tell) {
      const anew = last !== 'tell' || c.tell.t < was - 0.01;
      // A second beat is drawn back in the instant the first one falls.
      if (anew && last === 'tell') swing();
      if (anew && c.tell.beat !== 2) b.lead = 1 - b.lead;
      if (anew) b.wind = { shape: c.tell.shape || 'cone', beat: c.tell.beat || 1 };
      was = c.tell.t;
    }
    last = mode;
  };
  return b;
}

/** buildUndertow() -> { root, height, update(c, dt, time, env) } ; it rides at env.waterY, wherever the rules carry it */
export function buildUndertow() {
  const root = new THREE.Group();
  const heave = joint(root);
  const fore = bone(heave, backParts(0));
  const mid = bone(heave, [...backParts(1), ...riggingParts()]);
  const aft = bone(heave, backParts(2));
  const armour = [bone(fore, armourParts(0)), bone(mid, armourParts(1))];
  const wound = bone(heave, woundParts(), [0, 0, 0], { side: THREE.DoubleSide });
  const neck = bone(heave, neckParts(), [0, 2.2, 3.2]);
  const head = bone(neck, headParts(), NAPE);
  const jaw = bone(head, jawParts(), HINGE);
  const eyes = lanterns(head);
  root.userData.eyes = eyes.joints;
  root.userData.lure = INK.eye;
  const limbs = [buildArm(heave, 1), buildArm(heave, -1)];
  const flash = flasher(root);
  const blow = blows();
  let now = null;
  let shed = 0;

  function settle(want, rate, dt) {
    if (!now) now = { body: { ...want.body }, arms: want.arms.map((a) => ({ ...a })) };
    for (const n of Object.keys(want.body)) now.body[n] = chase(now.body[n], want.body[n], rate, dt);
    want.arms.forEach((a, i) => { for (const n of Object.keys(a)) now.arms[i][n] = chase(now.arms[i][n], a[n], rate, dt); });
  }

  /** Its plates go from the right side when its back is open, and fall away into the sea. */
  function strip(c, dt, first) {
    const off = c.max > 0 && c.hp <= c.max * OPEN;
    shed = !off ? 0 : first ? 1 : Math.min(1, shed + dt * 0.7);
    wound.visible = off;
    for (const a of armour) {
      a.visible = shed < 1;
      a.position.set(shed * 2.4, -shed * shed * 6, 0);
      a.rotation.z = -shed * 0.8;
    }
  }

  function update(c, dt, time, env = {}) {
    const mode = c.mode || 'lurk';
    strip(c, dt, !now);
    blow.follow(c, mode, dt);
    settle(hold({ ...blow, mode, k: windup(c), time }), haste(mode, blow.blowT), dt);
    const b = now.body;
    const float = env.waterY === undefined ? 0 : clamp(env.waterY - root.position.y, 0, 4);
    heave.position.y = float + b.rise + Math.sin(time * 0.7) * 0.16;
    heave.rotation.set(b.lean + Math.sin(time * 0.55) * 0.015, 0, Math.sin(time * 0.42) * 0.025);
    fore.rotation.x = Math.sin(time * 0.7 + 0.8) * 0.02;
    aft.rotation.x = Math.sin(time * 0.7 - 0.9) * 0.04;
    neck.rotation.set(b.neck + Math.sin(time * 0.8 + 1) * 0.02, b.turn * 0.45, 0);
    head.rotation.set(b.head, b.turn * 0.7, b.tilt);
    jaw.rotation.x = b.jaw;
    const gutter = mode === 'stagger' || mode === 'recover' ? 0.55 + 0.45 * Math.sin(time * 13) * Math.sin(time * 7.3) : 1 + Math.sin(time * 5) * 0.05;
    eyes.shine(mode === 'dead' ? 0 : b.glow * gutter);
    limbs.forEach((l, i) => {
      const a = now.arms[i];
      l.upper.rotation.set(a.lift, l.s * a.out, 0);
      l.lower.rotation.x = a.fore;
      l.claw.rotation.x = a.hand;
    });
    flash((c.flash || 0) > 0);
  }
  return { root, height: 9, update };
}

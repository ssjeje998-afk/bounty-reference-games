// Eight more bodies, as easy to tell apart as the first eight: the STOCKSTILL a grey standing stone with one
// ring eye; the SOOTHOUND a lean smoke-grey dog trailing soot; the TINDERGRUB a fat cream grub with an orange
// head; the GREASEMAW a squat mouth with eyes on stalks and a long tongue; the MIREBACK a mossy hump with reeds
// growing on it; the DUSKFLOCK a wheel of small black birds; the DIMWALKER a tall hooded cloak with a pale
// mask; the HOARBREATH a crouched white shag with a beard of icicles and a cloud of breath.
import * as THREE from '../../vendor/three.module.min.js';
import { CREATURE_KINDS } from '../creatures/creatureKinds.js';
import { cone, eye, eyePair } from './creatureSilhouettes.js';
import { ball, roundLimb, soft, softGlowTexture } from './woodGrainTexture.js';

export function buildersOfTheLaterEight() {
  return BUILDERS;
}

export const LATER_SIZES = { stockstill: 1.1, soothound: 1.25, tindergrub: 1.3, greasemaw: 1.25, mireback: 1.35, duskflock: 1.2, dimwalker: 1.15, hoarbreath: 1.25 };
export const LATER_RIMS = { stockstill: 0xd9d9e6, soothound: 0xc9c2d6, tindergrub: 0xffd9a0, greasemaw: 0xf0b8a0, mireback: 0x8fd0c0, duskflock: 0xb8c0e0, dimwalker: 0xc8b8ff, hoarbreath: 0xbfe6ff };
export const LATER_SHADES = { stockstill: 0.8, soothound: 0.9, tindergrub: 0.8, greasemaw: 0.9, mireback: 1.9, duskflock: 1.2, dimwalker: 0.7, hoarbreath: 1.0 };

const white = () => new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false });

function haze(colour, opacity) {
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: colour, transparent: true, opacity, depthWrite: false }));
}

const BUILDERS = {
  stockstill() {
    const stone = soft(0x767c90, { emissive: 0x20222c, roughness: 1, flatShading: true });
    const dark = soft(0x4e5468, { emissive: 0x16181f, roughness: 1, flatShading: true });
    const moss = soft(0x7aa85a, { emissive: 0x1c2a10 });
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);
    // A rough menhir of three blocks, each a little narrower and turned a little from the one below.
    const course = (material, top, bottom, height, y, turn) => {
      const block = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, 6), material);
      block.position.y = y;
      block.rotation.y = turn;
      block.scale.z = 0.72;
      block.castShadow = true;
      frame.add(block);
    };
    course(dark, 0.44, 0.52, 0.9, 0.45, 0.2);
    course(stone, 0.4, 0.44, 0.9, 1.33, 0.5);
    course(stone, 0.26, 0.4, 0.75, 2.14, 0.3);
    frame.add(ball(moss, 0.2, -0.08, 0.92, 0.3, 1, 0.45, 0.6), ball(moss, 0.18, 0.1, 1.8, -0.28, 1, 0.4, 0.6), ball(moss, 0.16, -0.02, 2.52, 0.05, 1.2, 0.4, 1));
    // The ring eye: a hole carved through the top block, lined with pale stone, with the light of the eye in it.
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 8, 18), soft(0xe6e9f4, { emissive: 0x5a6078 }));
    ring.rotation.y = Math.PI / 2;
    ring.position.set(0.3, 2.14, 0);
    frame.add(ring, ball(new THREE.MeshBasicMaterial({ color: 0x0c0a14 }), 0.13, 0.27, 2.14, 0, 0.4, 1, 1));
    const arms = [-1, 1].map((side) => {
      const arm = roundLimb(dark, 1.0, 0.11, 0.8);
      arm.position.set(0.05, 1.7, side * 0.36);
      frame.add(arm);
      return arm;
    });
    const eyes = [eye(frame, CREATURE_KINDS.stockstill.eyeColour, 0.34, 2.14, 0, 1.3, null)];
    return {
      root, eyes,
      pose(creature, time) {
        // Frozen it is a stone. Moving, it tips forward and its arms come up.
        const moving = creature.frozen === false ? 1 : 0;
        frame.rotation.z = -0.22 * moving + (moving ? Math.sin(creature.stride * 5) * 0.04 : 0);
        arms.forEach((arm, i) => { arm.rotation.z = moving * (0.9 + Math.sin(time * 6 + i * 2) * 0.1); });
      },
    };
  },
  soothound() {
    const hide = soft(0x54505e, { emissive: 0x1a1820 });
    const pale = soft(0x8a8494, { emissive: 0x24222a });
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);
    frame.add(ball(hide, 0.3, 0, 0.78, 0, 1.9, 0.78, 0.75), ball(pale, 0.22, 0.25, 0.7, 0, 1.3, 0.7, 0.7), ball(hide, 0.26, 0.4, 0.86, 0, 1.0, 1.0, 0.8));
    const head = new THREE.Group();
    head.position.set(0.72, 1.1, 0);
    head.add(ball(hide, 0.2, 0, 0, 0, 1.2, 0.95, 0.95), ball(hide, 0.12, 0.26, -0.06, 0, 1.9, 0.75, 0.8), ball(new THREE.MeshBasicMaterial({ color: 0x17121f }), 0.05, 0.48, -0.04, 0));
    for (const side of [-1, 1]) head.add(cone(hide, 0.07, 0.3, -0.08, 0.22, side * 0.12, 0.3));
    for (let i = 0; i < 3; i += 1) for (const side of [-1, 1]) head.add(cone(white(), 0.022, 0.09, 0.2 + i * 0.09, -0.15, side * 0.07, Math.PI));
    frame.add(head);
    const legs = [[0.42, 0.16], [0.42, -0.16], [-0.45, 0.16], [-0.45, -0.16]].map(([x, z]) => {
      const leg = roundLimb(hide, 0.68, 0.065, 0.6);
      leg.position.set(x, 0.7, z);
      frame.add(leg);
      return leg;
    });
    const tail = roundLimb(hide, 0.7, 0.06, 0.3);
    tail.position.set(-0.56, 0.9, 0);
    tail.rotation.z = Math.PI - 0.9;
    frame.add(tail);
    // It trails soot: three puffs of grey off its back.
    const soot = [0, 1, 2].map((i) => {
      const puff = haze(0x8a8494, 0.4 - i * 0.1);
      puff.scale.setScalar(0.7 + i * 0.3);
      frame.add(puff);
      return puff;
    });
    const eyes = eyePair(head, CREATURE_KINDS.soothound.eyeColour, 0.12, 0.06, 0.12, 0.7);
    return {
      root, eyes,
      pose(creature, time) {
        legs.forEach((leg, i) => { leg.rotation.z = Math.sin(creature.stride * 3 + (i % 2 ? 0 : Math.PI) + (i > 1 ? 1.5 : 0)) * 0.55; });
        head.rotation.z = creature.state === 'windup' ? 0.4 : Math.sin(time * 2.2) * 0.12 - 0.1;
        soot.forEach((puff, i) => { puff.position.set(-0.3 - i * 0.4 - ((time * 0.6 + i * 0.3) % 1) * 0.3, 1.1 + i * 0.25, Math.sin(time * 1.3 + i) * 0.1); });
        frame.position.y = Math.abs(Math.sin(creature.stride * 3)) * 0.05;
      },
    };
  },
  tindergrub() {
    const cream = soft(0xf0e2b8, { emissive: 0x4a4028 });
    const band = soft(0xd9c48a, { emissive: 0x3a3018 });
    const headInk = soft(0xe07a28, { emissive: 0x4a2408 });
    const root = new THREE.Group();
    const segments = [0, 1, 2, 3, 4].map((i) => {
      const segment = ball(i % 2 ? band : cream, 0.33 - i * 0.035, 0.28 - i * 0.34, 0.33 - i * 0.02, 0, 0.8, 1, 1.1);
      root.add(segment);
      return segment;
    });
    const head = new THREE.Group();
    head.position.set(0.62, 0.36, 0);
    head.add(ball(headInk, 0.24, 0, 0, 0, 0.9, 0.95, 1));
    for (const side of [-1, 1]) head.add(cone(soft(0x4a2408), 0.05, 0.26, 0.22, -0.08, side * 0.1, -Math.PI / 2 - 0.2, side * 0.3));
    root.add(head);
    const eyes = eyePair(head, CREATURE_KINDS.tindergrub.eyeColour, 0.16, 0.08, 0.13, 0.55);
    return {
      root, eyes,
      pose(creature, time) {
        // It moves in a wave that runs from tail to head; nested, it rocks as it eats.
        const pace = creature.nested ? time * 9 : creature.stride * 5;
        segments.forEach((segment, i) => { segment.position.y = 0.33 - i * 0.02 + Math.max(0, Math.sin(pace - i * 0.9)) * 0.14; });
        head.rotation.z = creature.nested ? Math.sin(time * 12) * 0.25 : Math.sin(time * 2) * 0.1;
      },
    };
  },
  greasemaw() {
    const hide = soft(0x8a5a44, { emissive: 0x2a140c });
    const pale = soft(0xf0c8a8, { emissive: 0x4a3020 });
    const gum = new THREE.MeshBasicMaterial({ color: 0x5a1020 });
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);
    frame.add(ball(hide, 0.56, 0, 0.56, 0, 1.1, 0.9, 1.25), ball(pale, 0.44, 0.12, 0.4, 0, 1.0, 0.7, 1.15));
    // The mouth is the front half of it: a dark gape with a row of teeth above and a jaw that drops.
    frame.add(ball(gum, 0.4, 0.36, 0.56, 0, 0.6, 0.55, 1.15));
    for (let i = -3; i <= 3; i += 1) frame.add(cone(white(), 0.04, 0.16, 0.58 - Math.abs(i) * 0.03, 0.72, i * 0.14, Math.PI));
    const jaw = new THREE.Group();
    jaw.position.set(0.1, 0.42, 0);
    jaw.add(ball(hide, 0.42, 0.26, -0.08, 0, 0.9, 0.3, 1.15));
    for (let i = -3; i <= 3; i += 1) jaw.add(cone(white(), 0.04, 0.14, 0.52 - Math.abs(i) * 0.03, 0.06, i * 0.14 + 0.07, 0));
    frame.add(jaw);
    const tongue = roundLimb(soft(0xf08a9a, { emissive: 0x5a1a28 }), 1.0, 0.07, 0.5);
    tongue.position.set(0.5, 0.5, 0);
    tongue.rotation.z = Math.PI / 2 + 0.1;
    frame.add(tongue);
    const stalks = [-1, 1].map((side) => {
      const stalk = roundLimb(hide, 0.34, 0.05, 0.8);
      stalk.position.set(0.12, 1.3, side * 0.3);
      frame.add(stalk);
      return stalk;
    });
    for (const side of [-1, 1]) frame.add(ball(hide, 0.2, -0.1, 0.16, side * 0.6, 1.3, 0.6, 0.8), ball(hide, 0.16, 0.36, 0.12, side * 0.56, 1.2, 0.6, 0.8));
    const eyes = eyePair(frame, CREATURE_KINDS.greasemaw.eyeColour, 0.16, 1.34, 0.3, 0.9);
    return {
      root, eyes,
      pose(creature, time) {
        const out = creature.state === 'strike' ? 3.0 : creature.state === 'windup' ? 0.5 : 0.25 + Math.sin(time * 2) * 0.1;
        tongue.scale.set(1, out, 1);
        jaw.rotation.z = creature.state === 'windup' || creature.state === 'strike' ? -0.5 : -0.12 - Math.sin(time * 1.6) * 0.06;
        frame.position.y = Math.abs(Math.sin(creature.stride * 3)) * 0.12;
        stalks.forEach((stalk, i) => { stalk.rotation.x = Math.sin(time * 1.4 + i * 2) * 0.2; });
      },
    };
  },
  mireback() {
    const hide = soft(0x4f8a78, { emissive: 0x1c3a30 });
    const moss = soft(0x8ab85a, { emissive: 0x2a3c14 });
    const pale = soft(0xbfe0c8, { emissive: 0x3a5444 });
    const reed = soft(0xd9e07a, { emissive: 0x4a5018 });
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);
    frame.add(ball(hide, 0.95, -0.1, 1.2, 0, 1.4, 0.95, 1.1), ball(moss, 0.8, -0.2, 1.55, 0, 1.3, 0.7, 1.0), ball(pale, 0.7, 0.2, 0.85, 0, 1.3, 0.6, 0.95));
    // A low, blunt head under the hump, and a back that grows reeds.
    const head = new THREE.Group();
    head.position.set(1.25, 0.9, 0);
    head.add(ball(hide, 0.4, 0, 0, 0, 1.2, 0.85, 1.0), ball(pale, 0.3, 0.2, -0.14, 0, 1.2, 0.5, 0.9));
    for (const side of [-1, 1]) head.add(cone(white(), 0.05, 0.26, 0.4, -0.2, side * 0.2, Math.PI));
    frame.add(head);
    for (let i = 0; i < 9; i += 1) frame.add(cone(reed, 0.04, 0.8 + (i % 3) * 0.2, -0.9 + i * 0.2, 2.3 + Math.sin(i * 2.1) * 0.12, Math.sin(i * 1.7) * 0.5, Math.sin(i) * 0.2, Math.cos(i) * 0.2, 5));
    const legs = [[0.7, 0.55], [0.7, -0.55], [-0.8, 0.55], [-0.8, -0.55]].map(([x, z]) => {
      const leg = roundLimb(hide, 0.85, 0.24, 0.9);
      leg.position.set(x, 0.85, z);
      frame.add(leg);
      return leg;
    });
    const eyes = eyePair(head, CREATURE_KINDS.mireback.eyeColour, 0.3, 0.1, 0.26, 0.8);
    return {
      root, eyes,
      pose(creature, time) {
        legs.forEach((leg, i) => { leg.rotation.z = Math.sin(creature.stride * 1.6 + (i % 2 ? 0 : Math.PI)) * 0.3; });
        frame.rotation.x = Math.sin(creature.stride * 1.6) * 0.04;
        frame.position.y = creature.sat > 0 ? -0.35 : Math.sin(time * 1.1) * 0.03;
        head.rotation.z = Math.sin(time * 0.9) * 0.08 - 0.1;
      },
    };
  },
  duskflock() {
    const feather = soft(0x2e2c4a, { emissive: 0x1a1830 });
    const sheen = soft(0x6a6aa8, { emissive: 0x2a2a5a });
    const root = new THREE.Group();
    const birds = Array.from({ length: 16 }, (_, i) => {
      const bird = new THREE.Group();
      bird.add(ball(feather, 0.13, 0, 0, 0, 1.6, 0.8, 0.8), cone(soft(0xf0b040, { emissive: 0x5a3a08 }), 0.04, 0.14, 0.24, 0, 0, -Math.PI / 2), ball(new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 0.03, 0.13, 0.04, 0));
      const wings = [-1, 1].map((side) => {
        const wing = new THREE.Group();
        wing.add(ball(i % 2 ? feather : sheen, 0.22, 0, 0, side * 0.22, 0.7, 0.12, 1.2));
        bird.add(wing);
        return wing;
      });
      bird.userData = { wings, turn: i * 2.4, lift: (i % 5) * 0.24, wide: 0.55 + (i % 4) * 0.34 };
      root.add(bird);
      return bird;
    });
    return {
      root, eyes: [],
      pose(creature, time) {
        birds.forEach((bird, i) => {
          const { wings, turn, lift, wide } = bird.userData;
          const around = time * 1.6 + turn;
          bird.position.set(Math.cos(around) * wide, 2.3 + lift + Math.sin(time * 2 + i) * 0.12, Math.sin(around) * wide);
          bird.rotation.y = -around - Math.PI / 2;
          const beat = Math.sin(time * 15 + i * 1.3) * 0.7;
          wings[0].rotation.x = beat;
          wings[1].rotation.x = -beat;
        });
      },
    };
  },
  dimwalker() {
    const cloak = soft(0x3a3158, { emissive: 0x161030, transparent: true, opacity: 0.9 });
    const hem = soft(0x5a4f88, { emissive: 0x241c48, transparent: true, opacity: 0.8 });
    const mask = soft(0xe9e4f4, { emissive: 0x5a5470 });
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);
    frame.add(cone(cloak, 0.46, 2.3, 0, 1.15, 0, 0, 0, 12), cone(hem, 0.56, 0.7, 0, 0.36, 0, 0, 0, 12));
    frame.add(ball(cloak, 0.27, 0, 2.38, 0, 1.0, 1.1, 1.0), cone(cloak, 0.2, 0.5, -0.12, 2.74, 0, 0.5, 0, 8));
    // A pale mask with nothing behind it.
    frame.add(ball(mask, 0.17, 0.16, 2.34, 0, 0.4, 1.15, 0.85));
    const arms = [-1, 1].map((side) => {
      const arm = roundLimb(cloak, 1.25, 0.06, 0.4);
      for (const k of [-1, 0, 1]) arm.add(cone(white(), 0.02, 0.22, 0.02, -1.3, k * 0.05, Math.PI));
      arm.position.set(0.1, 2.0, side * 0.3);
      frame.add(arm);
      return arm;
    });
    const eyes = eyePair(frame, CREATURE_KINDS.dimwalker.eyeColour, 0.23, 2.4, 0.07, 0.6, null);
    return {
      root, eyes,
      pose(creature, time) {
        frame.rotation.z = Math.sin(time * 1.2 + creature.pack) * 0.05 - (creature.state === 'strike' ? 0.3 : 0);
        frame.position.y = 0.06 + Math.sin(time * 1.7) * 0.05;
        const reach = creature.state === 'strike' ? 1.5 : creature.state === 'windup' ? -0.5 : 0.15 + Math.sin(time * 1.1) * 0.06;
        arms.forEach((arm) => { arm.rotation.z = reach; });
      },
    };
  },
  hoarbreath() {
    const fur = soft(0xe9f2fa, { emissive: 0x4a5a6a });
    const shade = soft(0xa9c4dc, { emissive: 0x30445a });
    const ice = soft(0xbfe6ff, { emissive: 0x4a8ab0, transparent: true, opacity: 0.9 });
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);
    frame.add(ball(fur, 0.58, -0.05, 0.66, 0, 1.2, 0.95, 1.05), ball(shade, 0.46, -0.2, 0.5, 0, 1.2, 0.8, 1.0));
    for (let i = 0; i < 8; i += 1) frame.add(cone(i % 2 ? fur : shade, 0.12, 0.5, -0.55 + i * 0.14, 1.18 - Math.abs(i - 3.5) * 0.04, Math.sin(i * 2.3) * 0.3, 0.5 - i * 0.12, Math.sin(i * 2.3) * 0.3, 6));
    const head = new THREE.Group();
    head.position.set(0.56, 1.02, 0);
    head.add(ball(fur, 0.34, 0, 0, 0, 1.0, 0.95, 1.05), ball(shade, 0.2, 0.22, -0.08, 0, 1.2, 0.7, 0.9), ball(new THREE.MeshBasicMaterial({ color: 0x1a2a3a }), 0.1, 0.36, -0.14, 0, 0.6, 0.7, 1.2));
    // The beard of icicles.
    for (let i = -2; i <= 2; i += 1) head.add(cone(ice, 0.045, 0.46 - Math.abs(i) * 0.08, 0.24, -0.42, i * 0.11, Math.PI, 0, 5));
    frame.add(head);
    const arms = [-1, 1].map((side) => {
      const arm = roundLimb(fur, 0.8, 0.14, 0.8);
      arm.position.set(0.3, 0.86, side * 0.5);
      arm.rotation.z = 0.35;
      frame.add(arm);
      return arm;
    });
    const breath = haze(0xcfeeff, 0.5);
    breath.material.blending = THREE.AdditiveBlending;
    breath.position.set(1.3, 0.9, 0);
    frame.add(breath);
    const eyes = eyePair(head, CREATURE_KINDS.hoarbreath.eyeColour, 0.26, 0.08, 0.17, 0.8);
    return {
      root, eyes,
      pose(creature, time) {
        const breathing = creature.breathing !== false;
        const puff = (time * 0.7) % 1;
        breath.visible = breathing;
        breath.scale.setScalar(0.5 + puff * 1.5);
        breath.position.x = 1.0 + puff * 1.1;
        breath.material.opacity = 0.55 * (1 - puff);
        head.rotation.z = breathing ? -0.1 + Math.sin(time * 4.4) * 0.05 : 0.1;
        frame.position.y = Math.abs(Math.sin(creature.stride * 3)) * 0.06;
        arms.forEach((arm, i) => { arm.rotation.z = 0.35 + Math.sin(creature.stride * 3 + i * Math.PI) * 0.3; });
      },
    };
  },
};

// Sixteen bodies you can tell apart at a glance (the later eight are modelled in eightMoreCreatureBodies.js). The first eight, modelled in rounded forms with faces: the STILT a hammer-headed
// thing on four long jointed legs with lantern eyes; the LANE RUNNER a low finned wedge with a whip tail and a
// jaw of teeth; the BRUNT a boulder behind a bone ram-plate with curled horns; the PILFER a small sandy masked
// hopper with tall ears; the LAMPEATERS a cloud of pale moths; the GRUBBLE a fat pink digger rising out of its
// mound with a ring of teeth; the HUSHWING a broad grey glider with a white face disc; the LIEWOOD a pile of
// logs that opens. Each has a paler belly, eyes that glow through the dark, a rim of its own colour (moonlight
// on its edges, white for an instant on a hit) and a pool of shade under it.
import * as THREE from '../../vendor/three.module.min.js';
import { CREATURE_KINDS } from '../creatures/creatureKinds.js';
import { LATER_RIMS, LATER_SHADES, LATER_SIZES, buildersOfTheLaterEight } from './eightMoreCreatureBodies.js';
import { ball, contactShadow, matte, roundLimb, soft, softGlowTexture, woodGrainTexture } from './woodGrainTexture.js';

export function buildCreatures(scene) {
  const bodies = new Map();
  return {
    update(world, time) {
      for (const creature of world.creatures) {
        if (!bodies.has(creature)) {
          const made = buildBody(creature.kind);
          scene.add(made.root);
          bodies.set(creature, made);
        }
      }
      for (const [creature, made] of bodies) {
        if (creature.gone || !world.creatures.includes(creature)) {
          scene.remove(made.root);
          bodies.delete(creature);
          continue;
        }
        poseBody(made, creature, time);
      }
    },
  };
}

/** One creature's body with its rim and shade: used in the world and, posed the same way, in the bestiary. */
export function buildBody(kind) {
  const made = (BUILDERS[kind] ?? buildersOfTheLaterEight()[kind])();
  made.kind = kind;
  if (RIMS[kind]) made.rim = rimInItsOwnColour(made.root, RIMS[kind]);
  made.shade = contactShadow(SHADES[kind], 0.6);
  made.root.add(made.shade);
  return made;
}

export function poseBody(made, creature, time) {
  made.root.position.set(creature.x, 0, creature.z);
  made.root.rotation.y = -creature.facing;
  made.pose(creature, time);
  const flare = creature.state === 'windup' ? 2.2 + Math.sin(time * 40) * 0.5 : 1;
  for (const eye of made.eyes) eye.scale.setScalar(eye.userData.size * flare * (creature.scorch > 0 ? 0.6 : 1));
  made.root.scale.setScalar(SIZES[made.kind] * (1 + creature.flinch * 0.14));
  if (made.rim) made.rim.color.setHex(creature.flinch > 0.4 ? 0xffffff : RIMS[made.kind]);
}

export const SIZES = { stilt: 1.3, runner: 1.3, brunt: 1.3, pilfer: 1.35, lampeater: 1.3, grubble: 1.35, hushwing: 1.4, liewood: 1.3, ...LATER_SIZES };
const RIMS = { stilt: 0xc9b6ff, runner: 0x6ff0cc, brunt: 0xff8a7a, grubble: 0xffa9c4, hushwing: 0xa9d0ff, liewood: 0xc9f08a, ...LATER_RIMS };
const SHADES = { stilt: 1.1, runner: 0.8, brunt: 1.7, pilfer: 0.5, lampeater: 0.7, grubble: 1.0, hushwing: 1.2, liewood: 0.9, ...LATER_SHADES };

/**
 * Wraps every solid part of a body in a slightly larger back-faced shell of one unlit colour: from any side only
 * the shell's edge shows, as a thin bright line round the silhouette. It flashes white for an instant on a hit.
 */
function rimInItsOwnColour(root, colour, thickness = 0.016) {
  const rim = new THREE.MeshBasicMaterial({ color: colour, side: THREE.BackSide, fog: false });
  const solid = [];
  root.traverse((part) => { if (part.isMesh && part.material.isMeshStandardMaterial && !part.userData.noRim) solid.push(part); });
  for (const part of solid) {
    part.geometry.computeBoundingBox();
    const size = part.geometry.boundingBox.getSize(new THREE.Vector3()).multiply(part.scale);
    const shell = new THREE.Mesh(part.geometry, rim);
    shell.scale.set((size.x + thickness * 2) / size.x, (size.y + thickness * 2) / size.y, (size.z + thickness * 2) / size.z);
    part.add(shell);
  }
  return rim;
}

/** A glowing eye with a dark pupil looking forward; returns the glow, which flares before a lunge. */
export function eye(root, colour, x, y, z, size, pupil = 0x16101c) {
  const lit = new THREE.MeshBasicMaterial({ color: colour, fog: false });
  root.add(ball(lit, size * 0.14, x, y, z));
  if (pupil !== null) root.add(ball(new THREE.MeshBasicMaterial({ color: pupil, fog: false }), size * 0.07, x + size * 0.1, y, z, 0.6, 1.5, 0.8));
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: colour, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.8 }));
  glow.position.set(x, y, z);
  glow.userData.size = size;
  root.add(glow);
  return glow;
}

export function eyePair(root, colour, x, y, halfGap, size, pupil) {
  return [-1, 1].map((side) => eye(root, colour, x, y, side * halfGap, size, pupil));
}

export function cone(material, radius, height, x, y, z, rotZ = 0, rotX = 0, sides = 10) {
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(radius, height, sides), material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rotX, 0, rotZ);
  mesh.castShadow = true;
  return mesh;
}

const TOOTH = () => new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false });

const BUILDERS = {
  stilt() {
    const hide = soft(0x5a4aa8, { emissive: 0x2a1f66 });
    const pale = soft(0xa99ae0, { emissive: 0x3a2f78 });
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);
    frame.add(ball(hide, 0.42, 0, 2.55, 0, 0.9, 1.35, 0.85), ball(pale, 0.3, 0.14, 2.42, 0, 0.7, 1.2, 0.8));
    // The hammer head: long, carried forward on a thin neck, with two lantern eyes set wide.
    const neck = roundLimb(hide, 0.5, 0.09, 0.8);
    neck.position.set(0.12, 2.98, 0);
    neck.rotation.z = Math.PI - 0.5;
    frame.add(neck, ball(hide, 0.24, 0.36, 3.42, 0, 1.25, 0.72, 2.3), ball(pale, 0.15, 0.56, 3.33, 0, 1.2, 0.6, 1.4));
    for (const side of [-1, 1]) frame.add(cone(hide, 0.07, 0.34, 0.2, 3.66, side * 0.42, 0.3));
    const legs = [[0.25, 0.3], [0.25, -0.3], [-0.25, 0.3], [-0.25, -0.3]].map(([x, z]) => {
      const leg = roundLimb(hide, 1.3, 0.1, 0.75);
      const shin = roundLimb(pale, 1.25, 0.075, 0.6);
      shin.position.y = -1.3;
      shin.add(ball(hide, 0.13, 0.06, -1.25, 0, 1.5, 0.5, 1));
      leg.add(shin);
      leg.position.set(x * 0.5, 2.4, z * 0.5);
      leg.userData = { splay: [x, z], shin };
      frame.add(leg);
      return leg;
    });
    const arms = [-1, 1].map((side) => {
      const arm = roundLimb(hide, 1.2, 0.075, 0.8);
      const fore = roundLimb(pale, 1.1, 0.06, 0.7);
      fore.position.y = -1.2;
      for (const claw of [-1, 0, 1]) fore.add(cone(TOOTH(), 0.03, 0.26, 0.04, -1.2, claw * 0.06, Math.PI + 0.3));
      arm.add(fore);
      arm.position.set(0.15, 2.9, side * 0.36);
      arm.userData.fore = fore;
      frame.add(arm);
      return arm;
    });
    const eyes = eyePair(frame, CREATURE_KINDS.stilt.eyeColour, 0.6, 3.46, 0.42, 1.3);
    return {
      root, eyes,
      pose(creature, time) {
        legs.forEach((leg, i) => {
          const [x, z] = leg.userData.splay;
          const swing = Math.sin(creature.stride * 2.2 + i * 1.6) * 0.3;
          leg.rotation.z = -x * 0.7 + swing;
          leg.rotation.x = z * 0.55;
          leg.userData.shin.rotation.z = x * 0.75 - swing * 0.5;
        });
        const reach = creature.state === 'strike' ? 1.5 : creature.state === 'windup' ? -0.7 : 0.25 + Math.sin(time * 1.3) * 0.08;
        arms.forEach((arm) => {
          arm.rotation.z = reach;
          arm.userData.fore.rotation.z = creature.state === 'strike' ? 0.1 : 0.7;
        });
        frame.position.y = -0.18 + Math.sin(time * 1.7 + creature.pack) * 0.06;
        frame.rotation.z = creature.state === 'strike' ? -0.35 : 0;
      },
    };
  },
  runner() {
    const hide = soft(0x256a7c, { emissive: 0x0a2c38 });
    const pale = soft(0x9fe6d4, { emissive: 0x1a4a48 });
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);
    frame.add(ball(hide, 0.34, 0, 0.46, 0, 1.9, 0.8, 0.95), ball(pale, 0.26, 0.05, 0.36, 0, 1.8, 0.6, 0.8));
    // A wedge of a head with a long jaw of teeth.
    const head = new THREE.Group();
    head.position.set(0.62, 0.5, 0);
    head.add(ball(hide, 0.25, 0.08, 0.04, 0, 1.5, 0.75, 0.95), ball(pale, 0.17, 0.2, -0.1, 0, 1.6, 0.4, 0.8));
    for (let i = 0; i < 4; i += 1) for (const side of [-1, 1]) head.add(cone(TOOTH(), 0.028, 0.11, 0.14 + i * 0.09, -0.07, side * 0.11, Math.PI));
    for (const side of [-1, 1]) head.add(cone(hide, 0.07, 0.3, -0.12, 0.2, side * 0.14, 0.9));
    frame.add(head);
    for (let i = 0; i < 4; i += 1) frame.add(cone(pale, 0.1, 0.46 - i * 0.06, 0.32 - i * 0.26, 0.86 - i * 0.05, 0, 0.5));
    const tail = roundLimb(hide, 1.25, 0.09, 0.2);
    tail.position.set(-0.6, 0.5, 0);
    tail.rotation.z = -2.2;
    frame.add(tail);
    const legs = [];
    for (let i = 0; i < 4; i += 1) {
      const leg = roundLimb(hide, 0.4, 0.075, 0.8);
      leg.add(ball(pale, 0.09, 0.05, -0.4, 0, 1.6, 0.6, 1));
      leg.position.set(i < 2 ? 0.36 : -0.4, 0.42, i % 2 ? 0.24 : -0.24);
      frame.add(leg);
      legs.push(leg);
    }
    const eyes = eyePair(head, CREATURE_KINDS.runner.eyeColour, 0.22, 0.12, 0.17, 0.75);
    return {
      root, eyes,
      pose(creature, time) {
        legs.forEach((leg, i) => { leg.rotation.z = Math.sin(creature.stride * 7 + i * 2.1) * 0.8; });
        tail.rotation.z = -2.2 + Math.sin(time * 9 + creature.pack) * 0.25;
        frame.rotation.z = creature.state === 'strike' ? 0.4 : creature.stunned > 0 ? 1.4 : creature.flinch > 0.3 ? 0.3 : 0;
        head.rotation.z = creature.flinch > 0.3 ? 0.5 : Math.sin(time * 3 + creature.pack) * 0.06;
        frame.position.y = Math.abs(Math.sin(creature.stride * 3.5)) * 0.08;
      },
    };
  },
  brunt() {
    const hide = soft(0x7a3d56, { emissive: 0x3a1526 });
    const pale = soft(0xb87a86, { emissive: 0x3e1a26 });
    const bone = soft(0xd9cbb0, { emissive: 0x241c14 });
    const moss = soft(0x5f7a4a, { emissive: 0x1a2a14 });
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);
    frame.add(ball(hide, 1.05, 0, 1.2, 0, 1.3, 1, 1.12), ball(pale, 0.8, 0.2, 0.9, 0, 1.25, 0.8, 1.05));
    for (let i = 0; i < 5; i += 1) frame.add(ball(moss, 0.3, -0.7 + i * 0.36, 2.08 - Math.abs(i - 2) * 0.1, (i % 2 - 0.5) * 0.5, 1.2, 0.6, 1.1));
    // The ram plate: a slab of bone across the whole face, two curled horns, small red eyes under its lip.
    frame.add(ball(bone, 0.78, 1.18, 1.22, 0, 0.42, 1.0, 1.15), ball(bone, 0.3, 1.5, 0.8, 0, 0.6, 0.7, 1.4));
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 8, 14, Math.PI * 1.25), bone);
      horn.position.set(1.05, 1.85, side * 0.82);
      horn.rotation.set(0, side * 0.5, 0.3);
      horn.castShadow = true;
      frame.add(horn);
    }
    for (let i = -1; i <= 1; i += 1) frame.add(cone(TOOTH(), 0.07, 0.22, 1.56, 0.56, i * 0.3, Math.PI));
    const legs = [[0.7, 0.62], [0.7, -0.62], [-0.72, 0.58], [-0.72, -0.58]].map(([x, z]) => {
      const leg = roundLimb(hide, 0.85, 0.3, 0.9);
      leg.add(ball(bone, 0.3, 0.08, -0.85, 0, 1.2, 0.45, 1));
      leg.position.set(x, 0.95, z);
      frame.add(leg);
      return leg;
    });
    const eyes = eyePair(frame, CREATURE_KINDS.brunt.eyeColour, 1.5, 1.34, 0.36, 1.0, 0x3a0808);
    return {
      root, eyes,
      pose(creature, time) {
        legs.forEach((leg, i) => { leg.rotation.z = Math.sin(creature.stride * 2.4 + (i % 2) * Math.PI + Math.floor(i / 2)) * 0.35; });
        const ramming = creature.state === 'ramming' ? Math.max(0, 1 - creature.stateFor / 1.1) : 0;
        frame.position.x = ramming > 0.85 ? 0.6 : -ramming * 0.5;
        frame.rotation.z = Math.sin(creature.stride * 2.4) * 0.04 - ramming * 0.12;
      },
    };
  },
  pilfer() {
    const fur = soft(0xe6c486, { emissive: 0x3a2a12 });
    const pale = soft(0xfff0d0, { emissive: 0x3a3020 });
    const mask = soft(0x5a3e28, { emissive: 0x160c06 });
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);
    frame.add(ball(fur, 0.3, 0, 0.36, 0, 1.3, 1, 1), ball(pale, 0.22, 0.08, 0.3, 0, 1.2, 0.8, 0.85));
    frame.add(ball(fur, 0.22, 0.34, 0.56, 0), ball(mask, 0.17, 0.42, 0.6, 0, 0.8, 0.5, 1.3), ball(pale, 0.1, 0.52, 0.5, 0, 1.2, 0.8, 1), ball(mask, 0.04, 0.63, 0.52, 0));
    for (const side of [-1, 1]) {
      frame.add(cone(fur, 0.075, 0.46, 0.28, 0.94, side * 0.1, 0.2), cone(pale, 0.04, 0.3, 0.3, 0.92, side * 0.1, 0.2));
      frame.add(ball(new THREE.MeshBasicMaterial({ color: 0x1b1420 }), 0.045, 0.5, 0.63, side * 0.1), ball(new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.016, 0.535, 0.65, side * 0.1));
      frame.add(ball(fur, 0.09, 0.12, 0.1, side * 0.2, 1.6, 0.6, 1));
    }
    const tail = roundLimb(fur, 0.6, 0.11, 0.9);
    tail.add(ball(mask, 0.115, 0, -0.2, 0), ball(mask, 0.11, 0, -0.45, 0));
    tail.position.set(-0.36, 0.4, 0);
    tail.rotation.z = -2.3;
    frame.add(tail);
    const loot = ball(soft(0x8fc4d4, { emissive: 0x1a3a44 }), 0.12, 0.58, 0.4, 0, 0.7, 0.7, 2);
    frame.add(loot);
    return {
      root, eyes: [],
      pose(creature) {
        frame.position.y = Math.abs(Math.sin(creature.stride * 4)) * 0.3;
        frame.rotation.z = Math.sin(creature.stride * 4) * 0.2;
        loot.visible = Boolean(creature.carrying);
      },
    };
  },
  lampeater() {
    const fuzz = soft(0xf4e8c8, { emissive: 0x8a7440 });
    const wing = new THREE.MeshStandardMaterial({ color: 0xfff6dc, emissive: 0xa08850, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
    const root = new THREE.Group();
    const eyes = [];
    const moths = [];
    for (let i = 0; i < 9; i += 1) {
      const moth = new THREE.Group();
      moth.add(ball(fuzz, 0.085, 0, 0, 0, 1.7, 1, 1), ball(fuzz, 0.07, 0.13, 0.02, 0));
      const wings = [-1, 1].map((side) => {
        const pivot = new THREE.Group();
        const fore = new THREE.Mesh(new THREE.CircleGeometry(0.2, 10), wing);
        fore.scale.set(0.75, 1.2, 1);
        fore.rotation.x = -Math.PI / 2;
        fore.position.set(0.03, 0, side * 0.2);
        fore.userData.noRim = true;
        const spot = new THREE.Mesh(new THREE.CircleGeometry(0.05, 8), new THREE.MeshBasicMaterial({ color: 0x7a4a2a, side: THREE.DoubleSide }));
        spot.rotation.x = -Math.PI / 2;
        spot.position.set(0.03, 0.004, side * 0.26);
        pivot.add(fore, spot);
        moth.add(pivot);
        return pivot;
      });
      eyes.push(eye(moth, CREATURE_KINDS.lampeater.eyeColour, 0.1, 0.02, 0, 0.5, null));
      moth.userData = { wings, turn: i * 0.7, lift: 1.1 + (i % 4) * 0.34, wide: 0.35 + (i % 3) * 0.3 };
      root.add(moth);
      moths.push(moth);
    }
    return {
      root, eyes,
      pose(creature, time) {
        const tight = creature.urgent ? 0.6 : 1;
        moths.forEach((moth, i) => {
          const d = moth.userData;
          const around = time * (1.6 + (i % 3) * 0.5) + d.turn + creature.stride * 0.3;
          moth.position.set(Math.cos(around) * d.wide * tight, d.lift + Math.sin(time * 2.3 + i) * 0.16, Math.sin(around) * d.wide * tight);
          moth.rotation.y = -around - Math.PI / 2;
          const flap = Math.sin(time * 22 + i * 1.3) * 0.9;
          d.wings[0].rotation.x = flap;
          d.wings[1].rotation.x = -flap;
        });
      },
    };
  },
  grubble() {
    const hide = soft(0xe08aa0, { emissive: 0x4a1a2a });
    const pale = soft(0xffc9c0, { emissive: 0x4a2620 });
    const earth = soft(0x6a4a34, { emissive: 0x160e08, roughness: 1 });
    const root = new THREE.Group();
    const mound = new THREE.Group();
    mound.add(ball(earth, 0.85, 0, 0, 0, 1, 0.3, 1));
    for (let i = 0; i < 7; i += 1) mound.add(ball(earth, 0.2, Math.cos(i * 0.9) * 0.72, 0.05, Math.sin(i * 0.9) * 0.72, 1, 0.7, 1));
    const body = new THREE.Group();
    // Three fat rings of grub, a blunt head, a round mouth ringed with teeth, and two stub claws for digging.
    body.add(ball(hide, 0.5, 0, 0.3, 0, 1, 0.8, 1), ball(hide, 0.46, 0.06, 0.72, 0, 1, 0.75, 1), ball(pale, 0.36, 0.2, 0.6, 0, 0.9, 1.1, 0.85));
    const head = new THREE.Group();
    head.position.set(0.14, 1.12, 0);
    head.add(ball(hide, 0.42, 0, 0, 0, 1, 0.9, 1), ball(new THREE.MeshBasicMaterial({ color: 0x3a0a18 }), 0.2, 0.3, -0.04, 0, 0.5, 1, 1));
    for (let i = 0; i < 8; i += 1) head.add(cone(TOOTH(), 0.04, 0.16, 0.36, -0.04 + Math.sin(i * 0.785) * 0.19, Math.cos(i * 0.785) * 0.19, -Math.PI / 2));
    for (const side of [-1, 1]) for (const up of [0, 1]) head.add(ball(pale, 0.05, 0.2 - up * 0.1, 0.3 + up * 0.06, side * (0.16 + up * 0.08)));
    body.add(head);
    const claws = [-1, 1].map((side) => {
      const claw = roundLimb(pale, 0.4, 0.11, 0.8);
      for (const k of [-1, 0, 1]) claw.add(cone(TOOTH(), 0.035, 0.2, 0.03, -0.46, k * 0.07, Math.PI));
      claw.position.set(0.3, 0.8, side * 0.48);
      body.add(claw);
      return claw;
    });
    root.add(mound, body);
    const eyes = eyePair(head, CREATURE_KINDS.grubble.eyeColour, 0.33, 0.26, 0.17, 0.6, null);
    return {
      root, eyes,
      pose(creature, time) {
        // Underground only the mound shows, heaving as it travels.
        const up = creature.under ? 0 : 1;
        body.visible = up > 0;
        body.position.y = -0.1 + Math.sin(time * 3) * 0.04;
        body.rotation.z = Math.sin(time * 2.2) * 0.08 - (creature.flinch > 0.3 ? 0.3 : 0);
        head.rotation.z = Math.sin(time * 4.1) * 0.12;
        claws.forEach((claw, i) => { claw.rotation.z = 1.2 + Math.sin(time * 5 + i * 3) * 0.4; });
        mound.scale.set(1, creature.under ? 1 + Math.sin(creature.stride * 4) * 0.3 : 1, 1);
        for (const glow of eyes) glow.visible = up > 0;
      },
    };
  },
  hushwing() {
    const hide = soft(0x5a6f98, { emissive: 0x1e2a48 });
    const pale = soft(0xe9eef8, { emissive: 0x4a5266 });
    const dark = soft(0x34425f, { emissive: 0x121a2c });
    const root = new THREE.Group();
    const frame = new THREE.Group();
    root.add(frame);
    frame.add(ball(hide, 0.36, 0, 0, 0, 1.25, 0.85, 0.9), ball(pale, 0.28, 0.1, -0.08, 0, 1.1, 0.7, 0.8));
    // A flat white face disc with a small hooked beak and two great amber eyes.
    frame.add(ball(hide, 0.33, 0.42, 0.12, 0), ball(pale, 0.3, 0.52, 0.12, 0, 0.5, 1, 1.05), cone(soft(0xf0b040, { emissive: 0x4a3008 }), 0.05, 0.16, 0.7, 0.03, 0, Math.PI + 0.5));
    for (const side of [-1, 1]) frame.add(cone(hide, 0.07, 0.26, 0.34, 0.44, side * 0.2, -0.3 * side, side * 0.4));
    const wings = [-1, 1].map((side) => {
      const wing = new THREE.Group();
      wing.add(ball(hide, 0.5, 0, 0, side * 0.62, 0.9, 0.12, 1.5), ball(dark, 0.42, -0.16, -0.01, side * 1.3, 0.85, 0.09, 1.25));
      for (let f = 0; f < 4; f += 1) wing.add(ball(pale, 0.16, -0.36 + f * 0.04, -0.02, side * (0.5 + f * 0.36), 1.7, 0.1, 0.6));
      wing.position.set(0, 0.08, side * 0.2);
      frame.add(wing);
      return wing;
    });
    frame.add(ball(dark, 0.26, -0.56, 0, 0, 1.6, 0.14, 1.1));
    for (const side of [-1, 1]) frame.add(cone(TOOTH(), 0.03, 0.2, 0.1, -0.36, side * 0.12, Math.PI + 0.4));
    const eyes = eyePair(frame, CREATURE_KINDS.hushwing.eyeColour, 0.66, 0.18, 0.14, 0.95);
    return {
      root, eyes,
      pose(creature, time) {
        const gliding = creature.state === 'glide';
        frame.position.y = gliding ? 1.5 : 2.3 + Math.sin(time * 1.6) * 0.08;
        const beat = gliding ? -0.12 : Math.sin(time * (creature.state === 'windup' ? 14 : 5)) * 0.4;
        wings[0].rotation.x = beat + (creature.state === 'windup' ? 0.5 : 0);
        wings[1].rotation.x = -beat - (creature.state === 'windup' ? 0.5 : 0);
        frame.rotation.z = gliding ? -0.2 : 0.15;
        frame.rotation.x = gliding ? Math.sin(time * 3) * 0.1 : 0;
      },
    };
  },
  liewood() {
    const bark = matte(0xffffff, { map: woodGrainTexture(), emissive: 0x2a1a0c, flatShading: false });
    const cut = soft(0xe9c890, { emissive: 0x3a2a14 });
    const gum = new THREE.MeshBasicMaterial({ color: 0x4a0a1a });
    const root = new THREE.Group();
    const log = (x, y, z, parent) => {
      const piece = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.3, 10), bark);
      piece.rotation.x = Math.PI / 2;
      piece.position.set(x, y, z);
      piece.castShadow = true;
      for (const end of [-1, 1]) {
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.15, 10), cut);
        face.position.set(0, end * 0.652, 0);
        face.rotation.x = -end * Math.PI / 2;
        face.userData.noRim = true;
        piece.add(face);
      }
      parent.add(piece);
      return piece;
    };
    for (const x of [-0.36, 0, 0.36]) log(x, 0.17, 0, root);
    // The top of the pile is a lid: it lifts on a hinge at the back to show the mouth and the eyes between the logs.
    const lid = new THREE.Group();
    lid.position.set(-0.36, 0.34, 0);
    log(0.18, 0.13, 0, lid);
    log(0.54, 0.13, 0, lid);
    log(0.36, 0.43, 0, lid);
    for (let i = -3; i <= 3; i += 1) lid.add(cone(TOOTH(), 0.045, 0.2, 0.72, -0.06, i * 0.16, Math.PI));
    const mouth = ball(gum, 0.3, 0.2, 0.36, 0, 1.2, 0.3, 1.9);
    for (let i = -3; i <= 3; i += 1) root.add(cone(TOOTH(), 0.045, 0.18, 0.4, 0.42, i * 0.16 + 0.08, 0));
    const legs = [-1, 1].map((side) => {
      const leg = roundLimb(bark, 0.3, 0.06, 0.6);
      leg.position.set(0.1, 0.16, side * 0.6);
      root.add(leg);
      return leg;
    });
    root.add(lid, mouth);
    const eyes = eyePair(lid, CREATURE_KINDS.liewood.eyeColour, 0.52, -0.02, 0.3, 0.7);
    return {
      root, eyes,
      pose(creature, time) {
        // Posing, it is a pile of logs; now and then the lid lifts a finger's width and two eyes look out.
        const peek = creature.posing ? Math.max(0, Math.sin(time * 0.9 + creature.pack * 2) - 0.72) * 0.9 + (creature.shuffled > 0 ? 0.16 : 0) : 0.75;
        const open = creature.state === 'windup' ? 0.9 : creature.state === 'strike' ? 0.15 : peek;
        lid.rotation.z = open * 0.7;
        mouth.visible = open > 0.2;
        for (const glow of eyes) glow.visible = open > 0.03;
        legs.forEach((leg, i) => {
          leg.visible = !creature.posing || creature.shuffled > 0;
          leg.rotation.x = (i ? 1 : -1) * 0.6 + Math.sin(creature.stride * 6 + i * 3) * 0.4;
        });
        root.position.y = creature.posing ? 0 : Math.abs(Math.sin(creature.stride * 5)) * 0.12;
      },
    };
  },
};

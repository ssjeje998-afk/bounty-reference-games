// The thirteen pieces added to the first twelve, in the same planked wood: palisade, gate, wattle screen, lens
// post, pitch brazier, tallow lamp, hearth ring, watch platform, snare line, deadfall, bell line, scarecrow and
// smudge pot. Each returns { root, show? } like the models in builtPiecesWithWoodGrain.js.
import * as THREE from '../../vendor/three.module.min.js';
import { block, matte, softGlowTexture, woodGrainTexture } from './woodGrainTexture.js';

export function modelOfALaterPiece(kind) {
  const build = MODELS[kind];
  if (!build) return null;
  const root = new THREE.Group();
  const wood = matte(0xffffff, { map: woodGrainTexture(), emissive: 0x2c1a0c });
  const dark = matte(0x8a6038, { map: woodGrainTexture(), emissive: 0x24140a });
  return { root, show: build(root, wood, dark) ?? undefined };
}

function glow(colour, x, y, z, size) {
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: colour, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  halo.position.set(x, y, z);
  halo.scale.setScalar(size);
  return halo;
}

function round(material, top, bottom, height, x, y, z, sides = 10) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, sides), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const flame = () => new THREE.MeshBasicMaterial({ color: 0xffd27a, fog: false });

const MODELS = {
  palisade(root, wood, dark) {
    // Nine sharpened logs shoulder to shoulder, half as tall again as a wall.
    for (let i = 0; i < 9; i += 1) {
      const height = 2.5 + ((i * 37) % 5) * 0.07;
      root.add(round(i % 2 ? wood : dark, 0.16, 0.17, height, -1.32 + i * 0.33, height / 2, 0, 7));
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 7), i % 2 ? wood : dark);
      tip.position.set(-1.32 + i * 0.33, height + 0.17, 0);
      root.add(tip);
    }
    root.add(block(3.0, 0.14, 0.12, dark, 0, 1.7, 0.16), block(3.0, 0.14, 0.12, dark, 0, 0.7, 0.16));
  },
  gate(root, wood, dark) {
    // Two posts and a lintel, with a door of slats hung between them that stands ajar.
    root.add(block(0.18, 2.0, 0.18, dark, -0.95, 1.0, 0), block(0.18, 2.0, 0.18, dark, 0.95, 1.0, 0), block(2.1, 0.16, 0.2, dark, 0, 2.0, 0));
    const door = new THREE.Group();
    for (let i = 0; i < 4; i += 1) door.add(block(0.36, 1.6, 0.07, i % 2 ? wood : dark, 0.2 + i * 0.4, 0.86, 0));
    door.add(block(1.6, 0.1, 0.1, dark, 0.8, 0.5, 0.05), block(1.6, 0.1, 0.1, dark, 0.8, 1.3, 0.05));
    door.position.set(-0.85, 0, 0);
    door.rotation.y = 0.5;
    root.add(door);
  },
  wattle(root, wood, dark) {
    // Three stakes with reeds woven between them, chest high.
    const reed = matte(0xb8a45a, { emissive: 0x2a2408 });
    const reedDark = matte(0x94823c, { emissive: 0x201a06 });
    for (const x of [-0.66, 0, 0.66]) root.add(block(0.09, 1.5, 0.09, dark, x, 0.75, 0));
    for (let i = 0; i < 7; i += 1) root.add(block(1.44, 0.13, 0.05, i % 2 ? reed : reedDark, 0, 0.2 + i * 0.18, i % 2 ? 0.05 : -0.05));
  },
  lenspost(root, wood, dark) {
    // A post with a ring of wood holding a clear quartz lens, turned to the fire.
    root.add(block(0.13, 1.9, 0.13, dark, 0, 0.95, 0));
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), new THREE.MeshStandardMaterial({ color: 0xd6f0ff, emissive: 0x8fd0ff, emissiveIntensity: 0.6, roughness: 0.05, transparent: true, opacity: 0.8 }));
    lens.scale.set(1, 1, 0.3);
    lens.position.set(0, 1.95, 0);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.05, 6, 18), dark);
    frame.position.copy(lens.position);
    const halo = glow(0xbfe6ff, 0, 1.95, 0.1, 1.9);
    root.add(lens, frame, halo);
    return (piece, time) => { halo.scale.setScalar((piece.lit === false ? 0.01 : 1.9) + Math.sin(time * 6 + piece.x) * 0.12); };
  },
  brazier(root, wood, dark) {
    // A clay bowl of burning pitch on three legs: a broad, smoky, orange flame.
    const clay = matte(0xb0704a, { emissive: 0x2a140a });
    for (let i = 0; i < 3; i += 1) {
      const leg = block(0.08, 0.8, 0.08, dark, Math.cos(i * 2.1) * 0.3, 0.38, Math.sin(i * 2.1) * 0.3);
      leg.rotation.set(Math.sin(i * 2.1) * 0.25, 0, -Math.cos(i * 2.1) * 0.25);
      root.add(leg);
    }
    root.add(round(clay, 0.5, 0.28, 0.32, 0, 0.86, 0, 12));
    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 7), flame());
    fire.position.set(0, 1.35, 0);
    const halo = glow(0xff9030, 0, 1.3, 0, 2.8);
    root.add(fire, halo);
    return (piece, time) => {
      fire.scale.set(1 + Math.sin(time * 11 + piece.x) * 0.15, 1 + Math.sin(time * 8 + piece.z) * 0.2, 1);
      halo.scale.setScalar(2.8 * (1 - (piece.eaten ?? 0) * 0.6) + Math.sin(time * 9) * 0.2);
    };
  },
  tallowlamp(root) {
    // A thumb-pot of tallow with a wick, on the ground.
    const clay = matte(0xb0704a, { emissive: 0x2a140a });
    root.add(round(clay, 0.2, 0.14, 0.18, 0, 0.09, 0, 10));
    const wick = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 6), flame());
    wick.position.set(0, 0.3, 0);
    const halo = glow(0xffc860, 0, 0.3, 0, 1.3);
    root.add(wick, halo);
    return (piece, time) => { halo.scale.setScalar(1.3 + Math.sin(time * 10 + piece.x) * 0.12); };
  },
  hearthring(root) {
    // Twelve baked bricks set on edge round the fire.
    const brick = matte(0xb05a3a, { emissive: 0x3a1408 });
    const brickDark = matte(0x8a4028, { emissive: 0x2a0e06 });
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2;
      const one = block(0.44, 0.3, 0.2, i % 2 ? brick : brickDark, Math.cos(angle) * 1.02, 0.15, Math.sin(angle) * 1.02);
      one.rotation.y = -angle + Math.PI / 2;
      root.add(one);
    }
  },
  watchplatform(root, wood, dark) {
    // Four splayed legs, a floor of planks high above head height, a rail and a ladder.
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const leg = block(0.14, 2.5, 0.14, dark, x * 0.7, 1.22, z * 0.7);
      leg.rotation.set(z * 0.07, 0, -x * 0.07);
      root.add(leg);
    }
    for (let i = 0; i < 5; i += 1) root.add(block(0.3, 0.08, 1.6, i % 2 ? wood : dark, -0.62 + i * 0.31, 2.45, 0));
    root.add(block(1.6, 0.08, 0.08, dark, 0, 3.05, -0.76), block(0.08, 0.6, 0.08, dark, -0.76, 2.75, -0.76), block(0.08, 0.6, 0.08, dark, 0.76, 2.75, -0.76));
    for (let i = 0; i < 6; i += 1) root.add(block(0.5, 0.06, 0.06, wood, 0, 0.35 + i * 0.4, 0.86));
    root.add(block(0.06, 2.5, 0.06, dark, -0.26, 1.25, 0.86), block(0.06, 2.5, 0.06, dark, 0.26, 1.25, 0.86));
  },
  snareline(root, wood, dark) {
    // Two pegs, a rope between them at ankle height, three loops lying off it.
    const rope = matte(0xc9b070);
    root.add(block(0.07, 0.5, 0.07, dark, -1.5, 0.25, 0), block(0.07, 0.5, 0.07, dark, 1.5, 0.25, 0), block(3.0, 0.035, 0.035, rope, 0, 0.3, 0));
    const loops = [-1, 0, 1].map((x) => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 5, 14), rope);
      loop.rotation.x = Math.PI / 2;
      loop.position.set(x, 0.06, 0.3);
      root.add(loop);
      return loop;
    });
    return (piece) => { loops.forEach((loop, i) => { loop.visible = i < piece.usesLeft; }); };
  },
  deadfall(root, wood, dark) {
    // A heavy log propped on a forked stick over a bait of berries.
    const log = round(dark, 0.3, 0.3, 1.9, 0, 0.85, 0, 9);
    log.rotation.set(0, 0, Math.PI / 2 - 0.45);
    const prop = block(0.07, 1.0, 0.07, wood, 0.55, 0.5, 0);
    prop.rotation.z = 0.25;
    const bait = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 5), new THREE.MeshStandardMaterial({ color: 0xd8315a, roughness: 0.5 }));
    bait.position.set(0.2, 0.1, 0);
    root.add(log, prop, bait);
  },
  bellline(root, wood, dark) {
    // A rope at waist height with five bones hung on it that knock together.
    const rope = matte(0xc9b070);
    const boneWhite = matte(0xf0e6d0, { emissive: 0x3a3428 });
    root.add(block(0.08, 1.0, 0.08, dark, -1.5, 0.5, 0), block(0.08, 1.0, 0.08, dark, 1.5, 0.5, 0), block(3.0, 0.035, 0.035, rope, 0, 0.92, 0));
    const bones = [-1, -0.5, 0, 0.5, 1].map((x) => {
      const bone = block(0.06, 0.3, 0.06, boneWhite, x, 0.74, 0);
      root.add(bone);
      return bone;
    });
    return (piece, time) => { bones.forEach((bone, i) => { bone.rotation.z = Math.sin(time * (piece.rangFor > 0 ? 22 : 1.5) + i * 1.3) * (piece.rangFor > 0 ? 0.5 : 0.06); }); };
  },
  scarecrow(root, wood, dark) {
    // A cross of poles in a reed coat, with a gourd head and two painted eyes that never close.
    const reed = matte(0xb8a45a, { emissive: 0x2a2408 });
    root.add(block(0.1, 2.0, 0.1, dark, 0, 1.0, 0), block(1.5, 0.09, 0.09, dark, 0, 1.45, 0));
    root.add(block(0.62, 0.8, 0.3, reed, 0, 1.15, 0), block(0.2, 0.5, 0.2, reed, -0.62, 1.3, 0), block(0.2, 0.5, 0.2, reed, 0.62, 1.3, 0));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), matte(0xe0b060, { emissive: 0x3a2a0c, flatShading: false }));
    head.position.set(0, 1.9, 0);
    root.add(head);
    for (const side of [-1, 1]) for (const face of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
      eye.position.set(side * 0.1, 1.94, face * 0.23);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), new THREE.MeshBasicMaterial({ color: 0x17121f, fog: false }));
      pupil.position.set(side * 0.1, 1.94, face * 0.29);
      root.add(eye, pupil);
    }
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.34, 10), reed);
    hat.position.set(0, 2.2, 0);
    root.add(hat);
  },
  smudgepot(root) {
    // A wide clay pot of smouldering peat under a column of pale smoke.
    const clay = matte(0x9a5a3a, { emissive: 0x2a140a });
    root.add(round(clay, 0.36, 0.26, 0.42, 0, 0.21, 0, 12));
    const ember = round(new THREE.MeshBasicMaterial({ color: 0xff7a30, fog: false }), 0.3, 0.3, 0.04, 0, 0.43, 0, 12);
    const smoke = [0, 1, 2].map((i) => {
      const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: 0xd9d2e6, transparent: true, opacity: 0.42 - i * 0.1, depthWrite: false }));
      puff.scale.set(1.2 + i * 0.6, 1.4 + i * 0.5, 1);
      root.add(puff);
      return puff;
    });
    root.add(ember);
    return (piece, time) => { smoke.forEach((puff, i) => { puff.position.set(Math.sin(time * 0.8 + i) * 0.2 * (i + 1), 1.0 + i * 0.9 + ((time * 0.5 + i * 0.3) % 1) * 0.3, 0); }); };
  },
};

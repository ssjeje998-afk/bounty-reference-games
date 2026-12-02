// Everything you build, in planked wood with real grain: the wall, the roof on four posts, the drying rack with
// what hangs on it, the lantern post, the snare (the thirteen later pieces are in thirteenMorePiecesModelled.js).
// Also the ghost of the piece you are about to place.
import * as THREE from '../../vendor/three.module.min.js';
import { turnOf } from '../build/buildablePieces.js';
import { DRYING_SECONDS } from '../cook/dryingRackPreservesFood.js';
import { modelOfALaterPiece } from './thirteenMorePiecesModelled.js';
import { block, matte, softGlowTexture, woodGrainTexture } from './woodGrainTexture.js';

export function buildPieces(scene) {
  const made = new Map();
  let ghost = null;
  let ghostKey = '';
  return {
    update(world, time) {
      for (const piece of world.pieces) {
        if (!made.has(piece)) {
          const model = modelOf(piece.kind);
          model.root.position.set(piece.x, 0, piece.z);
          model.root.rotation.y = -turnOf(piece);
          scene.add(model.root);
          made.set(piece, model);
        }
      }
      for (const [piece, model] of made) {
        if (!world.pieces.includes(piece)) {
          scene.remove(model.root);
          made.delete(piece);
          continue;
        }
        model.root.rotation.z = Math.sin(time * 34) * piece.wobble * 0.07;
        // A new piece rises out of the ground in a third of a second.
        const risen = Math.min(1, (world.time - piece.builtAt) / 0.3);
        model.root.scale.set(1, 0.3 + 0.7 * risen, 1);
        if (model.show) model.show(piece, time);
      }
      const placing = world.placing;
      const key = placing ? `${placing.kind}` : '';
      if (key !== ghostKey) {
        if (ghost) scene.remove(ghost.root);
        ghost = placing ? ghostOf(placing.kind) : null;
        if (ghost) scene.add(ghost.root);
        ghostKey = key;
      }
      if (ghost && placing) {
        ghost.root.position.set(placing.x, 0.03, placing.z);
        ghost.root.rotation.y = -turnOf(placing);
        ghost.tint.color.setHex(placing.ok ? 0xfff0c0 : 0xff5a4a);
        ghost.tint.opacity = 0.55 + Math.sin(time * 6) * 0.12;
      }
    },
  };
}

function plank() {
  return matte(0xffffff, { map: woodGrainTexture() });
}

function modelOf(kind) {
  const later = modelOfALaterPiece(kind);
  if (later) return later;
  const root = new THREE.Group();
  // A little warmth of their own, so built things never sink to black on the side the fire cannot reach.
  const wood = matte(0xffffff, { map: woodGrainTexture(), emissive: 0x2c1a0c });
  const dark = matte(0x8a6038, { map: woodGrainTexture(), emissive: 0x24140a });
  if (kind === 'wall') {
    for (let i = 0; i < 5; i += 1) {
      const height = 1.75 + ((i * 37) % 5) * 0.06;
      const board = block(0.37, height, 0.09, i % 2 ? wood : dark, -0.8 + i * 0.4, height / 2, 0);
      board.rotation.z = ((i * 13) % 3 - 1) * 0.015;
      root.add(board);
    }
    root.add(block(2.0, 0.12, 0.14, dark, 0, 0.55, 0.02), block(2.0, 0.12, 0.14, dark, 0, 1.4, 0.02));
    return { root };
  }
  if (kind === 'roof') {
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) root.add(block(0.14, 2.2, 0.14, dark, x * 0.95, 1.1, z * 0.95));
    for (let i = 0; i < 6; i += 1) {
      const slat = block(0.38, 0.08, 2.3, i % 2 ? wood : dark, -0.98 + i * 0.39, 2.28 + (i % 2) * 0.03, 0);
      root.add(slat);
    }
    root.add(block(2.3, 0.1, 0.12, dark, 0, 2.2, -1.0), block(2.3, 0.1, 0.12, dark, 0, 2.2, 1.0));
    return { root };
  }
  if (kind === 'rack') {
    for (const side of [-1, 1]) {
      const a = block(0.09, 1.6, 0.09, dark, side * 0.8, 0.75, 0.22);
      a.rotation.x = 0.3;
      const b = block(0.09, 1.6, 0.09, dark, side * 0.8, 0.75, -0.22);
      b.rotation.x = -0.3;
      root.add(a, b);
    }
    root.add(block(1.8, 0.08, 0.08, wood, 0, 1.45, 0));
    const hung = [-0.5, 0, 0.5].map((x) => {
      const food = new THREE.Mesh(new THREE.SphereGeometry(0.17, 6, 5), new THREE.MeshStandardMaterial({ color: 0x8fc4d4, roughness: 0.6, flatShading: true }));
      food.scale.set(0.5, 1.7, 0.9);
      food.position.set(x, 1.1, 0);
      food.castShadow = true;
      root.add(food);
      return food;
    });
    return {
      root,
      show(piece) {
        hung.forEach((food, i) => {
          const item = piece.hung[i];
          food.visible = Boolean(item);
          if (item) {
            const dry = item.dry / DRYING_SECONDS;
            food.material.color.setRGB(0.56 + dry * 0.3, 0.77 - dry * 0.1, 0.83 - dry * 0.45);
          }
        });
      },
    };
  }
  if (kind === 'lantern') {
    root.add(block(0.13, 2.1, 0.13, dark, 0, 1.05, 0), block(0.6, 0.09, 0.09, dark, 0.2, 2.0, 0));
    const lamp = block(0.26, 0.32, 0.26, new THREE.MeshBasicMaterial({ color: 0xffd27a, fog: false }), 0.42, 1.76, 0);
    lamp.castShadow = false;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: 0xffb040, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    halo.position.set(0.42, 1.76, 0);
    halo.scale.setScalar(2.2);
    root.add(lamp, halo);
    return { root, show(piece, time) { halo.scale.setScalar(2.2 + Math.sin(time * 9 + piece.x) * 0.2); } };
  }
  if (kind === 'woodpile') {
    // Split logs stacked four, three, two between a pair of stakes, pale cut ends outward.
    const cut = matte(0xf0d49a, { emissive: 0x2a1c0a });
    [[-0.42, 0.14], [-0.14, 0.14], [0.14, 0.14], [0.42, 0.14], [-0.28, 0.39], [0, 0.39], [0.28, 0.39], [-0.14, 0.64], [0.14, 0.64]].forEach(([z, y], i) => {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.25, 7), i % 2 ? wood : dark);
      log.rotation.z = Math.PI / 2;
      log.position.set(0, y, z);
      log.castShadow = true;
      log.receiveShadow = true;
      const end = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.27, 7), cut);
      end.rotation.z = Math.PI / 2;
      end.position.copy(log.position);
      root.add(log, end);
    });
    root.add(block(0.08, 1.0, 0.08, dark, 0.3, 0.5, 0.6), block(0.08, 1.0, 0.08, dark, 0.3, 0.5, -0.6), block(0.08, 1.0, 0.08, dark, -0.3, 0.5, 0.6), block(0.08, 1.0, 0.08, dark, -0.3, 0.5, -0.6));
    root.rotation.order = 'YXZ';
    return { root };
  }
  if (kind === 'spikes') {
    // A row of crossed, sharpened stakes on a ground rail: it reads as teeth from any side.
    const pale = matte(0xf0d49a, { emissive: 0x30200c });
    root.add(block(2.0, 0.14, 0.16, dark, 0, 0.12, 0));
    for (let i = 0; i < 6; i += 1) {
      const lean = i % 2 ? 0.62 : -0.62;
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.08, 1.25, 5), i % 2 ? wood : dark);
      stake.position.set(-0.85 + i * 0.34, 0.5, Math.sin(lean) * 0.22);
      stake.rotation.x = lean;
      stake.castShadow = true;
      const point = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 5), pale);
      point.position.set(stake.position.x, 0.5 + Math.cos(lean) * 0.7, stake.position.z + Math.sin(lean) * 0.7);
      point.rotation.x = lean;
      root.add(stake, point);
    }
    return { root };
  }
  if (kind === 'lowwall') {
    // Two rails of split log on short stakes, knee high: nothing tall enough to throw a lane.
    for (const x of [-0.9, 0, 0.9]) root.add(block(0.14, 0.9, 0.14, dark, x, 0.45, 0));
    for (const y of [0.3, 0.68]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.05, 8), y > 0.5 ? wood : dark);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, y, 0.06);
      rail.castShadow = true;
      root.add(rail);
    }
    return { root };
  }
  if (kind === 'glasslantern' || kind === 'mirror') {
    const glass = kind === 'glasslantern';
    root.add(block(0.13, glass ? 1.0 : 1.9, 0.13, dark, 0, glass ? 0.5 : 0.95, 0));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: glass ? 0xffc860 : 0xffe2a0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
    if (glass) {
      // A flame shut in a box of knapped flint panes under a little wooden cap.
      const flame = block(0.2, 0.26, 0.2, new THREE.MeshBasicMaterial({ color: 0xffd27a, fog: false }), 0, 1.2, 0);
      flame.castShadow = false;
      const panes = block(0.36, 0.42, 0.36, new THREE.MeshStandardMaterial({ color: 0xcfe6f0, transparent: true, opacity: 0.35, roughness: 0.1 }), 0, 1.22, 0);
      panes.castShadow = false;
      root.add(flame, panes, block(0.46, 0.08, 0.46, dark, 0, 1.47, 0), block(0.42, 0.06, 0.42, dark, 0, 0.99, 0));
      halo.position.set(0, 1.22, 0);
    } else {
      // A round of polished flint in a wooden frame, tilted to look down at the ground.
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 18), new THREE.MeshStandardMaterial({ color: 0xfff4d0, emissive: 0xffb050, emissiveIntensity: 0.5, roughness: 0.15, metalness: 0.7 }));
      disc.rotation.set(Math.PI / 2 - 0.35, 0, 0);
      disc.position.set(0, 1.85, 0.05);
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.05, 6, 18), dark);
      frame.rotation.x = -0.35;
      frame.position.copy(disc.position);
      root.add(disc, frame);
      halo.position.set(0, 1.85, 0.2);
    }
    root.add(halo);
    return { root, show(piece, time) { halo.scale.setScalar((glass ? 2.0 : piece.lit === false ? 0.01 : 1.7) + Math.sin(time * 7 + piece.x) * 0.12); } };
  }
  if (kind === 'thatch') {
    // Two forked posts and a slope of bundled reeds down to the ground behind.
    const reed = matte(0xc9b45a, { emissive: 0x2a2408 });
    const reedDark = matte(0xa08c3c, { emissive: 0x201a06 });
    for (const x of [-0.8, 0.8]) root.add(block(0.12, 1.9, 0.12, dark, x, 0.95, 0.8));
    root.add(block(1.9, 0.1, 0.1, dark, 0, 1.85, 0.8));
    for (let i = 0; i < 7; i += 1) {
      const bundle = block(0.27, 0.1, 2.5, i % 2 ? reed : reedDark, -0.84 + i * 0.28, 1.0 + (i % 2) * 0.03, -0.18);
      bundle.rotation.x = -0.74;
      root.add(bundle);
    }
    return { root };
  }
  if (kind === 'smokehouse') {
    // A shut hut of boards with a peaked roof and a smoke hole, food hanging inside the open door.
    for (let i = 0; i < 5; i += 1) root.add(block(0.36, 1.5, 0.09, i % 2 ? wood : dark, -0.74 + i * 0.37, 0.75, -0.5), block(0.09, 1.5, 0.3, i % 2 ? dark : wood, i < 2 ? -0.9 : 0.9, 0.75, -0.3 + (i % 3) * 0.3));
    for (const side of [-1, 1]) {
      const slope = block(1.15, 0.09, 1.3, side > 0 ? wood : dark, side * 0.48, 1.78, 0);
      slope.rotation.z = -side * 0.55;
      root.add(slope, block(0.3, 1.5, 0.09, dark, side * 0.72, 0.75, 0.5));
    }
    const hung = [-0.3, 0, 0.3].map((x) => {
      const food = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshStandardMaterial({ color: 0xc98a4a, emissive: 0x3a1c08, roughness: 0.6 }));
      food.scale.set(0.5, 1.7, 0.9);
      food.position.set(x, 1.0, 0.42);
      root.add(food);
      return food;
    });
    const smoke = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: 0xc9c2d6, transparent: true, opacity: 0.35, depthWrite: false }));
    smoke.position.set(0, 2.7, 0);
    smoke.scale.set(1.2, 1.8, 1);
    root.add(smoke);
    return { root, show(piece, time) { hung.forEach((food, i) => { food.visible = Boolean(piece.hung[i]); }); smoke.position.x = Math.sin(time * 0.9) * 0.15; } };
  }
  // The snare: a bent stick and a loop of fiber.
  const stick = block(0.05, 0.8, 0.05, dark, -0.2, 0.35, 0);
  stick.rotation.z = -0.5;
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 5, 14), matte(0xc9d77a));
  loop.rotation.x = Math.PI / 2;
  loop.position.set(0.15, 0.06, 0);
  const catchLump = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), matte(0xdcbf86));
  catchLump.position.set(0.15, 0.2, 0);
  root.add(stick, loop, catchLump);
  return { root, show(piece) { catchLump.visible = Boolean(piece.caught); } };
}

function ghostOf(kind) {
  const model = modelOf(kind);
  const tint = new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.6, depthWrite: false });
  model.root.traverse((part) => {
    if (part.isMesh) {
      part.material = tint;
      part.castShadow = false;
      part.receiveShadow = false;
    }
    if (part.isSprite) part.visible = false;
  });
  return { root: model.root, tint };
}

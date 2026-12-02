// The wright: a small hooded figure modelled in rounded forms. A deep red hood with a peak, a face with eyes
// looking out of it, an ochre scarf, a cream tunic belted in leather with a pouch and buckle, a cloak that
// hangs behind and swings with each step, rounded limbs and boots with toes. Walking, chopping, thrusting and
// carrying a piece all read at a glance; whatever tool is in the selected belt slot is in the right hand.
import * as THREE from '../../vendor/three.module.min.js';
import { countOf, heldTool, selectedItem } from '../inventory/beltOfSixSlots.js';
import { ball, block, contactShadow, matte, roundLimb, soft, softGlowTexture, woodGrainTexture } from './woodGrainTexture.js';

export function buildCharacter(scene) {
  const cape = soft(0xd9482a, { emissive: 0x3a0f06 });
  const capeDark = soft(0xa8331c, { emissive: 0x2a0a04 });
  const tunic = soft(0xf4e2b4, { emissive: 0x2c2212 });
  const hose = soft(0x2f6f7c, { emissive: 0x0b2026 });
  const leather = soft(0x4a3020, { emissive: 0x120a05 });
  const skin = soft(0xf6c49a, { emissive: 0x8a5230 });
  const scarf = soft(0xe9b53c, { emissive: 0x3a2806 });
  const wood = matte(0xffffff, { map: woodGrainTexture(), emissive: 0x3a2412, flatShading: false });
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body, contactShadow(0.95, 0.6));
  const limb = (material, length, girth, y, z, taper) => {
    const pivot = roundLimb(material, length, girth, taper);
    pivot.position.set(0, y, z);
    body.add(pivot);
    return pivot;
  };
  const legLeft = limb(hose, 0.62, 0.125, 0.8, -0.15, 0.85);
  const legRight = limb(hose, 0.62, 0.125, 0.8, 0.15, 0.85);
  // Boots with a toe and a turned-down cuff, so you can see which way the feet point.
  for (const leg of [legLeft, legRight]) leg.add(ball(leather, 0.16, 0.07, -0.7, 0, 1.45, 0.72, 0.95), ball(leather, 0.15, 0, -0.5, 0, 1, 0.5, 1));
  body.add(ball(tunic, 0.31, 0, 1.12, 0, 0.82, 1.18, 1.0)); // the tunic
  body.add(ball(tunic, 0.3, 0, 0.84, 0, 0.9, 0.5, 1.08)); // its skirt below the belt
  const beltRing = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.285, 0.1, 16), leather);
  beltRing.position.y = 0.94;
  beltRing.scale.set(0.84, 1, 1.02);
  body.add(beltRing);
  body.add(block(0.05, 0.11, 0.12, soft(0xf0cf62, { emissive: 0x4a3608, metalness: 0.3 }), 0.235, 0.94, 0)); // the buckle
  body.add(ball(leather, 0.13, 0.05, 0.82, 0.3, 0.8, 1, 0.7)); // the pouch the belt items live in
  // The cloak: a mantle over the shoulders, and a long back panel that flares at the hem.
  body.add(ball(capeDark, 0.36, -0.02, 1.42, 0, 0.82, 0.42, 1.08));
  const cloak = new THREE.Group();
  cloak.position.set(-0.2, 1.5, 0);
  const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.46, 0.95, 14, 1, true, Math.PI * 0.5, Math.PI), new THREE.MeshStandardMaterial({ color: 0xd9482a, emissive: 0x3a0f06, roughness: 0.85, side: THREE.DoubleSide }));
  drape.rotation.y = Math.PI / 2;
  drape.position.set(0.02, -0.5, 0);
  drape.castShadow = true;
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 6, 14, Math.PI), capeDark);
  hem.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  hem.position.set(0.02, -0.97, 0);
  cloak.add(drape, hem);
  body.add(cloak);
  const neck = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.075, 8, 16), scarf);
  neck.rotation.x = Math.PI / 2;
  neck.position.set(0.02, 1.52, 0);
  body.add(neck, ball(scarf, 0.07, 0.2, 1.4, 0.1, 0.7, 1.6, 0.8)); // the scarf and its hanging end
  // The head: a round face with eyes, brows and a nose, looking out of a deep hood with a peak.
  const head = new THREE.Group();
  head.position.set(0.02, 1.78, 0);
  head.add(ball(skin, 0.225, 0.02, 0, 0));
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.285, 20, 14, Math.PI + 1.05, Math.PI * 2 - 2.1), new THREE.MeshStandardMaterial({ color: 0xd9482a, emissive: 0x3a0f06, roughness: 0.85, side: THREE.DoubleSide }));
  hood.castShadow = true;
  hood.position.set(-0.02, 0.03, 0);
  const peak = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 12), cape);
  peak.position.set(-0.17, 0.33, 0);
  peak.rotation.z = 0.95;
  peak.castShadow = true;
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.035, 6, 18), capeDark);
  brim.rotation.y = Math.PI / 2;
  brim.scale.set(1, 1.02, 1);
  brim.position.set(0.105, 0.03, 0);
  head.add(hood, peak, brim);
  const white = new THREE.MeshBasicMaterial({ color: 0xfffaf0 });
  const dark = new THREE.MeshBasicMaterial({ color: 0x2a1a14 });
  for (const side of [-1, 1]) {
    head.add(ball(white, 0.052, 0.205, 0.035, side * 0.085, 0.5, 1.1, 1));
    head.add(ball(dark, 0.03, 0.228, 0.03, side * 0.088, 0.5, 1.1, 1));
    head.add(block(0.03, 0.022, 0.085, leather, 0.21, 0.105, side * 0.085));
  }
  head.add(ball(skin, 0.04, 0.245, -0.03, 0), block(0.02, 0.018, 0.07, dark, 0.228, -0.095, 0));
  body.add(head);
  const armLeft = limb(tunic, 0.5, 0.095, 1.42, -0.34, 0.85);
  const armRight = limb(tunic, 0.5, 0.095, 1.42, 0.34, 0.85);
  for (const arm of [armLeft, armRight]) {
    const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.14, 10), leather);
    bracer.position.y = -0.42;
    arm.add(bracer, ball(skin, 0.1, 0, -0.58, 0));
  }
  const hand = new THREE.Group();
  hand.position.set(0, -0.6, 0);
  armRight.add(hand);
  // The wood you carry rides on your back as a tied bundle: what you gathered is on show.
  const bundle = new THREE.Group();
  bundle.position.set(-0.44, 1.2, 0);
  const bundleLogs = [[0, 0], [0.14, 0.02], [0.07, 0.13], [-0.06, 0.13]].map(([x, y]) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.86, 8), wood);
    log.rotation.x = Math.PI / 2;
    log.position.set(-x, y, 0);
    log.castShadow = true;
    bundle.add(log);
    return log;
  });
  bundle.add(block(0.34, 0.3, 0.05, leather, -0.04, 0.06, 0.2), block(0.34, 0.3, 0.05, leather, -0.04, 0.06, -0.2));
  body.add(bundle);

  const spear = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.7, 8), wood);
  shaft.rotation.z = Math.PI / 2;
  shaft.castShadow = true;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.52, 4), new THREE.MeshStandardMaterial({ color: 0xf2f5ff, emissive: 0x596274, roughness: 0.25, metalness: 0.3, flatShading: true }));
  tip.rotation.z = -Math.PI / 2;
  tip.position.x = 1.58;
  const binding = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 8), scarf);
  binding.rotation.z = Math.PI / 2;
  binding.position.x = 1.28;
  spear.add(shaft, tip, binding);
  spear.position.x = 0.35;
  const torch = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 8), wood);
  stick.position.y = 0.3;
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 8), new THREE.MeshBasicMaterial({ color: 0xffc04a, fog: false }));
  flame.position.y = 0.95;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: 0xffa040, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.position.y = 0.95;
  halo.scale.setScalar(1.6);
  torch.add(stick, flame, halo);
  torch.rotation.z = -1.2;
  // The reflector shield: a round of wood faced with knapped flint, held out to throw firelight where you point.
  const shield = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 18), new THREE.MeshStandardMaterial({ color: 0xfff4d0, emissive: 0xffb050, emissiveIntensity: 0.7, roughness: 0.2, metalness: 0.6 }));
  face.rotation.z = Math.PI / 2;
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 6, 18), wood);
  rimRing.rotation.y = Math.PI / 2;
  shield.add(face, rimRing);
  shield.position.set(0.2, 0, 0);
  const hatchet = new THREE.Group();
  const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.7, 8), wood);
  haft.position.y = -0.2;
  hatchet.add(haft, block(0.26, 0.2, 0.05, soft(0xd4dbe8, { metalness: 0.3, roughness: 0.4 }), 0.12, -0.5, 0));
  hand.add(spear, torch, shield, hatchet);
  scene.add(root);

  return {
    root,
    update(world, time) {
      const player = world.player;
      root.position.set(player.x, 0, player.z);
      root.rotation.y = -player.facing;
      const step = Math.sin(player.stride * 3.1) * 0.75 * player.moving;
      // A thrust is a lunge: the feet split, front knee forward.
      const lunge = player.thrust > 0 ? Math.sin((player.thrust / 0.38) * Math.PI) : 0;
      legLeft.rotation.z = step + lunge * 0.55;
      legRight.rotation.z = -step - lunge * 0.5;
      const carried = countOf(world.belt, 'wood');
      bundle.visible = carried > 0 && selectedItem(world.belt) === 'wood';
      bundleLogs.forEach((log, i) => { log.visible = carried > i * 2; });
      cloak.rotation.z = -0.1 - player.moving * 0.3 - lunge * 0.4 + Math.sin(time * 2.3) * 0.04;
      head.rotation.z = player.work ? -0.15 : lunge * -0.08;
      body.position.y = Math.abs(Math.cos(player.stride * 3.1)) * 0.06 * player.moving - lunge * 0.06;
      const tool = heldTool(world.belt);
      const working = player.work && player.work.kind !== 'cook' && player.work.kind !== 'rack';
      spear.visible = tool === 'spear' && !working;
      torch.visible = tool === 'torch' && !working;
      shield.visible = tool === 'shield' && !working;
      hatchet.visible = Boolean(player.work && (player.work.kind === 'tree' || player.work.kind === 'rock'));
      flame.scale.y = 1 + Math.sin(time * 17) * 0.2;
      let right = -step * 0.8;
      let left = step * 0.8;
      body.rotation.z = 0;
      if (player.work) {
        // One stroke: raise, then bring it down hard at the end.
        const k = player.work.progress / player.work.seconds;
        right = 2.6 - Math.pow(k, 3) * 2.3;
        left = 0.6;
        body.rotation.z = -0.12 - Math.pow(k, 3) * 0.2;
      } else if (player.thrust > 0) {
        const k = player.thrust / 0.38;
        right = 1.25;
        left = 0.9;
        body.rotation.z = -0.16 * Math.sin(k * Math.PI);
        hand.position.x = Math.sin(k * Math.PI) * 0.5;
      } else if (world.placing) {
        right = 1.25;
        left = 1.25;
      } else if (tool === 'torch') {
        right = 1.9;
      } else if (tool === 'shield') {
        right = 1.45;
      } else if (tool === 'spear') {
        right = 0.9 - step * 0.3;
      }
      if (player.thrust <= 0) hand.position.x = 0;
      armRight.rotation.z = right;
      armLeft.rotation.z = left;
      // Tools point forward whatever the arm is doing.
      // A thrust drives down at what is in front of you: the things that come up a lane run low.
      spear.rotation.z = -right + (player.thrust > 0 ? -0.34 * Math.sin((player.thrust / 0.38) * Math.PI) : 0.12);
      shield.rotation.z = -right;
      const flash = player.hurt;
      tunic.emissive.setRGB(0.17 + flash * 0.9, 0.13 + flash * 0.1, 0.07 + flash * 0.05);
      cape.emissive.setRGB(0.23 + flash * 0.6, 0.06, 0.025);
      root.scale.setScalar(CHARACTER_SCALE + flash * 0.07);
      root.visible = !world.over || Math.sin(time * 20) > 0 || world.time - world.over.at > 1;
      if (world.over) {
        body.rotation.z = Math.min(1.5, (world.time - world.over.at + (time % 1) * 0) * 3 + 1.5);
        body.position.y = 0.2;
      }
    },
  };
}

export const CHARACTER_SCALE = 1.7;

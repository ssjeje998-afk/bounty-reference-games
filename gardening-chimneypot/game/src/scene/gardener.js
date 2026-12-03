// The gardener of No. 9: a low-poly figure in a red headscarf, chambray shirt with rolled sleeves, mustard apron
// and red wellies, carrying a big copper watering can with a brass rose. Poses: idle, walk, water, plant, harvest.
import * as THREE from 'three';
import { mat } from './palette.js';

const cyl = (rt, rb, h, seg = 8) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(0, -h / 2, 0);
const ball = (r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 12, 9).scale(sx, sy, sz);
function part(parent, geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  parent.add(o);
  return o;
}
const joint = (parent, x, y, z = 0) => { const j = new THREE.Group(); j.position.set(x, y, z); parent.add(j); return j; };

/** The watering can, origin at the top handle where the hand grips. Returns { can, rose }. */
function buildCan() {
  const can = new THREE.Group(), copper = mat(0xd0702e, { metalness: 0.55, roughness: 0.32 }), brass = mat(0xf0c25a, { metalness: 0.7, roughness: 0.3 });
  part(can, cyl(0.15, 0.17, 0.3, 18), copper, 0, -0.13, 0);
  part(can, new THREE.CylinderGeometry(0.155, 0.155, 0.035, 18, 1, true), brass, 0, -0.15, 0);
  part(can, new THREE.CylinderGeometry(0.175, 0.175, 0.035, 18, 1, true), brass, 0, -0.41, 0);
  part(can, new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), mat(0x5a3a1e), 0, -0.125, -0.07);
  part(can, new THREE.TorusGeometry(0.13, 0.022, 6, 14, Math.PI).rotateY(Math.PI / 2), copper, 0, -0.14, -0.02);
  part(can, new THREE.TorusGeometry(0.09, 0.02, 6, 12, Math.PI), copper, 0, -0.27, -0.16).rotation.set(0, -Math.PI / 2, Math.PI / 2);
  const spout = joint(can, 0, -0.36, 0.13);
  spout.rotation.x = 0.82;
  part(spout, new THREE.CylinderGeometry(0.022, 0.04, 0.5, 8).translate(0, 0.25, 0), copper);
  const rose = part(spout, new THREE.CylinderGeometry(0.075, 0.03, 0.08, 14).translate(0, 0.04, 0), brass, 0, 0.49, 0);
  part(rose, new THREE.CircleGeometry(0.075, 14).rotateX(-Math.PI / 2), mat(0x8a6a2a, { metalness: 0.5 }), 0, 0.081, 0);
  return { can, rose };
}

/** Builds the gardener on the deck; returns pose/move handles. */
export function createGardener(scene) {
  const group = new THREE.Group(), body = joint(group, 0, 0);
  group.scale.setScalar(1.12); // a touch heroic so they read at cover scale
  scene.add(group);
  const shirt = mat(0x86acd2), skin = mat(0xc98b62), apron = mat(0xe0a63a), scarf = mat(0xd2473a), boot = mat(0xc0432f, { roughness: 0.4 });

  const legs = [-1, 1].map((s) => {
    const hip = joint(body, s * 0.1, 0.86);
    part(hip, cyl(0.085, 0.075, 0.56), mat(0x3d4a5c));
    part(hip, cyl(0.085, 0.08, 0.3, 10), boot, 0, -0.52, 0);
    part(hip, ball(0.085, 1, 0.6, 1.5), boot, 0, -0.82, 0.05);
    return hip;
  });
  const torso = joint(body, 0, 0.86);
  part(torso, cyl(0.2, 0.18, 0.52, 10).translate(0, 0.52, 0), shirt);
  part(torso, new THREE.BoxGeometry(0.34, 0.6, 0.04).translate(0, 0.08, 0), apron, 0, 0, 0.19);
  part(torso, new THREE.BoxGeometry(0.16, 0.1, 0.02), mat(0xc58a28), 0, -0.02, 0.215);
  part(torso, cyl(0.2, 0.2, 0.12, 10).translate(0, 0.06, 0), apron);
  for (const s of [-1, 1]) part(torso, new THREE.BoxGeometry(0.04, 0.32, 0.03), apron, s * 0.12, 0.42, 0.17).rotation.z = -s * 0.25;
  const head = joint(torso, 0, 0.58);
  part(head, cyl(0.06, 0.06, 0.08), skin, 0, 0.06, 0);
  part(head, ball(0.135, 1, 1.08, 1), skin, 0, 0.15, 0.01);
  part(head, ball(0.018), mat(0xb8714a), 0, 0.13, 0.142);
  for (const s of [-1, 1]) {
    part(head, ball(0.016), mat(0x2a2320), s * 0.048, 0.165, 0.122);
    part(head, ball(0.022, 1, 0.6, 0.5), mat(0xe08a72), s * 0.078, 0.12, 0.105);
  }
  part(head, ball(0.15, 1, 0.62, 1.05), scarf, 0, 0.235, -0.03);
  part(head, ball(0.06, 1.3, 0.8, 1), scarf, 0, 0.25, -0.17);
  part(head, ball(0.075), mat(0x3a2a22), 0, 0.14, -0.12);

  // arms[0] is the right arm (the figure faces +z), which carries the can.
  const arms = [-1, 1].map((s) => {
    const shoulder = joint(torso, s * 0.25, 0.48);
    part(shoulder, ball(0.075), shirt);
    part(shoulder, cyl(0.07, 0.062, 0.27), shirt);
    part(shoulder, cyl(0.072, 0.072, 0.06), mat(0x6f95bd), 0, -0.24, 0);
    const elbow = joint(shoulder, 0, -0.28);
    part(elbow, cyl(0.05, 0.045, 0.25), skin);
    const hand = joint(elbow, 0, -0.28);
    part(hand, ball(0.055, 1, 1.1, 0.9), skin);
    return { shoulder, elbow, hand };
  });
  const { can, rose } = buildCan();
  can.scale.setScalar(1.15);
  arms[0].hand.add(can);

  let tilt = 0;
  const [hold, free] = arms, v = new THREE.Vector3();
  function levelCan() {
    // Keep the can upright whatever the arm does, then tip it forward to pour.
    can.rotation.x = -(hold.shoulder.rotation.x + hold.elbow.rotation.x + torso.rotation.x) + tilt * 0.62;
    can.rotation.z = -hold.shoulder.rotation.z;
  }
  return {
    group,
    /** 'idle' | 'water' | 'plant' | 'harvest' | 'walk'; t in seconds drives the small motions. */
    setPose(name, t = 0) {
      const sw = Math.sin(t * 7), R = (o, x, z = 0) => o.rotation.set(x, 0, z);
      for (const j of [hold.shoulder, hold.elbow, free.shoulder, free.elbow, torso, head, ...legs]) j.rotation.set(0, 0, 0);
      body.position.y = 0;
      R(hold.shoulder, 0, -0.14);
      R(free.shoulder, 0, 0.1);
      if (name === 'walk') {
        legs[0].rotation.x = sw * 0.5; legs[1].rotation.x = -sw * 0.5;
        R(hold.shoulder, -sw * 0.25, -0.14); R(free.shoulder, sw * 0.5, 0.1);
        body.position.y = Math.abs(Math.cos(t * 7)) * 0.03;
      } else if (name === 'water') {
        torso.rotation.x = 0.1; head.rotation.x = 0.3;
        R(hold.shoulder, -0.8, -0.2); R(hold.elbow, -0.25);
        R(free.shoulder, -0.25, 0.4); R(free.elbow, -1.4);
      } else if (name === 'plant' || name === 'harvest') {
        body.position.y = -0.2; torso.rotation.x = 0.65; head.rotation.x = -0.2;
        legs[0].rotation.x = -0.9; legs[1].rotation.x = 0.3;
        R(free.shoulder, -1.0 - (name === 'harvest' ? 0.35 : 0) + sw * 0.08, 0.1);
        R(hold.shoulder, name === 'harvest' ? -1.0 : -0.25, -0.14);
      } else {
        torso.rotation.y = Math.sin(t * 0.8) * 0.04;
        head.rotation.y = Math.sin(t * 0.5) * 0.25;
        body.position.y = Math.sin(t * 2) * 0.006;
      }
      if (name !== 'water') tilt = 0;
      levelCan();
    },
    moveTo(x, z) { group.position.set(x, 0, z); },
    faceTo(x, z) { group.rotation.y = Math.atan2(x - group.position.x, z - group.position.z); },
    /** World position of the can's rose, where the water leaves (about 1.0 m ahead, 0.35 m right, 0.63 m up when pouring). */
    canSpout() { group.updateMatrixWorld(true); return rose.localToWorld(v.set(0, 0.08, 0)).clone(); },
    setCanTilt(k) { tilt = Math.min(1, Math.max(0, k)); levelCan(); },
  };
}

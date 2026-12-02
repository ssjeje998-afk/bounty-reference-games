// The things you gather from in the four far grounds, each showing what is left in it: white birches with curls
// of bark, hazel bushes with nuts, clay banks and peat cuttings, cattails, herb patches in flower, mushroom
// rings, salt licks, quartz veins and charred stumps. The shape of each comes from its line in gather/resources.
import * as THREE from '../../vendor/three.module.min.js';
import { RESOURCE_NODES } from '../gather/gatherFromTheFarGrounds.js';
import { matte } from './woodGrainTexture.js';

export function buildFarResources(scene, world) {
  const made = world.nodes.map((node) => {
    const look = RESOURCE_NODES[node.kind].look;
    const group = new THREE.Group();
    const marks = SHAPES[look.shape](group, matte(look.colour, { emissive: 0x0c0a08 }), matte(look.accent, { emissive: 0x141008 }), RESOURCE_NODES[node.kind].holds, look);
    group.position.set(node.x, 0, node.z);
    group.rotation.y = node.turn;
    group.scale.setScalar(node.size);
    scene.add(group);
    return { group, marks };
  });
  return {
    update(world, time) {
      world.nodes.forEach((node, i) => {
        made[i].marks.forEach((mark, n) => { mark.visible = n < node.left; });
        made[i].group.rotation.z = Math.sin(time * 30) * (node.rustle ?? 0) * 0.07;
      });
    },
  };
}

function part(geometry, material, x, y, z, parent) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Each returns the small parts that stand for "one left": they vanish one by one as the node is worked. */
const SHAPES = {
  trunk(group, body, accent, holds, look) {
    const height = look.short ? 1.1 : 4.2;
    part(new THREE.CylinderGeometry(look.short ? 0.3 : 0.16, look.short ? 0.36 : 0.22, height, 8), body, 0, height / 2, 0, group);
    if (!look.short) {
      for (let i = 0; i < 3; i += 1) part(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 8), matte(0x2a2420), 0, 0.9 + i * 0.9, 0, group);
      for (let i = 0; i < 4; i += 1) part(new THREE.IcosahedronGeometry(0.9, 0), accent, Math.cos(i * 1.7) * 0.6, 3.9 + (i % 2) * 0.6, Math.sin(i * 1.7) * 0.6, group).scale.set(1, 0.7, 1);
    }
    return Array.from({ length: holds }, (_, i) => part(new THREE.BoxGeometry(0.28, 0.4, 0.06), look.short ? body : matte(0xfff6e0), Math.cos(i * 2.1) * 0.22, 0.7 + i * 0.36, Math.sin(i * 2.1) * 0.22, group));
  },
  bush(group, body, accent, holds) {
    part(new THREE.IcosahedronGeometry(0.75, 0), body, 0, 0.6, 0, group).scale.set(1.1, 0.9, 1.1);
    return Array.from({ length: holds }, (_, i) => part(new THREE.SphereGeometry(0.13, 6, 5), accent, Math.cos(i * 2.1) * 0.6, 0.7 + (i % 2) * 0.3, Math.sin(i * 2.1) * 0.6, group));
  },
  mound(group, body, accent, holds) {
    part(new THREE.SphereGeometry(0.9, 9, 6), body, 0, 0, 0, group).scale.set(1.2, 0.45, 1);
    return Array.from({ length: holds }, (_, i) => part(new THREE.BoxGeometry(0.4, 0.26, 0.3), accent, -0.45 + i * 0.45, 0.42, 0.1 * (i % 2), group));
  },
  stalks(group, body, accent, holds) {
    for (let i = 0; i < 7; i += 1) part(new THREE.ConeGeometry(0.05, 1.0, 4), body, Math.cos(i * 0.9) * 0.3, 0.5, Math.sin(i * 0.9) * 0.3, group).rotation.set(Math.sin(i * 2.3) * 0.2, 0, Math.cos(i * 1.7) * 0.2);
    return Array.from({ length: holds }, (_, i) => part(new THREE.SphereGeometry(0.11, 6, 5), accent, Math.cos(i * 2.1) * 0.25, 1.0 + i * 0.08, Math.sin(i * 2.1) * 0.25, group));
  },
  caps(group, body, accent, holds) {
    return Array.from({ length: holds }, (_, i) => {
      const stem = part(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 6), accent, Math.cos(i * 2.1) * 0.4, 0.15, Math.sin(i * 2.1) * 0.4, group);
      part(new THREE.SphereGeometry(0.2, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), body, 0, 0.14, 0, stem);
      return stem;
    });
  },
  stone(group, body, accent, holds) {
    part(new THREE.DodecahedronGeometry(0.75, 0), body, 0, 0.35, 0, group).scale.set(1.2, 0.75, 1);
    return Array.from({ length: holds }, (_, i) => part(new THREE.OctahedronGeometry(0.2, 0), accent, Math.cos(i * 2.1) * 0.45, 0.75, Math.sin(i * 2.1) * 0.4, group));
  },
};

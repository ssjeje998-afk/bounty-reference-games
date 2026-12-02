// The pinewood: every tree is a tapering trunk under four overlapping skirts of boughs, drawn as instances.
// Each skirt is darker underneath and paler at its tip with a ragged hem, so firelight and the moon's rim light
// pick out the layers. Tiers sway in the wind, a chopped tree shudders, a felled one is a stump, and trees
// standing between the camera and you step aside. A soft pool of shade sits each tree on the ground.
import * as THREE from '../../vendor/three.module.min.js';
import { hashOfPoint } from '../world/seededRandom.js';
import { soft, softGlowTexture } from './woodGrainTexture.js';

const TIERS = 4;

function boughSkirt(tier) {
  const geometry = new THREE.ConeGeometry(1.7 - tier * 0.34, 2.1, 12, 3);
  const at = geometry.attributes.position;
  const tone = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i += 1) {
    const k = at.getY(i) / 2.1 + 0.5;
    // The hem is ragged: every other bough hangs lower and reaches further.
    if (k < 0.05) {
      const around = Math.atan2(at.getZ(i), at.getX(i));
      const long = Math.sin(around * 6 + tier * 1.3) > 0 ? 1.12 : 0.84;
      at.setXYZ(i, at.getX(i) * long, at.getY(i) - (long > 1 ? 0.16 : -0.08), at.getZ(i) * long);
    }
    tone.set([0.5 + k * 0.75, 0.52 + k * 0.72, 0.6 + k * 0.5], i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(tone, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function buildPines(scene, world) {
  const count = world.trees.length;
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.34, 1, 9), soft(0x70503a, { roughness: 1 }), count);
  const tiers = Array.from({ length: TIERS }, (_, tier) => new THREE.InstancedMesh(boughSkirt(tier), soft(0xffffff, { vertexColors: true, roughness: 0.95 }), count));
  const shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: softGlowTexture(), color: 0x04030a, transparent: true, opacity: 0.55, depthWrite: false }), count);
  shade.renderOrder = 4;
  shade.frustumCulled = false;
  scene.add(shade);
  const tint = new THREE.Color();
  world.trees.forEach((tree, i) => {
    const hue = hashOfPoint(tree.x, tree.z);
    for (const tier of tiers) tier.setColorAt(i, tint.setRGB(0.15 + hue * 0.12, 0.4 + hue * 0.16, 0.3 + hue * 0.1));
  });
  for (const mesh of [trunks, ...tiers]) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
  const place = new THREE.Object3D();
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);

  return {
    update(world, time) {
      const wind = world.weather.wind;
      const cameraZ = world.camera.focusZ;
      world.trees.forEach((tree, i) => {
        // Trees in the foreground, between the camera and the camp, are cut away so they never hide the player.
        const inTheWay = tree.z > cameraZ + 4.5 && Math.abs(tree.x - world.camera.focusX) < 9 + (tree.z - cameraZ) * 0.5;
        if (inTheWay) {
          trunks.setMatrixAt(i, hidden);
          shade.setMatrixAt(i, hidden);
          for (const tier of tiers) tier.setMatrixAt(i, hidden);
          return;
        }
        const shudder = Math.sin(time * 38) * tree.shake * 0.07;
        const trunkHeight = tree.felled ? 0.45 : tree.height * 0.5;
        place.position.set(tree.x, trunkHeight / 2, tree.z);
        place.rotation.set(0, tree.lean, shudder);
        place.scale.set(1, trunkHeight, 1);
        place.updateMatrix();
        trunks.setMatrixAt(i, place.matrix);
        place.position.set(tree.x, 0.05, tree.z);
        place.rotation.set(0, 0, 0);
        place.scale.setScalar(tree.felled ? 1.4 : tree.height * 0.62);
        place.updateMatrix();
        shade.setMatrixAt(i, place.matrix);
        const sway = (0.02 + wind.strength * 0.07) * Math.sin(time * (1.1 + wind.strength) + tree.lean * 3);
        tiers.forEach((tier, level) => {
          if (tree.felled) {
            tier.setMatrixAt(i, hidden);
            return;
          }
          const lift = tree.height * (0.3 + level * 0.165);
          const lean = sway * (1 + level * 0.8);
          place.position.set(tree.x + wind.dx * lean * lift, lift + 1.15, tree.z + wind.dz * lean * lift);
          place.rotation.set(wind.dz * lean + shudder, tree.lean + level * 0.6, -wind.dx * lean + shudder);
          const girth = tree.height / 6.0;
          place.scale.set(girth, tree.height / 6.6, girth);
          place.updateMatrix();
          tier.setMatrixAt(i, place.matrix);
        });
      });
      trunks.instanceMatrix.needsUpdate = true;
      shade.instanceMatrix.needsUpdate = true;
      for (const tier of tiers) tier.instanceMatrix.needsUpdate = true;
    },
  };
}

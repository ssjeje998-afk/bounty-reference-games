// The ground, painted: one mesh tinted by biome (clearing, pinewood floor, stream bank, flint scree) under a
// forest-floor texture of moss, leaf litter and pebbles; a ring of earth worn bare round the fire with trodden
// paths leading off to the stream and the scree; thick grass that catches the firelight; and the stream as a
// rippling ribbon that carries a long streak of moonlight at night, with rings where fish rise.
import * as THREE from '../../vendor/three.module.min.js';
import { STREAM_HALF_WIDTH, biomeAt, streamCentreX } from '../world/biomes.js';
import { hashOfPoint } from '../world/seededRandom.js';
import { forestFloorTexture, rippleTexture, soft, softGlowTexture } from './woodGrainTexture.js';

export function buildGround(scene, world) {
  const geometry = new THREE.PlaneGeometry(190, 190, 126, 126);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.attributes.position;
  const colours = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const z = position.getZ(i);
    const tint = biomeAt(x, z).ground;
    const patch = hashOfPoint(Math.round(x / 3), Math.round(z / 3));
    const shade = 0.86 + hashOfPoint(Math.round(x), Math.round(z)) * 0.2 + patch * 0.16;
    const bare = wornBare(x, z);
    // Moss creeps in where the clearing meets the trees.
    const moss = Math.max(0, Math.min(1, (Math.hypot(x, z) - 9) / 8)) * (0.4 + patch * 0.6) * 0.5;
    colours[i * 3] = ((tint[0] * (1 - moss) + 0.2 * moss) * (1 - bare) + 0.5 * bare) * shade * 0.9;
    colours[i * 3 + 1] = ((tint[1] * (1 - moss) + 0.4 * moss) * (1 - bare) + 0.4 * bare) * shade * 0.9;
    colours[i * 3 + 2] = ((tint[2] * (1 - moss) + 0.24 * moss) * (1 - bare) + 0.28 * bare) * shade * 0.9;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  const floor = forestFloorTexture();
  floor.repeat.set(26, 26);
  const ground = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, map: floor, roughness: 1, metalness: 0 }));
  ground.receiveShadow = true;
  scene.add(ground);

  const water = buildStream();
  scene.add(water);
  scene.add(buildGrass(world));
  // Moonlight lying on the water in one long broken streak.
  const glitter = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 30), new THREE.MeshBasicMaterial({ map: softGlowTexture(), color: 0xdfe6ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  glitter.rotation.x = -Math.PI / 2;
  glitter.position.set(streamCentreX(-9), 0.06, -9);
  scene.add(glitter);

  const rings = world.fishing.map((spot) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 20), new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.7, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(spot.x, 0.06, spot.z);
    scene.add(ring);
    return ring;
  });

  return {
    update(time, darkness, world) {
      water.material.map.offset.y = -time * 0.12;
      water.material.emissiveIntensity = 0.12 + darkness * 0.5;
      glitter.material.opacity = darkness * (0.5 + Math.sin(time * 3.1) * 0.08) * (1 - (world?.weather.rain ?? 0) * 0.7);
      rings.forEach((ring, i) => {
        const pulse = (time * 0.6 + i * 0.37) % 1;
        ring.scale.setScalar(0.5 + pulse * 1.6);
        ring.material.opacity = (1 - pulse) * 0.75;
      });
    },
  };
}

/** 0 to 1: how bare the earth is trodden here: a ring round the fire, a path west to the stream, one east to the scree. */
export function wornBare(x, z) {
  const ragged = (hashOfPoint(Math.round(x * 2), Math.round(z * 2)) - 0.5) * 0.9;
  const ring = Math.max(0, 1 - Math.max(0, Math.hypot(x, z) + ragged - 3.2) / 2.2);
  const west = x < -2 && x > -18 ? Math.max(0, 1 - Math.abs(z - Math.sin(x * 0.4) * 1.2 + ragged * 0.6) / 1.1) * 0.75 : 0;
  const east = x > 2 && x < 18 ? Math.max(0, 1 - Math.abs(z + 0.5 + Math.sin(x * 0.33) * 1.4 + ragged * 0.6) / 1.0) * 0.7 : 0;
  return Math.min(1, Math.max(ring, west, east));
}

function buildStream() {
  const points = [];
  const uvs = [];
  const index = [];
  let row = 0;
  for (let z = -95; z <= 95; z += 2) {
    const centre = streamCentreX(z);
    points.push(centre - STREAM_HALF_WIDTH, 0.04, z, centre + STREAM_HALF_WIDTH, 0.04, z);
    uvs.push(0, z * 0.12, 1, z * 0.12);
    if (row > 0) index.push(row * 2 - 2, row * 2, row * 2 - 1, row * 2 - 1, row * 2, row * 2 + 1);
    row += 1;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ map: rippleTexture(), roughness: 0.3, metalness: 0.15, emissive: 0x3f78b0, emissiveIntensity: 0.15 });
  const water = new THREE.Mesh(geometry, material);
  water.receiveShadow = true;
  return water;
}

function buildGrass(world) {
  const most = 2600;
  // A blade is a thin cone, paler toward its tip; a tuft is three of them leaning apart.
  const blade = new THREE.ConeGeometry(0.055, 0.5, 4, 2);
  const tone = new Float32Array(blade.attributes.position.count * 3);
  for (let i = 0; i < blade.attributes.position.count; i += 1) {
    const k = blade.attributes.position.getY(i) / 0.5 + 0.5;
    tone.set([0.55 + k * 0.6, 0.6 + k * 0.55, 0.5 + k * 0.3], i * 3);
  }
  blade.setAttribute('color', new THREE.BufferAttribute(tone, 3));
  const blades = new THREE.InstancedMesh(blade, soft(0xffffff, { vertexColors: true, roughness: 1 }), most);
  const place = new THREE.Object3D();
  const tint = new THREE.Color();
  let count = 0;
  for (let i = 0; i < 9000 && count < most - 3; i += 1) {
    const x = (hashOfPoint(i, 3.1) - 0.5) * 64;
    const z = (hashOfPoint(i, 9.7) - 0.5) * 64;
    const biome = biomeAt(x, z).key;
    if (biome === 'flintScree' || Math.abs(x - streamCentreX(z)) < STREAM_HALF_WIDTH + 0.2) continue;
    if (wornBare(x, z) > 0.25 + hashOfPoint(i, 6) * 0.4) continue;
    if (world.trees.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 0.6)) continue;
    const dry = hashOfPoint(i, 7);
    for (let b = 0; b < 3; b += 1) {
      place.position.set(x + (hashOfPoint(i, b + 11) - 0.5) * 0.22, 0.2, z + (hashOfPoint(i, b + 15) - 0.5) * 0.22);
      place.rotation.set((hashOfPoint(i, b + 1) - 0.5) * 0.7, hashOfPoint(i, 2) * 6, (hashOfPoint(i, b + 4) - 0.5) * 0.7);
      place.scale.setScalar(0.6 + hashOfPoint(i, 5 + b) * 1.0);
      place.updateMatrix();
      blades.setMatrixAt(count, place.matrix);
      blades.setColorAt(count, tint.setRGB(0.36 + dry * 0.34, 0.5 + dry * 0.16, 0.2 + dry * 0.06));
      count += 1;
    }
  }
  blades.count = count;
  blades.receiveShadow = true;
  return blades;
}

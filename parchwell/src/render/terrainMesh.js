import * as THREE from '../../vendor/three.module.min.js';
import { sampleTerrainHeight, getBiomeInfoAt } from '../world/canyonBiomes.js';
import { createSeededRng } from '../save/seedPrng.js';
import { createCanyonToonMaterial } from '../shader/canyonToonShader.js';

export function createTerrainMesh(atlas, seed = 42) {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(116, 116, 76, 76);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const color = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = sampleTerrainHeight(x, z);
    pos.setY(i, y);
    const dist = Math.hypot(x, z);
    if (dist < 7.2) {
      color.set('#7a5338');
    } else if (dist < 13.5) {
      color.set('#cfa96c');
    } else {
      const biome = getBiomeInfoAt(x, z);
      color.set(biome.sandColor);
      if (y > 1.25) color.lerp(new THREE.Color(biome.rockColor), 0.6);
    }
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const groundMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: atlas?.sand || null,
    roughness: 0.9,
    metalness: 0.04,
    flatShading: true,
  });
  const ground = new THREE.Mesh(geo, groundMat);
  ground.receiveShadow = true;
  group.add(ground);
  group.add(buildCanyonMesaRing(atlas, seed + 10));
  group.add(buildPalmGroves(atlas, seed + 20));
  return group;
}

export function buildCanyonMesaRing(atlas, seed = 52) {
  const rng = createSeededRng(seed);
  const ring = new THREE.Group();
  const mesaMat = createCanyonToonMaterial({ color: '#c96d44', shadowColor: '#6d3620', rimColor: '#ffba49', rimStrength: 0.45 });
  const rockMat = new THREE.MeshStandardMaterial({ color: '#9c5233', map: atlas?.terracotta || null, roughness: 0.88, flatShading: true });
  const spireMat = createCanyonToonMaterial({ color: '#a84f30', shadowColor: '#522618', rimColor: '#e8a258', rimStrength: 0.4 });

  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2 + rng.range(-0.06, 0.06);
    const radius = rng.range(37, 49);
    const w = rng.range(6.5, 13.5);
    const h = rng.range(8.5, 17.5);
    const mesa = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.5, w * 0.86, h, 6), i % 2 === 0 ? mesaMat : rockMat);
    mesa.position.set(Math.cos(angle) * radius, h * 0.44, Math.sin(angle) * radius);
    mesa.rotation.y = rng.range(0, Math.PI);
    mesa.castShadow = true;
    mesa.receiveShadow = true;
    ring.add(mesa);
    if (i % 4 === 1) {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(w * 0.28, h * 1.15, 5), spireMat);
      spire.position.set(Math.cos(angle + 0.09) * (radius - 3), h * 0.5, Math.sin(angle + 0.09) * (radius - 3));
      spire.castShadow = true;
      ring.add(spire);
    }
  }
  const archSpecs = [{ angle: -1.85, r: 39 }, { angle: -0.95, r: 41 }];
  for (const spec of archSpecs) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(6.8, 1.5, 6, 12, Math.PI), mesaMat);
    arch.position.set(Math.cos(spec.angle) * spec.r, 2.2, Math.sin(spec.angle) * spec.r);
    arch.rotation.y = spec.angle + Math.PI * 0.5;
    arch.castShadow = true;
    ring.add(arch);
  }
  return ring;
}

export function buildPalmGroves(atlas, seed = 62) {
  const rng = createSeededRng(seed);
  const grove = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#7c4128', roughness: 0.9, flatShading: true });
  const frondMat = new THREE.MeshStandardMaterial({ color: '#4a8c56', map: atlas?.reed || null, roughness: 0.78, flatShading: true });
  const rimAngles = [-2.65, -2.2, -1.7, -1.2, 2.85, 2.45];

  for (const baseAngle of rimAngles) {
    const angle = baseAngle + rng.range(-0.08, 0.08);
    const dist = rng.range(11.0, 14.2);
    const palm = new THREE.Group();
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    palm.position.set(x, sampleTerrainHeight(x, z), z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 4.4, 6), trunkMat);
    trunk.position.y = 2.1;
    trunk.rotation.z = rng.range(-0.14, 0.14);
    trunk.castShadow = true;
    palm.add(trunk);
    for (let f = 0; f < 5; f++) {
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.1, 4), frondMat);
      const fa = (f / 5) * Math.PI * 2;
      frond.position.set(Math.cos(fa) * 0.88, 4.25, Math.sin(fa) * 0.88);
      frond.rotation.z = -Math.cos(fa) * 1.1;
      frond.rotation.x = Math.sin(fa) * 1.1;
      frond.castShadow = true;
      palm.add(frond);
    }
    grove.add(palm);
  }
  return grove;
}

// The things you gather from, each showing what is left in it: berries dotted on a bush, blades in a reed clump,
// pale flint glints on a scree stone. A stripped bush is plainly bare.
import * as THREE from '../../vendor/three.module.min.js';
import { matte } from './woodGrainTexture.js';

export function buildForage(scene, world) {
  const berryRed = new THREE.MeshStandardMaterial({ color: 0xd8315a, roughness: 0.5, emissive: 0x220408 });
  const leaf = matte(0x3f6b35);
  const reedGreen = matte(0xa9b85a);
  const stone = matte(0x8b8e99);
  const glint = new THREE.MeshStandardMaterial({ color: 0xdfe6f5, roughness: 0.25, metalness: 0.3, flatShading: true });
  const bushes = world.bushes.map((bush) => {
    const group = new THREE.Group();
    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 0), leaf);
    body.scale.set(1.15, 0.8, 1.15);
    body.position.y = 0.45;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    const berries = [0, 1, 2, 3].map((i) => {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 5), berryRed);
      const angle = i * 1.7 + bush.x;
      berry.position.set(Math.cos(angle) * 0.5, 0.55 + (i % 2) * 0.25, Math.sin(angle) * 0.5);
      group.add(berry);
      return berry;
    });
    group.position.set(bush.x, 0, bush.z);
    scene.add(group);
    return { group, berries };
  });
  const reeds = world.reeds.map((reed) => {
    const group = new THREE.Group();
    const blades = [0, 1, 2, 3, 4, 5].map((i) => {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.05, 1.3, 4), reedGreen);
      blade.position.set(Math.cos(i * 1.1) * 0.22, 0.65, Math.sin(i * 1.1) * 0.22);
      blade.rotation.set(Math.sin(i * 2.3) * 0.22, 0, Math.cos(i * 1.7) * 0.22);
      blade.castShadow = true;
      group.add(blade);
      return blade;
    });
    group.position.set(reed.x, 0, reed.z);
    scene.add(group);
    return { group, blades };
  });
  const rocks = world.rocks.map((rock) => {
    const group = new THREE.Group();
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(rock.size, 0), stone);
    body.scale.set(1.2, 0.75, 1);
    body.position.y = rock.size * 0.45;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    const glints = [0, 1, 2].map((i) => {
      const shard = new THREE.Mesh(new THREE.TetrahedronGeometry(0.2, 0), glint);
      shard.position.set(Math.cos(i * 2.1) * rock.size * 0.6, rock.size * 0.8, Math.sin(i * 2.1) * rock.size * 0.5);
      group.add(shard);
      return shard;
    });
    group.position.set(rock.x, 0, rock.z);
    group.rotation.y = rock.turn;
    scene.add(group);
    return { group, glints };
  });

  return {
    update(world, time) {
      world.bushes.forEach((bush, i) => {
        bushes[i].berries.forEach((berry, n) => { berry.visible = n < bush.berries; });
        bushes[i].group.rotation.z = Math.sin(time * 30) * (bush.rustle ?? 0) * 0.08;
      });
      world.reeds.forEach((reed, i) => {
        reeds[i].blades.forEach((blade, n) => { blade.visible = n < reed.fiber * 2; });
        reeds[i].group.rotation.z = Math.sin(time * 1.4 + i) * 0.05 * (1 + world.weather.wind.strength * 2) + Math.sin(time * 30) * (reed.rustle ?? 0) * 0.1;
      });
      world.rocks.forEach((rock, i) => {
        rocks[i].glints.forEach((shard, n) => { shard.visible = n < rock.flint; });
        rocks[i].group.position.y = -(rock.knock ?? 0) * 0.05;
      });
    },
  };
}

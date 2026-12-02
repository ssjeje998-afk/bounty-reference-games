// The fire: a ring of stones, a pile of logs that is the fuel you have fed it, flames that lean with the wind,
// and the shadow-casting point light that makes every built piece throw its long shadow out across the ground.
// Lantern posts and the torch get their own (shadowless) warm lights.
import * as THREE from '../../vendor/three.module.min.js';
import { SECONDS_OF_LIGHT_PER_WOOD } from '../build/buildablePieces.js';
import { matte, softGlowTexture, woodGrainTexture } from './woodGrainTexture.js';

export function buildFire(scene, world) {
  const root = new THREE.Group();
  root.position.set(world.fire.x, 0, world.fire.z);
  const stone = matte(0x8a8580);
  for (let i = 0; i < 9; i += 1) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), stone);
    rock.position.set(Math.cos(i * 0.7) * 0.78, 0.1, Math.sin(i * 0.7) * 0.78);
    rock.rotation.set(i, i * 2, 0);
    rock.receiveShadow = true;
    root.add(rock);
  }
  const logWood = matte(0xffffff, { map: woodGrainTexture() });
  const logs = [];
  for (let i = 0; i < 12; i += 1) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 6), logWood);
    const layer = Math.floor(i / 3);
    log.rotation.set(Math.PI / 2, 0, (i % 3) * 1.05 + layer * 0.5);
    log.position.set(Math.cos(i * 2.1) * 0.12, 0.1 + layer * 0.16, Math.sin(i * 2.1) * 0.12);
    root.add(log);
    logs.push(log);
  }
  const flames = [0xff5a12, 0xff8a1e, 0xffc24a].map((colour, i) => {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.42 - i * 0.11, 1.3 - i * 0.28, 7), new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.92, fog: false }));
    root.add(flame);
    return flame;
  });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: 0xff9a3c, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  glow.position.y = 0.9;
  root.add(glow);
  // The air itself glows: a wide low haze of firelight over the whole lit ground, and a tall soft column above the flames.
  const haze = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: 0xff7a2a, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  haze.position.y = 1.0;
  const column = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: 0xffb060, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  column.position.y = 2.6;
  root.add(haze, column);
  scene.add(root);

  const light = new THREE.PointLight(0xff8a2c, 0, 20, 0.5);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.near = 0.25;
  light.shadow.camera.far = 40;
  light.shadow.bias = -0.003;
  light.shadow.normalBias = 0.04;
  scene.add(light);
  // A second, wider, shadowless wash so the far side of things in the circle is not pitch black.
  const wash = new THREE.PointLight(0xff8a3a, 0, 20, 1.4);
  scene.add(wash);
  const small = [0, 1, 2, 3, 4].map(() => {
    const lamp = new THREE.PointLight(0xffb45a, 0, 8, 1.2);
    scene.add(lamp);
    return lamp;
  });

  return {
    update(world, time) {
      const fire = world.fire;
      const source = world.light.sources.find((s) => s.kind === 'fire');
      const radius = source ? source.radius : 0;
      const wind = world.weather.wind;
      const lean = source ? source.lean : 0;
      const flicker = 1 + Math.sin(time * 13.1) * 0.07 + Math.sin(time * 7.3 + 1) * 0.05 + fire.flare * 0.5;
      const size = fire.lit ? 0.45 + Math.min(1, fire.fuel / 90) * 0.75 : 0;
      flames.forEach((flame, i) => {
        flame.visible = fire.lit;
        const tall = size * (1 + Math.sin(time * (9 + i * 3.7) + i) * 0.16) * (1 + fire.flare * 0.5);
        flame.scale.set(size, tall, size);
        flame.position.set(wind.dx * lean * 1.2, 0.3 + tall * (0.65 - i * 0.14), wind.dz * lean * 1.2);
        flame.rotation.set(wind.dz * lean * 1.6, time * (1 + i), -wind.dx * lean * 1.6);
      });
      glow.visible = fire.lit;
      glow.scale.setScalar((1.8 + size * 2.4 * flicker) * (0.45 + world.light.darkness * 0.55));
      glow.material.opacity = 0.55;
      haze.visible = column.visible = fire.lit;
      haze.scale.set(radius * 2.5, radius * 1.15, 1);
      haze.material.opacity = 0.2 * world.light.darkness * flicker;
      column.scale.set(2.4 + size * 1.6, 5 + size * 3.4, 1);
      column.material.opacity = 0.11 * world.light.darkness * flicker;
      const piled = Math.ceil(fire.fuel / SECONDS_OF_LIGHT_PER_WOOD);
      logs.forEach((log, i) => { log.visible = i < Math.max(fire.lit ? 2 : 3, piled); });
      // The light sits a little downwind, as the flame does, and fades out at the reach the rules use.
      light.position.set(fire.x + wind.dx * lean * radius * 0.5, 0.95, fire.z + wind.dz * lean * radius * 0.5);
      light.intensity = fire.lit ? 4.6 * flicker * Math.min(1, radius / 5) * (0.55 + world.light.darkness * 0.45) : 0;
      light.distance = radius * 1.55 + 0.5;
      light.castShadow = fire.lit;
      wash.position.set(fire.x, 2.4, fire.z);
      wash.intensity = fire.lit ? 2.6 * flicker : 0;
      wash.distance = radius * 1.2 + 0.5;
      let used = 0;
      for (const s of world.light.sources) {
        if (s.kind === 'fire' || used >= small.length) continue;
        const lamp = small[used];
        used += 1;
        lamp.position.set(s.x, s.kind === 'torch' ? 2.0 : 1.8, s.z);
        lamp.intensity = (s.kind === 'torch' ? 9 : 7) * (1 + Math.sin(time * 11 + s.x) * 0.08);
        lamp.distance = s.radius * 1.5;
      }
      for (let i = used; i < small.length; i += 1) small[i].intensity = 0;
    },
  };
}

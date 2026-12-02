// Small bright things that make hits and pickups read at once: sparks climbing from the fire, wood chips off a
// chopped tree, dust where a piece is stood up, ink where a creature is struck, and the arc of embers that flies
// from a pulled-down wall into the flames, the white star of a landed blow, and fireflies drifting at the
// treeline at night. Every particle is a pure function of its burst's age.
import * as THREE from '../../vendor/three.module.min.js';
import { hashOfPoint } from '../world/seededRandom.js';
import { softGlowTexture, starBurstTexture } from './woodGrainTexture.js';

export function buildSparks(scene) {
  const most = 640;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(most * 3), 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(most * 3), 3));
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
  points.frustumCulled = false;
  scene.add(points);
  const tint = new THREE.Color();
  // A landed blow: a four-pointed white star over a soft round flare, gone in a fifth of a second.
  const stars = [0, 1, 2].map(() => {
    const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: starBurstTexture(), color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, transparent: true }));
    const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTexture(), color: 0xffe9b0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, transparent: true }));
    star.renderOrder = flare.renderOrder = 9;
    star.visible = flare.visible = false;
    scene.add(star, flare);
    return { star, flare };
  });

  return {
    update(world, time) {
      const at = geometry.attributes.position;
      const colour = geometry.attributes.color;
      let n = 0;
      const put = (x, y, z, hex, fade) => {
        if (n >= most) return;
        at.setXYZ(n, x, y, z);
        tint.setHex(hex).multiplyScalar(fade);
        colour.setXYZ(n, tint.r, tint.g, tint.b);
        n += 1;
      };
      const fire = world.fire;
      if (fire.lit) {
        const wind = world.weather.wind;
        const lively = 14 + Math.round(Math.min(1, fire.fuel / 90) * 26) + (fire.flare > 0 ? 30 : 0);
        for (let i = 0; i < lively; i += 1) {
          const life = (time * (0.35 + hashOfPoint(i, 1) * 0.4) + hashOfPoint(i, 2)) % 1;
          const swirl = hashOfPoint(i, 3) * 6.28 + life * 3;
          const out = 0.15 + life * 0.7;
          put(fire.x + Math.cos(swirl) * out + wind.dx * wind.strength * life * 7, 0.6 + life * (3 + hashOfPoint(i, 4) * 2.5), fire.z + Math.sin(swirl) * out + wind.dz * wind.strength * life * 7, 0xffb347, 1 - life * 0.8);
        }
      }
      // Fireflies: slow green-gold motes that blink between the clearing and the trees while it is dark and dry.
      const glowing = world.light.darkness * (1 - world.weather.rain);
      if (glowing > 0.3) {
        for (let i = 0; i < 46; i += 1) {
          const blink = Math.sin(time * (0.7 + hashOfPoint(i, 21) * 0.9) + i * 2.4);
          if (blink < -0.2) continue;
          const around = hashOfPoint(i, 22) * 6.28 + Math.sin(time * 0.21 + i) * 0.25;
          const far = 7.5 + hashOfPoint(i, 23) * 11 + Math.sin(time * 0.33 + i * 1.7) * 0.8;
          put(fire.x + Math.cos(around) * far, 0.5 + hashOfPoint(i, 24) * 2.4 + Math.sin(time * 0.9 + i) * 0.3, fire.z + Math.sin(around) * far, 0xd8ff7a, (0.45 + blink * 0.5) * glowing);
        }
      }
      let lit = 0;
      for (const puff of world.puffs) {
        if (puff.kind !== 'flash' || lit >= stars.length || puff.age > FLASH_SECONDS) continue;
        const { star, flare } = stars[lit];
        lit += 1;
        const k = puff.age / FLASH_SECONDS;
        star.visible = flare.visible = true;
        star.position.set(puff.x, puff.y, puff.z);
        flare.position.copy(star.position);
        star.scale.setScalar(1.5 + k * 2.2);
        star.material.rotation = 0.4 + k * 0.5;
        flare.scale.setScalar(1.8 + k * 1.2);
        star.material.opacity = 1 - k * k;
        flare.material.opacity = 0.8 * (1 - k);
      }
      for (let i = lit; i < stars.length; i += 1) stars[i].star.visible = stars[i].flare.visible = false;
      for (const puff of world.puffs) {
        if (puff.kind === 'flash') continue;
        const style = PUFFS[puff.kind] ?? PUFFS.dust;
        for (let i = 0; i < style.count; i += 1) {
          const angle = hashOfPoint(i, puff.x) * 6.28;
          const speed = style.speed * (0.4 + hashOfPoint(i, puff.z));
          const up = style.lift * (0.5 + hashOfPoint(i, 9)) * puff.age - style.gravity * puff.age * puff.age;
          put(puff.x + Math.cos(angle) * speed * puff.age, Math.max(0.05, puff.y + up), puff.z + Math.sin(angle) * speed * puff.age, style.colour, 1 - puff.age / 0.8);
        }
      }
      for (const ember of world.embers) {
        const k = ember.age / 0.9;
        for (let i = 0; i < 26; i += 1) {
          const lag = Math.max(0, Math.min(1, k * 1.5 - hashOfPoint(i, 6) * 0.5));
          const x = ember.fromX + (fire.x - ember.fromX) * lag + (hashOfPoint(i, 1) - 0.5) * 0.8 * (1 - lag);
          const z = ember.fromZ + (fire.z - ember.fromZ) * lag + (hashOfPoint(i, 2) - 0.5) * 0.8 * (1 - lag);
          put(x, 0.4 + hashOfPoint(i, 3) * 1.4 * (1 - lag) + Math.sin(lag * Math.PI) * 1.6, z, i % 3 ? 0xffb347 : 0xc98a4a, 1);
        }
      }
      for (let i = n; i < most; i += 1) at.setXYZ(i, 0, -50, 0);
      at.needsUpdate = true;
      colour.needsUpdate = true;
    },
  };
}

export const FLASH_SECONDS = 0.22;

const PUFFS = {
  chips: { count: 9, speed: 2.4, lift: 5, gravity: 9, colour: 0xe9c48a },
  dust: { count: 12, speed: 1.8, lift: 1.5, gravity: 1, colour: 0xb9a78a },
  sparks: { count: 8, speed: 2.6, lift: 4, gravity: 8, colour: 0xfff2b0 },
  splash: { count: 10, speed: 1.6, lift: 4.5, gravity: 9, colour: 0xd8f0ff },
  steam: { count: 8, speed: 0.5, lift: 3, gravity: 0, colour: 0xe8e8e8 },
  ink: { count: 12, speed: 3, lift: 2, gravity: 4, colour: 0x9a7cff },
};

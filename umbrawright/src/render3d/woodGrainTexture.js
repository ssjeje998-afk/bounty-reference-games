// Small textures painted at start-up on 2D canvases (no image files): wood grain for everything built, a soft
// round glow for flames and eyes, and ripples for the stream.
import * as THREE from '../../vendor/three.module.min.js';
import { seededRandom } from '../world/seededRandom.js';

export function woodGrainTexture() {
  if (cache.wood) return cache.wood;
  const { canvas, ctx } = sheet(128, 256);
  const rng = seededRandom(77);
  ctx.fillStyle = '#b98a55';
  ctx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 70; i += 1) {
    const x = rng() * 128;
    ctx.strokeStyle = `rgba(${60 + rng() * 40}, ${35 + rng() * 25}, 15, ${0.18 + rng() * 0.3})`;
    ctx.lineWidth = 0.6 + rng() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (rng() - 0.5) * 10, 80, x + (rng() - 0.5) * 10, 170, x + (rng() - 0.5) * 6, 256);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i += 1) {
    const x = 16 + rng() * 96;
    const y = 20 + rng() * 216;
    for (let ring = 5; ring > 0; ring -= 1) {
      ctx.strokeStyle = `rgba(70, 40, 18, ${0.5 - ring * 0.07})`;
      ctx.beginPath();
      ctx.ellipse(x, y, ring * 1.6, ring * 3.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  cache.wood = finish(canvas, true);
  return cache.wood;
}

const cache = {};

export function softGlowTexture() {
  if (cache.glow) return cache.glow;
  const { canvas, ctx } = sheet(64, 64);
  const fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, 'rgba(255,255,255,1)');
  fade.addColorStop(0.3, 'rgba(255,255,255,0.55)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 64);
  cache.glow = finish(canvas, false);
  return cache.glow;
}

/** A four-pointed star with a hot centre: the mark of a landed blow. */
export function starBurstTexture() {
  if (cache.star) return cache.star;
  const { canvas, ctx } = sheet(128, 128);
  ctx.translate(64, 64);
  ctx.fillStyle = '#ffffff';
  for (let turn = 0; turn < 4; turn += 1) {
    const long = turn % 2 === 0 ? 62 : 34;
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    for (let spike = 0; spike < 4; spike += 1) {
      const a = (spike * Math.PI) / 2;
      ctx.moveTo(Math.cos(a) * long, Math.sin(a) * long);
      ctx.lineTo(Math.cos(a + 0.5) * 9, Math.sin(a + 0.5) * 9);
      ctx.lineTo(Math.cos(a - 0.5) * 9, Math.sin(a - 0.5) * 9);
    }
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  cache.star = finish(canvas, false);
  return cache.star;
}

export function rippleTexture() {
  if (cache.ripple) return cache.ripple;
  const { canvas, ctx } = sheet(64, 128);
  const rng = seededRandom(31);
  ctx.fillStyle = '#3f7f95';
  ctx.fillRect(0, 0, 64, 128);
  for (let i = 0; i < 46; i += 1) {
    ctx.strokeStyle = `rgba(215, 240, 250, ${0.12 + rng() * 0.3})`;
    ctx.lineWidth = 1 + rng() * 1.5;
    const x = rng() * 64;
    const y = rng() * 128;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 6, y + 3, x + 10 + rng() * 10, y);
    ctx.stroke();
  }
  cache.ripple = finish(canvas, true);
  return cache.ripple;
}

function sheet(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finish(canvas, repeat) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/** A box with its own position: the brick every low-poly model here is made of. */
export function block(width, height, depth, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function matte(colour, extra = {}) {
  return new THREE.MeshStandardMaterial({ color: colour, roughness: 1, metalness: 0, flatShading: true, ...extra });
}

/** A smooth-shaded material: what the wright and the creatures are modelled in, so they read as rounded bodies. */
export function soft(colour, extra = {}) {
  return new THREE.MeshStandardMaterial({ color: colour, roughness: 0.82, metalness: 0, ...extra });
}

/** A rounded lump (a sphere stretched on each axis): bodies, heads, bellies, paws. */
export function ball(material, radius, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 14), material);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = true;
  return mesh;
}

/** A rounded limb hanging from a pivot at its top end. */
export function roundLimb(material, length, girth, taper = 0.7) {
  const pivot = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(girth, girth * taper, length, 10), material);
  mesh.position.y = -length / 2;
  mesh.castShadow = true;
  const joint = new THREE.Mesh(new THREE.SphereGeometry(girth, 10, 8), material);
  const end = new THREE.Mesh(new THREE.SphereGeometry(girth * taper, 10, 8), material);
  end.position.y = -length;
  pivot.add(mesh, joint, end);
  return pivot;
}

/** A soft dark pool on the ground under a thing: the contact shadow that sits it on the earth. */
export function contactShadow(radius, opacity = 0.5) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: softGlowTexture(), color: 0x05030c, transparent: true, opacity, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.045;
  mesh.renderOrder = 4;
  return mesh;
}

/** The forest floor, painted: moss blotches, leaf litter, twigs and pebbles on a tile that repeats. */
export function forestFloorTexture() {
  if (cache.floor) return cache.floor;
  const size = 512;
  const { canvas, ctx } = sheet(size, size);
  const rng = seededRandom(1905);
  ctx.fillStyle = '#c9c9c9';
  ctx.fillRect(0, 0, size, size);
  const wrapped = (draw) => { for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) { ctx.save(); ctx.translate(ox, oy); draw(); ctx.restore(); } };
  for (let i = 0; i < 90; i += 1) {
    const x = rng() * size, y = rng() * size, r = 18 + rng() * 60, light = rng() > 0.45;
    const tone = light ? `rgba(${225 + rng() * 30}, ${240 + rng() * 15}, ${190 + rng() * 30}, ` : `rgba(${70 + rng() * 40}, ${86 + rng() * 40}, ${80 + rng() * 30}, `;
    wrapped(() => {
      const fade = ctx.createRadialGradient(x, y, 0, x, y, r);
      fade.addColorStop(0, `${tone}${0.2 + rng() * 0.22})`);
      fade.addColorStop(1, `${tone}0)`);
      ctx.fillStyle = fade;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.5 + rng() * 0.5), rng() * 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  for (let i = 0; i < 520; i += 1) {
    const x = rng() * size, y = rng() * size, turn = rng() * 6.3, kind = rng();
    wrapped(() => {
      ctx.translate(x, y);
      ctx.rotate(turn);
      if (kind < 0.55) { // a fallen leaf
        ctx.fillStyle = `rgba(${200 + rng() * 55}, ${150 + rng() * 70}, ${70 + rng() * 60}, ${0.3 + rng() * 0.4})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 3 + rng() * 3.5, 1.4 + rng() * 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind < 0.85) { // a twig or a blade's shadow
        ctx.strokeStyle = `rgba(60, 50, 44, ${0.25 + rng() * 0.3})`;
        ctx.lineWidth = 1 + rng();
        ctx.beginPath();
        ctx.moveTo(-5 - rng() * 6, 0);
        ctx.quadraticCurveTo(0, 2 - rng() * 4, 5 + rng() * 6, 0);
        ctx.stroke();
      } else { // a pebble with a lit top
        ctx.fillStyle = 'rgba(70, 70, 80, 0.5)';
        ctx.beginPath();
        ctx.ellipse(0, 1, 3.4, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(250, 250, 250, 0.6)';
        ctx.beginPath();
        ctx.ellipse(-0.5, 0, 2.6, 1.7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }
  cache.floor = finish(canvas, true);
  cache.floor.anisotropy = 4;
  return cache.floor;
}

/** The moon's face: a cream disc with grey seas and a lit limb. */
export function moonFaceTexture() {
  if (cache.moon) return cache.moon;
  const { canvas, ctx } = sheet(256, 256);
  const rng = seededRandom(7);
  const disc = ctx.createRadialGradient(108, 100, 10, 128, 128, 124);
  disc.addColorStop(0, '#fffdf0');
  disc.addColorStop(0.7, '#f6ecc8');
  disc.addColorStop(0.97, '#d9cfae');
  disc.addColorStop(1, 'rgba(217,207,174,0)');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(128, 128, 126, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 11; i += 1) {
    ctx.fillStyle = `rgba(150, 150, 170, ${0.13 + rng() * 0.16})`;
    ctx.beginPath();
    ctx.ellipse(40 + rng() * 176, 40 + rng() * 176, 10 + rng() * 34, 8 + rng() * 24, rng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  cache.moon = finish(canvas, false);
  return cache.moon;
}

/** One long soft cloud, lit along its top edge. */
export function cloudTexture() {
  if (cache.cloud) return cache.cloud;
  const { canvas, ctx } = sheet(512, 128);
  const rng = seededRandom(48);
  for (let i = 0; i < 26; i += 1) {
    const x = 70 + rng() * 372, y = 58 + rng() * 34, r = 26 + rng() * 44;
    const puff = ctx.createRadialGradient(x, y - r * 0.25, 0, x, y, r);
    puff.addColorStop(0, 'rgba(255,255,255,0.5)');
    puff.addColorStop(0.6, 'rgba(235,235,255,0.2)');
    puff.addColorStop(1, 'rgba(235,235,255,0)');
    ctx.fillStyle = puff;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.5, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  cache.cloud = finish(canvas, false);
  return cache.cloud;
}

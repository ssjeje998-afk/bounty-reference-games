// Shared colours, cached materials, block helpers and painted canvas textures for the rooftop world.
import * as THREE from 'three';

export const C = { brick: 0xb4533c, terracotta: 0xd8794a, cream: 0xeee2c6, deck: 0x6a625c, iron: 0x34312f, brass: 0xe0b050, green: 0x3f6b4f, glass: 0xa9d3e6 };

const mats = new Map();
/** One shared MeshStandardMaterial per colour + options. */
export function mat(color, o = {}) {
  const key = color + Object.entries(o).map(([k, v]) => k + (v?.uuid ?? v)).join();
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.88, ...o }));
  return mats.get(key);
}

const BOX = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), CYL = new THREE.CylinderGeometry(1, 1, 1, 16).translate(0, 0.5, 0);
function place(geo, parent, m, sx, sy, sz, x, y, z) {
  const o = new THREE.Mesh(geo, m);
  o.scale.set(sx, sy, sz); o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
/** A w×h×d box standing with its bottom at y. */
export const block = (p, m, w, h, d, x, y, z, ry = 0) => { const o = place(BOX, p, m, w, h, d, x, y, z); o.rotation.y = ry; return o; };
/** A cylinder of radius r, height h, bottom at y. */
export const drum = (p, m, r, h, x, y, z) => place(CYL, p, m, r, h, r, x, y, z);

let s = 7;
export const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);

/** Paints a repeating sRGB texture with a 2D-canvas callback. */
export function canvasTexture(w, h, draw, rx = 1, ry = 1) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  return t;
}
const tone = (b, j) => { const k = 1 + (rand() - 0.5) * j; return `rgb(${b.map((v) => Math.min(255, v * k))})`; };
function bricks(ctx, w, h, base, rows = 16) {
  ctx.fillStyle = '#a99482'; ctx.fillRect(0, 0, w, h);
  const bh = h / rows, bw = bh * 2.6;
  for (let r = 0; r < rows; r++) for (let x = (r % 2) * -bw / 2; x < w; x += bw) { ctx.fillStyle = tone(base, 0.22); ctx.fillRect(x + 1.5, r * bh + 1.5, bw - 3, bh - 3); }
}

/** Brickwork; repeat is in tiles of about a metre. */
export const brickTexture = (rx = 1, ry = 1, base = [180, 88, 64]) => canvasTexture(256, 256, (c, w, h) => bricks(c, w, h, base), rx, ry);

/** Pale brick facade with sash windows, tinted by material or instance colour. */
export function facadeTexture(cols = 2, rows = 2, tall = false) {
  return canvasTexture(256, 256, (ctx, w, h) => {
    bricks(ctx, w, h, [226, 200, 186], 20);
    const cw = w / cols, rh = h / rows, ww = cw * 0.42, wh = rh * (tall ? 0.7 : 0.5);
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const x = c * cw + (cw - ww) / 2, y = r * rh + rh * 0.22, g = ctx.createLinearGradient(0, y, 0, y + wh);
      g.addColorStop(0, '#6f8fa6'); g.addColorStop(1, '#2c3440');
      ctx.fillStyle = '#f4ecdc'; ctx.fillRect(x - 4, y - 4, ww + 8, wh + 10);
      ctx.fillStyle = g; ctx.fillRect(x, y, ww, wh);
      ctx.fillStyle = '#f4ecdc'; ctx.fillRect(x, y + wh / 2 - 2, ww, 4); ctx.fillRect(x + ww / 2 - 1.5, y, 3, wh);
      if (tall) { ctx.beginPath(); ctx.arc(x + ww / 2, y, ww / 2, Math.PI, 0); ctx.fillStyle = '#2c3440'; ctx.fill(); }
    }
  });
}

/** Timber grain, tinted per board. */
export const woodTexture = () => canvasTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#e8d2b4'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const y = rand() * h;
    ctx.strokeStyle = `rgba(120,80,45,${0.08 + rand() * 0.16})`; ctx.lineWidth = 1 + rand() * 2;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(w * 0.3, y + rand() * 6 - 3, w * 0.7, y + rand() * 6 - 3, w, y); ctx.stroke();
  }
});

/** Speckle: crumbly loam for soil, grit and lapped seams for the roofing felt. */
export const speckleTexture = (n, seams, rx, ry, alpha = 1) => canvasTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#d9d0c8'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const v = 130 + rand() * 125; ctx.fillStyle = `rgba(${v},${v * 0.94},${v * 0.88},${alpha})`; ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 2.5, 1 + rand() * 2.5); }
  ctx.fillStyle = 'rgba(70,60,55,0.35)';
  if (seams) for (let x = 0; x < w; x += 32) ctx.fillRect(x, 0, 2, h);
}, rx, ry);

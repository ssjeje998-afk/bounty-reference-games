// Planting places: chunky cedar raised beds with a glass cutaway on the front showing the soil, roots and how high
// the water stands; furrowed loam that is dark and glossy where a cell is wet, pale and cracked where it is dry;
// the old clawfoot bathtub and the chimney-pot planters; plus cell anchors and selection frames.
import * as THREE from 'three';
import { BED, cellPos } from '../sim/layout.js';
import { mat, rand, canvasTexture, woodTexture, speckleTexture } from './palette.js';

const DRY = new THREE.Color(0x8a6244), WET = new THREE.Color(0x3c2618), CEDAR = 0xb5693a;
const CELL_DRY = new THREE.Color(0xb39070), CELL_WET = new THREE.Color(0x3a2416);
const POTS = [
  [[0.21, 0], [0.19, 0.72], [0.2, 0.82], [0.24, 0.86], [0.24, 0.97], [0.2, 1]],
  [[0.24, 0], [0.24, 0.12], [0.18, 0.24], [0.17, 0.78], [0.22, 0.86], [0.22, 1], [0.18, 1]],
  [[0.2, 0], [0.22, 0.5], [0.19, 0.84], [0.25, 0.88], [0.23, 1], [0.19, 1]],
  [[0.23, 0], [0.2, 0.18], [0.2, 0.86], [0.23, 0.9], [0.23, 1], [0.19, 1]],
];

/** Furrowed soil: one gentle mound per planting cell; `cell` records which cell each vertex belongs to. */
function soilSurface(w, d) {
  const geo = new THREE.PlaneGeometry(w, d, BED.cols * 6, BED.rows * 4).rotateX(-Math.PI / 2), p = geo.attributes.position;
  const cw = (w - 0.1) / BED.cols, cd = (d - 0.1) / BED.rows, hump = (u) => Math.sin(Math.PI * Math.min(1, Math.max(0, u - Math.floor(u))));
  const cell = new Uint8Array(p.count), clamp = (v, n) => Math.min(n - 1, Math.max(0, Math.floor(v)));
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) + w / 2 - 0.05) / cw, v = (p.getZ(i) + d / 2 - 0.05) / cd;
    p.setY(i, hump(u) * hump(v) * 0.03 + (rand() - 0.5) * 0.008);
    cell[i] = clamp(v, BED.rows) * BED.cols + clamp(u, BED.cols);
  }
  geo.computeVertexNormals();
  geo.userData.cell = cell;
  return geo;
}

/** The soil profile seen through the bed's front glass: loam, gravel at the foot, roots under each cell, a worm. */
const cutawayTexture = () => canvasTexture(512, 48, (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#5a3a26'); g.addColorStop(1, '#2e1d13');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) { ctx.fillStyle = `rgba(${150 + rand() * 60},${110 + rand() * 40},${80 + rand() * 30},0.35)`; ctx.fillRect(rand() * w, rand() * h, 1.5, 1.5); }
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = ['#8a7d70', '#6f6458', '#a39280'][i % 3];
    ctx.beginPath(); ctx.ellipse(rand() * w, h - 3 - rand() * 7, 2 + rand() * 3, 1.5 + rand() * 2, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#ecdcbc'; ctx.lineCap = 'round';
  for (let c = 0; c < BED.cols; c++) for (let k = 0; k < 4; k++) {
    let x = ((c + 0.5) / BED.cols) * w + (rand() - 0.5) * 14, y = 0;
    ctx.lineWidth = 2 - k * 0.35; ctx.beginPath(); ctx.moveTo(x, y);
    while (y < 18 + rand() * 22) { x += (rand() - 0.5) * 9; y += 3 + rand() * 4; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.strokeStyle = '#d98a86'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(300, 30);
  ctx.bezierCurveTo(308, 22, 316, 38, 326, 29); ctx.stroke();
});

/** Hairline cracks and dust for dry cells (alpha fades them in per vertex). */
const crackTexture = () => canvasTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = 'rgba(214,190,160,0.45)'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(70,45,28,0.85)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) {
    let x = rand() * w, y = rand() * h;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (rand() - 0.5) * 40; y += (rand() - 0.5) * 40; ctx.lineTo(x, y); }
    ctx.stroke();
  }
}, BED.cols, BED.rows);

const mesh = (g, geo, m, x, y, z, sx = 1, sz = sx) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z); o.scale.set(sx, 1, sz);
  o.castShadow = o.receiveShadow = true;
  g.add(o);
  return o;
};

/** Builds every bed, the tub and the pots; returns anchors and setters main.js drives. */
export function buildBeds(scene, BEDS) {
  const g = new THREE.Group();
  scene.add(g);
  const soilTex = speckleTexture(900, false, 2, 1), soils = {}, byId = {}, boards = [], plots = {};
  const aoMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.45, depthWrite: false, alphaMap: canvasTexture(64, 64, (ctx) => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 64, 64);
    ctx.shadowColor = ctx.fillStyle = '#fff'; ctx.shadowBlur = 9; ctx.fillRect(12, 12, 40, 40);
  }) });
  const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), disc = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), pane = new THREE.PlaneGeometry(1, 1);
  const glass = new THREE.MeshStandardMaterial({ map: cutawayTexture(), roughness: 0.22, envMapIntensity: 0.6 });
  const waterMat = new THREE.MeshBasicMaterial({ color: 0x3a9be6, transparent: true, opacity: 0.55, depthWrite: false });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xc4f0ff });
  const crackMat = new THREE.MeshStandardMaterial({ map: crackTexture(), transparent: true, vertexColors: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: 1 });
  const sheenMat = new THREE.MeshBasicMaterial({ color: 0x46aaff, transparent: true, opacity: 0.7, depthWrite: false });
  const ringGeo = new THREE.RingGeometry(0.82, 1, 28).rotateX(-Math.PI / 2);

  for (const b of BEDS) {
    byId[b.id] = b;
    const w = b.w ?? BED.w, d = b.d ?? BED.d, h = b.h ?? BED.h;
    const soil = (soils[b.id] = new THREE.MeshStandardMaterial({ color: DRY.clone(), map: soilTex, roughness: 0.95, flatShading: true }));
    if (b.kind === 'bed') {
      const t = 0.075, course = h / 3, ph = 2 * course - 0.03, pw = w - 0.24, zf = b.z + d / 2 + 0.004;
      for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
        boards.push([b.x, k * course, b.z + s * (d / 2 - t / 2), w - 0.02, course - 0.012, t, CEDAR]);
        boards.push([b.x + s * (w / 2 - t / 2), k * course, b.z, t, course - 0.012, d - 2 * t, CEDAR]);
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) boards.push([b.x + sx * (w / 2 - 0.05), 0, b.z + sz * (d / 2 - 0.05), 0.12, h + 0.06, 0.12, 0x6e4529]);
      for (const s of [-1, 1]) {
        boards.push([b.x, h, b.z + s * (d / 2 - 0.055), w + 0.04, 0.045, 0.14, 0xd69a5e]);
        boards.push([b.x + s * (w / 2 - 0.055), h, b.z, 0.14, 0.045, d - 0.24, 0xd69a5e]);
      }
      // Cutaway window on the camera side: walnut frame with a mullion between each cell.
      for (const y of [0, 0.015 + ph]) boards.push([b.x, y, zf + 0.008, pw + 0.02, 0.02, 0.022, 0x5a3a24]);
      for (let c = 1; c < BED.cols; c++) boards.push([b.x - pw / 2 + (pw * c) / BED.cols, 0.01, zf + 0.008, 0.018, ph + 0.01, 0.022, 0x5a3a24]);
      const win = new THREE.Mesh(pane, glass);
      win.scale.set(pw, ph, 1); win.position.set(b.x, 0.015 + ph / 2, zf);
      const water = new THREE.Mesh(pane, waterMat), line = new THREE.Mesh(pane, lineMat);
      g.add(win, water, line);

      mesh(g, flat, aoMat, b.x, 0.05, b.z, w + 0.6, d + 0.6).castShadow = false;
      const geo = soilSurface(w - 2 * t, d - 2 * t), n = geo.attributes.position.count;
      geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      const crackGeo = geo.clone();
      crackGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 4), 4));
      const rough = new THREE.DataTexture(new Uint8Array(BED.cols * BED.rows * 4).fill(240), BED.cols, BED.rows);
      rough.magFilter = THREE.LinearFilter;
      rough.needsUpdate = true;
      Object.assign(soil, { vertexColors: true, roughnessMap: rough, roughness: 1 });
      soil.color.set(0xffffff);
      mesh(g, geo, soil, b.x, h - 0.055, b.z);
      mesh(g, crackGeo, crackMat, b.x, h - 0.055, b.z).castShadow = false;
      const rings = Array.from({ length: BED.cols * BED.rows }, (_, c) => {
        const p = cellPos(b, c), r = mesh(g, ringGeo, sheenMat, p.x, p.y + 0.04, p.z, p.cw * 0.4, p.cd * 0.4);
        r.castShadow = false; r.visible = false;
        return r;
      });
      plots[b.id] = { geo, crackGeo, rough, rings, water, line, pw, ph, zf, wet: new Float32Array(BED.cols * BED.rows).fill(-1), perCell: false };
    } else if (b.kind === 'tub') {
      const shell = new THREE.CylinderGeometry(1, 0.84, 1, 28, 1, true).translate(0, 0.5, 0);
      for (const m of [mat(0x2f5f5b, { roughness: 0.45, metalness: 0.2 }), mat(0xf3efe6, { side: THREE.BackSide, roughness: 0.3 })]) mesh(g, shell, m, b.x, 0.12, b.z, w / 2, d / 2).scale.y = h - 0.12;
      mesh(g, new THREE.TorusGeometry(1, 0.05, 6, 40).rotateX(Math.PI / 2), mat(0xf6f2ea, { roughness: 0.3 }), b.x, h, b.z, w / 2, d / 2);
      mesh(g, disc, soil, b.x, h - 0.04, b.z, w / 2 - 0.02, d / 2 - 0.02);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new THREE.SphereGeometry(0.075, 8, 6).scale(1, 1.7, 1), mat(0xe0b050, { metalness: 0.7, roughness: 0.35 }), b.x + sx * w * 0.34, 0.1, b.z + sz * d * 0.28);
    } else {
      const i = BEDS.indexOf(b) % POTS.length, k = w / 0.42;
      mesh(g, new THREE.LatheGeometry(POTS[i].map(([r, y]) => new THREE.Vector2(r * k, y * h)), 14), mat([0xc8693f, 0xb85e3a, 0xd27a4c, 0xa95434][i], { flatShading: true }), b.x, 0, b.z);
      mesh(g, disc, soil, b.x, h - 0.04, b.z, 0.19 * k);
    }
  }

  // All bed timber in one instanced mesh with per-board colour variation.
  const wood = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat(0xffffff, { map: woodTexture() }), boards.length);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  boards.forEach(([x, y, z, sx, sy, sz, c], i) => {
    wood.setMatrixAt(i, m4.makeScale(sx, sy, sz).setPosition(x, y, z));
    wood.setColorAt(i, col.setHex(c).multiplyScalar(0.84 + rand() * 0.24));
  });
  wood.castShadow = wood.receiveShadow = true;
  g.add(wood);

  /** Water standing in the bed, seen through the cutaway: a blue band up to `v` of the window. */
  function setWaterLine(P, v) {
    const lv = Math.max(0.04, Math.min(1, v)) * P.ph;
    P.water.scale.set(P.pw, lv, 1); P.water.position.set(P.geo.userData.x, 0.015 + lv / 2, P.zf + 0.002);
    P.line.scale.set(P.pw, 0.012, 1); P.line.position.set(P.geo.userData.x, 0.015 + lv, P.zf + 0.003);
  }
  /** Paint one cell: dark and glossy when wet, pale, dusty and cracked when dry; a blue sheen ring when soggy. */
  function paintCell(P, cell, v, over) {
    if (Math.abs(P.wet[cell] - v) < 0.01 && P.rings[cell].visible === over) return;
    P.wet[cell] = v;
    const S = THREE.MathUtils.smoothstep, c = new THREE.Color().lerpColors(CELL_DRY, CELL_WET, S(v, 0.22, 0.7)), dry = S(0.46 - v, 0, 0.2);
    const ids = P.geo.userData.cell, rgb = P.geo.attributes.color, a = P.crackGeo.attributes.color;
    for (let i = 0; i < ids.length; i++) if (ids[i] === cell) { rgb.setXYZ(i, c.r, c.g, c.b); a.setXYZW(i, 1, 1, 1, dry); }
    rgb.needsUpdate = a.needsUpdate = true;
    const r = Math.floor(cell / BED.cols), k = ((BED.rows - 1 - r) * BED.cols + (cell % BED.cols)) * 4 + 1;
    P.rough.image.data[k] = Math.round(255 * (0.95 - 0.6 * v));
    P.rough.needsUpdate = true;
    P.rings[cell].visible = over;
  }
  for (const [id, P] of Object.entries(plots)) { P.geo.userData.x = byId[id].x; for (let c = 0; c < P.wet.length; c++) paintCell(P, c, 0.5, false); setWaterLine(P, 0.5); }

  // Selection frames: gold round a bed, cream round a cell.
  const frame = (color) => {
    const f = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < 4; i++) f.add(new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 1), m));
    f.visible = false;
    g.add(f);
    return f;
  };
  const place = (f, x, y, z, w, d, t) => {
    f.children.forEach((e, i) => {
      const side = i < 2;
      e.scale.set(side ? w + t : t, 1, side ? t : d);
      e.position.set(side ? x : x + (i === 2 ? -w : w) / 2, y, side ? z + (i ? d : -d) / 2 : z);
    });
    f.visible = true;
  };
  const bedFrame = frame(0xffcf4a), cellFrame = frame(0xfff6dc);

  return {
    group: g,
    /** World position of a cell's soil surface (a plant's origin). */
    cellAnchor(bedId, cell) {
      const p = cellPos(byId[bedId], cell);
      return new THREE.Vector3(p.x, p.y, p.z);
    },
    /** Bed-wide soil water 0..1: the cutaway's water line; also paints every cell until per-cell values arrive. */
    setWetness(bedId, v) {
      v = Math.min(1, Math.max(0, v));
      const P = plots[bedId], s = soils[bedId];
      if (P) {
        setWaterLine(P, v);
        if (!P.perCell) for (let c = 0; c < P.wet.length; c++) paintCell(P, c, v, false);
      } else if (s) {
        s.color.lerpColors(DRY, WET, v);
        s.roughness = 0.95 - 0.55 * v;
      }
    },
    /** One cell's soil water 0..1; over = above the crop's liked band (shows a soft blue sheen ring). */
    setCellWetness(bedId, cell, v, over = false) {
      const P = plots[bedId];
      if (!P) return this.setWetness(bedId, v);
      P.perCell = true;
      paintCell(P, cell, Math.min(1, Math.max(0, v)), !!over);
      let sum = 0;
      for (const x of P.wet) sum += Math.max(0, x);
      setWaterLine(P, sum / P.wet.length);
    },
    setHighlight(bedId) {
      const b = byId[bedId];
      if (!b) return void (bedFrame.visible = false);
      place(bedFrame, b.x, (b.h ?? BED.h) + 0.06, b.z, (b.w ?? BED.w) + 0.06, (b.d ?? BED.d) + 0.06, 0.06);
    },
    setCellHighlight(bedId, cell) {
      const b = byId[bedId];
      if (!b || cell == null) return void (cellFrame.visible = false);
      const p = cellPos(b, cell);
      place(cellFrame, p.x, p.y + 0.045, p.z, p.cw - 0.06, p.cd - 0.06, 0.03);
    },
  };
}

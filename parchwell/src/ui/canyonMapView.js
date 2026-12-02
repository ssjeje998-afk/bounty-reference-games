import { BALANCE } from '../config/balance.js';

export function createCanyonMapView(standalone = true) {
  const root = document.createElement('div');
  if (standalone) {
    root.className = 'chart-pane parchment-card';
    root.style.position = 'absolute';
    root.style.inset = '26px auto 26px 26px';
    root.style.width = '540px';
    root.style.pointerEvents = 'auto';
  } else {
    root.style.display = 'flex';
    root.style.flexDirection = 'column';
    root.style.gap = '8px';
    root.style.height = '100%';
  }

  const head = document.createElement('div');
  head.style.display = 'flex';
  head.style.justifyContent = 'space-between';
  head.style.alignItems = 'center';

  const title = document.createElement('div');
  title.className = 'almanac-title';
  title.textContent = 'PARCHWELL CANYON CHART';

  const pctBadge = document.createElement('div');
  pctBadge.className = 'badge-pill tabular';
  pctBadge.textContent = 'CHARTED 84%';
  head.append(title, pctBadge);

  const canvas = document.createElement('canvas');
  canvas.className = 'chart-canvas';
  canvas.width = 500;
  canvas.height = 468;

  root.append(head, canvas);
  return { root, canvas, pctBadge };
}

function drawCompassRose(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#231811';
  ctx.fillStyle = '#f5ebd6';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = i === 0 ? '#d9483b' : '#7c4128';
    ctx.beginPath();
    ctx.moveTo(0, -r + 3);
    ctx.lineTo(4, 0);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#1f150f';
  ctx.font = 'bold 10px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -r - 4);
  ctx.fillText('S', 0, r + 11);
  ctx.restore();
}

function drawContourLoop(ctx, cx, cy, baseR, seedPhase, fill, stroke) {
  ctx.beginPath();
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const wobble = 1 + Math.sin(a * 3 + seedPhase) * 0.08 + Math.cos(a * 5 - seedPhase * 0.7) * 0.05;
    const px = cx + Math.cos(a) * baseR * wobble;
    const py = cy + Math.sin(a) * baseR * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.4; ctx.stroke(); }
}

export function renderCanyonChartCanvas(canvas, world) {
  if (!canvas || !world) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const span = BALANCE.arenaRadius * 2;
  const toX = (wx) => ((wx + BALANCE.arenaRadius) / span) * w;
  const toY = (wz) => ((wz + BALANCE.arenaRadius) / span) * h;

  ctx.fillStyle = '#cfa974';
  ctx.fillRect(0, 0, w, h);

  drawContourLoop(ctx, w * 0.5, h * 0.5, w * 0.45, 0.4, '#dbb984', 'rgba(124, 65, 40, 0.35)');
  drawContourLoop(ctx, w * 0.5, h * 0.5, w * 0.34, 1.1, '#e5c694', 'rgba(124, 65, 40, 0.38)');
  drawContourLoop(ctx, w * 0.5, h * 0.5, w * 0.22, 1.9, '#edd2a4', 'rgba(124, 65, 40, 0.42)');
  drawContourLoop(ctx, w * 0.5, h * 0.5, w * 0.12, 2.5, '#d7e3bd', '#4a8c56');

  const oasisGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, 28);
  oasisGrad.addColorStop(0, '#6df2e3');
  oasisGrad.addColorStop(1, '#2ec4b6');
  ctx.fillStyle = oasisGrad;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1f150f';
  ctx.lineWidth = 2;
  ctx.stroke();

  const fogRatio = Math.max(0.12, 1 - (world.fogMap?.chartedPct ?? world.chartedPct ?? 84) / 100);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  const clearR = w * (0.48 - fogRatio * 0.35);
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rad = clearR * (1 + Math.sin(a * 4 + 0.6) * 0.08 + Math.cos(a * 3) * 0.06);
    const px = w * 0.5 + Math.cos(a) * rad;
    const py = h * 0.5 + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(42, 28, 19, 0.72)';
  ctx.fill('evenodd');
  ctx.restore();

  const trail = world.fogMap?.trail || [];
  if (trail.length > 1) {
    ctx.save();
    ctx.strokeStyle = '#9e2a1c';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    trail.forEach((pt, idx) => {
      const px = toX(pt.x);
      const py = toY(pt.z);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();
  }

  for (const lm of world.landmarks || []) {
    const lx = toX(lm.x);
    const ly = toY(lm.z);
    ctx.fillStyle = lm.discovered ? '#ffba49' : '#6c5643';
    ctx.strokeStyle = '#1f150f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(lx, ly, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#f5ebd6';
    ctx.strokeText(lm.name, lx, ly - 12);
    ctx.fillStyle = '#1f150f';
    ctx.fillText(lm.name, lx, ly - 12);
  }

  if (world.player) {
    ctx.fillStyle = '#6df2e3';
    ctx.strokeStyle = '#1f150f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(toX(world.player.x), toY(world.player.z), 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  drawCompassRose(ctx, w - 38, 42, 20);
}

export function updateCanyonMapView(view, world) {
  if (!view || !world) return;
  const pct = Math.round(world.fogMap?.chartedPct ?? world.chartedPct ?? 84);
  view.pctBadge.textContent = `CHARTED ${pct}%`;
  renderCanyonChartCanvas(view.canvas, world);
}

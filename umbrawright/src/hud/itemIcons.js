// A small drawn picture for each thing the belt can hold, in the same warm inks as the rest of the HUD. The first
// twelve are drawn one by one below; the later ones name a shape and a colour (iconsDrawnByShapeAndColour.js).
import { shapeIconOf } from './iconsDrawnByShapeAndColour.js';

export function drawItemIcon(ctx, item, cx, cy, size) {
  const draw = ICONS[item] ?? shapeIconOf(item);
  if (!draw) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size / 60, size / 60);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#17121f';
  ctx.lineWidth = 3;
  draw(ctx);
  ctx.restore();
}

function shape(ctx, fill, points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
}

function fish(ctx, body, belly) {
  ctx.beginPath();
  ctx.ellipse(-3, 0, 19, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.stroke();
  shape(ctx, belly, [[14, 0], [26, -10], [26, 10]]);
  ctx.fillStyle = '#17121f';
  ctx.beginPath();
  ctx.arc(-13, -2, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

const ICONS = {
  wood(ctx) {
    for (const [y, tone] of [[9, '#9a6a3a'], [-7, '#b98a55']]) {
      ctx.beginPath();
      ctx.roundRect(-24, y - 8, 44, 16, 7);
      ctx.fillStyle = tone;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(20, y, 5, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e8c890';
      ctx.fill();
      ctx.stroke();
    }
  },
  flint(ctx) {
    shape(ctx, '#9aa3b8', [[-16, 12], [-8, -16], [10, -12], [18, 6], [4, 16]]);
    shape(ctx, '#dfe6f5', [[-8, -16], [10, -12], [0, 0]]);
  },
  fiber(ctx) {
    ctx.strokeStyle = '#17121f';
    ctx.lineWidth = 7;
    for (const lean of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(lean * 0.3, 18); ctx.quadraticCurveTo(lean, 0, lean * 1.5, -18); ctx.stroke(); }
    ctx.strokeStyle = '#b9cc62';
    ctx.lineWidth = 3.5;
    for (const lean of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(lean * 0.3, 18); ctx.quadraticCurveTo(lean, 0, lean * 1.5, -18); ctx.stroke(); }
  },
  berries(ctx) {
    for (const [x, y] of [[-9, 6], [9, 7], [0, -8]]) {
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#d8315a';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffc0cf';
      ctx.beginPath();
      ctx.arc(x - 3, y - 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  rawFish(ctx) { fish(ctx, '#8fc4d4', '#6aa3b6'); },
  cookedFish(ctx) { fish(ctx, '#e8a35a', '#b9722f'); },
  rawMeat(ctx) {
    shape(ctx, '#c0564e', [[-18, -4], [-6, -16], [14, -10], [18, 6], [2, 16], [-14, 10]]);
    shape(ctx, '#f0e6d8', [[-2, -4], [6, -4], [6, 4], [-2, 4]]);
  },
  roastMeat(ctx) {
    shape(ctx, '#a8622f', [[-18, -4], [-6, -16], [14, -10], [18, 6], [2, 16], [-14, 10]]);
    shape(ctx, '#f0e6d8', [[-2, -4], [6, -4], [6, 4], [-2, 4]]);
  },
  driedFood(ctx) {
    for (const x of [-14, 0, 14]) shape(ctx, '#d2b06a', [[x - 5, -16], [x + 5, -16], [x + 3, 16], [x - 3, 16]]);
  },
  smokedFood(ctx) {
    for (const x of [-14, 0, 14]) shape(ctx, '#a8643a', [[x - 5, -16], [x + 5, -16], [x + 3, 16], [x - 3, 16]]);
    shape(ctx, '#5a3a26', [[-20, -20], [20, -20], [20, -15], [-20, -15]]);
  },
  spear(ctx) {
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-22, 22); ctx.lineTo(12, -12); ctx.stroke();
    ctx.strokeStyle = '#c9a070';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-22, 22); ctx.lineTo(12, -12); ctx.stroke();
    ctx.strokeStyle = '#17121f';
    ctx.lineWidth = 3;
    shape(ctx, '#dfe6f5', [[24, -24], [6, -16], [16, -6]]);
  },
  shield(ctx) {
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fillStyle = '#b9834a';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#fff0c0';
    ctx.fill();
    ctx.stroke();
    shape(ctx, '#ffb347', [[-4, -8], [6, -2], [-2, 8]]);
  },
  torch(ctx) {
    shape(ctx, '#9a6a3a', [[-5, 24], [5, 24], [7, -2], [-7, -2]]);
    shape(ctx, '#ff9a2e', [[0, -26], [12, -8], [6, 2], [-6, 2], [-12, -8]]);
    shape(ctx, '#ffe38a', [[0, -14], [5, -5], [0, 0], [-5, -5]]);
  },
};

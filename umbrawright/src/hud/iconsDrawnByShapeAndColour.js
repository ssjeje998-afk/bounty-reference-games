// Icons for the things added after the first twelve: each item names a shape (a drop, a leaf, a bowl, an axe)
// and its own colour in inventory/items, and the shape is drawn here in that colour with the HUD's dark outline.
import { ITEM_KINDS } from '../inventory/itemKinds.js';

export function shapeIconOf(item) {
  const kind = ITEM_KINDS[item];
  const draw = kind && SHAPES[kind.icon];
  return draw ? (ctx) => draw(ctx, kind.colour) : null;
}

function filled(ctx, fill, points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
}

function disc(ctx, fill, x, y, rx, ry = rx) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
}

function shaft(ctx, colour, ax, ay, bx, by, width = 5) {
  ctx.save();
  ctx.lineWidth = width + 4;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  ctx.restore();
}

const WOOD = '#c9a070';
const PALE = 'rgba(255,255,255,0.55)';

const SHAPES = {
  drop(ctx, c) { filled(ctx, c, [[0, -22], [14, 2], [10, 16], [0, 20], [-10, 16], [-14, 2]]); disc(ctx, PALE, -4, 6, 3); },
  sheet(ctx, c) { filled(ctx, c, [[-20, -12], [16, -18], [22, 10], [-14, 18]]); shaft(ctx, '#17121f', -8, -6, 10, -9, 1); shaft(ctx, '#17121f', -6, 6, 12, 3, 1); },
  lump(ctx, c) { filled(ctx, c, [[-20, 12], [-16, -6], [-2, -16], [14, -10], [20, 6], [8, 16]]); disc(ctx, PALE, -4, -4, 3); },
  brick(ctx, c) { filled(ctx, c, [[-22, -4], [10, -12], [22, -4], [22, 10], [-10, 16], [-22, 10]]); shaft(ctx, '#17121f', -10, 2, 22, -4, 1); },
  leaf(ctx, c) { filled(ctx, c, [[-18, 18], [-14, -6], [4, -20], [18, -18], [16, 0], [0, 14]]); shaft(ctx, '#17121f', -16, 16, 14, -16, 1); },
  gem(ctx, c) { filled(ctx, c, [[0, -22], [14, -6], [8, 20], [-8, 20], [-14, -6]]); filled(ctx, PALE, [[0, -22], [14, -6], [0, -2]]); },
  pile(ctx, c) { filled(ctx, c, [[-22, 14], [-8, -6], [2, 2], [10, -12], [22, 14]]); },
  bone(ctx, c) { shaft(ctx, c, -12, 12, 12, -12, 7); for (const [x, y] of [[-17, 9], [-9, 17], [17, -9], [9, -17]]) disc(ctx, c, x, y, 6); },
  cap(ctx, c) { filled(ctx, '#f0e6d0', [[-5, 0], [5, 0], [7, 20], [-7, 20]]); filled(ctx, c, [[-22, 2], [-14, -14], [0, -20], [14, -14], [22, 2]]); },
  root(ctx, c) { filled(ctx, c, [[-22, 4], [-6, -12], [20, -14], [24, -4], [4, 12], [-18, 14]]); shaft(ctx, '#17121f', -6, 0, 12, -6, 1); },
  nuts(ctx, c) { for (const [x, y] of [[-9, 6], [9, 7], [0, -8]]) { disc(ctx, c, x, y, 10); disc(ctx, '#5a3a1c', x, y - 6, 6, 3); } },
  bowl(ctx, c) { disc(ctx, c, 0, -4, 20, 7); filled(ctx, '#9a6a3a', [[-22, -2], [22, -2], [14, 16], [-14, 16]]); disc(ctx, c, 0, -3, 16, 5); },
  coil(ctx, c) { for (const r of [20, 13, 6]) disc(ctx, r === 13 ? '#a08a50' : c, 0, 0, r); },
  cloak(ctx, c) { filled(ctx, c, [[-8, -22], [8, -22], [22, 18], [0, 12], [-22, 18]]); disc(ctx, PALE, 0, -14, 4); },
  boot(ctx, c) { filled(ctx, c, [[-12, -20], [4, -20], [6, 4], [22, 8], [22, 18], [-12, 18]]); },
  wrap(ctx, c) { filled(ctx, '#f0e6d0', [[-20, -12], [20, -12], [20, 12], [-20, 12]]); filled(ctx, c, [[-8, -12], [8, -12], [8, 12], [-8, 12]]); },
  pot(ctx, c) { filled(ctx, '#b0704a', [[-14, -10], [14, -10], [18, 16], [-18, 16]]); disc(ctx, c, 0, -10, 14, 5); },
  axe(ctx, c) { shaft(ctx, WOOD, -16, 22, 8, -16); filled(ctx, c, [[2, -24], [22, -18], [20, 2], [6, -6]]); },
  pick(ctx, c) { shaft(ctx, WOOD, -16, 22, 6, -12); filled(ctx, c, [[-16, -12], [6, -24], [26, -10], [8, -12], [-12, -4]]); },
  flame(ctx, c) { filled(ctx, '#9a6a3a', [[-5, 24], [5, 24], [7, -2], [-7, -2]]); filled(ctx, '#ff9a2e', [[0, -28], [14, -8], [7, 2], [-7, 2], [-14, -8]]); filled(ctx, c, [[0, -16], [6, -5], [0, 0], [-6, -5]]); },
  longspear(ctx, c) { shaft(ctx, WOOD, -24, 24, 14, -14, 4); filled(ctx, c, [[26, -26], [8, -18], [18, -8]]); disc(ctx, '#ffb347', -6, 6, 4); },
  glass(ctx, c) { shaft(ctx, WOOD, -20, 22, -6, 8); disc(ctx, '#9a6a3a', 6, -6, 17); disc(ctx, c, 6, -6, 12); disc(ctx, PALE, 2, -10, 4); },
  rattle(ctx, c) { shaft(ctx, WOOD, -18, 22, 0, 2); disc(ctx, c, 8, -8, 14); disc(ctx, '#a9d0ff', 20, -18, 5, 9); },
};

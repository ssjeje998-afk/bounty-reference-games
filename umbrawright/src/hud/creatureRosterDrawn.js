// The roster: every creature as the outline you learn to fear, in its own rim colour with its own eyes, beside
// its name and the one thing it does about light. Shown on the run summary, with the one that took you marked.
import { CREATURE_KINDS } from '../creatures/creatureKinds.js';
import { CHALK, CHARCOAL, FIRELIGHT, chalkWords, plank } from './charcoalAndChalkInk.js';
import { LATER_INKS, outlineOfALaterKind } from './eightMoreOutlinesDrawn.js';

export const ROSTER_LINES = Object.fromEntries(Object.keys(CREATURE_KINDS).map((kind) => [kind, CREATURE_KINDS[kind].does]));

export function drawCreatureRoster(ctx, x, y, width, tookYou = '') {
  const kinds = Object.keys(CREATURE_KINDS);
  const row = 28;
  plank(ctx, x, y, width, 50 + kinds.length * row, { fill: '#2a2038', round: 14 });
  chalkWords(ctx, 'WHAT LIVES IN THE DARK', x + width / 2, y + 30, 25, { align: 'center', colour: '#d6c8ff' });
  kinds.forEach((kind, i) => {
    const top = y + 46 + i * row;
    const took = CREATURE_KINDS[kind].name === tookYou || CREATURE_KINDS[kind].warnAs === tookYou;
    plank(ctx, x + 10, top, width - 20, row - 3, { fill: took ? '#4a1f24' : '#1a1528', rim: took ? 3 : 1.5, rimColour: took ? '#ff6a55' : CHARCOAL, round: 6, glow: false });
    drawSilhouette(ctx, kind, x + 32, top + row - 6, kind === 'stilt' || kind === 'stockstill' || kind === 'dimwalker' || kind === 'mireback' || kind === 'duskflock' ? 0.26 : 0.36);
    chalkWords(ctx, CREATURE_KINDS[kind].name, x + 58, top + 13, 16, { colour: CREATURE_INKS[kind].rim });
    chalkWords(ctx, took ? 'TOOK YOU' : ROSTER_LINES[kind], x + width - 18, top + 13, took ? 15 : 11.5, { align: 'right', colour: took ? FIRELIGHT : CHALK, outlineWidth: 2.5 });
  });
}

export const CREATURE_INKS = {
  stilt: { body: '#3b2f6e', rim: '#b9a4ff', eye: '#ffe6a0' },
  runner: { body: '#2c4a6c', rim: '#58e6c2', eye: '#7dffd0' },
  brunt: { body: '#4a3354', rim: '#ff7a6a', eye: '#ff5a4a' },
  pilfer: { body: '#dcbf86', rim: '#f6e6c0', eye: '#1b1420' },
  lampeater: { body: '#f4e8c8', rim: '#ffe9a8', eye: '#fff0b8' },
  grubble: { body: '#c8708a', rim: '#ffa9c4', eye: '#ffd0e0' },
  hushwing: { body: '#4a5f88', rim: '#a9d0ff', eye: '#ffc04a' },
  liewood: { body: '#7a5634', rim: '#c9f08a', eye: '#b8ff6a' },
  ...LATER_INKS,
};

/** One creature side-on, feet at (cx, baseY), facing right. */
export function drawSilhouette(ctx, kind, cx, baseY, scale = 1) {
  const ink = CREATURE_INKS[kind];
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = ink.body;
  ctx.strokeStyle = ink.rim;
  ctx.lineWidth = 2.5;
  const shape = (points) => {
    ctx.beginPath();
    points.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  const eye = (ex, ey, r) => {
    ctx.save();
    ctx.fillStyle = ink.eye;
    ctx.shadowColor = ink.eye;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  const later = outlineOfALaterKind(kind);
  if (later) later(shape, eye, ctx);
  else if (kind === 'stilt') {
    for (const [fx, top] of [[-22, -4], [-9, 2], [9, 2], [22, -4]]) shape([[top - 2, -52], [top + 3, -52], [fx + 2, 0], [fx - 2, 0]]);
    shape([[0, -76], [9, -60], [0, -44], [-9, -60]]);
    shape([[-12, -72], [20, -72], [20, -64], [-12, -64]]);
    eye(14, -68, 3.6);
    eye(4, -68, 3.6);
  } else if (kind === 'runner') {
    shape([[-34, -30], [-26, -16], [-30, -15]]);
    for (const fx of [-16, -4, 8]) shape([[fx - 2, -10], [fx + 2, -10], [fx + 5, 0], [fx + 1, 0]]);
    shape([[-28, -14], [-18, -24], [-16, -32], [-10, -24], [-6, -31], [0, -22], [4, -27], [10, -19], [32, -11], [10, -6], [-26, -6]]);
    eye(22, -13, 2.8);
    eye(15, -14, 2.8);
  } else if (kind === 'brunt') {
    for (const fx of [-20, 12]) shape([[fx - 6, -14], [fx + 6, -14], [fx + 5, 0], [fx - 5, 0]]);
    shape([[-32, -24], [-24, -46], [-4, -54], [16, -48], [24, -30], [18, -10], [-26, -10]]);
    shape([[22, -46], [31, -46], [31, -6], [22, -6]]);
    shape([[22, -46], [40, -62], [29, -42]]);
    ctx.save();
    ctx.fillStyle = ink.eye;
    ctx.shadowColor = ink.eye;
    ctx.shadowBlur = 10;
    ctx.fillRect(25, -34, 9, 4);
    ctx.restore();
  } else if (kind === 'lampeater') {
    for (const [mx, my] of [[-14, -34], [8, -44], [16, -20], [-6, -14]]) {
      shape([[mx, my], [mx - 11, my - 9], [mx - 9, my + 6]]);
      shape([[mx, my], [mx + 11, my - 9], [mx + 9, my + 6]]);
      eye(mx, my, 2);
    }
  } else if (kind === 'grubble') {
    shape([[-30, 0], [-22, -9], [22, -9], [30, 0]]);
    shape([[-14, -8], [-16, -30], [-6, -46], [10, -46], [18, -30], [14, -8]]);
    shape([[10, -40], [22, -34], [10, -28]]);
    eye(4, -38, 2.4);
  } else if (kind === 'hushwing') {
    shape([[-40, -34], [-14, -44], [0, -30], [14, -44], [40, -34], [16, -24], [0, -14], [-16, -24]]);
    shape([[-9, -38], [0, -48], [9, -38], [0, -26]]);
    eye(-4, -38, 2.6);
    eye(4, -38, 2.6);
  } else if (kind === 'liewood') {
    for (const [lx, ly] of [[-16, -8], [0, -8], [16, -8], [-8, -22], [8, -22]]) {
      ctx.beginPath();
      ctx.arc(lx, ly, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    shape([[-14, -15], [-9, -9], [-4, -15], [1, -9], [6, -15], [11, -9], [16, -15]]);
    eye(-8, -24, 2.4);
    eye(8, -24, 2.4);
  } else {
    shape([[-20, -8], [-30, -22], [-24, -9]]);
    shape([[-18, -4], [-12, -18], [6, -20], [16, -12], [14, -2], [-12, 0]]);
    shape([[4, -18], [7, -38], [11, -18]]);
    shape([[10, -17], [15, -35], [16, -15]]);
    eye(11, -11, 2.2);
  }
  ctx.restore();
}

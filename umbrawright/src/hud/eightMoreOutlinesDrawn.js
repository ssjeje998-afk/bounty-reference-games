// The side-on outlines of the later eight creatures, for the watch list and the run summary: drawn with the
// same two helpers (a filled shape, a glowing eye) the first eight use in creatureRosterDrawn.js.

export function outlineOfALaterKind(kind) {
  return OUTLINES[kind] ?? null;
}

export const LATER_INKS = {
  stockstill: { body: '#6a6e7c', rim: '#d9d9e6', eye: '#e6f0ff' },
  soothound: { body: '#4a4654', rim: '#c9c2d6', eye: '#ff7a30' },
  tindergrub: { body: '#e6d6a8', rim: '#ffd9a0', eye: '#ff9a40' },
  greasemaw: { body: '#8a5a44', rim: '#f0b8a0', eye: '#f0ff8a' },
  mireback: { body: '#3f5a4a', rim: '#8fd0c0', eye: '#9fffd8' },
  duskflock: { body: '#1c1a2a', rim: '#b8c0e0', eye: '#ffffff' },
  dimwalker: { body: '#3a3158', rim: '#c8b8ff', eye: '#e9e4f4' },
  hoarbreath: { body: '#dfeaf4', rim: '#bfe6ff', eye: '#4ab0ff' },
};

const OUTLINES = {
  stockstill(shape, eye) {
    shape([[-11, 0], [-13, -50], [-7, -68], [8, -68], [13, -50], [11, 0]]);
    eye(4, -56, 4.2);
  },
  soothound(shape, eye) {
    shape([[-26, -24], [-36, -42], [-29, -22]]);
    for (const fx of [-18, -9, 8, 16]) shape([[fx - 2, -16], [fx + 2, -16], [fx + 3, 0], [fx - 1, 0]]);
    shape([[-26, -22], [-20, -31], [10, -30], [18, -40], [22, -34], [36, -29], [30, -23], [16, -22], [12, -14], [-18, -14]]);
    eye(24, -31, 2.6);
  },
  tindergrub(shape, eye, ctx) {
    for (const [lx, r] of [[-24, 7], [-12, 9], [1, 10], [14, 9]]) {
      ctx.beginPath();
      ctx.arc(lx, -r, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    shape([[20, -2], [22, -16], [32, -18], [36, -8], [30, -1]]);
    eye(30, -11, 2.4);
  },
  greasemaw(shape, eye) {
    shape([[-4, -30], [-7, -44], [-3, -44]]);
    shape([[8, -30], [7, -44], [11, -44]]);
    shape([[-24, 0], [-28, -18], [-14, -33], [12, -33], [28, -22], [10, -17], [30, -8], [20, 0]]);
    shape([[10, -17], [36, -16], [10, -13]]);
    eye(-5, -45, 3);
    eye(9, -45, 3);
  },
  mireback(shape, eye) {
    for (const rx of [-18, -8, 4]) shape([[rx - 2, -50], [rx, -68], [rx + 2, -50]]);
    for (const fx of [-24, 12]) shape([[fx - 6, -14], [fx + 6, -14], [fx + 5, 0], [fx - 5, 0]]);
    shape([[-38, -12], [-32, -40], [-12, -54], [12, -48], [24, -30], [38, -26], [42, -14], [26, -10]]);
    eye(34, -20, 2.8);
  },
  duskflock(shape) {
    for (const [bx, by] of [[-22, -50], [0, -62], [22, -48], [-10, -34], [14, -30]]) shape([[bx - 11, by - 6], [bx, by], [bx + 11, by - 6], [bx, by + 4]]);
  },
  dimwalker(shape, eye) {
    shape([[4, -50], [22, -30], [19, -27]]);
    shape([[-14, 0], [-5, -58], [-2, -74], [7, -60], [14, 0]]);
    eye(3, -61, 2.6);
  },
  hoarbreath(shape, eye, ctx) {
    shape([[-26, 0], [-30, -20], [-22, -30], [-16, -40], [-10, -30], [-2, -42], [12, -38], [20, -26], [16, -10], [20, 0]]);
    for (const ix of [8, 13, 18]) shape([[ix - 2, -22], [ix, -8], [ix + 2, -22]]);
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(32, -26, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    eye(11, -31, 2.6);
  },
};

// How much of the picture a creature's body takes, so a slip is laid over its own beast and no other's head: [tall, wide] in metres.
const SIZE = {
  longshank: [5.8, 1.5], falselamp: [2.4, 2], rakecrab: [1.6, 1.8], brinehound: [2.1, 1.7], siftworm: [2.4, 1.1], plucker: [1, 1.2], undertow: [9, 7],
  ebbstag: [2.6, 1.2], mudskip: [0.7, 0.5], tidebell: [1.2, 0.9], ropefish: [1.5, 1.6], hermit: [2.2, 1.4], dartshoal: [1.2, 1.7], fogwalker: [4.7, 1],
  moonmoth: [1.6, 1.2], keener: [1.7, 1],
};
const HEAD_SHARE = 0.42;
const HAT_ROOM = 0.22;

/** Height of a creature's crown above its own y. */
export const crownOf = (c) => (SIZE[c.kind] || [1.8, 1])[0];

/** bodyBox(creature, view) -> { x0, y0, x1, y1, cx, top, on } in page pixels, or null out of frame. */
export function bodyBox(c, view) {
  const [tall, wide] = SIZE[c.kind] || [1.8, 1];
  const y = c.y || 0;
  const head = view.project(c.x, y + tall, c.z);
  const foot = view.project(c.x, y, c.z);
  if (!head.on && !foot.on) return null;
  const k = Math.abs(foot.y - head.y) / tall;
  return { x0: head.x - wide * k, x1: head.x + wide * k, y0: head.y, y1: foot.y, cx: head.x, top: head.y, on: head.on };
}

/** The part of a body no other beast's slip may cover: its head and shoulders. */
export function headBox(b) {
  const half = (b.x1 - b.x0) * 0.3;
  return { x0: b.cx - half, x1: b.cx + half, y0: b.y0 - 6, y1: b.y0 + (b.y1 - b.y0) * HEAD_SHARE };
}

/** The keeper's own box, with room over the hat so that nothing seems to name the keeper. */
export function keeperBox(run, view) {
  const p = run.player;
  const head = view.project(p.x, p.y + 2.7, p.z);
  const foot = view.project(p.x, p.y, p.z);
  const tall = Math.abs(foot.y - head.y);
  return { x0: head.x - tall * 0.34, x1: head.x + tall * 0.34, y0: head.y - tall * HAT_ROOM, y1: foot.y };
}

// The left-hand copy of a right-hand part: mirrored in x, with its faces turned the right way out again.
/** mirrored(geo) -> a new geometry */
export function mirrored(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const name of ['position', 'normal']) {
    const a = g.attributes[name];
    if (!a) continue;
    for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i));
  }
  for (const name of Object.keys(g.attributes)) {
    const a = g.attributes[name];
    const s = a.itemSize;
    for (let i = 0; i < a.count; i += 3) {
      for (let k = 0; k < s; k++) {
        const b = a.array[(i + 1) * s + k];
        a.array[(i + 1) * s + k] = a.array[(i + 2) * s + k];
        a.array[(i + 2) * s + k] = b;
      }
    }
  }
  return g;
}

export const mirrorAll = (parts) => parts.map(mirrored);

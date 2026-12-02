// Hanging weed: ragged ribbons cut from paper.
import { sheet } from '../../render/shapes/sheet.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';

/** weed([[x, y, z, yaw, length, width], ...]) -> painted parts */
export function weed(list, dark = '#33482f', light = '#6d7a45') {
  return list.map(([x, y, z, yaw, l, w], i) => {
    const lean = Math.sin(i * 2.4) * w * 0.5;
    const g = sheet([[-w / 2, 0], [w / 2, 0], [w * 0.6, -l * 0.3], [w * 0.3 + lean, -l * 0.55], [w * 0.5 + lean, -l * 0.75], [lean * 1.4, -l],
      [-w * 0.3 + lean, -l * 0.7], [-w * 0.15 + lean, -l * 0.5], [-w * 0.55, -l * 0.25]], 0.03);
    return place(paint(g, dark, light), { turn: [0.12, yaw, 0], at: [x, y, z] });
  });
}

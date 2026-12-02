// One paper-cut feather, quill at the origin, tip hanging down -y.
import { sheet } from '../../render/shapes/sheet.js';
import { paint } from '../../render/print/paint.js';

/** feather(length, width, colour, tip colour) */
export function feather(l, w, colour, tip = colour) {
  const g = sheet([[0, 0.05], [w * 0.5, -l * 0.12], [w * 0.56, -l * 0.5], [w * 0.46, -l * 0.62], [w * 0.5, -l * 0.74],
    [w * 0.22, -l * 0.9], [0, -l], [-w * 0.2, -l * 0.84], [-w * 0.42, -l * 0.8], [-w * 0.36, -l * 0.68], [-w * 0.52, -l * 0.46], [-w * 0.45, -l * 0.12]], 0.035);
  return paint(g, tip, colour);
}

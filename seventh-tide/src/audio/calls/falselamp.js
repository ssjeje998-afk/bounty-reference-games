// The false lamp: a music-box shimmer, then a gulp.
import { tone } from '../tone.js';

export const falselamp = {
  far: (b, pan, k) => [1046, 1318, 987, 1174].forEach((f, i) => tone(b, { from: f, peak: 0.05 * k, attack: 0.02, release: 0.7, at: i * 0.26, pan, wet: 0.8 })),
  tell: (b, pan, k) => tone(b, { type: 'triangle', from: 70, to: 260, peak: 0.34 * k, attack: 0.3, release: 0.25, pan }),
};

// Picture: the dartshoal.
import { block, p, c, INK } from '../ink.js';

const dart = (x, y) => p('M' + x + ' ' + (y + 5) + ' Q' + (x + 9) + ' ' + (y - 3) + ' ' + (x + 24) + ' ' + (y - 4) + ' L' + (x + 32) + ' ' + (y - 8) + ' Q' + (x + 25) + ' ' + (y + 4) + ' ' + (x + 13) + ' ' + (y + 7) + ' L' + (x + 4) + ' ' + (y + 8) + ' L' + (x + 2) + ' ' + (y + 13) + ' Z', '#b9c7d4', 2) + c(x + 24, y - 1, 1, INK.line);

export const dartshoal = block(dart(12, 12) + dart(3, 22) + dart(13, 32));

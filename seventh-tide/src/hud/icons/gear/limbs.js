// Pictures: eelskin boots; hide gloves; the shell shield; the antler spear.
import { block, p, c, INK } from '../ink.js';

export const eelboots = block(p('M8 4 L20 4 L20 30 L27 38 L26 43 L7 43 Z', INK.eel) + p('M26 8 L37 8 L37 30 L46 38 L45 43 L27 43 L27 38 L24 33 Z', '#5d7796') + p('M8 11 L20 11 M8 18 L20 18 M26 15 L37 15 M26 22 L37 22', 'none', 1.6));

const glove = 'M8 44 L7 30 Q1 26 3 20 Q7 20 9 24 L8 10 Q10 5 13 10 L14 20 L14 7 Q17 3 19 8 L19 20 L20 10 Q23 7 24 12 L23 30 L23 44 Z';

export const gloves = block(p(glove, INK.hide) + '<g transform="translate(48 0) scale(-1 1)">' + p(glove, '#a9744c') + '</g>' + p('M8 38 L23 38 M25 38 L40 38', 'none', 2));

export const shield = block(p('M24 3 Q42 7 43 20 Q42 36 24 45 Q6 36 5 20 Q6 7 24 3 Z', INK.red) + p('M24 5 L24 43 M12 8 L17 38 M36 8 L31 38', 'none', 1.8) + c(24, 22, 6, INK.amber) + p('M9 14 Q24 20 39 14', 'none', 1.6));

export const antlerspear = block(p('M4 45 L28 20', 'none', 5) + p('M4 45 L28 20', 'none', 2.2).replace('<path', '<path stroke="' + INK.rope + '"') + p('M24 18 Q34 16 45 2 Q44 18 34 25 Q40 25 45 20 Q43 31 30 30 Q26 24 24 18 Z', '#e0c9a0') + p('M28 22 Q36 16 41 9', 'none', 1.5));

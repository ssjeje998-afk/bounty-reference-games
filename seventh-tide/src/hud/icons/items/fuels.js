// Pictures: a wrapped cake of tallow with a flame over it; a stoppered flask of lamp oil; a dripping pot of tar; a bottle of squid ink; a bucket of brine.
import { block, p, INK } from '../ink.js';

export const tallow = block(p('M7 28 L41 28 L38 44 L10 44 Z', '#f0d9a0') + p('M5 24 L43 24 L41 30 L7 30 Z', INK.paper)
  + p('M19 30 L19 44 M30 30 L30 44', 'none', 1.5)
  + p('M24 2 Q33 11 30 18 Q28 23 24 23 Q18 23 17 17 Q17 11 24 2 Z', INK.amber) + p('M24 11 Q28 16 26 19 Q24 21 22 19 Q20 16 24 11 Z', INK.red, 1.2));

export const oil = block(p('M20 3 L28 3 L28 12 L20 12 Z', INK.rope) + p('M19 12 L29 12 L29 18 Q41 24 40 36 Q39 45 24 45 Q9 45 8 36 Q7 24 19 18 Z', INK.glass) + p('M10 32 Q24 27 38 32 Q39 43 24 43 Q10 43 10 32 Z', INK.amber, 1.8) + p('M14 26 Q16 22 19 21', 'none', 1.8));

export const tar = block(p('M9 14 L39 14 L36 42 Q24 46 12 42 Z', INK.iron) + p('M6 9 L42 9 L42 16 Q39 15 38 23 Q37 29 34 23 Q32 16 28 18 Q26 31 22 30 Q19 28 19 18 Q14 16 13 22 Q11 25 9 17 L6 16 Z', '#22242c') + p('M12 11 L22 11', 'none', 1.6).replace('<path', '<path stroke="#6a7288"'));

export const ink = block(p('M19 4 L29 4 L29 10 L19 10 Z', INK.rope) + p('M18 10 L30 10 L30 17 Q41 22 41 34 Q41 44 24 44 Q7 44 7 34 Q7 22 18 17 Z', INK.night) + p('M15 26 L33 26 L33 36 L15 36 Z', INK.paper, 1.8) + p('M24 28 Q28 32 24 34 Q20 32 24 28 Z', INK.line, 1));

export const brine = block(p('M8 16 Q24 -6 40 16', 'none', 2.6) + p('M5 16 L43 16 L38 45 L10 45 Z', INK.wood) + p('M6 24 L42 24 M8 37 L40 37', 'none', 2.8) + p('M5 16 Q24 24 43 16 Q24 9 5 16 Z', '#8fc0c6', 1.9) + p('M18 31 L22 31 L22 35 L18 35 Z M27 28 L31 28 L31 32 L27 32 Z', INK.pale, 1.4));

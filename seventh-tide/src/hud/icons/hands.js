// The three people who can be brought home, as woodcut busts.
import { block, p, c, INK } from './ink.js';

const SKIN = '#d9a27c';
const SHAWL = '#aab0bd';

/** Corrie, the lamp trimmer: a grey shawl hooded to a peak, a grey beard, an ochre apron, the long wick pole. */
const corrie = block(p('M44 47 L44 5', 'none', 4.6) + p('M44 47 L44 6', 'none', 1.8).replace('<path', '<path stroke="' + INK.rope + '"') + p('M44 6 Q44 1 39 1 Q35 2 37 7', 'none', 2.6)
  + p('M1 47 Q2 33 13 30 L29 30 Q40 33 41 47 Z', SHAWL) + p('M12 47 L14 36 L28 36 L30 47 Z', '#dd9b2e') + p('M14 36 L10 32 M28 36 L32 32', 'none', 2.4)
  + p('M7 31 Q3 14 14 6 L19 1 L22 5 Q37 8 36 24 Q35 30 34 32 Q28 36 21 35 Q13 35 7 31 Z', SHAWL) + p('M13 17 Q14 10 21 10 Q29 10 30 17 L29 26 L14 26 Z', SKIN)
  + p('M12 18 Q11 34 21 37 Q31 34 31 18 Q27 24 24 21.5 Q21 20 18 21.5 Q15 24 12 18 Z', '#e4e4e0') + p('M18 27.5 Q21 29.5 24.5 27.5', 'none', 1.8) + c(17.6, 17, 1.4, INK.line, 0.6) + c(25.4, 17, 1.4, INK.line, 0.6) + p('M9 28 Q12 31 14 31 M34 28 Q31 31 29 31', 'none', 1.5));

/** Isk, the slinger: thin and tall, indigo wrap, white headcloth with its tail flying. */
const isk = block(p('M31 14 Q42 14 46 24 Q40 22 36 25 Q44 30 43 38 Q35 30 30 24 Z', '#f2ecdc') + p('M5 47 Q7 34 18 31 L29 31 Q40 34 42 47 Z', '#2f4a86')
  + p('M18 31 L30 47 M29 31 L14 47', 'none', 2.2).replace('<path', '<path stroke="#8fb0d8"') + p('M19 27 L19 34 Q24 38 28 34 L28 27 Z', '#a5714f')
  + p('M15 16 Q15 5 23.5 5 Q32 5 32 16 Q32 29 23.5 31 Q15 29 15 16 Z', '#a5714f') + p('M13 17 Q12 2 24 2 Q35 2 34 17 Q29 11 23 12 Q17 12 13 17 Z', '#f2ecdc') + p('M14 12 Q23 5 33 11', 'none', 1.6)
  + c(19.6, 18.5, 1.5, INK.line, 0.6) + c(27.6, 18.5, 1.5, INK.line, 0.6) + p('M20.5 25 Q24 27 27 25', 'none', 1.8) + p('M8 40 Q4 30 8 22 Q11 16 7 11', 'none', 2.2) + c(7, 9, 3.4, INK.iron, 1.8));

/** Dunn, the netman: short and wide, green gansey, cork floats across the chest, a net on one shoulder. */
const dunn = block(p('M1 47 Q1 33 14 31 L34 31 Q47 33 47 47 Z', '#4c7a4e') + p('M18 31 Q24 37 30 31', 'none', 2.4)
  + p('M47 36 Q40 27 31 31 L33 47 L47 47 Z', '#cfae74') + p('M34 31 L46 44 M40 30 L35 47 M46 34 L34 38 M47 41 L35 45', 'none', 1.5)
  + p('M4 38 L26 46', 'none', 2.4) + c(8, 39, 3.8, INK.rope, 1.9) + c(15.5, 42, 3.8, INK.rope, 1.9) + c(23, 44.6, 3.8, INK.rope, 1.9)
  + p('M10 18 Q10 7 24 7 Q38 7 38 18 Q38 32 24 33 Q10 32 10 18 Z', SKIN) + p('M8 18 Q7 4 24 4 Q41 4 40 18 Q36 14 24 14 Q12 14 8 18 Z', '#3a2f2a') + p('M8 17 L8 22 M40 17 L40 22', 'none', 3)
  + c(18, 20, 1.6, INK.line, 0.6) + c(30, 20, 1.6, INK.line, 0.6) + p('M17 25.5 Q24 31 31 25.5 Q24 28 17 25.5 Z', '#f2ecdc', 1.7) + p('M22.5 20.5 Q25.5 23 23 24', 'none', 1.5));

export const HAND_ICONS = { corrie, isk, dunn };

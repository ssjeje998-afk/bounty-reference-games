// Pictures: a bowl of clam broth, steaming; a pot of stew with a ladle; a pot of kale soup; crab cakes on a board; a smoked eel on a hook; a split salt fish hung by the tail; hardtack biscuits; a bowl of samphire tea.
import { block, p, c, INK } from '../ink.js';

export const broth = block(p('M16 4 Q11 9 16 14 M25 2 Q20 8 25 14 M34 4 Q29 9 34 14', 'none', 2.2)
  + p('M4 22 L44 22 Q43 40 30 43 L18 43 Q5 40 4 22 Z', INK.red) + p('M6 22 Q24 29 42 22 Q24 17 6 22 Z', INK.amber, 1.8));

export const stew = block(p('M30 18 L43 3', 'none', 5) + p('M30 18 L43 3', 'none', 2).replace('<path', '<path stroke="' + INK.wood + '"') + p('M4 18 L44 18 L41 38 Q36 45 24 45 Q12 45 7 38 Z', '#4d586c') + p('M6 18 Q24 27 42 18 Q24 10 6 18 Z', INK.clay, 1.9) + c(17, 18, 2.4, INK.amber, 1.3) + c(26, 20, 2.2, INK.moss, 1.3) + p('M2 23 L7 23 M41 23 L46 23', 'none', 3.4));

export const kalesoup = block(p('M5 20 L43 20 L40 38 Q36 44 24 44 Q12 44 8 38 Z', INK.iron) + p('M7 20 Q24 28 41 20 Q24 13 7 20 Z', INK.kelp, 1.9) + p('M3 24 L8 24 M40 24 L45 24', 'none', 3.4) + p('M17 5 Q13 9 17 13 M26 3 Q22 8 26 13 M34 5 Q30 9 34 13', 'none', 2.2));

export const crabcake = block(p('M3 36 L45 36 L42 43 L6 43 Z', INK.wood) + p('M5 29 Q5 22 15 22 Q25 22 25 29 L24 36 L6 36 Z', '#d08a3e') + p('M23 29 Q23 22 33 22 Q43 22 43 29 L42 36 L24 36 Z', '#d08a3e') + p('M14 15 Q14 8 24 8 Q34 8 34 15 L33 22 L15 22 Z', '#e0a050') + p('M19 13 L21 15 M27 12 L29 14 M11 28 L13 30 M34 28 L36 30', 'none', 2));

export const smoked = block(p('M24 3 Q30 3 29 8 Q28 11 24 11 L24 15', 'none', 2.4) + p('M24 14 Q34 19 31 30 Q28 40 24 45 Q20 40 17 30 Q14 19 24 14 Z', INK.bark)
  + p('M19 24 L29 21 M18 31 L30 28 M21 37 L28 35', 'none', 1.8) + p('M8 14 Q4 20 9 26 Q13 32 8 38 M40 12 Q44 18 39 24 Q36 30 40 36', 'none', 1.8));

export const saltfish = block(p('M24 2 L24 8', 'none', 2.4) + p('M16 6 L24 13 L32 6 L30 16 Q37 22 35 32 Q31 41 24 46 Q17 41 13 32 Q11 22 18 16 Z', INK.pale) + p('M24 14 L24 44 M18 22 L30 22 M17 29 L31 29 M18 36 L30 36', 'none', 1.6));

const dots = 'M15 16 L15.4 16 M24 13 L24.4 13 M33 16 L33.4 16 M19 22 L19.4 22 M29 22 L29.4 22';

export const hardtack = block(p('M6 28 L42 28 L40 42 L8 42 Z', '#b98a50') + p('M8 35 L40 35', 'none', 1.6) + p('M5 18 Q6 6 24 6 Q42 6 43 18 Q42 30 24 30 Q6 30 5 18 Z', '#dcb477') + p(dots, 'none', 3));

export const tea = block(p('M16 3 Q11 8 16 13 M26 2 Q21 8 26 13 M35 4 Q31 8 35 13', 'none', 2.2) + p('M6 19 L42 19 Q41 34 32 39 L16 39 Q7 34 6 19 Z', INK.sea) + p('M8 19 Q24 25 40 19 Q24 14 8 19 Z', '#a7b25c', 1.8) + p('M14 39 L34 39 L36 44 L12 44 Z', INK.night) + p('M11 27 Q24 33 37 27', 'none', 1.6));

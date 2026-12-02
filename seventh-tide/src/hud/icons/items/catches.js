// Pictures: an open clam; three ribbed cockles; an eel in an S; a cracked claw; two speckled eggs.
import { block, p, c, INK } from '../ink.js';

export const clam = block(p('M4 26 Q8 8 24 7 Q40 8 44 26 Q34 32 24 31 Q12 32 4 26 Z', INK.pale)
  + p('M24 8 L24 30 M15 10 L19 30 M33 10 L29 30 M8 17 L14 29 M40 17 L34 29', 'none', 1.5)
  + p('M6 31 Q24 44 42 31 Q24 37 6 31 Z', INK.rose) + c(24, 34, 2.6, INK.paper, 1.6));

const shell = (x, y, s, f) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + p('M2 16 Q2 2 12 2 Q22 2 22 16 Q17 21 12 21 Q7 21 2 16 Z', f, 2.6) + p('M12 3 L12 20 M7 5 L8 20 M17 5 L16 20', 'none', 1.7) + '</g>';

export const cockle = block(shell(2, 21, 1.05, INK.pale) + shell(22, 21, 1.05, '#e7b79a') + shell(11, 2, 1.05, '#f1e2c0'));

export const eel = block(p('M42 12 Q38 4 28 7 Q14 11 18 21 Q20 26 28 27 Q36 29 32 35 Q26 42 5 40 Q28 48 38 40 Q46 30 35 23 Q30 20 26 19 Q23 16 29 14 Q36 18 42 12 Z', INK.eel)
  + c(35, 10, 1.6, INK.paper, 1.2));

export const crabmeat = block(p('M5 38 Q4 26 14 21 Q16 8 30 4 Q27 11 32 14 Q38 8 44 12 Q46 24 36 30 Q30 34 22 33 Q16 34 13 43 Z', INK.red) + p('M13 25 Q22 22 30 26 Q26 31 19 31 Q14 31 13 25 Z', INK.paper, 1.8) + p('M32 14 L28 19', 'none', 1.8));

export const egg = block(p('M17 10 Q29 17 28 31 Q26 41 17 41 Q7 41 5 31 Q5 17 17 10 Z', INK.pale) + p('M34 20 Q43 26 43 35 Q41 43 34 43 Q27 43 26 35 Q27 25 34 20 Z', '#d9cfae') + c(13, 24, 1.6, INK.bark, 0.6) + c(20, 30, 1.8, INK.bark, 0.6) + c(13, 34, 1.4, INK.bark, 0.6) + c(33, 30, 1.4, INK.bark, 0.6) + c(37, 36, 1.6, INK.bark, 0.6));

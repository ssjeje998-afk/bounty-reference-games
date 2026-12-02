// Read the creatures of the flats in the order they are printed in the bestiary.
import { ROSTER } from '../../creatures/roster.js';

const ORDER = ['longshank', 'brinehound', 'rakecrab', 'falselamp', 'siftworm', 'plucker', 'ebbstag', 'mudskip', 'ropefish', 'tidebell', 'hermit', 'dartshoal', 'fogwalker', 'moonmoth', 'keener', 'undertow'];

/** [{ id, name, rule, answer, short }] */
export const CREATURES = ORDER.filter((id) => ROSTER[id]).map((id) => ({ id, ...ROSTER[id] }));

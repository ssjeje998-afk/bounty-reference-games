// The sixteen builders by kind: everything that can stand on the flats or swim over them.
import { buildLongshank } from './longshank/model.js';
import { buildFalselamp } from './falselamp/model.js';
import { buildRakecrab } from './rakecrab/model.js';
import { buildBrinehound } from './brinehound/model.js';
import { buildSiftworm } from './siftworm/model.js';
import { buildPlucker } from './plucker/model.js';
import { buildUndertow } from './undertow/model.js';
import { buildEbbstag } from './ebbstag/model.js';
import { buildMudskip } from './mudskip/model.js';
import { buildTidebell } from './tidebell/model.js';
import { buildRopefish } from './ropefish/model.js';
import { buildHermit } from './hermit/model.js';
import { buildDartshoal } from './dartshoal/model.js';
import { buildFogwalker } from './fogwalker/model.js';
import { buildMoonmoth } from './moonmoth/model.js';
import { buildKeener } from './keener/model.js';

export const MODELS = {
  longshank: buildLongshank, falselamp: buildFalselamp, rakecrab: buildRakecrab, brinehound: buildBrinehound,
  siftworm: buildSiftworm, plucker: buildPlucker, undertow: buildUndertow, ebbstag: buildEbbstag, mudskip: buildMudskip,
  tidebell: buildTidebell, ropefish: buildRopefish, hermit: buildHermit, dartshoal: buildDartshoal, fogwalker: buildFogwalker,
  moonmoth: buildMoonmoth, keener: buildKeener,
};

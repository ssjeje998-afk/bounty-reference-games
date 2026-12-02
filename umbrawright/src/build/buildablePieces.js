// Everything you can stand on the ground, gathered from the five files under pieces/ (walls, lights, shelter,
// traps, stores). Each costs what you gathered; each either throws a shadow at night (and so can open a lane) or
// is a light, a trap or a store that answers one; and each can be fed back to the fire for the seconds of light
// its wood is worth.
import { lightPieces } from './pieces/lightsYouStandInTheDark.js';
import { shelterPieces } from './pieces/roofsHearthAndLookout.js';
import { storePieces } from './pieces/storesRacksAndSmoke.js';
import { trapPieces } from './pieces/trapsAlarmsAndScarecrow.js';
import { wallPieces } from './pieces/wallsOfFourHeights.js';

export function pieceKind(key) {
  return BUILDABLE_PIECES[key];
}

/** One piece of wood burns for this many seconds of firelight, wherever the wood came from. */
export const SECONDS_OF_LIGHT_PER_WOOD = 40 / 3;

export const PIECE_GROUPS = { walls: wallPieces(), lights: lightPieces(), shelter: shelterPieces(), traps: trapPieces(), stores: storePieces() };

export const BUILDABLE_PIECES = Object.assign({}, ...Object.values(PIECE_GROUPS));

export const BUILD_ORDER = Object.keys(BUILDABLE_PIECES);

/** A rack or a smokehouse: somewhere food hangs to dry. */
export function holdsFood(piece) {
  return Boolean(BUILDABLE_PIECES[piece.kind].holds);
}

/** Food hanging in the open, where a thief can reach it (a smokehouse is shut). */
export function isOpenRack(piece) {
  return holdsFood(piece) && !BUILDABLE_PIECES[piece.kind].sealed;
}

export function isRoof(piece) {
  return Boolean(BUILDABLE_PIECES[piece.kind].roofs);
}

export function woodIn(kind) {
  return BUILDABLE_PIECES[kind].cost.wood ?? 0;
}

export function secondsOfLightIn(kind) {
  return Math.round(woodIn(kind) * SECONDS_OF_LIGHT_PER_WOOD);
}

/** A piece can stand at four turns, 45 degrees apart: east-west, a diagonal, north-south, the other diagonal. */
export const TURNS = 4;

export function turnOf(piece) {
  return (piece.rot % TURNS) * (Math.PI / TURNS);
}

/** The ground segment a piece occupies, used for both its shadow and for blocking feet. */
export function footprintOf(piece) {
  const kind = BUILDABLE_PIECES[piece.kind];
  const half = kind.shadowHalfLength ?? kind.halfLength ?? 0.4;
  const turn = turnOf(piece);
  const dx = Math.cos(turn) * half;
  const dz = Math.sin(turn) * half;
  return { ax: piece.x - dx, az: piece.z - dz, bx: piece.x + dx, bz: piece.z + dz };
}

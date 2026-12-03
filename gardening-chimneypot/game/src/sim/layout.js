// The roof of No. 9 Weaver Row, in metres: +x east, -z north (away from the camera), y up, roof deck at y = 0.
// Every module that places something on the roof reads it from here, so the sim's sun hours and the
// rendered shadows agree.

export const ROOF = { minX: -8.5, maxX: 8.5, minZ: -5.5, maxZ: 5.5, parapet: 0.62 };

// Raised beds: 2 rows of 4 planting cells each. A cell is one plant.
export const BED = { w: 3.2, d: 1.3, h: 0.42, rows: 2, cols: 4 };

export const BEDS = [
  { id: 'A1', name: 'North-west bed', x: -4.3, z: -1.55, kind: 'bed' },
  { id: 'A2', name: 'North bed', x: 0, z: -1.55, kind: 'bed' },
  { id: 'A3', name: 'North-east bed', x: 4.3, z: -1.55, kind: 'bed' },
  { id: 'B1', name: 'South-west bed', x: -4.3, z: 1.6, kind: 'bed' },
  { id: 'B2', name: 'South bed', x: 0, z: 1.6, kind: 'bed' },
  { id: 'B3', name: 'South-east bed', x: 4.3, z: 1.6, kind: 'bed' },
  // An old cast-iron bathtub full of compost: two big cells for sprawling squash.
  { id: 'TUB', name: 'The bathtub', x: 6.9, z: -3.9, kind: 'tub', w: 1.7, d: 0.8, h: 0.55, rows: 1, cols: 2 },
  // Chimney pots along the north parapet, one herb each.
  { id: 'P1', name: 'Chimney pot 1', x: -2.4, z: -4.75, kind: 'pot', w: 0.42, d: 0.42, h: 0.7, rows: 1, cols: 1 },
  { id: 'P2', name: 'Chimney pot 2', x: -1.2, z: -4.75, kind: 'pot', w: 0.42, d: 0.42, h: 0.62, rows: 1, cols: 1 },
  { id: 'P3', name: 'Chimney pot 3', x: 0, z: -4.75, kind: 'pot', w: 0.42, d: 0.42, h: 0.74, rows: 1, cols: 1 },
  { id: 'P4', name: 'Chimney pot 4', x: 1.2, z: -4.75, kind: 'pot', w: 0.42, d: 0.42, h: 0.66, rows: 1, cols: 1 },
];

// Shapes that cast shade on the roof. The clock tower stands just east of the roof (its shadow sweeps
// the north-east beds from 07:30 and lifts by 10:45), the Gasworks block west (shade from 15:00).
// Boxes are [minX, minY, minZ, maxX, maxY, maxZ].
export const SHADERS = [
  { id: 'tower', name: 'St Ives clock tower', box: [9.0, -6, 0.5, 12.0, 22, 4.0], spire: 4.5 },
  { id: 'block', name: 'The Gasworks block', box: [-20, -6, -2, -9.4, 16, 9] },
];

// Fixed props the gardener walks around and the world draws.
export const PROPS = {
  tank: { x: -7.25, z: -3.9, r: 0.55, h: 1.15 }, // twin rain butts off the gutter
  tank2: { x: -7.25, z: -2.6, r: 0.5, h: 1.05 },
  bench: { x: 7.0, z: 2.9, w: 1.6, d: 0.7 }, // potting bench: seed tins and the harvest crate
  hatch: { x: -7.0, z: 3.8, w: 1.2, d: 1.0 }, // roof hatch down to the café
  stack: { x: -6.6, z: -4.85, w: 1.4, d: 0.7, h: 1.6 }, // working chimney stack
};

/** World position of the centre of a cell's soil surface. */
export function cellPos(bed, cell) {
  const w = bed.w ?? BED.w, d = bed.d ?? BED.d, h = bed.h ?? BED.h;
  const rows = bed.rows ?? BED.rows, cols = bed.cols ?? BED.cols;
  const r = Math.floor(cell / cols), c = cell % cols;
  const inset = bed.kind === 'bed' ? 0.12 : 0.06;
  const cw = (w - inset * 2) / cols, cd = (d - inset * 2) / rows;
  return { x: bed.x - w / 2 + inset + cw * (c + 0.5), y: h - 0.04, z: bed.z - d / 2 + inset + cd * (r + 0.5), cw, cd };
}

export function cellCount(bed) {
  return (bed.rows ?? BED.rows) * (bed.cols ?? BED.cols);
}

export const bedById = Object.fromEntries(BEDS.map((b) => [b.id, b]));

// The twelve places of the Hollin Flats: where they stand, how wide and how high, and what waits there.
export const PLACES = [
  { id: 'hollin', name: 'Hollin Bank', x: 0, z: 0, r: 24, top: 0.55, gives: 'home ground', risk: 'every flood comes here last' },
  { id: 'reedsea', name: 'The Reed Sea', x: -88, z: -62, r: 42, top: 0.05, gives: 'reed, feather, hide', risk: 'pluckers nest in it' },
  { id: 'wreck', name: 'Wreck of the Corrie', x: 112, z: -34, r: 30, top: -0.45, gives: 'iron, rope, driftwood', risk: 'a rakecrab lives in the hold' },
  { id: 'stakes', name: 'Mussel Stakes', x: 24, z: 104, r: 30, top: -1.05, gives: 'clam, kelp, shell', risk: 'the Black Channel fills behind you' },
  { id: 'pans', name: 'The Salt Pans', x: -132, z: 34, r: 34, top: -0.35, gives: 'sea-glass, clay', risk: 'open ground, no cover from squalls' },
  { id: 'chapel', name: 'The Drowned Chapel', x: 88, z: -142, r: 26, top: 0.25, gives: 'iron, glass, a dead beacon', risk: 'longshanks roost on the tower' },
  { id: 'rookery', name: 'Longshank Rookery', x: -22, z: -164, r: 34, top: -0.15, gives: 'feather, hide', risk: 'longshanks by day' },
  { id: 'claycut', name: 'The Clay Cut', x: -86, z: 112, r: 26, top: -1.2, gives: 'clay, clam', risk: 'soft mud, siftworms' },
  { id: 'farstake', name: 'Far Stake', x: 156, z: 138, r: 22, top: -0.2, gives: 'driftwood, tallow, a dead beacon', risk: 'beyond the Black Channel' },
  { id: 'whaleroad', name: 'The Whale Road', x: -172, z: -128, r: 30, top: -0.5, gives: 'bone, tallow, coal', risk: 'keeners mourn there by night' },
  { id: 'glassreef', name: 'The Glass Reef', x: 182, z: -118, r: 28, top: -0.7, gives: 'glass, pearl, amber', risk: 'tidebells in its pools by day' },
  { id: 'oldpier', name: 'The Old Pier', x: -36, z: 188, r: 24, top: -0.3, gives: 'plank, cork, rope, hook', risk: 'beyond the Black Channel' },
];

export const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]));

/** The place a point stands in, or null on open flats. */
export function placeAt(x, z) {
  for (const p of PLACES) if (Math.hypot(x - p.x, z - p.z) < p.r) return p;
  return null;
}

// Other makings of the same thing: when one material runs short, spend another to get what the run needs.
export const kelpoil = { id: 'kelpoil', name: 'Kelp lamp oil', needs: { kelp: 4 }, secs: 1.2, answers: 'Lamp oil when the tallow is gone: kelp for light', makes: { item: 'oil', n: 1 }, near: 'stove' };
export const kelprope = { id: 'kelprope', name: 'Kelp rope', needs: { kelp: 3 }, secs: 0.8, answers: 'Rope far from the reeds: kelp for rope', makes: { item: 'rope', n: 1 } };
export const hiderope = { id: 'hiderope', name: 'Hide rope', needs: { hide: 1 }, secs: 1.0, answers: 'Two lines from one hide: a pelt for rope', makes: { item: 'rope', n: 2 }, bench: true };
export const reedboards = { id: 'reedboards', name: 'Reed mudboards', needs: { reed: 6, rope: 1 }, secs: 1.0, answers: 'Mudboards without driftwood: reed underfoot', makes: { gear: 'boards' } };
export const reedbandage = { id: 'reedbandage', name: 'Reed bandage', needs: { reed: 2, kelp: 1 }, secs: 0.8, answers: 'Binding without sailcloth: reed and kelp', makes: { item: 'bandage', n: 1 }, near: 'fire' };
export const oilbrand = { id: 'oilbrand', name: 'Oil firebrand', needs: { oil: 1, reed: 2 }, secs: 0.7, answers: 'Fire for the hounds without tallow: oiled reed', makes: { gear: 'brand', hours: 3 } };
export const bonehook = { id: 'bonehook', name: 'Bone hooks', needs: { bone: 2 }, secs: 0.9, answers: 'Hooks without iron: bone for the line', makes: { item: 'hook', n: 2 }, bench: true };
export const corkplank = { id: 'corkplank', name: 'Cork plank', needs: { cork: 2, tar: 1 }, secs: 1.0, answers: 'A plank without three driftwood: cork and tar', makes: { item: 'plank', n: 1 } };
export const bonetallow = { id: 'bonetallow', name: 'Bone tallow', needs: { bone: 2, coal: 1 }, secs: 1.2, answers: 'Tallow without a hide: bones boiled down', makes: { item: 'tallow', n: 1 }, near: 'fire' };
export const dulsepoultice = { id: 'dulsepoultice', name: 'Dulse poultice', needs: { dulse: 2, ash: 1 }, secs: 0.8, answers: 'A poultice without clay: dulse and ash', makes: { item: 'poultice', n: 1 } };
export const saltbrine = { id: 'saltbrine', name: 'Salt brine', needs: { salt: 1, kelp: 1 }, secs: 0.8, answers: 'Brine without coal: salt in kelp water', makes: { item: 'brine', n: 2 }, near: 'fire' };
export const kelpsmoke = { id: 'kelpsmoke', name: 'Kelp smoke pot', needs: { clay: 1, kelp: 3 }, secs: 0.9, answers: 'Smoke without ink or coal: wet kelp smoulders', makes: { supply: 'smokepot', n: 1 } };
export const hidebandage = { id: 'hidebandage', name: 'Hide bandage', needs: { hide: 1, brine: 1 }, secs: 0.9, answers: 'Bandages without sailcloth: strips of hide', makes: { item: 'bandage', n: 2 } };
export const kelpnetting = { id: 'kelpnetting', name: 'Kelp netting', needs: { kelp: 3, reed: 1 }, secs: 0.9, answers: 'Netting without rope: knotted kelp cord', makes: { item: 'netting', n: 1 } };
export const coalbrand = { id: 'coalbrand', name: 'Coal firebrand', needs: { coal: 1, reed: 2 }, secs: 0.7, answers: 'A short brand without tallow: coal in reed', makes: { gear: 'brand', hours: 2 } };
export const plankboards = { id: 'plankboards', name: 'Plank mudboards', needs: { plank: 1, rope: 1 }, secs: 0.8, answers: 'Mudboards from one plank, not driftwood', makes: { gear: 'boards' } };
export const tallowpitch = { id: 'tallowpitch', name: 'Tallow pitch', needs: { tallow: 2, coal: 1 }, secs: 1.0, answers: 'Pitch without tar: tallow and coal', makes: { supply: 'pitch', n: 1 }, near: 'fire' };
export const glassdecoy = { id: 'glassdecoy', name: 'Glass decoy', needs: { cork: 1, glass: 1, oil: 1 }, secs: 0.8, answers: 'A decoy without amber: sea-glass and oil', makes: { supply: 'decoy', n: 1 } };
export const tallowfirepot = { id: 'tallowfirepot', name: 'Tallow fire pot', needs: { clay: 1, tallow: 1, reed: 1 }, secs: 0.9, answers: 'Fire pots without oil: tallow, reed wick', makes: { supply: 'firepot', n: 1 } };
export const bonebolas = { id: 'bonebolas', name: 'Bone bolas', needs: { rope: 1, bone: 2 }, secs: 0.8, answers: 'Bolas without netting: rope and bone', makes: { supply: 'bolas', n: 2 } };

/** The twenty, in the order the book lists them. */
export const SWAPS = [
  kelpoil, bonetallow, kelprope, hiderope, saltbrine, corkplank, bonehook, kelpnetting, reedboards, plankboards,
  oilbrand, coalbrand, kelpsmoke, tallowfirepot, bonebolas, tallowpitch, glassdecoy, reedbandage, hidebandage, dulsepoultice,
];

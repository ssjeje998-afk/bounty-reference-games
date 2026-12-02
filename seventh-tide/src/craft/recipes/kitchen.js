// The kitchen and the bench: meals from other catches, and batches that spend more material to save time.
export const cocklebroth = { id: 'cocklebroth', name: 'Cockle broth', needs: { cockle: 3, driftwood: 1 }, secs: 1.0, answers: 'Broth when the clams are gone: cockles', makes: { item: 'broth', n: 1 }, near: 'fire' };
export const eelbroth = { id: 'eelbroth', name: 'Eel broth', needs: { eel: 1, kelp: 1, driftwood: 1 }, secs: 1.0, answers: 'Broth from the eel trap, not the clam beds', makes: { item: 'broth', n: 1 }, near: 'fire' };
export const cocklestew = { id: 'cocklestew', name: 'Cockle stew', needs: { cockle: 3, samphire: 1 }, secs: 1.2, answers: 'Stew without crab: three cockles instead', makes: { item: 'stew', n: 1 }, near: 'stove' };
export const eelstew = { id: 'eelstew', name: 'Eel stew', needs: { eel: 1, kale: 1, samphire: 1 }, secs: 1.2, answers: 'Stew from the eel trap: no crab, no cockle', makes: { item: 'stew', n: 1 }, near: 'stove' };
export const kelptack = { id: 'kelptack', name: 'Kelp hardtack', needs: { kelp: 3, salt: 1 }, secs: 1.0, answers: 'Voyage bread without cockles: kelp and salt', makes: { item: 'hardtack', n: 2 }, near: 'fire' };
export const kaletea = { id: 'kaletea', name: 'Kale tea', needs: { kale: 1, dulse: 1 }, secs: 0.7, answers: 'Tea without samphire: kale leaves', makes: { item: 'tea', n: 1 }, near: 'stove' };
export const coalsmoked = { id: 'coalsmoked', name: 'Coal-smoked eel', needs: { eel: 1, coal: 1 }, secs: 1.0, answers: 'Eel that keeps without a rack: coal smoke', makes: { item: 'smoked', n: 1 }, near: 'fire' };
export const eelcakes = { id: 'eelcakes', name: 'Eel and crab cakes', needs: { crabmeat: 1, eel: 1, kale: 1 }, secs: 1.1, answers: 'Crab cakes with half the crab: eel fills them', makes: { item: 'crabcake', n: 2 }, near: 'fire' };
export const brothpot = { id: 'brothpot', name: 'Pot of broth', needs: { clam: 8, driftwood: 2 }, secs: 1.6, answers: 'Three broths at once: more clams, less time', makes: { item: 'broth', n: 3 }, near: 'stove' };
export const tackbake = { id: 'tackbake', name: 'Hardtack bake', needs: { cockle: 5, brine: 2 }, secs: 1.6, answers: 'A week of bread in one bake at the stove', makes: { item: 'hardtack', n: 7 }, near: 'stove' };
export const saltbarrel = { id: 'saltbarrel', name: 'Salt fish barrel', needs: { eel: 3, salt: 2 }, secs: 2.0, answers: 'Three fish on two salt: slower, saves salt', makes: { item: 'saltfish', n: 3 }, bench: true };
export const ropewalk = { id: 'ropewalk', name: 'Rope walk', needs: { reed: 14 }, secs: 1.2, answers: 'Four ropes at once: more reed, less time', makes: { item: 'rope', n: 4 }, bench: true };
export const crabbroth = { id: 'crabbroth', name: 'Crab broth', needs: { crabmeat: 1, dulse: 1, driftwood: 1 }, secs: 1.0, answers: 'Broth from the crab pot, not the clam beds', makes: { item: 'broth', n: 1 }, near: 'fire' };
export const kelpsoup = { id: 'kelpsoup', name: 'Kelp soup', needs: { kelp: 3, dulse: 1, driftwood: 1 }, secs: 1.0, answers: 'Soup without kale: kelp in the pot', makes: { item: 'kalesoup', n: 1 }, near: 'fire' };
export const smokebatch = { id: 'smokebatch', name: 'Rack of smoked eel', needs: { eel: 4, driftwood: 3 }, secs: 2.0, answers: 'Four eels on one rack fire: less wood', makes: { item: 'smoked', n: 4 }, near: 'smokerack' };
export const kettle = { id: 'kettle', name: 'Kettle of tea', needs: { samphire: 3, dulse: 3 }, secs: 1.4, answers: 'Five teas at once: more leaf, less time', makes: { item: 'tea', n: 5 }, near: 'stove' };

/** The sixteen, in the order the book lists them. */
export const KITCHEN = [
  cocklebroth, eelbroth, crabbroth, brothpot, cocklestew, eelstew, kelpsoup, kelptack, tackbake,
  kaletea, kettle, coalsmoked, smokebatch, eelcakes, saltbarrel, ropewalk,
];

// What each tool does when it is swung, and when it is thrown.
import { thrust } from '../combat/thrust.js';
import { brandSwing } from '../combat/brandSwing.js';
import { gaffHook } from '../combat/gaffHook.js';
import { slingShot } from '../combat/slingShot.js';
import { throwSmoke } from '../combat/smoke.js';
import { throwFire } from '../combat/firepot.js';
import { throwBolas } from '../combat/bolas.js';
import { throwHarpoon } from '../combat/harpoon.js';
import { blowWhistle } from '../combat/whistle.js';
import { floatDecoy } from '../light/decoys.js';

/** Held tools: repeat while the button is down. */
export const SWING = { spear: thrust, brand: brandSwing, gaff: gaffHook, sling: slingShot };

/** Thrown tools: once a press. */
export const THROWN = { harpoon: throwHarpoon, smokepot: throwSmoke, firepot: throwFire, bolas: throwBolas, decoy: floatDecoy, whistle: blowWhistle };

/** What F does with a tool that has no throw of its own. */
export const throwWith = (tool) => THROWN[tool] || throwHarpoon;

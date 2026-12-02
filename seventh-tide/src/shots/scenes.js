// The scenes the screenshots are pulled from, by name (?shot=cover).
import { cover } from './scenes/cover.js';
import { gather } from './scenes/gather.js';
import { buildUp } from './scenes/buildUp.js';
import { seventh } from './scenes/seventh.js';
import { watch } from './scenes/watch.js';
import { bestiary, chart, craftBook, dawn, title, wear, won } from './scenes/panels.js';

export const SCENES = { cover, gather, build: buildUp, craft: craftBook, chart, dawn, won, seventh, watch, bestiary, wear, title };

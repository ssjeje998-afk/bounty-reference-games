// Wind-up and time-in-mode progress, read from the creature record.
import { clamp } from './ease.js';

/** 0..1 through the current tell (0 when the creature is not telling). */
export const windup = (c) => (c.tell && c.tell.dur > 0 ? clamp(c.tell.t / c.tell.dur) : c.mode === 'tell' ? clamp((c.modeT || 0) / 0.9) : 0);

/** 0..1 through the first `span` seconds of the mode. */
export const into = (c, span) => clamp((c.modeT || 0) / span);

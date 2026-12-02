// How much frost stands on the page's edge: warmth under thirty shows, under ten bites.
export const isCold = (run) => Math.max(0, Math.min(1, (30 - run.player.warmth) / 25));

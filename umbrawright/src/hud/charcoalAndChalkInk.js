// The HUD's two inks, taken from the world: chalk (the white of the light's edge) for words, and firelit wood
// with charcoal burn marks for anything that measures. Every HUD file draws with these.

export function chalkWords(ctx, text, x, y, size, options = {}) {
  ctx.save();
  ctx.font = `${options.weight ?? 700} ${size}px ${HUD_FONT}`;
  if ('fontStretch' in ctx) ctx.fontStretch = options.wide ? 'normal' : 'condensed';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${options.spacing ?? Math.round(size * 0.04)}px`;
  ctx.textAlign = options.align ?? 'left';
  ctx.textBaseline = options.baseline ?? 'middle';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = options.alpha ?? 1;
  ctx.strokeStyle = options.outline ?? CHARCOAL;
  ctx.lineWidth = options.outlineWidth ?? Math.max(3, size * 0.22);
  ctx.strokeText(text, x, y);
  ctx.fillStyle = options.colour ?? CHALK;
  ctx.fillText(text, x, y);
  const width = ctx.measureText(text).width;
  ctx.restore();
  return width;
}

export const HUD_FONT = '"Bahnschrift", "Arial Narrow", "Trebuchet MS", "Segoe UI", sans-serif';
export const CHALK = '#f6f1e4';
export const CHARCOAL = '#17121f';
export const FIRELIGHT = '#ffb347';
export const EMBER = '#ff7a2e';
export const NIGHT_VIOLET = '#2a2350';

export function widthOfWords(ctx, text, size) {
  ctx.save();
  ctx.font = `700 ${size}px ${HUD_FONT}`;
  if ('fontStretch' in ctx) ctx.fontStretch = 'condensed';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(size * 0.04)}px`;
  const width = ctx.measureText(text).width;
  ctx.restore();
  return width;
}

/** The same words, drawn a size smaller when they would run past `room` pixels: nothing on a card is clipped. */
export function chalkWordsToFit(ctx, text, x, y, size, room, options = {}) {
  const wide = widthOfWords(ctx, text, size);
  return chalkWords(ctx, text, x, y, wide > room ? (size * room) / wide : size, options);
}

/** A split plank with grain lines and a charcoal rim: the ground for readouts, slots and lists. */
export function plank(ctx, x, y, width, height, options = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, options.round ?? 7);
  // Charred at the bottom, still warm at the top, as if it had been pulled from the edge of the fire.
  const char = ctx.createLinearGradient(0, y, 0, y + height);
  const base = options.fill ?? '#3a2518';
  char.addColorStop(0, base);
  char.addColorStop(1, '#170e0c');
  ctx.fillStyle = options.fill && options.flat ? base : char;
  ctx.globalAlpha = options.alpha ?? 0.93;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.clip();
  ctx.strokeStyle = 'rgba(20, 10, 4, 0.34)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < height / 7; i += 1) {
    const gy = y + 4 + i * 7 + Math.sin(i * 2.4 + x * 0.01) * 1.5;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.bezierCurveTo(x + width * 0.3, gy + 2.2, x + width * 0.7, gy - 2.2, x + width, gy + 1);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, options.round ?? 7);
  ctx.lineWidth = options.rim ?? 3;
  ctx.strokeStyle = options.rimColour ?? CHARCOAL;
  ctx.stroke();
  if (!options.rimColour && options.glow !== false && height > 40) {
    // An ember line along the top edge: firelight catching the board.
    const ember = ctx.createLinearGradient(x, 0, x + width, 0);
    ember.addColorStop(0, 'rgba(255, 150, 60, 0)');
    ember.addColorStop(0.5, 'rgba(255, 170, 80, 0.85)');
    ember.addColorStop(1, 'rgba(255, 150, 60, 0)');
    ctx.strokeStyle = ember;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 2.5);
    ctx.lineTo(x + width - 10, y + 2.5);
    ctx.stroke();
  }
  ctx.restore();
}

/** A dark smudge of charcoal behind words that sit straight on the 3D view. */
export function smudge(ctx, x, y, width, height, alpha = 0.72) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = CHARCOAL;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, Math.min(10, height / 2));
  ctx.fill();
  ctx.restore();
}

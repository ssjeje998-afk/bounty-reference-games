// The forecast on a plank: the sky now, what comes next and in how many seconds, and what that will do to the
// fire and its light. The words and numbers come from weather/forecastChangesTheNight.js.
import { forecastOf } from '../weather/forecastChangesTheNight.js';
import { CHALK, CHARCOAL, FIRELIGHT, chalkWords, plank } from './charcoalAndChalkInk.js';

const INKS = { rain: '#9fc4ff', wind: '#e6ecff', fog: '#cfc8dc', clear: '#ffe2a0', frost: '#bfe6ff', overcast: '#a99fb8', storm: '#9fc4ff' };

export function drawForecast(ctx, world, x, y, width, time) {
  const forecast = forecastOf(world);
  const height = 84;
  const soon = forecast.seconds < 15 && forecast.kind !== 'clear';
  plank(ctx, x, y, width, height, { fill: '#2a2438', round: 10, alpha: 0.95, rimColour: soon && Math.sin(time * 7) > 0 ? INKS[forecast.kind] : CHARCOAL });
  drawSkyMark(ctx, forecast.kind, x + 30, y + 44);
  chalkWords(ctx, forecast.now, x + 12, y + 15, 14.5, { colour: '#c9d2e6', outlineWidth: 2.5 });
  chalkWords(ctx, forecast.headline, x + 58, y + 40, 23, { colour: INKS[forecast.kind] });
  chalkWords(ctx, forecast.effect, x + 12, y + 67, 14.5, { colour: FIRELIGHT, outlineWidth: 2.5 });
  return height;
}

/** A small drawn mark for the front that is coming: drops, wind strokes, fog bars or a clear moon. */
function drawSkyMark(ctx, kind, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.strokeStyle = INKS[kind];
  ctx.fillStyle = INKS[kind];
  ctx.lineWidth = 3.5;
  if (kind === 'rain' || kind === 'storm') {
    for (const [dx, dy] of [[-10, -8], [2, -10], [-4, 4], [9, 2]]) {
      ctx.beginPath();
      ctx.moveTo(dx + 3, dy - 5);
      ctx.lineTo(dx - 3, dy + 6);
      ctx.stroke();
    }
  } else if (kind === 'wind') {
    for (const [dy, length] of [[-8, 22], [0, 30], [8, 18]]) {
      ctx.beginPath();
      ctx.moveTo(-14, dy);
      ctx.lineTo(-14 + length, dy);
      ctx.stroke();
    }
  } else if (kind === 'fog' || kind === 'overcast') {
    ctx.globalAlpha = 0.8;
    for (const dy of [-8, 0, 8]) ctx.fillRect(-15, dy - 2.5, 30, 5);
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a2438';
    ctx.beginPath();
    ctx.arc(6, -4, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return CHALK;
}

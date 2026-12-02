// HEALTH, HUNGER and WARMTH as carved tally sticks: a length of wood with ten notches, lit like an ember along
// the part you still have, charred where it is gone, with the name and the number burned beside it. The fourth
// stick is the FIRE: its seconds of fuel, and on the stick the metres of light that fuel is throwing.
import { fireRadius } from '../fire/fireFuelAndRadius.js';
import { warmthChange } from '../needs/healthHungerWarmth.js';
import { CHALK, CHARCOAL, chalkWords, plank } from './charcoalAndChalkInk.js';

const ROW = 37;

export function drawTallySticks(ctx, world, x, y, width, time) {
  const player = world.player;
  const fire = world.fire;
  const sticks = [
    { name: 'HEALTH', value: player.health, number: String(Math.ceil(player.health)), glow: '#ff5d4a', low: 30 },
    { name: 'HUNGER', value: player.hunger, number: String(Math.ceil(player.hunger)), glow: '#ffb347', low: 25 },
    { name: 'WARMTH', value: player.warmth, number: String(Math.ceil(player.warmth)), glow: '#ff8a3c', low: 25, trend: warmthChange(world) },
    { name: 'FIRE', value: fire.lit ? Math.min(100, (fire.fuel / 90) * 100) : 0, number: fire.lit ? `${Math.ceil(fire.fuel)} s` : 'OUT', glow: '#ffd24a', low: 22, inside: fire.lit ? `LIGHT ${fireRadius(world).toFixed(1)} m` : 'NO LIGHT' },
  ];
  const height = sticks.length * ROW + 12;
  plank(ctx, x, y, width, height, { fill: '#3d2a1e', round: 10, alpha: 0.95 });
  sticks.forEach((stick, i) => drawStick(ctx, x + 12, y + 9 + i * ROW, width - 24, stick, time));
  return height;
}

function drawStick(ctx, x, y, width, stick, time) {
  const value = Math.max(0, Math.min(100, stick.value));
  const alarm = value < stick.low ? 0.5 + Math.sin(time * 9) * 0.5 : 0;
  const stickHeight = 26;
  const sx = x + 132;
  const stickWidth = width - 132;
  chalkWords(ctx, stick.name, x, y + stickHeight / 2 + 1, 20, { colour: alarm > 0.5 ? '#ff6a55' : CHALK });
  chalkWords(ctx, stick.number, sx - 8, y + stickHeight / 2 + 1, 25, { align: 'right', colour: stick.glow });
  plank(ctx, sx, y, stickWidth, stickHeight, { fill: '#221814', round: 5, rim: 2.5 });
  const lit = (stickWidth - 6) * (value / 100);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(sx + 3, y + 3, Math.max(0, lit), stickHeight - 6, 3);
  const glow = ctx.createLinearGradient(sx, y, sx, y + stickHeight);
  glow.addColorStop(0, '#ffe2a0');
  glow.addColorStop(0.35, stick.glow);
  glow.addColorStop(1, '#8a3a1c');
  ctx.fillStyle = glow;
  ctx.fill();
  // Ten notches cut across the stick.
  ctx.strokeStyle = CHARCOAL;
  ctx.lineWidth = 2;
  if (!stick.inside) {
    for (let notch = 1; notch < 10; notch += 1) {
      const nx = sx + (stickWidth / 10) * notch;
      ctx.beginPath();
      ctx.moveTo(nx + 2, y + 2);
      ctx.lineTo(nx - 2, y + stickHeight - 2);
      ctx.stroke();
    }
  }
  ctx.restore();
  if (stick.inside) chalkWords(ctx, stick.inside, sx + stickWidth / 2, y + stickHeight / 2 + 1, 15.5, { align: 'center', colour: CHALK, outlineWidth: 3 });
  if (stick.trend !== undefined && Math.abs(stick.trend) > 0.4) {
    chalkWords(ctx, stick.trend > 0 ? '▲' : '▼', sx + stickWidth - 12, y + stickHeight / 2, 15, { align: 'center', colour: stick.trend > 0 ? '#fff0c0' : '#8fb4ff', outlineWidth: 3 });
  }
}

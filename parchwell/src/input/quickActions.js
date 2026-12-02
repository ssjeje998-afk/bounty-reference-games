import { getItemDef } from '../config/items.js';
import { drinkWaterFlask, eatProvision } from '../combat/playerVitals.js';
import { performLanceAttack } from '../combat/lanceAttack.js';
import { startDodgeRoll } from '../combat/dodgeRoll.js';
import { tryGatherAtPlayer } from '../crafting/gatherSystem.js';
import { placeStructure } from '../crafting/buildingPlacement.js';
import { triggerPylonDefense } from '../crafting/pylonDefense.js';
import { distillOasisFlask, canRefillAtOasis } from '../crafting/hearthStill.js';
import { rotateNearestLantern } from '../crafting/mirrorLantern.js';
import { playUiClick } from '../audio/uiChimes.js';
import { consumePressedAction, getMoveVector, getPressedBeltIndex } from './keyboardControls.js';
import { consumeMouseActions } from './mouseAiming.js';

export function selectBeltSlot(world, index, audio = null) {
  if (!world?.player) return;
  const clamped = ((index % 8) + 8) % 8;
  world.player.selectedSlot = clamped;
  const itemId = world.belt?.[clamped];
  const def = getItemDef(itemId);
  world.player.buildPreviewId = def?.buildId || null;
  if (audio) playUiClick(audio);
}

export function triggerPrimaryAction(world, audio = null) {
  if (!world?.player || world.outcome) return null;
  const slotId = world.belt?.[world.player.selectedSlot];
  const def = getItemDef(slotId);
  if (def?.buildId && (world.inventory?.[slotId] || 0) > 0) {
    const p = world.player;
    const tx = p.x + Math.cos(p.aimAngle) * 2.6;
    const tz = p.z + Math.sin(p.aimAngle) * 2.6;
    return placeStructure(world, def.buildId, tx, tz, p.aimAngle, audio, slotId);
  }
  const combat = performLanceAttack(world, audio);
  if (combat.hitCount > 0) return combat;
  return tryGatherAtPlayer(world, audio);
}

export function triggerSecondaryAction(world, kbState, audio = null) {
  const move = getMoveVector(kbState);
  return startDodgeRoll(world, move.x, move.z, audio);
}

export function triggerInteractAction(world, audio = null) {
  if (!world?.player) return false;
  const slotId = world.belt?.[world.player.selectedSlot];
  const def = getItemDef(slotId);
  if (def?.category === 'consumable' && (world.inventory?.[slotId] || 0) > 0) {
    return eatProvision(world, slotId, audio);
  }
  if (canRefillAtOasis(world) && (world.inventory?.flask || 0) < 6) {
    return distillOasisFlask(world, audio);
  }
  if (rotateNearestLantern(world, world.player.x, world.player.z, Math.PI * 0.25, audio)) {
    return { ok: true, rotated: true };
  }
  return tryGatherAtPlayer(world, audio);
}

export function processQuickActions(world, kbState, mouseState, audio = null, callbacks = {}) {
  if (!world) return;
  const beltIdx = getPressedBeltIndex(kbState);
  if (beltIdx >= 0) selectBeltSlot(world, beltIdx, audio);

  if (consumePressedAction(kbState, 'KeyB')) {
    world.almanacOpen = !world.almanacOpen;
    if (world.almanacOpen) world.mapOpen = false;
    if (audio) playUiClick(audio);
  }
  if (consumePressedAction(kbState, 'KeyM')) {
    world.mapOpen = !world.mapOpen;
    if (world.mapOpen) world.almanacOpen = false;
    if (audio) playUiClick(audio);
  }
  if (consumePressedAction(kbState, ['KeyP', 'Escape'])) {
    if (world.almanacOpen || world.mapOpen) {
      world.almanacOpen = false;
      world.mapOpen = false;
    } else if (world.mode === 'playing') {
      world.paused = !world.paused;
    }
    if (audio) playUiClick(audio);
  }
  if (consumePressedAction(kbState, ['Enter', 'Space'])) {
    if (world.mode === 'title' && callbacks.onStart) callbacks.onStart();
    else if (world.mode === 'summary' && callbacks.onRestart) callbacks.onRestart();
  }

  const mouse = consumeMouseActions(mouseState);
  if (mouse.wheel !== 0) {
    selectBeltSlot(world, (world.player?.selectedSlot ?? 0) + Math.sign(mouse.wheel), audio);
  }
  if (world.mode !== 'playing' || world.paused || world.almanacOpen || world.mapOpen) return;

  if (consumePressedAction(kbState, 'KeyQ')) drinkWaterFlask(world, audio);
  if (consumePressedAction(kbState, 'KeyE')) triggerPylonDefense(world, audio);
  if (consumePressedAction(kbState, 'KeyF')) triggerInteractAction(world, audio);
  if (mouse.primary) triggerPrimaryAction(world, audio);
  if (mouse.secondary) triggerSecondaryAction(world, kbState, audio);
}

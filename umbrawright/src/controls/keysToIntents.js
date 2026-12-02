// Turns the keyboard into what the player intends this step: a walking direction, things held (USE) and things
// pressed once (thrust, feed, burn, eat, craft, pick a slot, turn or confirm a piece).

export function listenToKeys(target) {
  const held = new Set();
  const pressed = [];
  target.addEventListener('keydown', (event) => {
    if (HANDLED.has(event.code)) event.preventDefault();
    if (!event.repeat) pressed.push(event.code);
    held.add(event.code);
  });
  target.addEventListener('keyup', (event) => held.delete(event.code));
  target.addEventListener('blur', () => held.clear());
  return { held, pressed };
}

const HANDLED = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyF', 'KeyB', 'KeyQ', 'KeyC', 'KeyR', 'KeyZ', 'KeyX', 'KeyN']);

export const KEY_HELP = [
  ['W A S D', 'walk'],
  ['HOLD E', 'chop, pick, fish, knock flint, cook, hang food'],
  ['F', 'light the fire (wood + flint) / feed it wood'],
  ['C then 1-9', 'craft from the strip: each card says what it answers'],
  ['Z / X', 'take one side of the choice panel (spend one to save another)'],
  ['N', 'field notes: what each creature is doing, and its counter'],
  ['R / SPACE', 'turn a piece / stand it up (watch its shadow)'],
  ['1-6, Q', 'pick a belt slot (tools go in hand) / eat'],
  ['SPACE', 'thrust the spear (breaks a lunge)'],
  ['B', 'burn what you built for seconds of light'],
  ['P / M', 'pause / mute'],
];

/** Reads the keys into one intents object; `pressed` is emptied so each press counts once. */
export function intentsFromKeys(keys) {
  const { held, pressed } = keys;
  const down = (...codes) => codes.some((code) => held.has(code));
  const intents = {
    moveX: (down('KeyD', 'ArrowRight') ? 1 : 0) - (down('KeyA', 'ArrowLeft') ? 1 : 0),
    moveZ: (down('KeyS', 'ArrowDown') ? 1 : 0) - (down('KeyW', 'ArrowUp') ? 1 : 0),
    use: down('KeyE'),
    hit: false, feed: false, burn: false, choiceZ: false, choiceX: false, notes: false, eat: false, craft: false, turn: false, confirm: false, cancel: false, pause: false, mute: false, number: 0, any: pressed.length > 0,
  };
  for (const code of pressed) {
    if (code === 'Space') intents.hit = true;
    if (code === 'Space' || code === 'Enter') intents.confirm = true;
    if (code === 'KeyF') intents.feed = true;
    if (code === 'KeyB') intents.burn = true;
    if (code === 'KeyZ') intents.choiceZ = true;
    if (code === 'KeyX') intents.choiceX = true;
    if (code === 'KeyN') intents.notes = true;
    if (code === 'KeyQ') intents.eat = true;
    if (code === 'KeyC' || code === 'Tab') intents.craft = true;
    if (code === 'KeyR') intents.turn = true;
    if (code === 'Escape') intents.cancel = true;
    if (code === 'KeyP') intents.pause = true;
    if (code === 'KeyM') intents.mute = true;
    if (/^Digit[1-9]$/.test(code)) intents.number = Number(code.slice(5));
  }
  pressed.length = 0;
  return intents;
}

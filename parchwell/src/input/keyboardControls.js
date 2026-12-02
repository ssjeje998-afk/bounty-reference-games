export function createKeyboardState() {
  return {
    down: new Set(),
    pressed: new Set(),
    attached: false,
    detach: null,
  };
}

export function attachKeyboardControls(state, target = typeof window !== 'undefined' ? window : null) {
  if (!state || !target || state.attached) return () => {};
  const onKeyDown = (ev) => {
    const code = ev.code || '';
    if (!state.down.has(code)) {
      state.pressed.add(code);
    }
    state.down.add(code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      ev.preventDefault();
    }
  };
  const onKeyUp = (ev) => {
    state.down.delete(ev.code || '');
  };
  const onBlur = () => {
    state.down.clear();
  };
  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('blur', onBlur);
  state.attached = true;
  state.detach = () => {
    target.removeEventListener('keydown', onKeyDown);
    target.removeEventListener('keyup', onKeyUp);
    target.removeEventListener('blur', onBlur);
    state.attached = false;
  };
  return state.detach;
}

export function getMoveVector(state) {
  if (!state) return { x: 0, z: 0, sprinting: false };
  let x = 0;
  let z = 0;
  if (state.down.has('KeyA') || state.down.has('ArrowLeft')) x -= 1;
  if (state.down.has('KeyD') || state.down.has('ArrowRight')) x += 1;
  if (state.down.has('KeyW') || state.down.has('ArrowUp')) z -= 1;
  if (state.down.has('KeyS') || state.down.has('ArrowDown')) z += 1;
  const len = Math.hypot(x, z);
  if (len > 1) {
    x /= len;
    z /= len;
  }
  const sprinting = state.down.has('ShiftLeft') || state.down.has('ShiftRight');
  return { x, z, sprinting };
}

export function consumePressedAction(state, codes) {
  if (!state?.pressed) return null;
  const list = Array.isArray(codes) ? codes : [codes];
  for (const code of list) {
    if (state.pressed.has(code)) {
      state.pressed.delete(code);
      return code;
    }
  }
  return null;
}

export function clearPressedKeys(state) {
  if (state?.pressed) state.pressed.clear();
}

export function getPressedBeltIndex(state) {
  for (let i = 1; i <= 8; i++) {
    const code = `Digit${i}`;
    if (state?.pressed?.has(code)) {
      state.pressed.delete(code);
      return i - 1;
    }
  }
  return -1;
}

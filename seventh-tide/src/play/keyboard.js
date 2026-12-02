// Which keys are down, and a call for each fresh press.

/** createKeyboard(onPress) -> { down(code), clear() } */
export function createKeyboard(onPress) {
  const held = new Set();
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (e.ctrlKey && e.code !== 'ControlLeft' && ['KeyS', 'KeyD', 'KeyA', 'KeyW'].includes(e.code)) e.preventDefault();
    const fresh = !held.has(e.code);
    held.add(e.code);
    if (fresh && !e.repeat) onPress(e);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());
  return { down: (code) => held.has(code), clear: () => held.clear() };
}

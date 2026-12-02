// The mouse: where it points, the buttons, the drag that turns the camera and the wheel that moves it.

/** createPointer(el, { onTurn(dx, dy), onZoom(d), onPress(button) }) -> { x, y, left, right } */
export function createPointer(el, hooks) {
  const p = { x: innerWidth / 2, y: innerHeight / 2, left: false, right: false, moved: false };
  window.addEventListener('mousemove', (e) => {
    const box = el.getBoundingClientRect();
    if (p.right || p.middle) hooks.onTurn(e.movementX, e.movementY);
    p.x = ((e.clientX - box.left) / box.width) * el.width;
    p.y = ((e.clientY - box.top) / box.height) * el.height;
    p.moved = true;
  });
  el.addEventListener('mousedown', (e) => {
    if (e.button === 0) p.left = true;
    if (e.button === 1) { p.middle = true; e.preventDefault(); }
    if (e.button === 2) p.right = true;
    hooks.onPress(e.button);
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) p.left = false;
    if (e.button === 1) p.middle = false;
    if (e.button === 2) p.right = false;
  });
  el.addEventListener('wheel', (e) => { hooks.onZoom(Math.sign(e.deltaY)); e.preventDefault(); }, { passive: false });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  return p;
}

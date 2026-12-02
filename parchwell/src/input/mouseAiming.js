export function createMouseState() {
  return {
    ndcX: 0,
    ndcY: 0,
    worldX: 0,
    worldZ: 0,
    primaryClicked: false,
    secondaryClicked: false,
    wheelDelta: 0,
    pointerActive: false,
    attached: false,
    detach: null,
  };
}

export function attachMouseAiming(state, element = typeof window !== 'undefined' ? window : null) {
  if (!state || !element || state.attached) return () => {};
  const onPointerMove = (ev) => {
    const rect = element.getBoundingClientRect ? element.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    state.ndcX = ((ev.clientX - rect.left) / w) * 2 - 1;
    state.ndcY = -((ev.clientY - rect.top) / h) * 2 + 1;
    state.pointerActive = true;
  };
  const onPointerDown = (ev) => {
    onPointerMove(ev);
    if (ev.button === 0) state.primaryClicked = true;
    if (ev.button === 2) state.secondaryClicked = true;
  };
  const onContextMenu = (ev) => {
    ev.preventDefault();
  };
  const onWheel = (ev) => {
    state.wheelDelta += Math.sign(ev.deltaY || 0);
  };
  element.addEventListener('pointermove', onPointerMove);
  element.addEventListener('pointerdown', onPointerDown);
  element.addEventListener('contextmenu', onContextMenu);
  element.addEventListener('wheel', onWheel, { passive: true });
  state.attached = true;
  state.detach = () => {
    element.removeEventListener('pointermove', onPointerMove);
    element.removeEventListener('pointerdown', onPointerDown);
    element.removeEventListener('contextmenu', onContextMenu);
    element.removeEventListener('wheel', onWheel);
    state.attached = false;
  };
  return state.detach;
}

export function updateAimFromScreen(state, world, cameraRig = null) {
  if (!state || !world?.player || !state.pointerActive) return world?.player?.aimAngle ?? 0;
  const p = world.player;
  if (cameraRig?.projectScreenToGround) {
    const hit = cameraRig.projectScreenToGround(state.ndcX, state.ndcY);
    if (hit) {
      state.worldX = hit.x;
      state.worldZ = hit.z;
      p.aimAngle = Math.atan2(hit.z - p.z, hit.x - p.x);
      return p.aimAngle;
    }
  }
  const offsetX = state.ndcX * 14;
  const offsetZ = -state.ndcY * 11;
  state.worldX = p.x + offsetX;
  state.worldZ = p.z + offsetZ;
  if (Math.hypot(offsetX, offsetZ) > 0.25) {
    p.aimAngle = Math.atan2(offsetZ, offsetX);
  }
  return p.aimAngle;
}

export function consumeMouseActions(state) {
  if (!state) return { primary: false, secondary: false, wheel: 0 };
  const actions = {
    primary: state.primaryClicked,
    secondary: state.secondaryClicked,
    wheel: state.wheelDelta,
  };
  state.primaryClicked = false;
  state.secondaryClicked = false;
  state.wheelDelta = 0;
  return actions;
}

// What the HUD sees of the drawn world: where a point falls on the page, and what hangs under the mouse.

/** createHudView(view, pageSize) -> refresh(ghost) returning the view object */
export function createHudView(view) {
  const h = { project: view.project, width: 1280, height: 800, hover: null, ghost: null, camYaw: 0, threats: [] };
  return function refresh(ghost) {
    h.width = view.stage.size.w;
    h.height = view.stage.size.h;
    h.ghost = ghost;
    h.camYaw = view.follow.yaw + Math.PI;
    return h;
  };
}

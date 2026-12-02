// Move, turn and scale a geometry in place (the sculptor's hands).
/** place(geo, { at: [x,y,z], turn: [rx,ry,rz], scale: n or [x,y,z] }) -> geo */
export function place(geo, { at = [0, 0, 0], turn = [0, 0, 0], scale = 1 } = {}) {
  const s = typeof scale === 'number' ? [scale, scale, scale] : scale;
  geo.scale(s[0], s[1], s[2]);
  if (turn[0]) geo.rotateX(turn[0]);
  if (turn[2]) geo.rotateZ(turn[2]);
  if (turn[1]) geo.rotateY(turn[1]);
  geo.translate(at[0], at[1], at[2]);
  return geo;
}

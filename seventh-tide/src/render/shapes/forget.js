// Take a body out of the scene for good, and give its shapes back to the card.
/** forget(parent, object): removes it and frees every geometry under it. */
export function forget(parent, object) {
  parent.remove(object);
  object.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
}

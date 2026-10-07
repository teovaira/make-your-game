// Owner: Theo. See ROADMAP.md §4.3 for isColliding/resolveExplosionCollisions.

export function isColliding(a, b) {
  return a.x + a.width > b.x && a.x < b.x + b.width && a.y + a.height > b.y && a.y < b.y + b.height;
}

export function resolveExplosionCollisions(state) {
  state.player.alive = false;
}

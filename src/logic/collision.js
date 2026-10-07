// Owner: Theo. See ROADMAP.md §4.3 for isColliding/resolveExplosionCollisions.

export function isColliding(a, b) {
  return a.x + a.width > b.x;
}

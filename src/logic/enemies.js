// Owner: Theo. See ROADMAP.md §4.3 for updateEnemies — calls Vasiliki's moveEntity/isWalkable.

import { TILE_SIZE_PX } from '../constants.js';

// Blast kills read row/col but movement only writes x/y, so the tile is re-derived from the
// sprite centre; the corner would still name the tile the enemy is leaving.
function syncTile(enemy) {
  enemy.row = Math.floor((enemy.y + TILE_SIZE_PX / 2) / TILE_SIZE_PX);
  enemy.col = Math.floor((enemy.x + TILE_SIZE_PX / 2) / TILE_SIZE_PX);
}

export function updateEnemies(state) {
  const { enemies } = state;
  for (let i = 0; i < enemies.length; i += 1) {
    syncTile(enemies[i]);
  }
}

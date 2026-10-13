// Owner: Theo. See ROADMAP.md §4.3 for updateEnemies — calls Vasiliki's moveEntity/isWalkable.

import { TILE_SIZE_PX } from '../constants.js';
import { isWalkable, moveEntity } from './movement.js';

const DIRECTIONS = Object.freeze([
  Object.freeze({ name: 'up', dRow: -1, dCol: 0 }),
  Object.freeze({ name: 'down', dRow: 1, dCol: 0 }),
  Object.freeze({ name: 'left', dRow: 0, dCol: -1 }),
  Object.freeze({ name: 'right', dRow: 0, dCol: 1 }),
]);

// Blast kills read row/col but movement only writes x/y, so the tile is re-derived from the
// sprite centre; the corner would still name the tile the enemy is leaving.
function syncTile(enemy) {
  enemy.row = Math.floor((enemy.y + TILE_SIZE_PX / 2) / TILE_SIZE_PX);
  enemy.col = Math.floor((enemy.x + TILE_SIZE_PX / 2) / TILE_SIZE_PX);
}

// Directions are only chosen on an exact tile, where every neighbour can be checked with
// isWalkable; between tiles the enemy is already committed to the tile ahead.
function isAligned(enemy) {
  return enemy.x % TILE_SIZE_PX === 0 && enemy.y % TILE_SIZE_PX === 0;
}

// Returns a name instead of a direction object so the result can go straight to moveEntity;
// null means boxed in, which must not reach moveEntity.
function pickOpenDirection(enemy, grid) {
  for (let i = 0; i < DIRECTIONS.length; i += 1) {
    const { name, dRow, dCol } = DIRECTIONS[i];
    if (isWalkable(grid, enemy.row + dRow, enemy.col + dCol)) return name;
  }
  return null;
}

export function updateEnemies(state, dt) {
  const { enemies, grid } = state;
  for (let i = 0; i < enemies.length; i += 1) {
    const enemy = enemies[i];
    if (!enemy.alive) continue;
    if (isAligned(enemy)) enemy.direction = pickOpenDirection(enemy, grid);
    if (enemy.direction !== null) moveEntity(enemy, dt, enemy.direction, grid);
    syncTile(enemy);
  }
}

// Owner: Theo. See ROADMAP.md §4.3 for updateEnemies — calls Vasiliki's moveEntity/isWalkable.

import { TILE_SIZE_PX } from '../constants.js';
import { isWalkable, moveEntity } from './movement.js';

const DIRECTIONS = Object.freeze([
  Object.freeze({ name: 'up', opposite: 'down', dRow: -1, dCol: 0 }),
  Object.freeze({ name: 'down', opposite: 'up', dRow: 1, dCol: 0 }),
  Object.freeze({ name: 'left', opposite: 'right', dRow: 0, dCol: -1 }),
  Object.freeze({ name: 'right', opposite: 'left', dRow: 0, dCol: 1 }),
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

// Reused across calls so a decision allocates nothing; only the first openCount slots are
// meaningful after a call.
const openNames = [null, null, null, null];

// Returns a name instead of a direction object so the result can go straight to moveEntity;
// null means boxed in, which must not reach moveEntity. Turning back is only chosen when it is
// the sole way out, because a uniform pick over every open side reads as jitter.
function pickOpenDirection(enemy, grid, random) {
  let openCount = 0;
  let reverseName = null;
  for (let i = 0; i < DIRECTIONS.length; i += 1) {
    const { name, opposite, dRow, dCol } = DIRECTIONS[i];
    if (!isWalkable(grid, enemy.row + dRow, enemy.col + dCol)) continue;
    if (opposite === enemy.direction) {
      reverseName = name;
    } else {
      openNames[openCount] = name;
      openCount += 1;
    }
  }
  if (openCount === 0) return reverseName;
  // Math.min covers a random source that returns exactly 1.
  return openNames[Math.min(Math.floor(random() * openCount), openCount - 1)];
}

// Greedy chase: one step along whichever axis the player is farther away on. null means
// there's nothing to chase (same tile) or the preferred neighbour is blocked.
function pickChaseDirection(enemy, player, grid) {
  const rowOffset = player.row - enemy.row;
  const colOffset = player.col - enemy.col;
  if (rowOffset === 0 && colOffset === 0) return null;
  const horizontal = Math.abs(colOffset) >= Math.abs(rowOffset);
  const stepRow = horizontal ? 0 : Math.sign(rowOffset);
  const stepCol = horizontal ? Math.sign(colOffset) : 0;
  if (!isWalkable(grid, enemy.row + stepRow, enemy.col + stepCol)) return null;
  if (horizontal) return stepCol > 0 ? 'right' : 'left';
  return stepRow > 0 ? 'down' : 'up';
}

function chooseDirection(enemy, state, random) {
  if (enemy.aiType === 'chaser') {
    const chase = pickChaseDirection(enemy, state.player, state.grid);
    if (chase !== null) return chase;
  }
  return pickOpenDirection(enemy, state.grid, random);
}

// An enemy standing on a boundary is a whole tile from the next one in either direction.
function pixelsToNextBoundary(enemy) {
  const { direction } = enemy;
  const position = direction === 'left' || direction === 'right' ? enemy.x : enemy.y;
  const offset = position % TILE_SIZE_PX;
  if (direction === 'right' || direction === 'down') return TILE_SIZE_PX - offset;
  return offset === 0 ? TILE_SIZE_PX : offset;
}

// The first move is capped at the boundary and the position written as an exact multiple, so
// float drift can't leave the enemy at 39.999 where isAligned and the tile maths disagree. The
// rest of the frame's time is spent in the new direction rather than dropped, which keeps
// speed independent of frame rate. speed * MAX_DELTA_MS stays under a tile, so a frame
// never crosses two boundaries.
function advance(enemy, dt, state, random) {
  const { grid } = state;
  if (enemy.direction === null) return;
  const msToBoundary = pixelsToNextBoundary(enemy) / enemy.speed;
  if (dt < msToBoundary) {
    moveEntity(enemy, dt, enemy.direction, grid);
    return;
  }
  moveEntity(enemy, msToBoundary, enemy.direction, grid);
  enemy.x = Math.round(enemy.x / TILE_SIZE_PX) * TILE_SIZE_PX;
  enemy.y = Math.round(enemy.y / TILE_SIZE_PX) * TILE_SIZE_PX;
  syncTile(enemy);
  enemy.direction = chooseDirection(enemy, state, random);
  if (enemy.direction !== null) moveEntity(enemy, dt - msToBoundary, enemy.direction, grid);
}

export function updateEnemies(state, dt, random = Math.random) {
  const { enemies } = state;
  for (let i = 0; i < enemies.length; i += 1) {
    const enemy = enemies[i];
    if (!enemy.alive) continue;
    if (isAligned(enemy)) enemy.direction = chooseDirection(enemy, state, random);
    advance(enemy, dt, state, random);
    syncTile(enemy);
  }
}

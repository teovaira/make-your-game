// Owner: Theo. Calls Vasiliki's moveEntity/isWalkable from movement.js.

import { CHASER_WANDER_CHANCE, TILE_SIZE_PX } from '../constants.js';
import { isWalkable, moveEntity } from './movement.js';

const DIRECTIONS = Object.freeze([
  Object.freeze({ name: 'up', opposite: 'down', dRow: -1, dCol: 0 }),
  Object.freeze({ name: 'down', opposite: 'up', dRow: 1, dCol: 0 }),
  Object.freeze({ name: 'left', opposite: 'right', dRow: 0, dCol: -1 }),
  Object.freeze({ name: 'right', opposite: 'left', dRow: 0, dCol: 1 }),
]);

// moveEntity syncs row/col after its own moves, but the arrival snap writes x/y directly, so
// the tile is re-derived from the sprite centre here. Blast kills read row/col, and between
// two tiles the one holding most of the sprite is the one a flame should hit.
function syncTile(enemy) {
  enemy.row = Math.floor((enemy.y + TILE_SIZE_PX / 2) / TILE_SIZE_PX);
  enemy.col = Math.floor((enemy.x + TILE_SIZE_PX / 2) / TILE_SIZE_PX);
}

// Directions are only chosen on an exact tile, where every neighbour can be checked with
// isWalkable; between tiles the enemy is already committed to the tile ahead.
function isAligned(enemy) {
  return enemy.x % TILE_SIZE_PX === 0 && enemy.y % TILE_SIZE_PX === 0;
}

// isWalkable only knows the grid, so bombs are checked here; a loop rather than some() so the
// check allocates no closure.
function hasBombAt(bombs, row, col) {
  for (let i = 0; i < bombs.length; i += 1) {
    if (bombs[i].row === row && bombs[i].col === col) return true;
  }
  return false;
}

// Reused across calls so a decision allocates nothing; only the first openCount slots are
// meaningful after a call.
const openNames = [null, null, null, null];

// Returns a name instead of a direction object so the result can go straight to moveEntity;
// null means boxed in, which must not reach moveEntity. Turning back is only chosen when it is
// the sole way out, because a uniform pick over every open side reads as jitter.
function pickOpenDirection(enemy, grid, bombs, random) {
  let openCount = 0;
  let reverseName = null;
  for (let i = 0; i < DIRECTIONS.length; i += 1) {
    const { name, opposite, dRow, dCol } = DIRECTIONS[i];
    const tileRow = enemy.row + dRow;
    const tileCol = enemy.col + dCol;
    if (!isWalkable(grid, tileRow, tileCol) || hasBombAt(bombs, tileRow, tileCol)) continue;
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

function reverseOf(direction) {
  for (let i = 0; i < DIRECTIONS.length; i += 1) {
    if (DIRECTIONS[i].name === direction) return DIRECTIONS[i].opposite;
  }
  return null;
}

// Greedy chase: one step along the axis the player is farther away on, or along the other
// axis when that neighbour is blocked. A step that would reverse the current heading is never
// taken: a pocket's exit leads away from the player, so reversing into it each tile traps the
// chaser. null means nothing to chase (same tile), only a reversal on offer, or both
// approaches are blocked by a wall or a bomb.
function pickChaseDirection(enemy, player, grid, bombs) {
  const rowOffset = player.row - enemy.row;
  const colOffset = player.col - enemy.col;
  const horizontalFirst = Math.abs(colOffset) >= Math.abs(rowOffset);
  const reverse = reverseOf(enemy.direction);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const horizontal = attempt === 0 ? horizontalFirst : !horizontalFirst;
    const offset = horizontal ? colOffset : rowOffset;
    // A zero offset means the player is already level on this axis; stepping would overshoot.
    if (offset === 0) continue;
    const step = Math.sign(offset);
    let name;
    if (horizontal) name = step > 0 ? 'right' : 'left';
    else name = step > 0 ? 'down' : 'up';
    if (name === reverse) continue;
    const stepRow = horizontal ? 0 : step;
    const stepCol = horizontal ? step : 0;
    const tileRow = enemy.row + stepRow;
    const tileCol = enemy.col + stepCol;
    if (isWalkable(grid, tileRow, tileCol) && !hasBombAt(bombs, tileRow, tileCol)) return name;
  }
  return null;
}

function chooseDirection(enemy, state, random) {
  // The wander roll is drawn before the chase is attempted, so how often a chaser wanders
  // doesn't depend on whether a chase step exists. When the chase finds none, the walker pick
  // may draw a second value; it draws none if nothing, or only a reversal, is open.
  if (enemy.aiType === 'chaser' && random() >= CHASER_WANDER_CHANCE) {
    const chase = pickChaseDirection(enemy, state.player, state.grid, state.bombs);
    if (chase !== null) return chase;
  }
  return pickOpenDirection(enemy, state.grid, state.bombs, random);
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
    // Only an undecided enemy chooses here. One that has a direction chose on arrival inside
    // advance(); choosing again on the same tile would re-roll and could turn it around.
    if (enemy.direction === null && isAligned(enemy)) {
      enemy.direction = chooseDirection(enemy, state, random);
    }
    advance(enemy, dt, state, random);
    syncTile(enemy);
  }
}

import { TILE_SIZE_PX, ENTITY_HITBOX_RATIO, ENEMY_POINTS } from '../constants.js';
import { addScore } from './score.js';
import { isSpawnProtected } from './respawn.js';

export function isColliding(a, b) {
  return a.x + a.width > b.x && a.x < b.x + b.width && a.y + a.height > b.y && a.y < b.y + b.height;
}

// Module-level rather than on state, so ids stay unique across restarts and a renderer that
// keys DOM elements by id never mistakes a new power-up for one from the last game.
let nextPowerUpId = 0;

// Plain loop instead of cells.some(): this runs every frame for every live flame, and a
// callback that captures row and col can allocate a closure on each call unless the engine
// optimises it away. The loop allocates nothing either way.
function isInExplosion(explosion, row, col) {
  const { cells } = explosion;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i].row === row && cells[i].col === col) {
      return true;
    }
  }
  return false;
}

export function resolveExplosionCollisions(state, explosion) {
  const { player } = state;
  if (!isSpawnProtected(player) && isInExplosion(explosion, player.row, player.col)) {
    player.alive = false;
  }
  for (let i = 0; i < state.enemies.length; i += 1) {
    const enemy = state.enemies[i];
    if (enemy.alive && isInExplosion(explosion, enemy.row, enemy.col)) {
      enemy.alive = false;
      addScore(state, ENEMY_POINTS[enemy.aiType]);
    }
  }
  for (let i = 0; i < explosion.cells.length; i += 1) {
    const { row, col } = explosion.cells[i];
    const cell = state.grid[row][col];
    if (cell.type === 'soft') {
      const concealsExit = row === state.exit.row && col === state.exit.col;
      cell.type = concealsExit ? 'exit' : 'empty';
      if (cell.powerUp) {
        state.powerUps.push({ id: `powerUp-${nextPowerUpId++}`, row, col, type: cell.powerUp });
        cell.powerUp = undefined;
      }
    }
  }
}

const HITBOX_PX = TILE_SIZE_PX * ENTITY_HITBOX_RATIO;
const HITBOX_INSET_PX = (TILE_SIZE_PX - HITBOX_PX) / 2;
// Reused every call: resolveEnemyContact runs each frame, and building a fresh Rect per
// entity would allocate in the hot loop.
const playerBox = { x: 0, y: 0, width: HITBOX_PX, height: HITBOX_PX };
const enemyBox = { x: 0, y: 0, width: HITBOX_PX, height: HITBOX_PX };

export function resolveEnemyContact(state) {
  const { player } = state;
  if (isSpawnProtected(player)) return;
  playerBox.x = player.x + HITBOX_INSET_PX;
  playerBox.y = player.y + HITBOX_INSET_PX;
  for (let i = 0; i < state.enemies.length; i += 1) {
    const enemy = state.enemies[i];
    enemyBox.x = enemy.x + HITBOX_INSET_PX;
    enemyBox.y = enemy.y + HITBOX_INSET_PX;
    if (enemy.alive && isColliding(playerBox, enemyBox)) {
      player.alive = false;
    }
  }
}

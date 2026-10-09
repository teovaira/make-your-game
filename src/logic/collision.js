// Owner: Theo. See ROADMAP.md §4.3 for isColliding/resolveExplosionCollisions.

export function isColliding(a, b) {
  return a.x + a.width > b.x && a.x < b.x + b.width && a.y + a.height > b.y && a.y < b.y + b.height;
}

// Module-level rather than on state, so ids stay unique across restarts and a renderer that
// keys DOM elements by id never mistakes a new power-up for one from the last game.
let nextPowerUpId = 0;

// Plain loop instead of cells.some(): this runs every frame for every live flame, and a
// callback closure would allocate each call.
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
  if (isInExplosion(explosion, player.row, player.col)) {
    player.alive = false;
  }
  for (let i = 0; i < state.enemies.length; i += 1) {
    const enemy = state.enemies[i];
    if (isInExplosion(explosion, enemy.row, enemy.col)) {
      enemy.alive = false;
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
      }
    }
  }
}

export function resolveEnemyContact(state) {
  state.player.alive = false;
}

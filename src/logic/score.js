export function addScore(state, points) {
  state.score += points;
}

export function loseLife(state) {
  if (state.player.livesRemaining > 0) {
    state.player.livesRemaining -= 1;
  }
}

export function checkWinCondition(state) {
  // The player wins only after all enemies are defeated and the exit is reached.
  if (
    state.enemies.every((enemy) => enemy.alive === false) &&
    state.grid[state.player.row][state.player.col].type === 'exit'
  ) {
    return true;
  }
  return false;
}

export function checkLoseCondition(state) {
  // Either running out of lives or running out of time ends the game.
  if (state.player.livesRemaining <= 0 || state.timeRemainingMs <= 0) {
    return true;
  }
  return false;
}

export function tickTimer(state, dt) {
  state.timeRemainingMs = Math.max(0, state.timeRemainingMs - dt);
  state.elapsedMs += dt;
}

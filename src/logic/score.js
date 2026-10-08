export function addScore(state, points) {
  state.score += points;
}
export function loseLife(state) {
  if (state.player.livesRemaining > 0) {
    state.player.livesRemaining -= 1;
  }
}
export function checkWinCondition(state) {
  if (
    state.enemies.every((enemy) => enemy.alive === false) &&
    state.grid[state.player.row][state.player.col].type === 'exit'
  ) {
    return true;
  }
  return false;
}
export function checkLoseCondition(state) {
  if (state.player.livesRemaining <= 0 || state.timeRemainingMs <= 0) {
    return true;
  }
  return false;
}
export function tickTimer(state, dt) {
  state.timeRemainingMs -= dt;
  state.elapsedMs += dt;
}

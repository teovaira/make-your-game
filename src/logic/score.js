export function addScore(state, points) {
  state.score += points;
}
export function loseLife(state) {
  if (state.player.livesRemaining > 0) {
    state.player.livesRemaining -= 1;
  }
}

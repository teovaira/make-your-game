export function addScore(state, points) {
  state.score += points;
}
export function loseLife(state) {
  state.player.livesRemaining -= 1;
}

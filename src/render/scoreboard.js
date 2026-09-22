export function updateScoreboard(state) {
  const scoreElement = document.querySelector('.scoreboard__score');
  scoreElement.textContent = `Score: ${state.score}`;
}

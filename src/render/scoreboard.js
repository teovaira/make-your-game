export function updateScoreboard(state) {
  const scoreElement = document.querySelector('.scoreboard__score');
  const timerElement = document.querySelector('.scoreboard__timer');
  scoreElement.textContent = `Score: ${state.score}`;
  const totalSeconds = Math.floor(state.timeRemainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const strMinutes = String(minutes).padStart(2, '0');
  const strSeconds = String(seconds).padStart(2, '0');
  timerElement.textContent = `Timer: ${strMinutes}:${strSeconds}`;
  const livesElement = document.querySelector('.scoreboard__lives');
  livesElement.textContent = `Lives: ${state.player.livesRemaining}`;
}

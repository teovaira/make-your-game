let scoreElement = null;
let timerElement = null;
let livesElement = null;

export function updateScoreboard(state) {
  // Looked up once, and again only if the page replaced them (a restart in tests).
  if (!scoreElement || !scoreElement.isConnected) {
    scoreElement = document.querySelector('.scoreboard__score');
    timerElement = document.querySelector('.scoreboard__timer');
    livesElement = document.querySelector('.scoreboard__lives');
  }

  // Each value is written only when its text changed, so an unchanged frame touches no DOM.
  const scoreText = String(state.score);
  if (scoreElement.textContent !== scoreText) scoreElement.textContent = scoreText;

  const totalSeconds = Math.floor(state.timeRemainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const timerText = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  if (timerElement.textContent !== timerText) timerElement.textContent = timerText;
  timerElement.classList.toggle('scoreboard__timer--low', state.timeRemainingMs < 30000);

  const livesText = String(state.player.livesRemaining);
  if (livesElement.textContent !== livesText) livesElement.textContent = livesText;
}

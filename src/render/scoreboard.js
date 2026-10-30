export function updateScoreboard(state) {
  const scoreElement = document.querySelector('.scoreboard__score');
  const timerElement = document.querySelector('.scoreboard__timer');
  const livesElement = document.querySelector('.scoreboard__lives');

  scoreElement.textContent = state.score;

  const totalSeconds = Math.floor(state.timeRemainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  timerElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  timerElement.classList.toggle('scoreboard__timer--low', state.timeRemainingMs < 30000);
  const existingDots = livesElement.querySelectorAll('.scoreboard__life').length;
  if (existingDots !== state.player.livesRemaining || livesElement.textContent === '3') {
    livesElement.innerHTML = Array.from({ length: state.player.livesRemaining })
      .map(() => '<span class="scoreboard__life"></span>')
      .join('');
  }
}

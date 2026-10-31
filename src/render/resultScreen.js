export function showResultScreen(status, score) {
  const result = document.querySelector('.result-overlay__title');
  const scoreElement = document.querySelector('.result-overlay__score');
  if (status === 'win') {
    result.textContent = 'Win';
    scoreElement.textContent = `Final Score: ${score}`;
    result.classList.add('result-overlay__title--win');
  }
  if (status === 'gameover') {
    result.textContent = 'GameOver';
    result.classList.add('result-overlay__title--lose');
  }
  const resultDialog = document.querySelector('.result-overlay');
  resultDialog.showModal();
}

export function showResultScreen(status, score, state) {
  const result = document.querySelector('.result-overlay__title');
  const scoreElement = document.querySelector('.result-overlay__score');
  scoreElement.textContent = `Final Score: ${score}`;
  if (status === 'win') {
    result.textContent = 'Win';
    result.classList.add('result-overlay__title--win');
  }
  if (status === 'gameover') {
    result.textContent = 'GameOver';
    result.classList.add('result-overlay__title--lose');
  }
  const resultDialog = document.querySelector('.result-overlay');
  resultDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
  });
  resultDialog.addEventListener('close', () => {
    if (state.status === 'gameover' || state.status === 'win') {
      resultDialog.showModal();
    }
  });
  resultDialog.showModal();
  const button = document.querySelector('.result-overlay__btn');
  button.focus();
}

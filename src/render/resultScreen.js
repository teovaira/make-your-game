let currentState = null;

export function showResultScreen(status, score, state) {
  const result = document.querySelector('.result-overlay__title');
  const scoreElement = document.querySelector('.result-overlay__score');
  const resultDialog = document.querySelector('.result-overlay');

  currentState = state;

  scoreElement.textContent = `Final Score: ${score}`;

  result.classList.remove('result-overlay__title--win', 'result-overlay__title--lose');

  if (status === 'win') {
    result.textContent = 'Win';
    result.classList.add('result-overlay__title--win');
  }

  if (status === 'gameover') {
    result.textContent = 'GameOver';
    result.classList.add('result-overlay__title--lose');
  }

  // Keep the result dialog open until the game is reset.
  // Prevent cancellation and reopen it if it closes while the game has ended.
  resultDialog.oncancel = (event) => {
    event.preventDefault();
  };

  resultDialog.onclose = () => {
    if (currentState && (currentState.status === 'gameover' || currentState.status === 'win')) {
      resultDialog.showModal();
    }
  };

  resultDialog.showModal();

  const button = document.querySelector('.result-overlay__btn');
  button.focus();
}
export function resetResultScreen() {
  currentState = null;
}

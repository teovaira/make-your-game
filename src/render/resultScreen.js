export function showResultScreen(status) {
  const result = document.querySelector('.result-overlay__title');
  if (status === 'win') {
    result.textContent = 'Win';
    result.classList.add('result-overlay__title--win');
  }
  if (status === 'gameover') {
    result.textContent = 'GameOver';
    result.classList.add('result-overlay__title--lose');
  }
  const resultDialog = document.querySelector('.result-overlay');
  resultDialog.showModal();
}

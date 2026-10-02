export function showResultScreen(status) {
  const result = document.querySelector('.result-overlay__title');
  if (status === 'win') {
    result.textContent = 'Win';
  }
  if (status === 'gameover') {
    result.textContent = 'GameOver';
  }
  const resultDialog = document.querySelector('.result-overlay');
  resultDialog.showModal();
}

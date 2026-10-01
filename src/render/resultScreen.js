export function showResultScreen(status) {
  const result = document.querySelector('.result-overlay__title');
  if (status === 'win') {
    result.textContent = 'Win';
  }
}

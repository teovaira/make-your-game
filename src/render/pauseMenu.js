export function showPauseOverlay() {
  const pauseElement = document.querySelector('.pause-overlay');
  pauseElement.showModal();
}
export function hidePauseOverlay() {
  const pauseElement = document.querySelector('.pause-overlay');
  pauseElement.close();
}

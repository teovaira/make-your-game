import { describe, it, expect, vi } from 'vitest';
import { showPauseOverlay, hidePauseOverlay } from '../../src/render/pauseMenu.js';

describe('showPauseOverlay', () => {
  it('opens the pause overlay', () => {
    document.body.innerHTML = `<dialog class="pause-overlay"></dialog>`;
    const pauseElement = document.querySelector('.pause-overlay');
    pauseElement.showModal = vi.fn();
    showPauseOverlay();
    expect(pauseElement.showModal).toHaveBeenCalled();
  });
});

describe('hidePauseOverlay', () => {
  it('closes the pause overlay', () => {
    document.body.innerHTML = `<dialog class="pause-overlay"></dialog>`;
    const pauseElement = document.querySelector('.pause-overlay');
    pauseElement.close = vi.fn();
    hidePauseOverlay();
    expect(pauseElement.close).toHaveBeenCalled();
  });
});

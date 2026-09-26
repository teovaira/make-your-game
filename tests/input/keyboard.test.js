import { afterEach, beforeEach, expect, test, vi } from 'vitest';

// keyboard.js keeps its state at module scope and has no unbind, so each test imports a fresh
// copy and afterEach removes the window listeners that copy added. Left in place, an earlier
// copy's listeners keep reacting to later tests' events, so a test could pass on their behavior
// without its own copy doing anything.
let bindKeyboardListeners;
let getKeysPressed;
let addEventListenerSpy;

beforeEach(async () => {
  vi.resetModules();
  addEventListenerSpy = vi.spyOn(window, 'addEventListener');
  ({ bindKeyboardListeners, getKeysPressed } = await import('../../src/input/keyboard.js'));
});

afterEach(() => {
  for (const [type, listener, options] of addEventListenerSpy.mock.calls) {
    window.removeEventListener(type, listener, options);
  }
  addEventListenerSpy.mockRestore();
});

test('pressing a bound key marks its action as pressed', () => {
  bindKeyboardListeners(() => {});

  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' }));

  expect(getKeysPressed().up).toBe(true);
});

test('releasing a key clears its action', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' }));

  window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowUp', code: 'ArrowUp' }));

  expect(getKeysPressed().up).toBe(false);
});

test('an action stays pressed while another key bound to it is still held', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', code: 'KeyW' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' }));

  window.dispatchEvent(new KeyboardEvent('keyup', { key: 'w', code: 'KeyW' }));

  expect(getKeysPressed().up).toBe(true);
});

test('a letter key counts as pressed whatever its case', () => {
  bindKeyboardListeners(() => {});

  // CapsLock or Shift makes the browser report 'W' for the same physical key as 'w'.
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'W', code: 'KeyW' }));

  expect(getKeysPressed().up).toBe(true);
});

test('releasing a letter key clears its action even if the case changed mid-hold', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', code: 'KeyW' }));

  // CapsLock toggled while the key was still held, so the release reports the other case.
  window.dispatchEvent(new KeyboardEvent('keyup', { key: 'W', code: 'KeyW' }));

  expect(getKeysPressed().up).toBe(false);
});

test('losing window focus clears every held key', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space' }));

  window.dispatchEvent(new Event('blur'));

  expect(getKeysPressed()).toEqual({
    up: false,
    down: false,
    left: false,
    right: false,
    bomb: false,
    pause: false,
  });
});

test('a key that scrolls the page has its default action prevented', () => {
  bindKeyboardListeners(() => {});
  // cancelable is off by default, which would turn preventDefault into a silent no-op.
  const event = new KeyboardEvent('keydown', {
    key: 'ArrowDown',
    code: 'ArrowDown',
    cancelable: true,
  });

  window.dispatchEvent(event);

  expect(event.defaultPrevented).toBe(true);
});

test('Escape keeps its default action so the pause dialog can still close on it', () => {
  bindKeyboardListeners(() => {});
  const event = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', cancelable: true });

  window.dispatchEvent(event);

  expect(event.defaultPrevented).toBe(false);
});

test('onChange is called with the current keys when a press changes an action', () => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);

  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' }));

  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledWith(getKeysPressed());
});

test('onChange stays quiet when a repeated keydown changes nothing', () => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' }));

  // The OS keeps sending keydown while a key is held.
  window.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp', repeat: true })
  );

  expect(onChange).toHaveBeenCalledTimes(1);
});

test('binding a second time throws', () => {
  bindKeyboardListeners(() => {});

  expect(() => bindKeyboardListeners(() => {})).toThrow(TypeError);
});

test('a refused second binding leaves the first onChange wired', () => {
  const firstOnChange = vi.fn();
  const secondOnChange = vi.fn();
  bindKeyboardListeners(firstOnChange);
  expect(() => bindKeyboardListeners(secondOnChange)).toThrow(TypeError);

  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' }));

  expect(firstOnChange).toHaveBeenCalledTimes(1);
  expect(secondOnChange).not.toHaveBeenCalled();
});

test('binding without an onChange function throws at the call', () => {
  expect(() => bindKeyboardListeners()).toThrow(TypeError);
});

test('a binding rejected for a missing onChange can be retried with a valid one', () => {
  expect(() => bindKeyboardListeners()).toThrow(TypeError);
  const onChange = vi.fn();

  bindKeyboardListeners(onChange);
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' }));

  expect(onChange).toHaveBeenCalledTimes(1);
});

test('getKeysPressed returns the same live object that key events update', () => {
  bindKeyboardListeners(() => {});
  const keys = getKeysPressed();

  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' }));

  // toEqual elsewhere can't tell a copy from the original; a copy per call would allocate
  // every frame, since the loop polls this once per frame.
  expect(getKeysPressed()).toBe(keys);
  expect(keys.up).toBe(true);
});

test('a movement key works by its physical position, whatever character the layout gives it', () => {
  bindKeyboardListeners(() => {});

  // The W position on a Greek layout types 'ς', so matching on the typed character would
  // leave WASD dead for a player on that layout.
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ς', code: 'KeyW' }));

  expect(getKeysPressed().up).toBe(true);
});

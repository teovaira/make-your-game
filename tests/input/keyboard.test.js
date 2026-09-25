import { beforeEach, expect, test, vi } from 'vitest';

// Each test needs a clean module instance: keyboard.js's key state lives at module scope,
// and a previous test's window listeners are never torn down. resetModules() gives a fresh
// module/state pair instead of requiring an unbind API. The orphaned listeners are inert:
// each old instance only writes to its own module-scoped state.
let bindKeyboardListeners;
let getKeysPressed;

beforeEach(async () => {
  vi.resetModules();
  ({ bindKeyboardListeners, getKeysPressed } = await import('../../src/input/keyboard.js'));
});

test('pressing a bound key marks its action as pressed', () => {
  bindKeyboardListeners(() => {});

  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));

  expect(getKeysPressed().up).toBe(true);
});

test('releasing a key clears its action', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));

  window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowUp' }));

  expect(getKeysPressed().up).toBe(false);
});

test('an action stays pressed while another key bound to it is still held', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));

  window.dispatchEvent(new KeyboardEvent('keyup', { key: 'w' }));

  expect(getKeysPressed().up).toBe(true);
});

test('a letter key counts as pressed whatever its case', () => {
  bindKeyboardListeners(() => {});

  // CapsLock or Shift makes the browser report 'W' for the same physical key as 'w'.
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'W' }));

  expect(getKeysPressed().up).toBe(true);
});

test('releasing a letter key clears its action even if the case changed mid-hold', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w' }));

  // CapsLock toggled while the key was still held, so the release reports the other case.
  window.dispatchEvent(new KeyboardEvent('keyup', { key: 'W' }));

  expect(getKeysPressed().up).toBe(false);
});

test('losing window focus clears every held key', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));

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
  const event = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });

  window.dispatchEvent(event);

  expect(event.defaultPrevented).toBe(true);
});

test('Escape keeps its default action so the pause dialog can still close on it', () => {
  bindKeyboardListeners(() => {});
  const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });

  window.dispatchEvent(event);

  expect(event.defaultPrevented).toBe(false);
});

test('onChange is called with the current keys when a press changes an action', () => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);

  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));

  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledWith(getKeysPressed());
});

test('onChange stays quiet when a repeated keydown changes nothing', () => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));

  // The OS keeps sending keydown while a key is held.
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', repeat: true }));

  expect(onChange).toHaveBeenCalledTimes(1);
});

test('binding a second time throws instead of registering every listener again', () => {
  bindKeyboardListeners(() => {});

  expect(() => bindKeyboardListeners(() => {})).toThrow(TypeError);
});

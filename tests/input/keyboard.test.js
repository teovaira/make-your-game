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
  document.body.replaceChildren();
});

test('no action is pressed before any key event', () => {
  bindKeyboardListeners(() => {});

  expect(getKeysPressed()).toEqual({
    up: false,
    down: false,
    left: false,
    right: false,
    bomb: false,
    pause: false,
  });
});

test('pressing a bound key marks its action as pressed', () => {
  bindKeyboardListeners(() => {});

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  expect(getKeysPressed().up).toBe(true);
});

test('releasing a key clears its action', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp' }));

  expect(getKeysPressed().up).toBe(false);
});

test('an action stays pressed while another key bound to it is still held', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }));

  expect(getKeysPressed().up).toBe(true);
});

test('losing window focus clears every held key', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));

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

test.for(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'])(
  'the %s key, which scrolls the page, has its default action prevented',
  (code) => {
    bindKeyboardListeners(() => {});
    // cancelable is off by default, which would turn preventDefault into a silent no-op.
    const event = new KeyboardEvent('keydown', { code, cancelable: true });

    window.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  }
);

test('Escape keeps its default action so the pause dialog can still close on it', () => {
  bindKeyboardListeners(() => {});
  const event = new KeyboardEvent('keydown', { code: 'Escape', cancelable: true });

  window.dispatchEvent(event);

  expect(event.defaultPrevented).toBe(false);
});

test.for(['KeyW', 'KeyA', 'KeyS', 'KeyD'])(
  'the %s key does not scroll the page, so its default action is left alone',
  (code) => {
    bindKeyboardListeners(() => {});
    const event = new KeyboardEvent('keydown', { code, cancelable: true });

    window.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
  }
);

test('a key held before losing focus does not come back on the next unrelated key press', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
  window.dispatchEvent(new Event('blur'));

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));

  expect(getKeysPressed().up).toBe(false);
});

test('onChange is called with the current keys when a press changes an action', () => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledWith(getKeysPressed());
});

test('onChange receives the very object getKeysPressed returns, not a copy', () => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  // toBe compares identity; toHaveBeenCalledWith above only compares contents, which a
  // per-call copy would also satisfy.
  expect(onChange.mock.calls[0][0]).toBe(getKeysPressed());
});

test('onChange is called again when the key is released', () => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
  onChange.mockClear();

  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp' }));

  expect(onChange).toHaveBeenCalledTimes(1);
});

test('onChange is called when losing window focus releases a held key', () => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
  onChange.mockClear();

  window.dispatchEvent(new Event('blur'));

  expect(onChange).toHaveBeenCalledTimes(1);
});

test('onChange already sees the new pressed state at the moment it is called', () => {
  let upWhenCalled;
  bindKeyboardListeners((keys) => {
    upWhenCalled = keys.up;
  });

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  // Read inside the callback: the object is live, so checking it afterwards would pass even
  // if the callback ran before the flags were written.
  expect(upWhenCalled).toBe(true);
});

test('onChange is also called for a change to another action while bomb stays held', () => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
  onChange.mockClear();

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  // So a call is not a bomb press on its own: a caller has to compare bomb with its last value.
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange.mock.calls[0][0].bomb).toBe(true);
});

test('onChange stays quiet when a second key bound to an already-held action is pressed', () => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
  onChange.mockClear();

  // KeyW also means 'up', which is already true, so nothing about the pressed actions changes.
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }));

  expect(onChange).not.toHaveBeenCalled();
});

test('onChange stays quiet when a repeated keydown changes nothing', () => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  // The OS keeps sending keydown while a key is held.
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', repeat: true }));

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

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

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
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  expect(onChange).toHaveBeenCalledTimes(1);
});

test('getKeysPressed returns the same live object that key events update', () => {
  bindKeyboardListeners(() => {});
  const keys = getKeysPressed();

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  // toEqual elsewhere can't tell a copy from the original; a copy per call would allocate
  // every frame, since the loop polls this once per frame.
  expect(getKeysPressed()).toBe(keys);
  expect(keys.up).toBe(true);
});

// Spelled out here rather than read from KEY_BINDINGS: a test that reused the table would keep
// passing if an entry in it were wrong.
test.for([
  ['ArrowUp', 'up'],
  ['ArrowDown', 'down'],
  ['ArrowLeft', 'left'],
  ['ArrowRight', 'right'],
  ['KeyW', 'up'],
  ['KeyS', 'down'],
  ['KeyA', 'left'],
  ['KeyD', 'right'],
  ['Space', 'bomb'],
  ['Escape', 'pause'],
])('pressing %s sets the %s action', ([code, action]) => {
  bindKeyboardListeners(() => {});

  window.dispatchEvent(new KeyboardEvent('keydown', { code }));

  expect(getKeysPressed()[action]).toBe(true);
});

// jsdom does not implement showModal(), but the code under test only looks for the open attribute.
function appendOpenDialogWithButton() {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('open', '');
  const button = document.createElement('button');
  dialog.append(button);
  document.body.append(dialog);
  return button;
}

test('a key pressed inside an open dialog keeps its default action', () => {
  bindKeyboardListeners(() => {});
  const button = appendOpenDialogWithButton();
  // Bubbles so the event reaches the window listener, as a real key press on a focused button
  // would; Space on that button is what activates it.
  const event = new KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true });

  button.dispatchEvent(event);

  expect(event.defaultPrevented).toBe(false);
});

test('a key pressed inside an open dialog does not count as a game key press', () => {
  bindKeyboardListeners(() => {});
  const button = appendOpenDialogWithButton();

  button.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true }));

  expect(getKeysPressed().bomb).toBe(false);
});

test('a key held before a dialog opened is still released by a key release inside it', () => {
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
  const button = appendOpenDialogWithButton();

  // Ignoring this too would leave the player walking up for as long as the dialog stays open.
  button.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp', bubbles: true }));

  expect(getKeysPressed().up).toBe(false);
});

test.for([
  [
    'a key that is not bound',
    () => new KeyboardEvent('keydown', { code: 'KeyQ', cancelable: true }),
  ],
  ['a browser shortcut key', () => new KeyboardEvent('keydown', { code: 'F5', cancelable: true })],
  ['a key event with no code', () => new KeyboardEvent('keydown', { cancelable: true })],
  ['an event that is not a key event at all', () => new Event('keydown', { cancelable: true })],
])('%s is left completely alone', ([, makeEvent]) => {
  const onChange = vi.fn();
  bindKeyboardListeners(onChange);
  const event = makeEvent();

  window.dispatchEvent(event);

  expect(onChange).not.toHaveBeenCalled();
  expect(event.defaultPrevented).toBe(false);
  expect(Object.values(getKeysPressed())).not.toContain(true);
});

test('a movement key works by its physical position, whatever character the layout gives it', () => {
  bindKeyboardListeners(() => {});

  // The W position on a Greek layout types 'ς', so matching on the typed character would
  // leave WASD dead for a player on that layout.
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ς', code: 'KeyW' }));

  expect(getKeysPressed().up).toBe(true);
});

test('the direction pressed last is the held direction', async () => {
  const { getHeldDirection } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' }));

  expect(getHeldDirection()).toBe('right');
});

test('releasing the newest direction falls back to the older one still held', async () => {
  const { getHeldDirection } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' }));

  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' }));

  expect(getHeldDirection()).toBe('up');
});

test('a bomb press is reported once, however long the key stays held', async () => {
  const { consumePress } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));

  const first = consumePress('bomb');
  const second = consumePress('bomb');

  expect([first, second]).toEqual([true, false]);
});

test('a bomb press after a release is reported again', async () => {
  const { consumePress } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
  consumePress('bomb');
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }));

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));

  expect(consumePress('bomb')).toBe(true);
});

test('down and left count as held directions', async () => {
  const { getHeldDirection } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft' }));
  const withBothHeld = getHeldDirection();

  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowLeft' }));

  expect([withBothHeld, getHeldDirection()]).toEqual(['left', 'down']);
});

test('no direction is held once every direction key is released', async () => {
  const { getHeldDirection } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp' }));

  expect(getHeldDirection()).toBeNull();
});

test('a pause press is reported once, however long the key stays held', async () => {
  const { consumePress } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', repeat: true }));

  const first = consumePress('pause');
  const second = consumePress('pause');

  expect([first, second]).toEqual([true, false]);
});

test('a key repeat after the press was read does not report it again', async () => {
  const { consumePress } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
  consumePress('bomb');

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', repeat: true }));
  // Another key going down recomputes every action while Space is still held, which is what
  // would re-arm a press if arming ignored whether the action had just gone down.
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));

  expect(consumePress('bomb')).toBe(false);
});

test('releasing a key does not report a press', async () => {
  const { consumePress } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
  consumePress('bomb');

  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }));

  expect(consumePress('bomb')).toBe(false);
});

test('a tap between two reads is reported once', async () => {
  const { consumePress } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }));

  const first = consumePress('bomb');
  const second = consumePress('bomb');

  expect([first, second]).toEqual([true, false]);
});

test('no press is reported before any key is pressed', async () => {
  const { consumePress } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});

  expect(consumePress('bomb')).toBe(false);
});

test('asking for a press of an unknown action throws', async () => {
  const { consumePress } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});

  expect(() => consumePress('Bomb')).toThrow(TypeError);
});

test('a key repeat after a dialog closes is not a new press', async () => {
  const { consumePress } = await import('../../src/input/keyboard.js');
  bindKeyboardListeners(() => {});
  const button = appendOpenDialogWithButton();
  // Escape pressed inside the dialog closes it and is ignored by the game, so it never
  // enters the held set; the key is still down when the dialog goes away.
  button.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true }));
  button.closest('dialog').removeAttribute('open');

  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', repeat: true }));

  expect(consumePress('pause')).toBe(false);
});

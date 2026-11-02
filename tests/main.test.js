
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  initGameState: vi.fn(),
  startLoop: vi.fn(),
  pauseLoop: vi.fn(),
  resumeLoop: vi.fn(),
  restartLoop: vi.fn(),
  bindKeyboardListeners: vi.fn(),
  getHeldDirection: vi.fn(),
  consumePress: vi.fn(),
  stepGame: vi.fn(),
  createPlayfieldDOM: vi.fn(),
  renderGrid: vi.fn(),
  createEntities: vi.fn(),
  renderEntities: vi.fn(),
  updateScoreboard: vi.fn(),
  showPauseOverlay: vi.fn(),
  hidePauseOverlay: vi.fn(),
  showResultScreen: vi.fn(),
  resetResultScreen: vi.fn(),
}));

vi.mock('../src/state.js', () => ({
  initGameState: mocks.initGameState,
}));

vi.mock('../src/loop.js', () => ({
  startLoop: mocks.startLoop,
  pauseLoop: mocks.pauseLoop,
  resumeLoop: mocks.resumeLoop,
  restartLoop: mocks.restartLoop,
}));

vi.mock('../src/input/keyboard.js', () => ({
  bindKeyboardListeners: mocks.bindKeyboardListeners,
  getHeldDirection: mocks.getHeldDirection,
  consumePress: mocks.consumePress,
}));

vi.mock('../src/logic/game.js', () => ({
  stepGame: mocks.stepGame,
}));

vi.mock('../src/render/renderGrid.js', () => ({
  createPlayfieldDOM: mocks.createPlayfieldDOM,
  renderGrid: mocks.renderGrid,
}));

vi.mock('../src/render/renderEntities.js', () => ({
  createEntities: mocks.createEntities,
  renderEntities: mocks.renderEntities,
}));

vi.mock('../src/render/scoreboard.js', () => ({
  updateScoreboard: mocks.updateScoreboard,
}));

vi.mock('../src/render/pauseMenu.js', () => ({
  showPauseOverlay: mocks.showPauseOverlay,
  hidePauseOverlay: mocks.hidePauseOverlay,
}));

vi.mock('../src/render/resultScreen.js', () => ({
  showResultScreen: mocks.showResultScreen,
  resetResultScreen: mocks.resetResultScreen,
}));

function makeState() {
  return {
    status: 'ready',
    score: 120,
    explosions: [],
    grid: [['floor']],
    player: { row: 0, col: 0 },
    enemies: [],
    bombs: [],
    powerUps: [],
  };
}

function setupDOM() {
  document.body.innerHTML = `
    <main></main>
    <dialog class="pause-overlay">
      <button class="pause-overlay__btn--continue">Continue</button>
      <button class="pause-overlay__btn--restart">Restart</button>
    </dialog>
    <dialog class="result-overlay">
      <button class="result-overlay__btn">Restart</button>
    </dialog>
  `;
}

describe('main.js integration', () => {
  let state;
  let update;

  beforeEach(async () => {
    vi.resetModules();
    vi.clearAllMocks();

    setupDOM();

    state = makeState();

    mocks.initGameState.mockReturnValue(state);
    mocks.createPlayfieldDOM.mockImplementation(() => {
      const playfield = document.createElement('div');
      playfield.className = 'playfield';
      return playfield;
    });

    mocks.getHeldDirection.mockReturnValue(null);
    mocks.consumePress.mockReturnValue(false);

    mocks.startLoop.mockImplementation((_state, callbacks) => {
      update = callbacks.update;
    });

    mocks.restartLoop.mockImplementation(() => {});
    mocks.stepGame.mockImplementation(() => {});

    await import('../src/main.js');
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('creates the playfield when the application starts', () => {
    expect(mocks.createPlayfieldDOM).toHaveBeenCalledOnce();
    expect(document.querySelector('main .playfield')).not.toBeNull();
  });

  it('initializes the game in running status', () => {
    expect(mocks.initGameState).toHaveBeenCalledOnce();
    expect(state.status).toBe('running');
  });

  it('creates and renders the initial entities', () => {
    expect(mocks.renderGrid).toHaveBeenCalledWith(state.grid);
    expect(mocks.createEntities).toHaveBeenCalledWith(state);
    expect(mocks.renderEntities).toHaveBeenCalledWith(state);
    expect(mocks.updateScoreboard).toHaveBeenCalledWith(state);
  });

  it('registers keyboard listeners', () => {
    expect(mocks.bindKeyboardListeners).toHaveBeenCalledOnce();
    expect(mocks.bindKeyboardListeners).toHaveBeenCalledWith(
      expect.any(Function),
    );
  });

  it('starts the game loop with the initialized state', () => {
    expect(mocks.startLoop).toHaveBeenCalledWith(state, {
      update: expect.any(Function),
    });
    expect(update).toEqual(expect.any(Function));
  });

  it('reads keyboard input and passes it to game logic', () => {
    mocks.getHeldDirection.mockReturnValue('left');

    mocks.consumePress.mockImplementation((action) => {
      return action === 'bomb';
    });

    update(state, 16);

    expect(mocks.stepGame).toHaveBeenCalledWith(state, 16, {
      direction: 'left',
      bombPressed: true,
    });
  });

  it('renders entities and scoreboard after updating game logic', () => {
    mocks.renderEntities.mockClear();
    mocks.updateScoreboard.mockClear();

    update(state, 16);

    expect(mocks.stepGame).toHaveBeenCalledOnce();
    expect(mocks.renderEntities).toHaveBeenCalledWith(state);
    expect(mocks.updateScoreboard).toHaveBeenCalledWith(state);
  });

  it('does not redraw the grid when there are no explosions', () => {
    mocks.renderGrid.mockClear();

    update(state, 16);

    expect(mocks.renderGrid).not.toHaveBeenCalled();
  });

  it('redraws the grid when explosions are active', () => {
    mocks.renderGrid.mockClear();
    state.explosions.push({ id: 1 });

    update(state, 16);

    expect(mocks.renderGrid).toHaveBeenCalledWith(state.grid);
  });

  it('redraws the grid once after explosions disappear', () => {
    state.explosions.push({ id: 1 });
    update(state, 16);

    mocks.renderGrid.mockClear();
    state.explosions = [];

    update(state, 16);

    expect(mocks.renderGrid).toHaveBeenCalledWith(state.grid);

    mocks.renderGrid.mockClear();
    update(state, 16);

    expect(mocks.renderGrid).not.toHaveBeenCalled();
  });

  it('pauses the game and opens the pause menu', () => {
    mocks.consumePress.mockImplementation((action) => {
      return action === 'pause';
    });

    update(state, 16);

    expect(state.status).toBe('paused');
    expect(mocks.pauseLoop).toHaveBeenCalledOnce();
    expect(mocks.showPauseOverlay).toHaveBeenCalledOnce();
    expect(mocks.stepGame).not.toHaveBeenCalled();
  });

  it('resumes the game when the pause dialog closes', () => {
    state.status = 'paused';

    document.querySelector('.pause-overlay').dispatchEvent(
      new Event('close'),
    );

    expect(state.status).toBe('running');
    expect(mocks.resumeLoop).toHaveBeenCalledOnce();
  });

  it('calls hidePauseOverlay when Continue is clicked', () => {
    document.querySelector('.pause-overlay__btn--continue').click();

    expect(mocks.hidePauseOverlay).toHaveBeenCalledOnce();
  });

  it('shows the result screen with status, score, and state on gameover', () => {
    mocks.stepGame.mockImplementation((gameState) => {
      gameState.status = 'gameover';
    });

    update(state, 16);

    expect(mocks.pauseLoop).toHaveBeenCalledOnce();
    expect(mocks.showResultScreen).toHaveBeenCalledWith(
      'gameover',
      120,
      state,
    );
  });

  it('shows the result screen with status, score, and state on win', () => {
    mocks.stepGame.mockImplementation((gameState) => {
      gameState.status = 'win';
    });

    update(state, 16);

    expect(mocks.pauseLoop).toHaveBeenCalledOnce();
    expect(mocks.showResultScreen).toHaveBeenCalledWith(
      'win',
      120,
      state,
    );
  });

  it('restarts the game when the result Restart button is clicked', () => {
    const newState = makeState();
    mocks.initGameState.mockReturnValue(newState);

    document.querySelector('.result-overlay__btn').click();

    expect(mocks.resetResultScreen).toHaveBeenCalledOnce();
    expect(mocks.initGameState).toHaveBeenCalledTimes(2);
    expect(newState.status).toBe('running');
    expect(mocks.restartLoop).toHaveBeenCalledWith(newState);
  });

  it('restarts the game when the pause Restart button is clicked', () => {
    const newState = makeState();
    mocks.initGameState.mockReturnValue(newState);

    document.querySelector('.pause-overlay__btn--restart').click();

    expect(mocks.resetResultScreen).toHaveBeenCalledOnce();
    expect(mocks.restartLoop).toHaveBeenCalledWith(newState);
  });

  it('clears old explosion rendering state after restart', () => {
    state.explosions.push({ id: 1 });
    update(state, 16);

    const newState = makeState();
    mocks.initGameState.mockReturnValue(newState);

    document.querySelector('.result-overlay__btn').click();

    mocks.renderGrid.mockClear();
    update(newState, 16);

    expect(mocks.renderGrid).not.toHaveBeenCalled();
  });
});

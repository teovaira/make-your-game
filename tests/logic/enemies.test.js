import { beforeEach, describe, it, expect, vi } from 'vitest';
import { initGameState } from '../../src/state.js';
import { updateEnemies } from '../../src/logic/enemies.js';
import { isWalkable, moveEntity } from '../../src/logic/movement.js';
import { TILE_SIZE_PX } from '../../src/constants.js';

// enemies.js drives movement through moveEntity/isWalkable, which are not on this branch yet.
// Stubbed so these tests are about what the AI decides, not about how movement resolves walls.
vi.mock('../../src/logic/movement.js', () => ({
  moveEntity: vi.fn(),
  isWalkable: vi.fn(),
}));

describe('updateEnemies', () => {
  // Mock call history and implementations would otherwise leak from one test into the next.
  beforeEach(() => {
    vi.mocked(moveEntity).mockReset();
    vi.mocked(isWalkable).mockReset();
    vi.mocked(isWalkable).mockReturnValue(true);
  });

  // Dead enemies stay in state.enemies so a lingering flame can't score them twice; moving
  // them would drag a corpse around the board.
  it('leaves dead enemies where they are', () => {
    const state = initGameState();
    state.enemies.forEach((enemy) => {
      enemy.alive = false;
    });
    const before = state.enemies.map(({ x, y, row, col }) => ({ x, y, row, col }));

    updateEnemies(state, 16);

    expect(moveEntity).not.toHaveBeenCalled();
    expect(state.enemies.map(({ x, y, row, col }) => ({ x, y, row, col }))).toEqual(before);
  });

  // Blast kills read row/col, and moveEntity only writes x/y, so a walking enemy would never
  // die unless its tile follows its sprite. The centre decides, because the tile holding most
  // of the sprite is the one a flame should hit; the top-left corner would name a different
  // tile for the second half of every tile it crosses.
  it('syncs row and col to the tile under the sprite centre', () => {
    const state = initGameState();
    const enemy = state.enemies[0];
    enemy.row = 0;
    enemy.col = 0;
    enemy.x = 4 * TILE_SIZE_PX - 15;
    enemy.y = 5 * TILE_SIZE_PX - 15;

    updateEnemies(state, 16);

    expect(enemy.col).toBe(4);
    expect(enemy.row).toBe(5);
  });

  it.each([
    ['up', -1, 0],
    ['down', 1, 0],
    ['left', 0, -1],
    ['right', 0, 1],
  ])('heads %s when that is the only open neighbour', (name, dRow, dCol) => {
    const state = initGameState();
    const enemy = state.enemies[0];
    const { row, col } = enemy;
    vi.mocked(isWalkable).mockImplementation(
      (_grid, tileRow, tileCol) => tileRow === row + dRow && tileCol === col + dCol
    );

    updateEnemies(state, 16);

    expect(moveEntity).toHaveBeenCalledWith(enemy, 16, name, state.grid);
  });

  // A tile-aligned enemy with no direction has to pick one; with a single open neighbour the
  // pick is forced, so the test needs no random source.
  it('moves an aligned enemy toward its only open neighbour', () => {
    const state = initGameState();
    const enemy = state.enemies[0];
    vi.mocked(isWalkable).mockImplementation(
      (_grid, row, col) => row === enemy.row && col === enemy.col + 1
    );

    updateEnemies(state, 16);

    expect(moveEntity).toHaveBeenCalledWith(enemy, 16, 'right', state.grid);
  });

  // Choosing the first open neighbour would send every walker the same way; the injected
  // random is what lets a test steer the pick without depending on Math.random.
  it('lets the random source choose among several open neighbours', () => {
    const state = initGameState();
    const enemy = state.enemies[0];

    updateEnemies(state, 16, () => 0.99);

    expect(enemy.direction).toBe('right');
  });

  // random is rigged to return 0.25, which would send a walker 'down'; only a chaser reading
  // the player's tile can end up heading 'right'.
  it('steers a chaser along the axis where the player is farthest away', () => {
    const state = initGameState();
    const enemy = state.enemies[0];
    enemy.aiType = 'chaser';
    state.player.row = enemy.row;
    state.player.col = enemy.col + 5;

    updateEnemies(state, 16, () => 0.25);

    expect(enemy.direction).toBe('right');
  });

  // Stopping at the first wall would leave a chaser pressed against it with the player one row
  // away; the other axis still brings it closer.
  it('steers a chaser along the other axis when the larger one is blocked', () => {
    const state = initGameState();
    const enemy = state.enemies[0];
    const { row, col } = enemy;
    enemy.aiType = 'chaser';
    state.player.row = row + 1;
    state.player.col = col + 5;
    vi.mocked(isWalkable).mockImplementation(
      (_grid, tileRow, tileCol) => !(tileRow === row && tileCol === col + 1)
    );

    // 0.25 over the open [up, down, left] would pick 'up' for a walker, so only the second
    // axis explains 'down'.
    updateEnemies(state, 16, () => 0.25);

    expect(enemy.direction).toBe('down');
  });

  // With the player level on the row there is no vertical approach; "stepping" there would be a
  // step away from it, so the chaser has to fall back to the random walk instead.
  it('falls back to the random walk when the player is level and the way is blocked', () => {
    const state = initGameState();
    const enemy = state.enemies[0];
    const { row, col } = enemy;
    enemy.aiType = 'chaser';
    state.player.row = row;
    state.player.col = col + 5;
    vi.mocked(isWalkable).mockImplementation(
      (_grid, tileRow, tileCol) => !(tileRow === row && tileCol === col + 1)
    );

    // 0.99 over the open [up, down, left] lands on 'left'.
    updateEnemies(state, 16, () => 0.99);

    expect(enemy.direction).toBe('left');
  });

  // Greedy chasing never leaves a wide pocket whose exit points away from the player; an
  // occasional random decision is what lets a chaser eventually find the way round.
  it('lets a chaser wander instead of chasing when its wander roll is low', () => {
    const state = initGameState();
    state.enemies.slice(1).forEach((other) => {
      other.alive = false;
    });
    const enemy = state.enemies[0];
    enemy.aiType = 'chaser';
    state.player.row = enemy.row;
    state.player.col = enemy.col + 5;
    const rolls = [0, 0];

    // First roll decides chase or wander; the second is the walker pick, and 0 over
    // [up, down, left, right] is 'up'. Chasing would head 'right'.
    updateEnemies(state, 16, () => rolls.shift());

    expect(enemy.direction).toBe('up');
  });

  // The wander roll is drawn before the chase is attempted, so a chaser that finds nothing to
  // chase still spends it and the walker pick gets the next value: [0.5, 0] over
  // [up, down, left, right] is 'up'. If the roll were drawn only after a successful chase, the
  // walker pick would take 0.5 and land on 'left'.
  it('draws the wander roll before the chase, even when there is nothing to chase', () => {
    const state = initGameState();
    state.enemies.slice(1).forEach((other) => {
      other.alive = false;
    });
    const enemy = state.enemies[0];
    enemy.aiType = 'chaser';
    state.player.row = enemy.row;
    state.player.col = enemy.col;
    const rolls = [0.5, 0];

    updateEnemies(state, 16, () => rolls.shift());

    expect(enemy.direction).toBe('up');
  });

  // The player is mostly behind the chaser but also one row down. Refusing the reversing step
  // must still leave the vertical step available; ending the chase there would hand the pick to
  // the walker, which with this roll lands on 'right', not 'down'.
  it('chases along the other axis when the larger one would reverse the heading', () => {
    const state = initGameState();
    state.enemies.slice(1).forEach((other) => {
      other.alive = false;
    });
    const enemy = state.enemies[0];
    const { row, col } = enemy;
    enemy.aiType = 'chaser';
    enemy.speed = 0.1;
    enemy.direction = 'right';
    enemy.x += 38;
    state.player.row = row + 1;
    state.player.col = col - 2;

    updateEnemies(state, 40, () => 0.99);

    expect(enemy.direction).toBe('down');
  });

  // A chaser pulled straight back by the player behind it would oscillate between two tiles in
  // any pocket; it carries on and lets the walker rules find a way round.
  it('does not turn a chaser back on itself at a boundary arrival', () => {
    const state = initGameState();
    state.enemies.slice(1).forEach((other) => {
      other.alive = false;
    });
    const enemy = state.enemies[0];
    const { row, col } = enemy;
    enemy.aiType = 'chaser';
    enemy.speed = 0.1;
    enemy.direction = 'right';
    enemy.x += 38;
    state.player.row = row;
    state.player.col = col - 4;

    updateEnemies(state, 40, () => 0.99);

    expect(enemy.direction).not.toBe('left');
  });

  // A uniform pick among every open neighbour turns a walker around a quarter of the time,
  // which reads as jitter rather than walking.
  it('does not turn back on itself when another way is open', () => {
    const state = initGameState();
    const enemy = state.enemies[0];
    enemy.speed = 0.1;
    enemy.direction = 'right';
    enemy.x += 38;

    // 40 ms carries the enemy past the next boundary, where it chooses. 0.5 over
    // [up, down, left, right] would land on 'left'; with the reverse excluded it is 'down'.
    updateEnemies(state, 40, () => 0.5);

    expect(enemy.direction).toBe('down');
  });

  it('turns back when the way it came is the only way out', () => {
    const state = initGameState();
    const enemy = state.enemies[0];
    const { row, col } = enemy;
    enemy.speed = 0.1;
    enemy.direction = 'right';
    enemy.x += 38;
    vi.mocked(isWalkable).mockImplementation(
      (_grid, tileRow, tileCol) => tileRow === row && tileCol === col
    );

    updateEnemies(state, 40, () => 0);

    expect(enemy.direction).toBe('left');
  });

  // With 'up' blocked the buffer holds [down, left, right], so each roll names one slot; a pick
  // scaled by the wrong count or rounded up would land on a different one.
  it.each([
    [0.3, 'down'],
    [0.5, 'left'],
    [0.9, 'right'],
  ])('maps a random roll of %s onto the open neighbours as %s', (roll, expected) => {
    const state = initGameState();
    const enemy = state.enemies[0];
    const { row, col } = enemy;
    vi.mocked(isWalkable).mockImplementation(
      (_grid, tileRow, tileCol) => !(tileRow === row - 1 && tileCol === col)
    );

    updateEnemies(state, 16, () => roll);

    expect(enemy.direction).toBe(expected);
  });

  // The delta-time rule: the same total time must end in the same place however it is cut into
  // frames. 80 ms at 0.125 px/ms is 10 px: 5 to the boundary, then 5 in the new direction.
  // 0.125 is exact in binary, and two of the cuts end a frame exactly on the boundary.
  it.each([
    ['one 80 ms frame', [80]],
    ['two 40 ms frames', [40, 40]],
    ['four 20 ms frames', [20, 20, 20, 20]],
    ['eighty 1 ms frames', Array(80).fill(1)],
  ])('ends in the same place when the time is cut into %s', (_label, frames) => {
    const state = initGameState();
    state.enemies.slice(1).forEach((other) => {
      other.alive = false;
    });
    const enemy = state.enemies[0];
    const { row, col } = enemy;
    enemy.speed = 0.125;
    enemy.direction = 'right';
    enemy.x += 35;
    vi.mocked(moveEntity).mockImplementation((entity, dt, direction) => {
      const distance = entity.speed * dt;
      if (direction === 'right') entity.x += distance;
      if (direction === 'down') entity.y += distance;
    });
    vi.mocked(isWalkable).mockImplementation(
      (_grid, tileRow, tileCol) => tileRow === row + 1 && tileCol === col + 1
    );

    frames.forEach((dt) => updateEnemies(state, dt, () => 0));

    expect(enemy.x).toBe((col + 1) * TILE_SIZE_PX);
    expect(enemy.y).toBe(row * TILE_SIZE_PX + 5);
    expect(enemy.direction).toBe('down');
  });

  // The dead enemy sits in the middle so a loop that stops at the first corpse, or never reaches
  // the last slot, leaves a live enemy standing still.
  it('moves every live enemy and none of the dead ones', () => {
    const state = initGameState();
    const [first, middle, last] = state.enemies;
    middle.alive = false;

    updateEnemies(state, 16);

    const movedIds = vi.mocked(moveEntity).mock.calls.map(([entity]) => entity.id);
    expect(movedIds).toEqual([first.id, last.id]);
  });

  // A move may land a hair either side of the boundary; rounding to the nearest tile is what
  // makes both read as that boundary, where floor or ceil would send one of them a tile away.
  it.each(
    [
      { heading: 'right', axis: 'x', sign: 1, startOffset: 38, tileShift: 1 },
      { heading: 'down', axis: 'y', sign: 1, startOffset: 38, tileShift: 1 },
      { heading: 'left', axis: 'x', sign: -1, startOffset: 2, tileShift: 0 },
      { heading: 'up', axis: 'y', sign: -1, startOffset: 2, tileShift: 0 },
    ].flatMap((mover) => [-1e-9, 1e-9].map((drift) => ({ ...mover, drift })))
  )(
    'lands a $heading mover exactly on the boundary when its move drifts by $drift',
    ({ heading, axis, sign, startOffset, tileShift, drift }) => {
      const state = initGameState();
      state.enemies.slice(1).forEach((other) => {
        other.alive = false;
      });
      const enemy = state.enemies[0];
      const base = axis === 'x' ? enemy.col : enemy.row;
      enemy.speed = 0.1;
      enemy.direction = heading;
      enemy[axis] += startOffset;
      vi.mocked(moveEntity).mockImplementation((entity, dt) => {
        entity[axis] += sign * (entity.speed * dt + drift);
      });
      vi.mocked(isWalkable).mockReturnValue(false);

      updateEnemies(state, 40);

      expect(enemy[axis]).toBe((base + tileShift) * TILE_SIZE_PX);
    }
  );

  // The tile flips exactly when the sprite centre crosses the tile edge: x = 180 puts the centre
  // at 200, the edge between columns 4 and 5.
  it.each([
    [179, 4],
    [180, 5],
  ])('puts an enemy at %i px on tile %i', (pixel, tile) => {
    const state = initGameState();
    const enemy = state.enemies[0];
    enemy.row = 0;
    enemy.col = 0;
    enemy.x = pixel;
    enemy.y = pixel;

    updateEnemies(state, 16);

    expect(enemy.col).toBe(tile);
    expect(enemy.row).toBe(tile);
  });

  // Speed 0.5 keeps every figure exact in binary: 2 px to the boundary is 4 ms, and a 6 ms
  // frame leaves 2 ms, which is 1 px in the new direction. The first call must stop at the
  // boundary (4 ms), not spend the whole frame on the old heading.
  it.each([
    ['right', 'down', 38, 0, 0, 1, 1, 0, 40, 1],
    ['left', 'down', 2, 0, 0, 0, 1, 0, 0, 1],
    ['down', 'right', 0, 38, 1, 0, 0, 1, 1, 40],
    ['up', 'right', 0, 2, 0, 0, 0, 1, 1, 0],
  ])(
    'stops a %s mover on the boundary, then spends the rest of the frame going %s',
    (heading, next, startDx, startDy, arrRow, arrCol, nextDRow, nextDCol, endDx, endDy) => {
      const state = initGameState();
      state.enemies.slice(1).forEach((other) => {
        other.alive = false;
      });
      const enemy = state.enemies[0];
      const { row, col } = enemy;
      enemy.speed = 0.5;
      enemy.direction = heading;
      enemy.x += startDx;
      enemy.y += startDy;
      vi.mocked(moveEntity).mockImplementation((entity, dt, direction) => {
        const distance = entity.speed * dt;
        if (direction === 'right') entity.x += distance;
        if (direction === 'left') entity.x -= distance;
        if (direction === 'down') entity.y += distance;
        if (direction === 'up') entity.y -= distance;
      });
      vi.mocked(isWalkable).mockImplementation(
        (_grid, tileRow, tileCol) =>
          tileRow === row + arrRow + nextDRow && tileCol === col + arrCol + nextDCol
      );

      updateEnemies(state, 6);

      expect(moveEntity).toHaveBeenNthCalledWith(1, enemy, 4, heading, state.grid);
      expect(moveEntity).toHaveBeenNthCalledWith(2, enemy, 2, next, state.grid);
      expect(enemy.x).toBe(col * TILE_SIZE_PX + endDx);
      expect(enemy.y).toBe(row * TILE_SIZE_PX + endDy);
    }
  );

  // 0.25 sits above the wander chance, so the roll always means "chase"; with every tile open
  // only the chase rule can explain the heading. The last case blocks the preferred vertical
  // step to show the check looks at the tile that step would enter, not at the enemy's own.
  it.each([
    [2, 5, null, 'right'],
    [5, 2, null, 'down'],
    [-5, -2, null, 'up'],
    [-2, -5, null, 'left'],
    [5, 2, [1, 0], 'right'],
  ])('chases a player at offset (%i rows, %i cols) heading %s', (dRow, dCol, blocked, expected) => {
    const state = initGameState();
    state.enemies.slice(1).forEach((other) => {
      other.alive = false;
    });
    const enemy = state.enemies[0];
    const { row, col } = enemy;
    enemy.aiType = 'chaser';
    state.player.row = row + dRow;
    state.player.col = col + dCol;
    vi.mocked(isWalkable).mockImplementation(
      (_grid, tileRow, tileCol) =>
        blocked === null || !(tileRow === row + blocked[0] && tileCol === col + blocked[1])
    );

    updateEnemies(state, 16, () => 0.25);

    expect(enemy.direction).toBe(expected);
  });

  // Only the heading and its reverse are open on arrival, so the exclusion is the one thing
  // deciding between them. The roll is chosen per case to land on the reverse if it were
  // allowed: the last candidate when the reverse follows the heading in [up, down, left, right],
  // the first when it precedes it.
  it.each([
    ['up', 'down', 0.99, 0, 2, 0, 0],
    ['down', 'up', 0, 0, 38, 1, 0],
    ['left', 'right', 0.99, 2, 0, 0, 0],
    ['right', 'left', 0, 38, 0, 0, 1],
  ])(
    'keeps heading %s rather than reversing to %s on arrival',
    (heading, reverse, roll, dx, dy, arrivalRow, arrivalCol) => {
      const offsets = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
      const state = initGameState();
      state.enemies.slice(1).forEach((other) => {
        other.alive = false;
      });
      const enemy = state.enemies[0];
      const { row, col } = enemy;
      enemy.speed = 0.1;
      enemy.direction = heading;
      enemy.x += dx;
      enemy.y += dy;
      const isOpen = (tileRow, tileCol, direction) =>
        tileRow === row + arrivalRow + offsets[direction][0] &&
        tileCol === col + arrivalCol + offsets[direction][1];
      vi.mocked(isWalkable).mockImplementation(
        (_grid, tileRow, tileCol) =>
          isOpen(tileRow, tileCol, heading) || isOpen(tileRow, tileCol, reverse)
      );

      updateEnemies(state, 40, () => roll);

      expect(enemy.direction).toBe(heading);
    }
  );

  // moveEntity has no "stay" direction; a null reaching it would be read as a direction name.
  it('does not call moveEntity for an enemy with no open neighbour', () => {
    const state = initGameState();
    vi.mocked(isWalkable).mockReturnValue(false);

    updateEnemies(state, 16);

    expect(moveEntity).not.toHaveBeenCalled();
  });

  it('does not spend the leftover time when nothing is open past the boundary', () => {
    const state = initGameState();
    const enemy = state.enemies[0];
    enemy.speed = 0.1;
    enemy.direction = 'right';
    enemy.x += 38;
    vi.mocked(isWalkable).mockReturnValue(false);

    updateEnemies(state, 40);

    expect(moveEntity).toHaveBeenCalledTimes(1);
    expect(enemy.direction).toBeNull();
  });

  // A frame that ends exactly on a boundary has already chosen there; deciding again next frame
  // would exclude only the new heading's reverse and could send the enemy back the way it came.
  it('keeps the direction chosen on arrival when a frame ends exactly on a boundary', () => {
    const state = initGameState();
    state.enemies.slice(1).forEach((other) => {
      other.alive = false;
    });
    const enemy = state.enemies[0];
    enemy.speed = 0.1;
    enemy.direction = 'right';
    enemy.x += 38;
    const rolls = [0, 0.5];

    // 20 ms at 0.1 px/ms is exactly the 2 px left to the boundary. The arrival roll 0 over
    // [up, down, right] picks 'up'; a second decision rolling 0.5 over [up, left, right] would
    // pick 'left', the reverse of the original 'right'.
    updateEnemies(state, 20, () => rolls.shift());
    updateEnemies(state, 16, () => rolls.shift());

    expect(enemy.direction).toBe('up');
  });

  // Summed speed * dt steps rarely land on 240 exactly; an enemy left at 239.9999 never reads
  // as aligned, so it would walk past the tile without ever choosing a direction there.
  it('writes an exact tile position when a move lands a hair short of the boundary', () => {
    const state = initGameState();
    const enemy = state.enemies[0];
    const { col } = enemy;
    enemy.speed = 0.1;
    enemy.direction = 'right';
    enemy.x += 38;
    vi.mocked(moveEntity).mockImplementation((entity, dt) => {
      entity.x += entity.speed * dt - 1e-9;
    });
    vi.mocked(isWalkable).mockReturnValue(false);

    updateEnemies(state, 40);

    expect(enemy.x).toBe((col + 1) * TILE_SIZE_PX);
  });

  it('writes an exact tile position when a vertical move lands a hair short of the boundary', () => {
    const state = initGameState();
    const enemy = state.enemies[0];
    const { row } = enemy;
    enemy.speed = 0.1;
    enemy.direction = 'down';
    enemy.y += 38;
    vi.mocked(moveEntity).mockImplementation((entity, dt) => {
      entity.y += entity.speed * dt - 1e-9;
    });
    vi.mocked(isWalkable).mockReturnValue(false);

    updateEnemies(state, 40);

    expect(enemy.y).toBe((row + 1) * TILE_SIZE_PX);
  });

  // main.js will call updateEnemies(state, dt) without a random source, so omitting it has to
  // mean Math.random. A default that always returned 0 would send every enemy 'up'.
  it('uses Math.random when no random source is passed', () => {
    const spy = vi.spyOn(Math, 'random').mockReturnValue(0.99);
    try {
      const state = initGameState();
      const enemy = state.enemies[0];
      spy.mockClear();

      updateEnemies(state, 16);

      expect(spy).toHaveBeenCalled();
      expect(enemy.direction).toBe('right');
    } finally {
      spy.mockRestore();
    }
  });

  // A random source that returns exactly 1 would index one past the last open neighbour.
  it('picks the last open neighbour when the random source returns exactly 1', () => {
    const state = initGameState();
    const enemy = state.enemies[0];

    updateEnemies(state, 16, () => 1);

    expect(enemy.direction).toBe('right');
  });

  // Between tile boundaries the enemy is committed to the tile it is crossing into. Deciding
  // again from the stale row/col would send it back and forth inside one tile.
  it('keeps moving in its stored direction between tile boundaries', () => {
    const state = initGameState();
    const enemy = state.enemies[0];
    enemy.direction = 'right';
    enemy.x += 10;
    vi.mocked(isWalkable).mockReturnValue(false);

    updateEnemies(state, 16);

    expect(moveEntity).toHaveBeenCalledWith(enemy, 16, 'right', state.grid);
  });

  // Dropping the distance past a boundary would make a tile cost a different amount of time
  // depending on where frames happen to fall, so speed would differ between 60 and 144 Hz.
  it('stops on the tile boundary it reaches and spends the rest of the frame in its new direction', () => {
    const state = initGameState();
    state.enemies.slice(1).forEach((other) => {
      other.alive = false;
    });
    const enemy = state.enemies[0];
    const { row, col } = enemy;
    enemy.speed = 0.1;
    enemy.direction = 'right';
    enemy.x += 38;
    vi.mocked(moveEntity).mockImplementation((entity, dt, direction) => {
      const distance = entity.speed * dt;
      if (direction === 'right') entity.x += distance;
      if (direction === 'down') entity.y += distance;
    });
    vi.mocked(isWalkable).mockImplementation(
      (_grid, tileRow, tileCol) => tileRow === row + 1 && tileCol === col + 1
    );

    // 40 ms at 0.1 px/ms is 4 px: 2 px to the boundary, then 2 px of the new direction.
    updateEnemies(state, 40);

    expect(enemy.x).toBeCloseTo((col + 1) * TILE_SIZE_PX);
    expect(enemy.y).toBeCloseTo(row * TILE_SIZE_PX + 2);
    expect(enemy.direction).toBe('down');
  });
});

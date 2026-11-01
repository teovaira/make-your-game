import { describe, it, expect } from 'vitest';
import { isWalkable, moveEntity } from '../../src/logic/movement.js';

describe('isWalkable', () => {
  it('returns true for an empty cell', () => {
    const grid = [[{ type: 'empty' }]];
    const result = isWalkable(grid, 0, 0);
    expect(result).toBe(true);
  });

  it('returns true for the exit cell', () => {
    const grid = [[{ type: 'exit' }]];
    const result = isWalkable(grid, 0, 0);
    expect(result).toBe(true);
  });

  it('return false for a wall cell', () => {
    const grid = [[{ type: 'wall' }]];
    const result = isWalkable(grid, 0, 0);
    expect(result).toBe(false);
  });

  it('return false for a soft cell', () => {
    const grid = [[{ type: 'soft' }]];
    const result = isWalkable(grid, 0, 0);
    expect(result).toBe(false);
  });

  it('return false for an empty cell out of bound', () => {
    const grid = [[{ type: 'empty' }]];
    const result = isWalkable(grid, -1, 0);
    expect(result).toBe(false);
  });

  it('returns false when the row is beyond the grid', () => {
    const grid = [[{ type: 'empty' }]];
    const result = isWalkable(grid, 5, 0);
    expect(result).toBe(false);
  });

  it('return false when the col is beyond the grid', () => {
    const grid = [[{ type: 'empty' }]];
    const result = isWalkable(grid, 0, 5);
    expect(result).toBe(false);
  });
  it('returns false for an unknown cell type', () => {
    const grid = [[{ type: 'water' }]];
    const result = isWalkable(grid, 0, 0);
    expect(result).toBe(false);
  });
});

describe('moveEntity', () => {
  describe('basic movement', () => {
    it('increase x possition when entity goes right', () => {
      const entity = {
        x: 0,
        y: 0,
        speed: 0.15,
      };
      const dt = 20;
      const direction = 'right';
      const grid = [[{ type: 'empty' }, { type: 'empty' }]];
      moveEntity(entity, dt, direction, grid);
      expect(entity.x).toBe(3);
      expect(entity.y).toBe(0);
    });

    it('decrease x possition when entity goes left', () => {
      const entity = {
        x: 10,
        y: 0,
        speed: 0.15,
      };
      const dt = 20;
      const direction = 'left';
      const grid = [[{ type: 'empty' }, { type: 'empty' }]];
      moveEntity(entity, dt, direction, grid);
      expect(entity.x).toBe(7);
      expect(entity.y).toBe(0);
    });

    it('increase y possition when the entity goes down', () => {
      const entity = {
        x: 0,
        y: 10,
        speed: 0.15,
      };
      const dt = 20;
      const direction = 'down';
      const grid = [[{ type: 'empty' }], [{ type: 'empty' }]];
      moveEntity(entity, dt, direction, grid);
      expect(entity.y).toBe(13);
      expect(entity.x).toBe(0);
    });

    it('decrease y possition when the entity goes up', () => {
      const entity = {
        x: 0,
        y: 10,
        speed: 0.15,
      };
      const dt = 20;
      const direction = 'up';
      const grid = [[{ type: 'empty' }, { type: 'empty' }]];
      moveEntity(entity, dt, direction, grid);
      expect(entity.y).toBe(7);
      expect(entity.x).toBe(0);
    });

    it('same total dt results in the same position', () => {
      const entityA = {
        x: 0,
        y: 0,
        speed: 0.15,
      };
      const entityB = {
        x: 0,
        y: 0,
        speed: 0.15,
      };
      const dtA = 40;
      const dtB = 10;
      const direction = 'right';
      const grid = [[{ type: 'empty' }, { type: 'empty' }]];
      moveEntity(entityA, dtA, direction, grid);
      for (let i = 0; i < 4; i++) {
        moveEntity(entityB, dtB, direction, grid);
      }
      expect(entityA.x).toBe(entityB.x);
    });

    it('movement scale with entity.speed', () => {
      const entityA = {
        x: 0,
        y: 0,
        speed: 0.15,
      };
      const entityB = {
        x: 0,
        y: 0,
        speed: 0.3,
      };
      const dt = 20;
      const direction = 'right';
      const grid = [[{ type: 'empty' }, { type: 'empty' }]];
      moveEntity(entityA, dt, direction, grid);
      moveEntity(entityB, dt, direction, grid);
      expect(entityA.x).toBe(3);
      expect(entityB.x).toBe(6);
    });
  });

  describe('wall collisions', () => {
    it('prevents movement into a wall in the right side', () => {
      const entity = {
        x: 30,
        y: 0,
        speed: 0.15,
      };
      const dt = 80;
      const direction = 'right';
      const grid = [[{ type: 'empty' }, { type: 'empty' }, { type: 'wall' }]];
      moveEntity(entity, dt, direction, grid);
      expect(entity.x).toBe(40);
    });
    it('blocks left movement when a wall blocks only the upper part of the sprite', () => {
      const grid = [
        [{ type: 'wall' }, { type: 'empty' }],
        [{ type: 'empty' }, { type: 'empty' }],
      ];

      const entity = {
        x: 40,
        y: 20,
        speed: 0.1,
      };

      moveEntity(entity, 100, 'left', grid);

      expect(entity.x).toBe(40);
      expect(entity.y).toBe(20);
    });

    it('blocks upward movement when a wall blocks only the left part of the sprite', () => {
      const grid = [
        [{ type: 'wall' }, { type: 'empty' }],
        [{ type: 'empty' }, { type: 'empty' }],
      ];

      const entity = {
        x: 20,
        y: 40,
        speed: 0.1,
      };

      moveEntity(entity, 100, 'up', grid);

      expect(entity.x).toBe(20);
      expect(entity.y).toBe(40);
    });
    it('prevents movement into a wall in the left side', () => {
      const entity = {
        x: 50,
        y: 0,
        speed: 0.15,
      };
      const dt = 80;
      const direction = 'left';
      const grid = [[{ type: 'wall' }, { type: 'empty' }]];
      moveEntity(entity, dt, direction, grid);
      expect(entity.x).toBe(40);
    });

    it('prevents movement into a wall below', () => {
      const entity = {
        x: 0,
        y: 30,
        speed: 0.15,
      };
      const dt = 80;
      const direction = 'down';
      const grid = [[{ type: 'empty' }], [{ type: 'empty' }], [{ type: 'wall' }]];
      moveEntity(entity, dt, direction, grid);
      expect(entity.y).toBe(40);
    });

    it('prevents movement into an upward wall', () => {
      const entity = {
        x: 0,
        y: 50,
        speed: 0.15,
      };
      const dt = 80;
      const direction = 'up';
      const grid = [[{ type: 'wall' }], [{ type: 'empty' }]];
      moveEntity(entity, dt, direction, grid);
      expect(entity.y).toBe(40);
    });

    it('blocks right movement when the sprite edge touches a wall', () => {
      const grid = [[{ type: 'empty' }, { type: 'wall' }]];
      const entityA = {
        x: 0,
        y: 0,
        speed: 0.1,
      };
      const dt = 100;
      const direction = 'right';
      moveEntity(entityA, dt, direction, grid);
      expect(entityA.x).toBe(0);
    });

    it('blocks right movement when a wall blocks only the lower part of the sprite', () => {
      const grid = [
        [{ type: 'empty' }, { type: 'empty' }],
        [{ type: 'empty' }, { type: 'wall' }],
      ];
      const entityA = {
        x: 0,
        y: 20,
        speed: 0.1,
      };
      const dt = 100;
      const direction = 'right';
      moveEntity(entityA, dt, direction, grid);
      expect(entityA.x).toBe(0);
    });

    it('blocks downward movement when the sprite bottom touches a wall', () => {
      const grid = [[{ type: 'empty' }], [{ type: 'wall' }]];
      const entityA = {
        x: 0,
        y: 0,
        speed: 0.1,
      };
      const dt = 100;
      const direction = 'down';
      moveEntity(entityA, dt, direction, grid);
      expect(entityA.y).toBe(0);
    });

    it('blocks downward movement when a wall blocks only the right part of the sprite', () => {
      const grid = [
        [{ type: 'empty' }, { type: 'empty' }],
        [{ type: 'empty' }, { type: 'wall' }],
      ];
      const entityA = {
        x: 20,
        y: 0,
        speed: 0.1,
      };
      const dt = 100;
      const direction = 'down';
      moveEntity(entityA, dt, direction, grid);
      expect(entityA.y).toBe(0);
    });

    it('blocks left movement when a wall blocks only the lower part of the sprite', () => {
      const grid = [
        [{ type: 'empty' }, { type: 'empty' }],
        [{ type: 'wall' }, { type: 'empty' }],
      ];
      const entityA = {
        x: 40,
        y: 20,
        speed: 0.1,
      };
      const dt = 100;
      const direction = 'left';
      moveEntity(entityA, dt, direction, grid);
      expect(entityA.x).toBe(40);
    });

    it('blocks upward movement when a wall blocks only the right part of the sprite', () => {
      const grid = [
        [{ type: 'empty' }, { type: 'wall' }],
        [{ type: 'empty' }, { type: 'empty' }],
      ];
      const entityA = {
        x: 20,
        y: 40,
        speed: 0.1,
      };
      const dt = 100;
      const direction = 'up';
      moveEntity(entityA, dt, direction, grid);
      expect(entityA.y).toBe(40);
    });
    it('automatically aligns the player when turning right near a corridor', () => {
      const grid = [
        [{ type: 'empty' }, { type: 'empty' }],
        [{ type: 'empty' }, { type: 'wall' }],
      ];
      const entityA = {
        x: 0,
        y: 2,
        speed: 0.1,
      };
      const dt = 100;
      const direction = 'right';
      moveEntity(entityA, dt, direction, grid);
      expect(entityA.x).toBe(10);
      expect(entityA.y).toBe(0);
    });
    it('automatically aligns the player when turning left near a corridor', () => {
      const grid = [
        [{ type: 'empty' }, { type: 'empty' }],
        [{ type: 'wall' }, { type: 'empty' }],
      ];
      const entityA = {
        x: 20,
        y: 2,
        speed: 0.1,
      };
      const dt = 100;
      const direction = 'left';
      moveEntity(entityA, dt, direction, grid);
      expect(entityA.x).toBe(10);
      expect(entityA.y).toBe(0);
    });
    it('automatically aligns the player when turning down near a corridor', () => {
      const grid = [
        [{ type: 'empty' }, { type: 'empty' }],
        [{ type: 'empty' }, { type: 'wall' }],
      ];
      const entityA = {
        x: 2,
        y: 0,
        speed: 0.1,
      };
      const dt = 100;
      const direction = 'down';
      moveEntity(entityA, dt, direction, grid);
      expect(entityA.x).toBe(0);
      expect(entityA.y).toBe(10);
    });
    it('automatically aligns the player when turning up near a corner', () => {
      const grid = [
        [{ type: 'empty' }, { type: 'wall' }],
        [{ type: 'empty' }, { type: 'empty' }],
      ];
      const entityA = {
        x: 2,
        y: 20,
        speed: 0.1,
      };
      const dt = 100;
      const direction = 'up';
      moveEntity(entityA, dt, direction, grid);
      expect(entityA.x).toBe(0);
      expect(entityA.y).toBe(10);
    });
  });

  describe('grid coordinate synchronization', () => {
    it('updates entity.col when moving right into the next tile', () => {
      const grid = [[{ type: 'empty' }, { type: 'empty' }, { type: 'empty' }]];
      const entity = {
        x: 10,
        y: 0,
        speed: 0.1,
        row: 0,
        col: 0,
      };
      const dt = 100;
      const direction = 'right';
      moveEntity(entity, dt, direction, grid);
      expect(entity.col).toBe(1);
    });

    it('updates entity.row when moving down into the next tile', () => {
      const grid = [[{ type: 'empty' }], [{ type: 'empty' }], [{ type: 'empty' }]];
      const entity = {
        x: 0,
        y: 10,
        speed: 0.1,
        row: 0,
        col: 0,
      };
      const dt = 100;
      const direction = 'down';
      moveEntity(entity, dt, direction, grid);
      expect(entity.row).toBe(1);
    });

    it('updates entity.col when moving left into the previous tile', () => {
      const grid = [[{ type: 'empty' }, { type: 'empty' }, { type: 'empty' }]];
      const entity = {
        x: 20,
        y: 0,
        speed: 0.1,
        row: 0,
        col: 1,
      };
      const dt = 100;
      const direction = 'left';
      moveEntity(entity, dt, direction, grid);
      expect(entity.col).toBe(0);
    });

    it('updates entity.row when moving up into the previous tile', () => {
      const grid = [[{ type: 'empty' }], [{ type: 'empty' }], [{ type: 'empty' }]];
      const entity = {
        x: 0,
        y: 20,
        speed: 0.1,
        row: 1,
        col: 0,
      };
      const dt = 100;
      const direction = 'up';
      moveEntity(entity, dt, direction, grid);
      expect(entity.row).toBe(0);
    });

    it('uses the sprite centre to update entity.row and entity.col', () => {
      const grid = [
        [{ type: 'empty' }, { type: 'empty' }, { type: 'empty' }],
        [{ type: 'empty' }, { type: 'empty' }, { type: 'empty' }],
        [{ type: 'empty' }, { type: 'empty' }, { type: 'empty' }],
      ];
      const entity = {
        x: 30,
        y: 30,
        speed: 0.1,
        row: 0,
        col: 0,
      };
      const dt = 0;
      const direction = 'right';
      moveEntity(entity, dt, direction, grid);
      expect(entity.col).toBe(1);
      expect(entity.row).toBe(1);
    });

    it('updates entity.row and entity.col from the final position when a wall blocks movement', () => {
      const grid = [[{ type: 'empty' }, { type: 'empty' }, { type: 'wall' }]];
      const entity = {
        x: 30,
        y: 0,
        speed: 0.3,
        row: 0,
        col: 1,
      };
      const dt = 100;
      const direction = 'right';
      moveEntity(entity, dt, direction, grid);
      expect(entity.col).toBe(1);
      expect(entity.row).toBe(0);
    });
  });
});

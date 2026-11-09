import { TILE_SIZE_PX } from '../constants.js';

// Only empty tiles and revealed exits are walkable.
// Out-of-bounds and unknown tile types are treated as blocked.
export function isWalkable(grid, row, col) {
  if (row < 0 || col < 0 || row >= grid.length || col >= grid[row].length) {
    return false;
  }
  if (grid[row][col].type === 'empty') {
    return true;
  }
  if (grid[row][col].type === 'exit') {
    return true;
  }
  if (grid[row][col].type === 'wall') {
    return false;
  }
  if (grid[row][col].type === 'soft') {
    return false;
  }
  return false;
}

export function moveEntity(entity, dt, direction, grid) {
  // Movement depends on elapsed time, keeping speed consistent across frame rates.
  const distance = entity.speed * dt;
  const alignedY = Math.round(entity.y / TILE_SIZE_PX) * TILE_SIZE_PX;
  const alignedRow = Math.floor(alignedY / TILE_SIZE_PX);
  const differenceY = entity.y - alignedY;
  const alignedX = Math.round(entity.x / TILE_SIZE_PX) * TILE_SIZE_PX;
  const alignedCol = Math.floor(alignedX / TILE_SIZE_PX);
  const differenceX = entity.x - alignedX;
  if (direction === 'right') {
    const attemptedX = entity.x + distance;
    const attemptedRight = attemptedX + TILE_SIZE_PX;
    const col = Math.floor(attemptedRight / TILE_SIZE_PX);
    const row = Math.floor(entity.y / TILE_SIZE_PX);
    const bottom = entity.y + TILE_SIZE_PX;
    const bottomRow = Math.ceil(bottom / TILE_SIZE_PX) - 1;
    // Check both corners so an entity cannot move through a blocked tile.
    if (isWalkable(grid, row, col) && isWalkable(grid, bottomRow, col)) {
      entity.x = attemptedX;
    } else {
      if (Math.abs(differenceY) <= 10 && isWalkable(grid, alignedRow, col)) {
        entity.y = alignedY;
        entity.x = attemptedX;
      } else {
        const pixel = col * TILE_SIZE_PX;
        entity.x = pixel - TILE_SIZE_PX;
      }
    }
  }

  if (direction === 'left') {
    const attemptedX = entity.x - distance;
    const bottom = entity.y + TILE_SIZE_PX;
    const col = Math.floor(attemptedX / TILE_SIZE_PX);
    const row = Math.floor(entity.y / TILE_SIZE_PX);
    const bottomRow = Math.ceil(bottom / TILE_SIZE_PX) - 1;
    if (isWalkable(grid, row, col) && isWalkable(grid, bottomRow, col)) {
      entity.x = attemptedX;
    } else {
      if (Math.abs(differenceY) <= 10 && isWalkable(grid, alignedRow, col)) {
        entity.y = alignedY;
        entity.x = attemptedX;
      } else {
        entity.x = (col + 1) * TILE_SIZE_PX;
      }
    }
  }

  if (direction === 'down') {
    const attemptedY = entity.y + distance;
    const attemptedBottom = attemptedY + TILE_SIZE_PX;
    const row = Math.floor(attemptedBottom / TILE_SIZE_PX);
    const col = Math.floor(entity.x / TILE_SIZE_PX);
    const right = entity.x + TILE_SIZE_PX;
    const rightCol = Math.ceil(right / TILE_SIZE_PX) - 1;

    if (isWalkable(grid, row, col) && isWalkable(grid, row, rightCol)) {
      entity.y = attemptedY;
    } else {
      if (Math.abs(differenceX) <= 10 && isWalkable(grid, row, alignedCol)) {
        entity.x = alignedX;
        entity.y = attemptedY;
      } else {
        const pixel = row * TILE_SIZE_PX;
        entity.y = pixel - TILE_SIZE_PX;
      }
    }
  }

  if (direction === 'up') {
    const attemptedY = entity.y - distance;
    const right = entity.x + TILE_SIZE_PX;
    const rightCol = Math.ceil(right / TILE_SIZE_PX) - 1;
    const row = Math.floor(attemptedY / TILE_SIZE_PX);
    const col = Math.floor(entity.x / TILE_SIZE_PX);

    if (isWalkable(grid, row, col) && isWalkable(grid, row, rightCol)) {
      entity.y = attemptedY;
    } else {
      if (Math.abs(differenceX) <= 10 && isWalkable(grid, row, alignedCol)) {
        entity.x = alignedX;
        entity.y = attemptedY;
      } else {
        entity.y = (row + 1) * TILE_SIZE_PX;
      }
    }
  }

  // Keep grid coordinates synchronized with the entity's center,
  // so tile-based collision detection uses its current position.
  const centerX = entity.x + TILE_SIZE_PX / 2;
  entity.col = Math.floor(centerX / TILE_SIZE_PX);
  const centerY = entity.y + TILE_SIZE_PX / 2;
  entity.row = Math.floor(centerY / TILE_SIZE_PX);
}

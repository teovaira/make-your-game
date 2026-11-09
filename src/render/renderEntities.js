import { TILE_SIZE_PX } from '../constants.js';
let playerSprite = null;
const enemySprites = new Map();
const bombSprites = new Map();
const explosionSprite = new Map();
const powerUpSprites = new Map();
export function createEntities(state) {
  const playfield = document.querySelector('.playfield');

  // Reuse existing sprites to avoid creating duplicate DOM elements.
  if (!playfield.querySelector('.sprite--player')) {
    const player = document.createElement('div');
    player.classList.add('sprite', 'sprite--player');
    playfield.append(player);
    playerSprite = player;
  }

  for (const enemy of state.enemies) {
    if (enemy.alive === false) {
      continue;
    }
    if (!playfield.querySelector(`.sprite--enemy[data-entity-id='${enemy.id}']`)) {
      const enemyElement = document.createElement('div');
      enemyElement.classList.add('sprite', 'sprite--enemy');
      enemyElement.dataset.entityId = enemy.id;
      playfield.append(enemyElement);
      enemySprites.set(enemy.id, enemyElement);
    }
  }

  for (const bomb of state.bombs) {
    if (!playfield.querySelector(`.sprite--bomb[data-entity-id='${bomb.id}']`)) {
      const bombElement = document.createElement('div');
      bombElement.classList.add('sprite', 'sprite--bomb');
      bombElement.dataset.entityId = bomb.id;
      playfield.append(bombElement);
      bombSprites.set(bomb.id, bombElement);
    }
  }

  // Remove bomb sprites that no longer exist in the game state.
  const existingBombs = playfield.querySelectorAll('.sprite--bomb');

  for (const bomb of existingBombs) {
    const bombExists = state.bombs.some((b) => b.id === bomb.dataset.entityId);
    if (!bombExists) bomb.remove();
  }

  // Each affected explosion cell needs its own sprite.
  // The explosion ID and cell index uniquely identify that sprite.
  for (const explosion of state.explosions) {
    for (let index = 0; index < explosion.cells.length; index++) {
      if (
        !playfield.querySelector(
          `.sprite--explosion[data-entity-id='${explosion.id}'][data-cell-index='${index}']`
        )
      ) {
        const explosionElement = document.createElement('div');
        explosionElement.classList.add('sprite', 'sprite--explosion');
        explosionElement.dataset.entityId = explosion.id;
        explosionElement.dataset.cellIndex = index;
        playfield.append(explosionElement);
        explosionSprite.set(`${explosion.id}-${index}`, explosionElement);
      }
    }
  }

  // Remove explosion sprites when their explosion or cell is no longer active.
  const existingExplosions = playfield.querySelectorAll('.sprite--explosion');

  for (const explosion of existingExplosions) {
    const explosionExists = state.explosions.some(
      (stateExplosion) =>
        stateExplosion.id === explosion.dataset.entityId &&
        Number(explosion.dataset.cellIndex) < stateExplosion.cells.length
    );

    if (!explosionExists) {
      explosion.remove();
    }
  }
}
export function renderEntities(state) {
  // Scale logical game coordinates to match the CSS tile size.
  const rootStyle = window.getComputedStyle(document.documentElement);
  const tileSizeText = rootStyle.getPropertyValue('--tile-size');
  const tileSizeNumber = parseFloat(tileSizeText);
  const result = tileSizeNumber || TILE_SIZE_PX;
  const scale = result / TILE_SIZE_PX;

  playerSprite.style.transform = `translate(${state.player.x * scale}px, ${state.player.y * scale}px)`;

  for (const enemy of state.enemies) {
    const enemyElement = enemySprites.get(enemy.id);
    if (enemy.alive === false) {
      if (enemyElement) {
        enemyElement.remove();
        enemySprites.delete(enemy.id);
      }
      continue;
    }
    enemyElement.style.transform = `translate(${enemy.x * scale}px, ${enemy.y * scale}px)`;
  }

  for (const bomb of state.bombs) {
    let bombElement = bombSprites.get(bomb.id);
    if (!bombElement || !bombElement.isConnected) {
      bombElement = document.createElement('div');
      bombElement.classList.add('sprite', 'sprite--bomb');
      bombElement.dataset.entityId = bomb.id;
      document.querySelector('.playfield').append(bombElement);
      bombSprites.set(bomb.id, bombElement);
    }
    bombElement.style.transform = `translate(${bomb.col * result}px, ${bomb.row * result}px)`;
  }
  for (const [id, element] of bombSprites) {
    const exists = state.bombs.some((bomb) => id === bomb.id);
    if (!exists) {
      element.remove();
      bombSprites.delete(id);
    }
  }
  for (const explosion of state.explosions) {
    for (const [index, cell] of explosion.cells.entries()) {
      let explosionElement = explosionSprite.get(`${explosion.id}-${index}`);
      if (!explosionElement || !explosionElement.isConnected) {
        explosionElement = document.createElement('div');
        explosionElement.classList.add('sprite', 'sprite--explosion');
        explosionElement.dataset.entityId = explosion.id;
        explosionElement.dataset.cellIndex = index;
        document.querySelector('.playfield').append(explosionElement);
        explosionSprite.set(`${explosion.id}-${index}`, explosionElement);
      }
      explosionElement.style.transform = `translate(${cell.col * result}px, ${cell.row * result}px)`;
    }
  }
  for (const [id, element] of explosionSprite) {
    const exists = state.explosions.some((explosion) => element.dataset.entityId === explosion.id);
    if (!exists) {
      element.remove();
      explosionSprite.delete(id);
    }
  }
  for (const powerUp of state.powerUps ?? []) {
    let powerUpElement = powerUpSprites.get(powerUp.id);

    if (!powerUpElement || !powerUpElement.isConnected) {
      powerUpElement = document.createElement('div');
      powerUpElement.classList.add('sprite', 'sprite--power-up');
      powerUpElement.dataset.entityId = powerUp.id;
      document.querySelector('.playfield').append(powerUpElement);
      powerUpSprites.set(powerUp.id, powerUpElement);
    }

    powerUpElement.style.transform = `translate(${powerUp.col * result}px, ${powerUp.row * result}px)`;
  }

  for (const [id, element] of powerUpSprites) {
    const exists = (state.powerUps ?? []).some((powerUp) => id === powerUp.id);

    if (!exists) {
      element.remove();
      powerUpSprites.delete(id);
    }
  }
}

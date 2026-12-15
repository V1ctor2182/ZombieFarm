/**
 * Phaser Test Helpers
 *
 * Utilities for testing Phaser game interactions, character movement,
 * proximity detection, and scene transitions in integration tests.
 *
 * Per TESTING.md:
 * - Mock Phaser objects for deterministic testing
 * - Simulate player movement without actual rendering
 * - Test scene transitions and state changes
 * - Verify proximity detection logic
 *
 * @module test-utils/phaser-helpers
 */

import type { Scene } from 'phaser';

/**
 * Position in 2D space
 */
export interface Position {
  x: number;
  y: number;
}

/**
 * Mock player character for movement testing
 */
export interface MockPlayer {
  x: number;
  y: number;
  velocity: { x: number; y: number };
  scene: string;
}

/**
 * Mock interactable object (plot, zombie, building, etc.)
 */
export interface MockInteractable {
  id: string;
  type: 'plot' | 'zombie' | 'building' | 'dock' | 'raid_location';
  x: number;
  y: number;
  interactionRadius: number;
}

/**
 * Mock Phaser game instance
 */
export interface MockPhaserGame {
  scene: {
    scenes: MockScene[];
    getScene: (key: string) => MockScene | undefined;
    start: (key: string, data?: any) => void;
    stop: (key: string) => void;
  };
  player: MockPlayer;
  events: {
    on: (event: string, callback: (...args: any[]) => void) => void;
    emit: (event: string, ...args: any[]) => void;
  };
}

/**
 * Mock Phaser scene
 */
export interface MockScene {
  key: string;
  isActive: boolean;
  data?: any;
  interactables: MockInteractable[];
}

let mockGame: MockPhaserGame | null = null;

/**
 * Create a mock Phaser game instance for testing
 *
 * @returns Mock game instance with player, scenes, and event system
 *
 * @example
 * const game = mockPhaserGame();
 * expect(game.player.scene).toBe('FarmScene');
 */
export function mockPhaserGame(): MockPhaserGame {
  const scenes: MockScene[] = [
    {
      key: 'FarmScene',
      isActive: true,
      interactables: [],
    },
    {
      key: 'WorldScene',
      isActive: false,
      interactables: [],
    },
    {
      key: 'CombatScene',
      isActive: false,
      interactables: [],
    },
  ];

  const eventHandlers: { [event: string]: ((...args: any[]) => void)[] } = {};

  mockGame = {
    scene: {
      scenes,
      getScene: (key: string) => scenes.find((s) => s.key === key),
      start: (key: string, data?: any) => {
        scenes.forEach((s) => {
          s.isActive = s.key === key;
        });
        const scene = scenes.find((s) => s.key === key);
        if (scene && data) {
          scene.data = data;
        }
        // Emit scene change event
        if (mockGame) {
          mockGame.events.emit('scene:start', key, data);
        }
      },
      stop: (key: string) => {
        const scene = scenes.find((s) => s.key === key);
        if (scene) {
          scene.isActive = false;
        }
      },
    },
    player: {
      x: 0,
      y: 0,
      velocity: { x: 0, y: 0 },
      scene: 'FarmScene',
    },
    events: {
      on: (event: string, callback: (...args: any[]) => void) => {
        if (!eventHandlers[event]) {
          eventHandlers[event] = [];
        }
        eventHandlers[event].push(callback);
      },
      emit: (event: string, ...args: any[]) => {
        const handlers = eventHandlers[event];
        if (handlers) {
          handlers.forEach((handler) => handler(...args));
        }
      },
    },
  };

  return mockGame;
}

/**
 * Get the current mock game instance
 *
 * @throws Error if no mock game exists
 */
export function getMockGame(): MockPhaserGame {
  if (!mockGame) {
    throw new Error('No mock Phaser game instance. Call mockPhaserGame() first.');
  }
  return mockGame;
}

/**
 * Reset mock game state (call in afterEach)
 */
export function resetMockGame(): void {
  mockGame = null;
}

/**
 * Move player character to specific position
 *
 * @param x - Target x coordinate
 * @param y - Target y coordinate
 *
 * @example
 * movePlayerTo(100, 200);
 * expect(getMockGame().player.x).toBe(100);
 */
export function movePlayerTo(x: number, y: number): void {
  const game = getMockGame();
  game.player.x = x;
  game.player.y = y;
  game.events.emit('player:move', x, y);
}

/**
 * Move player near an interactable object (within interaction radius)
 *
 * @param interactableId - ID of target interactable
 *
 * @example
 * addInteractable('FarmScene', { id: 'plot_1', type: 'plot', x: 100, y: 100, interactionRadius: 50 });
 * movePlayerNearInteractable('plot_1');
 * expect(isPlayerNearInteractable('plot_1')).toBe(true);
 */
export function movePlayerNearInteractable(interactableId: string): void {
  const game = getMockGame();
  const activeScene = game.scene.scenes.find((s) => s.isActive);
  if (!activeScene) {
    throw new Error('No active scene');
  }

  const interactable = activeScene.interactables.find((i) => i.id === interactableId);
  if (!interactable) {
    throw new Error(`Interactable ${interactableId} not found in ${activeScene.key}`);
  }

  // Move player to interactable position minus half interaction radius
  const offsetX = interactable.interactionRadius / 2;
  movePlayerTo(interactable.x - offsetX, interactable.y);
  game.events.emit('proximity:enter', interactableId);
}

/**
 * Move player away from an interactable (outside interaction radius)
 *
 * @param interactableId - ID of interactable to move away from
 */
export function movePlayerAwayFromInteractable(interactableId: string): void {
  const game = getMockGame();
  const activeScene = game.scene.scenes.find((s) => s.isActive);
  if (!activeScene) {
    throw new Error('No active scene');
  }

  const interactable = activeScene.interactables.find((i) => i.id === interactableId);
  if (!interactable) {
    throw new Error(`Interactable ${interactableId} not found in ${activeScene.key}`);
  }

  // Move player far away
  movePlayerTo(interactable.x + interactable.interactionRadius * 2, interactable.y);
  game.events.emit('proximity:exit', interactableId);
}

/**
 * Check if player is within interaction range of an interactable
 *
 * @param interactableId - ID of interactable to check
 * @returns True if player is within interaction radius
 */
export function isPlayerNearInteractable(interactableId: string): boolean {
  const game = getMockGame();
  const activeScene = game.scene.scenes.find((s) => s.isActive);
  if (!activeScene) {
    return false;
  }

  const interactable = activeScene.interactables.find((i) => i.id === interactableId);
  if (!interactable) {
    return false;
  }

  const distance = getDistance(
    { x: game.player.x, y: game.player.y },
    { x: interactable.x, y: interactable.y }
  );

  return distance <= interactable.interactionRadius;
}

/**
 * Get nearest interactable to player position
 *
 * @returns Nearest interactable or null if none in range
 */
export function getNearestInteractable(): MockInteractable | null {
  const game = getMockGame();
  const activeScene = game.scene.scenes.find((s) => s.isActive);
  if (!activeScene || activeScene.interactables.length === 0) {
    return null;
  }

  const playerPos = { x: game.player.x, y: game.player.y };
  let nearest: MockInteractable | null = null;
  let minDistance = Infinity;

  activeScene.interactables.forEach((interactable) => {
    const distance = getDistance(playerPos, { x: interactable.x, y: interactable.y });
    if (distance <= interactable.interactionRadius && distance < minDistance) {
      minDistance = distance;
      nearest = interactable;
    }
  });

  return nearest;
}

/**
 * Add interactable to a scene
 *
 * @param sceneKey - Scene to add to
 * @param interactable - Interactable object
 */
export function addInteractable(sceneKey: string, interactable: MockInteractable): void {
  const game = getMockGame();
  const scene = game.scene.getScene(sceneKey);
  if (!scene) {
    throw new Error(`Scene ${sceneKey} not found`);
  }
  scene.interactables.push(interactable);
}

/**
 * Remove interactable from scene
 *
 * @param sceneKey - Scene to remove from
 * @param interactableId - ID of interactable to remove
 */
export function removeInteractable(sceneKey: string, interactableId: string): void {
  const game = getMockGame();
  const scene = game.scene.getScene(sceneKey);
  if (!scene) {
    throw new Error(`Scene ${sceneKey} not found`);
  }
  scene.interactables = scene.interactables.filter((i) => i.id !== interactableId);
}

/**
 * Simulate keyboard key press
 *
 * @param key - Key code (e.g., 'e', 'w', 'a', 's', 'd', 'Escape')
 *
 * @example
 * simulateKeyPress('e'); // Press E to interact
 * simulateKeyPress('Escape'); // Press Escape to close modal
 */
export function simulateKeyPress(key: string): void {
  const game = getMockGame();
  game.events.emit('keypress', key);
}

/**
 * Simulate WASD movement
 *
 * @param direction - 'w' | 'a' | 's' | 'd' or combinations like 'wa' for diagonal
 * @param duration - Duration in ms (optional, for velocity calculation)
 *
 * @example
 * simulateWASDMovement('w'); // Move up
 * simulateWASDMovement('wa'); // Move up-left diagonally
 */
export function simulateWASDMovement(direction: string, duration = 100): void {
  const game = getMockGame();
  const speed = 200; // pixels per second
  const movement = speed * (duration / 1000);

  let dx = 0;
  let dy = 0;

  if (direction.includes('w')) dy -= movement;
  if (direction.includes('s')) dy += movement;
  if (direction.includes('a')) dx -= movement;
  if (direction.includes('d')) dx += movement;

  // Normalize diagonal movement
  if (dx !== 0 && dy !== 0) {
    const magnitude = Math.sqrt(dx * dx + dy * dy);
    dx = (dx / magnitude) * movement;
    dy = (dy / magnitude) * movement;
  }

  movePlayerTo(game.player.x + dx, game.player.y + dy);
}

/**
 * Transition to a new scene
 *
 * @param sceneKey - Target scene key
 * @param data - Optional data to pass to scene
 *
 * @example
 * await transitionToScene('CombatScene', { squad: ['z1', 'z2'] });
 */
export async function transitionToScene(sceneKey: string, data?: any): Promise<void> {
  const game = getMockGame();
  game.scene.start(sceneKey, data);
  game.player.scene = sceneKey;

  // Simulate transition delay
  await new Promise((resolve) => setTimeout(resolve, 50));
}

/**
 * Wait for scene transition to complete
 *
 * @param targetScene - Expected scene after transition
 * @param timeout - Max wait time in ms (default 1000)
 *
 * @example
 * transitionToScene('WorldScene');
 * await waitForSceneTransition('WorldScene');
 */
export async function waitForSceneTransition(targetScene: string, timeout = 1000): Promise<void> {
  const game = getMockGame();
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const activeScene = game.scene.scenes.find((s) => s.isActive);
    if (activeScene?.key === targetScene) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
  }

  throw new Error(`Scene transition to ${targetScene} timed out after ${timeout}ms`);
}

/**
 * Get current active scene
 *
 * @returns Active scene or null if none active
 */
export function getActiveScene(): MockScene | null {
  const game = getMockGame();
  return game.scene.scenes.find((s) => s.isActive) || null;
}

/**
 * Calculate distance between two points
 *
 * @param a - First position
 * @param b - Second position
 * @returns Euclidean distance
 */
export function getDistance(a: Position, b: Position): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Check if player is within farm bounds
 *
 * @param bounds - Farm boundaries { minX, maxX, minY, maxY }
 * @returns True if player is within bounds
 */
export function isPlayerInBounds(bounds: {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}): boolean {
  const game = getMockGame();
  const { x, y } = game.player;
  return x >= bounds.minX && x <= bounds.maxX && y >= bounds.minY && y <= bounds.maxY;
}

/**
 * Simulate camera following player
 * (Mock - just returns expected camera position)
 *
 * @returns Expected camera center position
 */
export function getCameraPosition(): Position {
  const game = getMockGame();
  return { x: game.player.x, y: game.player.y };
}

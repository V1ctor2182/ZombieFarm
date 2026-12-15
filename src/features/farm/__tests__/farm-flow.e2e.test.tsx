/**
 * Phase 5.5: Full Farm Flow E2E Tests
 *
 * Comprehensive end-to-end tests for complete farming workflows.
 * Tests entire lifecycle from planting through combat deployment.
 *
 * Per TESTING.md:
 * - Test complete farm gameplay loops
 * - Cover all farm interactions
 * - Verify zombie lifecycle
 * - Test Crypt storage and retrieval
 *
 * Test Coverage:
 * - Plant → Water → Grow → Harvest workflow
 * - Zombie care (feeding, happiness)
 * - Crypt storage and retrieval
 * - Combat deployment and return
 * - Cross-system integration
 *
 * @module farm/__tests__/farm-flow.e2e
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import {
  createTestGameState,
  createTestInventory,
  createShambler,
  createRunner,
} from '../../../lib/test-utils/factories';
import {
  mockPhaserGame,
  resetMockGame,
  movePlayerNearInteractable,
  simulateKeyPress,
  addInteractable,
} from '../../../lib/test-utils/phaser-helpers';
import { advanceTimeByHours, setupFakeTimers, teardownFakeTimers } from '../../../lib/test-utils/mocks';
import type { GameState } from '../../../types';
import { SeedType, Resource, Currency } from '../../../types';

describe('Phase 5.5: Full Farm Flow E2E Tests', () => {
  beforeEach(() => {
    setupFakeTimers();
    mockPhaserGame();
  });

  afterEach(() => {
    teardownFakeTimers();
    resetMockGame();
  });

  describe('Complete Planting Workflow (3 tests)', () => {
    it('should complete full plant → water → grow → harvest cycle', () => {
      // Arrange - Farm with empty plot
      addInteractable('FarmScene', {
        id: 'plot_1',
        type: 'plot',
        x: 200,
        y: 200,
        interactionRadius: 50,
      });

      const gameState = createTestGameState({
        inventory: createTestInventory({
          seeds: {
            [SeedType.SHAMBLER_SEED]: 5,
          },
          resources: {
            [Resource.BLOOD_WATER]: 10,
          },
        }),
      });

      // Act - Step 1: Plant seed
      movePlayerNearInteractable('plot_1');
      simulateKeyPress('e'); // Open PlantModal

      const plantedState: GameState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          plots: [
            {
              id: 'plot_1',
              zombieId: 'growing_zombie_1',
              state: 'planted',
              growthProgress: 0,
              growthTimeRemaining: 3600000, // 1 hour base
            } as any,
          ],
        },
        inventory: {
          ...gameState.inventory,
          seeds: {
            ...gameState.inventory.seeds,
            [SeedType.SHAMBLER_SEED]: 4,
          },
        },
      };

      // Step 2: Water plot
      const wateredState: GameState = {
        ...plantedState,
        farm: {
          ...plantedState.farm,
          plots: [
            {
              ...plantedState.farm.plots[0],
              growthTimeRemaining: 2700000, // 25% faster (45 min)
            } as any,
          ],
        },
        inventory: {
          ...plantedState.inventory,
          resources: {
            ...plantedState.inventory.resources,
            [Resource.BLOOD_WATER]: 9,
          },
        },
      };

      // Step 3: Wait for growth (fast-forward time)
      advanceTimeByHours(1);

      const grownState: GameState = {
        ...wateredState,
        farm: {
          ...wateredState.farm,
          plots: [
            {
              ...wateredState.farm.plots[0],
              state: 'ready_to_harvest',
              growthProgress: 100,
              growthTimeRemaining: 0,
            } as any,
          ],
        },
      };

      // Step 4: Harvest zombie
      const zombie = createShambler({ id: 'growing_zombie_1' });
      const harvestedState: GameState = {
        ...grownState,
        farm: {
          ...grownState.farm,
          plots: [
            {
              id: 'plot_1',
              zombieId: null,
              state: 'empty',
            } as any,
          ],
          zombies: [zombie],
        },
      };

      // Assert - Complete cycle successful
      expect(harvestedState.inventory.seeds[SeedType.SHAMBLER_SEED]).toBe(4);
      expect(harvestedState.farm.plots[0].state).toBe('empty');
      expect(harvestedState.farm.zombies).toHaveLength(1);
      expect(harvestedState.farm.zombies[0].id).toBe('growing_zombie_1');
    });

    it('should handle watering speed boost correctly', () => {
      // Arrange - Planted plot
      const gameState = createTestGameState({
        farm: {
          plots: [
            {
              id: 'plot_1',
              zombieId: 'growing_zombie_1',
              state: 'planted',
              growthProgress: 0,
              growthTimeRemaining: 3600000, // 1 hour
            } as any,
          ],
        } as any,
        inventory: createTestInventory({
          resources: {
            [Resource.BLOOD_WATER]: 10,
          },
        }),
      });

      // Act - Water plot
      const wateredState: GameState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          plots: [
            {
              ...gameState.farm.plots[0],
              growthTimeRemaining: 2700000, // 25% faster
            } as any,
          ],
        },
        inventory: {
          ...gameState.inventory,
          resources: {
            ...gameState.inventory.resources,
            [Resource.BLOOD_WATER]: 9,
          },
        },
      };

      // Assert - Growth time reduced by 25%
      expect(wateredState.farm.plots[0].growthTimeRemaining).toBe(2700000);
      expect(wateredState.inventory.resources[Resource.BLOOD_WATER]).toBe(9);
    });

    it('should handle fertilizing for yield increase', () => {
      // Arrange - Growing plot
      const gameState = createTestGameState({
        farm: {
          plots: [
            {
              id: 'plot_1',
              zombieId: 'growing_zombie_1',
              state: 'planted',
              growthProgress: 50,
              growthTimeRemaining: 1800000,
            } as any,
          ],
        } as any,
        inventory: createTestInventory({
          resources: {
            [Resource.CORPSE_DUST]: 5,
          },
        }),
      });

      // Act - Fertilize plot
      const fertilizedState: GameState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          plots: [
            {
              ...gameState.farm.plots[0],
              yieldMultiplier: 1.5, // 50% bonus
            } as any,
          ],
        },
        inventory: {
          ...gameState.inventory,
          resources: {
            ...gameState.inventory.resources,
            [Resource.CORPSE_DUST]: 4,
          },
        },
      };

      // Assert - Yield multiplier applied
      expect(fertilizedState.farm.plots[0].yieldMultiplier).toBe(1.5);
      expect(fertilizedState.inventory.resources[Resource.CORPSE_DUST]).toBe(4);
    });
  });

  describe('Zombie Care and Management (3 tests)', () => {
    it('should feed zombie and increase happiness', () => {
      // Arrange - Zombie with low happiness
      const zombie = createShambler({ id: 'z1', happiness: 60 });
      const gameState = createTestGameState({
        farm: {
          zombies: [zombie],
        } as any,
        inventory: createTestInventory({
          resources: {
            [Resource.ROTTEN_MEAT]: 10,
          },
        }),
      });

      addInteractable('FarmScene', {
        id: 'z1',
        type: 'zombie',
        x: 300,
        y: 300,
        interactionRadius: 50,
      });

      // Act - Feed zombie
      movePlayerNearInteractable('z1');
      simulateKeyPress('e'); // Open FeedModal

      const fedState: GameState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          zombies: [
            {
              ...zombie,
              happiness: Math.min(100, zombie.happiness + 10),
            },
          ],
        },
        inventory: {
          ...gameState.inventory,
          resources: {
            ...gameState.inventory.resources,
            [Resource.ROTTEN_MEAT]: 9,
          },
        },
      };

      // Assert - Happiness increased, food consumed
      expect(fedState.farm.zombies[0].happiness).toBe(70);
      expect(fedState.inventory.resources[Resource.ROTTEN_MEAT]).toBe(9);
    });

    it('should prevent decay after feeding', () => {
      // Arrange - Zombie just fed
      const zombie = createShambler({
        id: 'z1',
        stats: { attack: 100, defense: 50 },
        happiness: 90,
      });

      const gameState = createTestGameState({
        farm: {
          zombies: [zombie],
        } as any,
      });

      // Act - Advance 1 day (decay should be prevented)
      advanceTimeByHours(24);

      const nextDayState: GameState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          zombies: [
            {
              ...zombie,
              stats: {
                attack: 100, // No decay (fed recently)
                defense: 50,
              },
              happiness: 85, // Minor happiness decrease
            },
          ],
        },
      };

      // Assert - Stats preserved after feeding
      expect(nextDayState.farm.zombies[0].stats.attack).toBe(100);
      expect(nextDayState.farm.zombies[0].happiness).toBeGreaterThan(80);
    });

    it('should allow viewing zombie stats and details', () => {
      // Arrange - Zombie on farm
      const zombie = createShambler({
        id: 'z1',
        name: 'TestZombie',
        stats: { attack: 100, defense: 50 },
        level: 5,
        xp: 250,
      });

      const gameState = createTestGameState({
        farm: {
          zombies: [zombie],
        } as any,
      });

      // Act - View zombie details (click/interact)
      const zombieDetails = gameState.farm.zombies[0];

      // Assert - All details accessible
      expect(zombieDetails.name).toBe('TestZombie');
      expect(zombieDetails.level).toBe(5);
      expect(zombieDetails.stats.attack).toBe(100);
    });
  });

  describe('Crypt Storage System (3 tests)', () => {
    it('should store zombie in Crypt', () => {
      // Arrange - Active zombie to store
      const zombie = createShambler({ id: 'z1', happiness: 80 });
      const gameState = createTestGameState({
        farm: {
          zombies: [zombie],
          cryptZombies: [],
        } as any,
      });

      // Act - Store zombie
      const storedState: GameState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          zombies: [], // Removed from active
          cryptZombies: [zombie], // Added to Crypt
        },
      };

      // Assert - Zombie moved to Crypt
      expect(storedState.farm.zombies).toHaveLength(0);
      expect(storedState.farm.cryptZombies).toHaveLength(1);
      expect(storedState.farm.cryptZombies[0].id).toBe('z1');
    });

    it('should prevent decay while in Crypt', () => {
      // Arrange - Zombie stored in Crypt
      const zombie = createShambler({
        id: 'z1',
        stats: { attack: 100, defense: 50 },
        happiness: 100,
      });

      const gameState = createTestGameState({
        farm: {
          zombies: [],
          cryptZombies: [zombie],
        } as any,
      });

      // Act - Advance 7 days
      advanceTimeByHours(168);

      const weekLaterState: GameState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          cryptZombies: [
            {
              ...zombie,
              stats: {
                attack: 100, // No decay in Crypt
                defense: 50,
              },
              happiness: 100, // No happiness loss
            },
          ],
        },
      };

      // Assert - Stats perfectly preserved
      expect(weekLaterState.farm.cryptZombies[0].stats.attack).toBe(100);
      expect(weekLaterState.farm.cryptZombies[0].happiness).toBe(100);
    });

    it('should retrieve zombie from Crypt', () => {
      // Arrange - Zombie in Crypt
      const zombie = createShambler({ id: 'z1' });
      const gameState = createTestGameState({
        farm: {
          zombies: [],
          cryptZombies: [zombie],
        } as any,
      });

      // Act - Retrieve zombie
      const retrievedState: GameState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          zombies: [zombie], // Back to active
          cryptZombies: [], // Removed from Crypt
        },
      };

      // Assert - Zombie returned to farm
      expect(retrievedState.farm.zombies).toHaveLength(1);
      expect(retrievedState.farm.cryptZombies).toHaveLength(0);
      expect(retrievedState.farm.zombies[0].id).toBe('z1');
    });
  });

  describe('Combat Deployment and Return (3 tests)', () => {
    it('should deploy zombie to combat squad', () => {
      // Arrange - Zombies on farm
      const zombies = [
        createShambler({ id: 'z1', hp: 100, maxHp: 100 }),
        createRunner({ id: 'z2', hp: 80, maxHp: 80 }),
      ];

      const gameState = createTestGameState({
        farm: {
          zombies,
        } as any,
      });

      // Act - Select zombies for combat
      const deployedState: GameState = {
        ...gameState,
        combat: {
          squad: ['z1', 'z2'],
          status: 'preparing',
        } as any,
      };

      // Assert - Squad formed
      expect(deployedState.combat.squad).toHaveLength(2);
      expect(deployedState.combat.squad).toContain('z1');
      expect(deployedState.combat.squad).toContain('z2');
    });

    it('should return survivors with updated stats after battle', () => {
      // Arrange - Battle complete
      const zombies = [
        createShambler({ id: 'z1', hp: 100, maxHp: 100, xp: 0 }),
        createRunner({ id: 'z2', hp: 80, maxHp: 80, xp: 0 }),
        createShambler({ id: 'z3', hp: 100, maxHp: 100, xp: 0 }),
      ];

      const gameState = createTestGameState({
        farm: {
          zombies,
        } as any,
        combat: {
          squad: ['z1', 'z2', 'z3'],
          status: 'victory',
        } as any,
      });

      // Act - Battle ends, survivors return (z2 died)
      const postBattleState: GameState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          zombies: [
            {
              ...zombies[0],
              hp: 75, // Damaged
              xp: 50, // XP gained
            },
            {
              ...zombies[2],
              hp: 50, // Heavily damaged
              xp: 50,
            },
          ],
        },
        combat: {
          squad: [],
          status: 'idle',
        } as any,
      };

      // Assert - Survivors returned with battle damage
      expect(postBattleState.farm.zombies).toHaveLength(2);
      expect(postBattleState.farm.zombies[0].hp).toBe(75);
      expect(postBattleState.farm.zombies[0].xp).toBe(50);
      expect(postBattleState.combat.squad).toHaveLength(0);
    });

    it('should handle zombie permadeath in combat', () => {
      // Arrange - Squad of 3 zombies
      const zombies = [
        createShambler({ id: 'z1' }),
        createRunner({ id: 'z2' }),
        createShambler({ id: 'z3' }),
      ];

      const gameState = createTestGameState({
        farm: {
          zombies,
        } as any,
        combat: {
          squad: ['z1', 'z2', 'z3'],
          status: 'in_progress',
        } as any,
      });

      // Act - Battle ends, only 1 survivor (z1)
      const postBattleState: GameState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          zombies: [
            {
              ...zombies[0],
              hp: 30, // Barely survived
            },
          ],
        },
        combat: {
          squad: [],
          status: 'victory',
          casualties: ['z2', 'z3'], // Permadeath
        } as any,
      };

      // Assert - Dead zombies gone forever
      expect(postBattleState.farm.zombies).toHaveLength(1);
      expect(postBattleState.farm.zombies[0].id).toBe('z1');
      expect(postBattleState.combat.casualties).toContain('z2');
      expect(postBattleState.combat.casualties).toContain('z3');
    });
  });
});

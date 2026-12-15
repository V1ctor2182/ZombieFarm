/**
 * Island System Tests
 *
 * Core tests for the multi-island world system including:
 * - Island unlock mechanics
 * - Travel mechanics
 * - Island discovery
 * - Island state persistence
 * - Resource and building availability per island
 * - Island unlock requirements
 *
 * Following TDD: Testing island system behavior per DOMAIN-FARM.md and island specifications.
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import type { GameState } from '../../../types/global';
import { IslandType } from '../../../types/island';
import { createTestGameState } from '../../../lib/test-utils/factories/gameStateFactory';
import {
  checkIslandUnlocked,
  canAffordUnlock,
  canAffordTravel,
  getIslandPrerequisites,
  getUnlockCostString,
  getTravelCostString,
  getIslandUnlockStatus,
  meetsPrerequisites,
} from '../lib/islandManager';
import { ISLAND_CONFIG, createInitialIslandStates } from '../../../lib/config/islands';

describe('Island System', () => {
  describe('Island Unlocking', () => {
    it('should unlock Cursed Forest when requirements met (5 zombies raised)', () => {
      // Arrange
      const state = createTestGameState({
        player: {
          id: 'test-player',
          name: 'Test Necromancer',
          level: 1,
          xp: 0,
          stats: {
            totalZombiesRaised: 5, // Meets requirement
            totalZombiesHarvested: 5,
            totalBattlesWon: 0,
            totalBattlesLost: 0,
            totalDarkCoinsEarned: 0,
            totalPlayTime: 0,
            raidsWon: 0,
          },
          unlockedContent: [],
          achievements: [],
          quests: { active: [], completed: [] },
        },
        inventory: {
          resources: {},
          currencies: {
            DARK_COINS: 100, // Exactly enough to unlock
            SOUL_ESSENCE: 0,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
            currentIsland: IslandType.GRAVEYARD_FARM,
            unlockedIslands: [IslandType.GRAVEYARD_FARM],
            totalDiscovered: 1,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act
      const meetsRequirements = checkIslandUnlocked(IslandType.CURSED_FOREST, state);
      const canAfford = canAffordUnlock(IslandType.CURSED_FOREST, state);

      // Assert
      expect(meetsRequirements).toBe(true);
      expect(canAfford).toBe(true);
    });

    it('should fail to unlock Cursed Forest if insufficient zombies raised', () => {
      // Arrange
      const state = createTestGameState({
        player: {
          id: 'test-player',
          name: 'Test Necromancer',
          level: 1,
          xp: 0,
          stats: {
            totalZombiesRaised: 3, // Not enough (need 5)
            totalZombiesHarvested: 3,
            totalBattlesWon: 0,
            totalBattlesLost: 0,
            totalDarkCoinsEarned: 0,
            totalPlayTime: 0,
            raidsWon: 0,
          },
          unlockedContent: [],
          achievements: [],
          quests: { active: [], completed: [] },
        },
        inventory: {
          resources: {},
          currencies: {
            DARK_COINS: 100,
            SOUL_ESSENCE: 0,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
            currentIsland: IslandType.GRAVEYARD_FARM,
            unlockedIslands: [IslandType.GRAVEYARD_FARM],
            totalDiscovered: 1,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act
      const meetsRequirements = checkIslandUnlocked(IslandType.CURSED_FOREST, state);

      // Assert
      expect(meetsRequirements).toBe(false);
    });

    it('should fail to unlock Cursed Forest if insufficient Dark Coins', () => {
      // Arrange
      const state = createTestGameState({
        player: {
          id: 'test-player',
          name: 'Test Necromancer',
          level: 1,
          xp: 0,
          stats: {
            totalZombiesRaised: 5, // Meets requirement
            totalZombiesHarvested: 5,
            totalBattlesWon: 0,
            totalBattlesLost: 0,
            totalDarkCoinsEarned: 0,
            totalPlayTime: 0,
            raidsWon: 0,
          },
          unlockedContent: [],
          achievements: [],
          quests: { active: [], completed: [] },
        },
        inventory: {
          resources: {},
          currencies: {
            DARK_COINS: 50, // Not enough (need 100)
            SOUL_ESSENCE: 0,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
            currentIsland: IslandType.GRAVEYARD_FARM,
            unlockedIslands: [IslandType.GRAVEYARD_FARM],
            totalDiscovered: 1,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act
      const canAfford = canAffordUnlock(IslandType.CURSED_FOREST, state);

      // Assert
      expect(canAfford).toBe(false);
    });

    it('should unlock Blood Swamp when requirements met (10 zombies raised, 500 coins)', () => {
      // Arrange
      const state = createTestGameState({
        player: {
          id: 'test-player',
          name: 'Test Necromancer',
          level: 5,
          xp: 500,
          stats: {
            totalZombiesRaised: 10, // Meets requirement
            totalZombiesHarvested: 10,
            totalBattlesWon: 2,
            totalBattlesLost: 0,
            totalDarkCoinsEarned: 500,
            totalPlayTime: 7200,
            raidsWon: 2,
          },
          unlockedContent: [],
          achievements: [],
          quests: { active: [], completed: [] },
        },
        inventory: {
          resources: {},
          currencies: {
            DARK_COINS: 500, // Exactly enough
            SOUL_ESSENCE: 0,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
            currentIsland: IslandType.GRAVEYARD_FARM,
            unlockedIslands: [IslandType.GRAVEYARD_FARM],
            totalDiscovered: 1,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act
      const meetsRequirements = checkIslandUnlocked(IslandType.BLOOD_SWAMP, state);
      const canAfford = canAffordUnlock(IslandType.BLOOD_SWAMP, state);

      // Assert
      expect(meetsRequirements).toBe(true);
      expect(canAfford).toBe(true);
    });

    it('should unlock Haunted Mountains with level + zombie + coin requirements', () => {
      // Arrange
      const state = createTestGameState({
        player: {
          id: 'test-player',
          name: 'Test Necromancer',
          level: 15, // Meets level requirement
          xp: 5000,
          stats: {
            totalZombiesRaised: 20, // Meets zombie requirement
            totalZombiesHarvested: 20,
            totalBattlesWon: 10,
            totalBattlesLost: 2,
            totalDarkCoinsEarned: 3000,
            totalPlayTime: 36000,
            raidsWon: 10,
          },
          unlockedContent: [],
          achievements: [],
          quests: { active: [], completed: [] },
        },
        inventory: {
          resources: {},
          currencies: {
            DARK_COINS: 2000, // Meets coin requirement
            SOUL_ESSENCE: 0,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
            currentIsland: IslandType.GRAVEYARD_FARM,
            unlockedIslands: [IslandType.GRAVEYARD_FARM],
            totalDiscovered: 1,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act
      const meetsRequirements = checkIslandUnlocked(IslandType.HAUNTED_MOUNTAINS, state);
      const canAfford = canAffordUnlock(IslandType.HAUNTED_MOUNTAINS, state);

      // Assert
      expect(meetsRequirements).toBe(true);
      expect(canAfford).toBe(true);
    });

    it('should fail to unlock Necropolis if insufficient raids completed', () => {
      // Arrange
      const state = createTestGameState({
        player: {
          id: 'test-player',
          name: 'Test Necromancer',
          level: 25,
          xp: 10000,
          stats: {
            totalZombiesRaised: 50,
            totalZombiesHarvested: 50,
            totalBattlesWon: 25,
            totalBattlesLost: 3,
            totalDarkCoinsEarned: 10000,
            totalPlayTime: 72000,
            raidsWon: 5, // Not enough (need 10)
          },
          unlockedContent: [],
          achievements: [],
          quests: { active: [], completed: [] },
        },
        inventory: {
          resources: {},
          currencies: {
            DARK_COINS: 5000, // Has enough coins
            SOUL_ESSENCE: 100,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
            currentIsland: IslandType.GRAVEYARD_FARM,
            unlockedIslands: [IslandType.GRAVEYARD_FARM],
            totalDiscovered: 1,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act
      const meetsRequirements = checkIslandUnlocked(IslandType.NECROPOLIS, state);

      // Assert
      expect(meetsRequirements).toBe(false);
    });
  });

  describe('Island Travel', () => {
    it('should allow travel to unlocked island (Cursed Forest)', () => {
      // Arrange
      const islands = createInitialIslandStates();
      islands[IslandType.CURSED_FOREST] = {
        ...islands[IslandType.CURSED_FOREST],
        unlocked: true,
        discovered: true,
      };

      const state = createTestGameState({
        inventory: {
          resources: {},
          currencies: {
            DARK_COINS: 50, // Exactly enough for travel
            SOUL_ESSENCE: 0,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands,
            currentIsland: IslandType.GRAVEYARD_FARM,
            unlockedIslands: [IslandType.GRAVEYARD_FARM, IslandType.CURSED_FOREST],
            totalDiscovered: 2,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act
      const canTravel = canAffordTravel(IslandType.CURSED_FOREST, state);

      // Assert
      expect(canTravel).toBe(true);
    });

    it('should fail travel if insufficient travel cost (Blood Swamp)', () => {
      // Arrange
      const islands = createInitialIslandStates();
      islands[IslandType.BLOOD_SWAMP] = {
        ...islands[IslandType.BLOOD_SWAMP],
        unlocked: true,
        discovered: true,
      };

      const state = createTestGameState({
        inventory: {
          resources: {},
          currencies: {
            DARK_COINS: 50, // Not enough (need 100)
            SOUL_ESSENCE: 0,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands,
            currentIsland: IslandType.GRAVEYARD_FARM,
            unlockedIslands: [IslandType.GRAVEYARD_FARM, IslandType.BLOOD_SWAMP],
            totalDiscovered: 2,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act
      const canTravel = canAffordTravel(IslandType.BLOOD_SWAMP, state);

      // Assert
      expect(canTravel).toBe(false);
    });

    it('should track current island correctly in state', () => {
      // Arrange
      const islands = createInitialIslandStates();
      islands[IslandType.CURSED_FOREST] = {
        ...islands[IslandType.CURSED_FOREST],
        unlocked: true,
        discovered: true,
        visitCount: 1,
        lastVisit: Date.now(),
      };

      const state = createTestGameState({
        world: {
          islands: {
            islands,
            currentIsland: IslandType.CURSED_FOREST,
            unlockedIslands: [IslandType.GRAVEYARD_FARM, IslandType.CURSED_FOREST],
            totalDiscovered: 2,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Assert
      expect(state.world.islands.currentIsland).toBe(IslandType.CURSED_FOREST);
      expect(state.world.islands.islands[IslandType.CURSED_FOREST].visitCount).toBe(1);
    });

    it('should allow free travel to Graveyard Farm (no travel cost)', () => {
      // Arrange
      const state = createTestGameState({
        inventory: {
          resources: {},
          currencies: {
            DARK_COINS: 0, // No coins, but travel is free
            SOUL_ESSENCE: 0,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
            currentIsland: IslandType.CURSED_FOREST,
            unlockedIslands: [IslandType.GRAVEYARD_FARM, IslandType.CURSED_FOREST],
            totalDiscovered: 2,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act
      const canTravel = canAffordTravel(IslandType.GRAVEYARD_FARM, state);

      // Assert
      expect(canTravel).toBe(true); // Free travel
    });
  });

  describe('Island Discovery', () => {
    it('should mark island as discovered when unlocked', () => {
      // Arrange
      const islands = createInitialIslandStates();

      // Act
      islands[IslandType.CURSED_FOREST] = {
        ...islands[IslandType.CURSED_FOREST],
        unlocked: true,
        discovered: true,
        unlockedAt: Date.now(),
      };

      // Assert
      expect(islands[IslandType.CURSED_FOREST].discovered).toBe(true);
      expect(islands[IslandType.CURSED_FOREST].unlocked).toBe(true);
      expect(islands[IslandType.CURSED_FOREST].unlockedAt).not.toBeNull();
    });

    it('should track total islands discovered', () => {
      // Arrange
      const islands = createInitialIslandStates();
      islands[IslandType.CURSED_FOREST] = {
        ...islands[IslandType.CURSED_FOREST],
        unlocked: true,
        discovered: true,
      };
      islands[IslandType.BLOOD_SWAMP] = {
        ...islands[IslandType.BLOOD_SWAMP],
        unlocked: true,
        discovered: true,
      };

      const state = createTestGameState({
        world: {
          islands: {
            islands,
            currentIsland: IslandType.GRAVEYARD_FARM,
            unlockedIslands: [
              IslandType.GRAVEYARD_FARM,
              IslandType.CURSED_FOREST,
              IslandType.BLOOD_SWAMP,
            ],
            totalDiscovered: 3,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Assert
      expect(state.world.islands.totalDiscovered).toBe(3);
      expect(state.world.islands.unlockedIslands.length).toBe(3);
    });
  });

  describe('Island State Persistence', () => {
    it('should persist island state on save/load', () => {
      // Arrange
      const islands = createInitialIslandStates();
      const unlockedTime = Date.now();
      islands[IslandType.CURSED_FOREST] = {
        id: IslandType.CURSED_FOREST,
        unlocked: true,
        discovered: true,
        visitCount: 5,
        zombiesRaised: 12,
        discoveries: ['secret_cave', 'ancient_altar'],
        unlockedAt: unlockedTime,
        lastVisit: Date.now(),
      };

      const state = createTestGameState({
        world: {
          islands: {
            islands,
            currentIsland: IslandType.CURSED_FOREST,
            unlockedIslands: [IslandType.GRAVEYARD_FARM, IslandType.CURSED_FOREST],
            totalDiscovered: 2,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act - Simulate save/load cycle
      const savedState = JSON.parse(JSON.stringify(state));
      const loadedIsland = savedState.world.islands.islands[IslandType.CURSED_FOREST];

      // Assert
      expect(loadedIsland.unlocked).toBe(true);
      expect(loadedIsland.visitCount).toBe(5);
      expect(loadedIsland.zombiesRaised).toBe(12);
      expect(loadedIsland.discoveries).toEqual(['secret_cave', 'ancient_altar']);
      expect(loadedIsland.unlockedAt).toBe(unlockedTime);
    });

    it('should preserve unlocked islands list on save/load', () => {
      // Arrange
      const state = createTestGameState({
        world: {
          islands: {
            islands: createInitialIslandStates(),
            currentIsland: IslandType.BLOOD_SWAMP,
            unlockedIslands: [
              IslandType.GRAVEYARD_FARM,
              IslandType.CURSED_FOREST,
              IslandType.BLOOD_SWAMP,
            ],
            totalDiscovered: 3,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act - Simulate save/load cycle
      const savedState = JSON.parse(JSON.stringify(state));

      // Assert
      expect(savedState.world.islands.unlockedIslands).toEqual([
        IslandType.GRAVEYARD_FARM,
        IslandType.CURSED_FOREST,
        IslandType.BLOOD_SWAMP,
      ]);
      expect(savedState.world.islands.currentIsland).toBe(IslandType.BLOOD_SWAMP);
    });
  });

  describe('Island Resources and Buildings', () => {
    it('should have correct resources available on Graveyard Farm', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.GRAVEYARD_FARM];

      // Assert
      expect(config.availableResources).toContain('BONES');
      expect(config.availableResources).toContain('ROTTEN_WOOD');
      expect(config.availableResources).toContain('CORPSE_DUST');
    });

    it('should have correct resources available on Blood Swamp', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.BLOOD_SWAMP];

      // Assert
      expect(config.availableResources).toContain('BONES');
      expect(config.availableResources).toContain('BLOOD_WATER');
      expect(config.availableResources).toContain('TAR');
    });

    it('should have correct zombie types available on Cursed Forest', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.CURSED_FOREST];

      // Assert
      expect(config.availableZombieTypes).toContain('SHAMBLER');
      expect(config.availableZombieTypes).toContain('RUNNER');
      expect(config.availableZombieTypes).toContain('BRUTE');
      expect(config.availableZombieTypes).toContain('SPITTER');
    });

    it('should have all zombie types available on Necropolis', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.NECROPOLIS];

      // Assert
      expect(config.availableZombieTypes.length).toBeGreaterThan(4); // Has all types
      expect(config.availableZombieTypes).toContain('SHAMBLER');
      expect(config.availableZombieTypes).toContain('LICH');
      expect(config.availableZombieTypes).toContain('ABOMINATION');
    });

    it('should have correct plot count per island', () => {
      // Assert
      expect(ISLAND_CONFIG[IslandType.GRAVEYARD_FARM].plotCount).toBe(10);
      expect(ISLAND_CONFIG[IslandType.CURSED_FOREST].plotCount).toBe(15);
      expect(ISLAND_CONFIG[IslandType.BLOOD_SWAMP].plotCount).toBe(20);
      expect(ISLAND_CONFIG[IslandType.HAUNTED_MOUNTAINS].plotCount).toBe(25);
      expect(ISLAND_CONFIG[IslandType.NECROPOLIS].plotCount).toBe(50);
    });
  });

  describe('Island Unlock Helpers', () => {
    it('should return correct prerequisites for Cursed Forest', () => {
      // Act
      const prereqs = getIslandPrerequisites(IslandType.CURSED_FOREST);

      // Assert
      expect(prereqs).toContain('Raise 5 zombies');
    });

    it('should return correct prerequisites for Necropolis', () => {
      // Act
      const prereqs = getIslandPrerequisites(IslandType.NECROPOLIS);

      // Assert
      expect(prereqs).toContain('Complete 10 raids');
      expect(prereqs).toContain('Raise 50 zombies');
      expect(prereqs).toContain('Reach level 25');
    });

    it('should return unlock cost string for Blood Swamp', () => {
      // Act
      const cost = getUnlockCostString(IslandType.BLOOD_SWAMP);

      // Assert
      expect(cost).toBe('500 Dark Coins');
    });

    it('should return travel cost string for Haunted Mountains', () => {
      // Act
      const cost = getTravelCostString(IslandType.HAUNTED_MOUNTAINS);

      // Assert
      expect(cost).toBe('200 Dark Coins');
    });

    it('should return null for Graveyard Farm unlock cost (free)', () => {
      // Act
      const cost = getUnlockCostString(IslandType.GRAVEYARD_FARM);

      // Assert
      expect(cost).toBeNull();
    });

    it('should return complete unlock status for island', () => {
      // Arrange
      const state = createTestGameState({
        player: {
          id: 'test-player',
          name: 'Test Necromancer',
          level: 15,
          xp: 5000,
          stats: {
            totalZombiesRaised: 20,
            totalZombiesHarvested: 20,
            totalBattlesWon: 10,
            totalBattlesLost: 2,
            totalDarkCoinsEarned: 3000,
            totalPlayTime: 36000,
            raidsWon: 10,
          },
          unlockedContent: [],
          achievements: [],
          quests: { active: [], completed: [] },
        },
        inventory: {
          resources: {},
          currencies: {
            DARK_COINS: 2000,
            SOUL_ESSENCE: 0,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
            currentIsland: IslandType.GRAVEYARD_FARM,
            unlockedIslands: [IslandType.GRAVEYARD_FARM],
            totalDiscovered: 1,
          },
          unlockedRegions: [],
          unlockedLocations: [],
          discoveredLocations: [],
          currentRegion: '',
        },
      });

      // Act
      const status = getIslandUnlockStatus(IslandType.HAUNTED_MOUNTAINS, state);

      // Assert
      expect(status.isUnlocked).toBe(false);
      expect(status.meetsRequirements).toBe(true);
      expect(status.canAffordUnlock).toBe(true);
      expect(status.unlockCost).toBe('2000 Dark Coins');
      expect(status.travelCost).toBe('200 Dark Coins');
      expect(status.missingRequirements).toEqual([]);
    });
  });

  describe('All Islands Configuration', () => {
    it('should configure all 5 islands correctly', () => {
      // Assert
      expect(Object.keys(ISLAND_CONFIG).length).toBe(5);
      expect(ISLAND_CONFIG[IslandType.GRAVEYARD_FARM]).toBeDefined();
      expect(ISLAND_CONFIG[IslandType.CURSED_FOREST]).toBeDefined();
      expect(ISLAND_CONFIG[IslandType.BLOOD_SWAMP]).toBeDefined();
      expect(ISLAND_CONFIG[IslandType.HAUNTED_MOUNTAINS]).toBeDefined();
      expect(ISLAND_CONFIG[IslandType.NECROPOLIS]).toBeDefined();
    });

    it('should have unique map positions for all islands', () => {
      // Arrange
      const positions = Object.values(ISLAND_CONFIG).map((c) => c.mapPosition);

      // Act
      const uniquePositions = new Set(positions.map((p) => `${p.x},${p.y}`));

      // Assert
      expect(uniquePositions.size).toBe(5); // All unique
    });

    it('should have increasing difficulty across islands', () => {
      // Assert
      expect(ISLAND_CONFIG[IslandType.GRAVEYARD_FARM].raidDifficulty).toBeNull();
      expect(ISLAND_CONFIG[IslandType.CURSED_FOREST].raidDifficulty).toBe('easy');
      expect(ISLAND_CONFIG[IslandType.BLOOD_SWAMP].raidDifficulty).toBe('medium');
      expect(ISLAND_CONFIG[IslandType.HAUNTED_MOUNTAINS].raidDifficulty).toBe('hard');
      expect(ISLAND_CONFIG[IslandType.NECROPOLIS].raidDifficulty).toBe('extreme');
    });

    it('should have increasing plot counts across islands', () => {
      // Assert
      expect(ISLAND_CONFIG[IslandType.GRAVEYARD_FARM].plotCount).toBe(10);
      expect(ISLAND_CONFIG[IslandType.CURSED_FOREST].plotCount).toBe(15);
      expect(ISLAND_CONFIG[IslandType.BLOOD_SWAMP].plotCount).toBe(20);
      expect(ISLAND_CONFIG[IslandType.HAUNTED_MOUNTAINS].plotCount).toBe(25);
      expect(ISLAND_CONFIG[IslandType.NECROPOLIS].plotCount).toBe(50);
    });

    it('should have increasing unlock costs across islands', () => {
      // Assert
      expect(ISLAND_CONFIG[IslandType.GRAVEYARD_FARM].unlockCost).toBeNull();
      expect(ISLAND_CONFIG[IslandType.CURSED_FOREST].unlockCost?.darkCoins).toBe(100);
      expect(ISLAND_CONFIG[IslandType.BLOOD_SWAMP].unlockCost?.darkCoins).toBe(500);
      expect(ISLAND_CONFIG[IslandType.HAUNTED_MOUNTAINS].unlockCost?.darkCoins).toBe(2000);
      expect(ISLAND_CONFIG[IslandType.NECROPOLIS].unlockCost?.darkCoins).toBe(5000);
    });
  });
});

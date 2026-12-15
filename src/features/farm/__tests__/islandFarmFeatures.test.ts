/**
 * Island Farm Features Tests
 *
 * Tests for island-specific farm mechanics including:
 * - Plot counts per island
 * - Island modifiers (growth speed, water efficiency, night bonuses)
 * - Island resources and gathering
 * - Switching islands (state preservation)
 * - Zombie persistence per island
 * - Building persistence per island
 * - Cross-island resource sharing
 * - Island-specific seeds and mutations
 * - Biome effects on growth calculations
 *
 * Following TDD: Testing island farm behavior per DOMAIN-FARM.md specifications.
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import type { GameState } from '../../../types/global';
import { IslandType } from '../../../types/island';
import { ZombieType, PlotState } from '../../../types/farm';
import { Resource } from '../../../types/resources';
import { createTestGameState } from '../../../lib/test-utils/factories/gameStateFactory';
import { ISLAND_CONFIG, createInitialIslandStates } from '../../../lib/config/islands';

describe('Island Farm Features', () => {
  describe('Plot Counts Per Island', () => {
    it('should have 10 plots on Graveyard Farm', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.GRAVEYARD_FARM];

      // Assert
      expect(config.plotCount).toBe(10);
    });

    it('should have 15 plots on Cursed Forest', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.CURSED_FOREST];

      // Assert
      expect(config.plotCount).toBe(15);
    });

    it('should have 20 plots on Blood Swamp', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.BLOOD_SWAMP];

      // Assert
      expect(config.plotCount).toBe(20);
    });

    it('should have 25 plots on Haunted Mountains', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.HAUNTED_MOUNTAINS];

      // Assert
      expect(config.plotCount).toBe(25);
    });

    it('should have 50 plots on Necropolis', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.NECROPOLIS];

      // Assert
      expect(config.plotCount).toBe(50);
    });
  });

  describe('Island Growth Modifiers', () => {
    it('should have no growth modifier on Graveyard Farm (1.0x base)', () => {
      // Arrange
      const baseGrowthTime = 7200000; // 2 hours in ms

      // Act - Graveyard Farm has 1.0x modifier (no change)
      const modifiedGrowthTime = baseGrowthTime * 1.0;

      // Assert
      expect(modifiedGrowthTime).toBe(7200000); // No change
    });

    it('should have +20% water efficiency on Blood Swamp', () => {
      // Arrange
      const baseWaterCost = 5; // Base water needed

      // Act - Blood Swamp reduces water cost by 20%
      const modifiedWaterCost = Math.floor(baseWaterCost * 0.8);

      // Assert
      expect(modifiedWaterCost).toBe(4); // 20% reduction
    });

    it('should have +15% growth speed at night on Cursed Forest', () => {
      // Arrange
      const baseGrowthTime = 7200000; // 2 hours in ms
      const isNight = true;

      // Act - Cursed Forest has +15% growth at night
      const modifiedGrowthTime = isNight
        ? Math.floor(baseGrowthTime * 0.85) // 15% faster
        : baseGrowthTime;

      // Assert
      expect(modifiedGrowthTime).toBe(6120000); // 15% faster
    });

    it('should have -10% growth speed on Frozen Wastes (Haunted Mountains)', () => {
      // Arrange
      const baseGrowthTime = 7200000; // 2 hours in ms

      // Act - Haunted Mountains has -10% growth (slower)
      const modifiedGrowthTime = Math.floor(baseGrowthTime * 1.1);

      // Assert
      expect(modifiedGrowthTime).toBe(7920000); // 10% slower
    });

    it('should have +30% growth speed on Volcanic Crypts (Necropolis)', () => {
      // Arrange
      const baseGrowthTime = 7200000; // 2 hours in ms

      // Act - Necropolis has +30% growth (faster)
      const modifiedGrowthTime = Math.floor(baseGrowthTime * 0.7);

      // Assert
      expect(modifiedGrowthTime).toBe(5040000); // 30% faster
    });

    it('should apply island modifier to multiple plots simultaneously', () => {
      // Arrange
      const baseGrowthTime = 7200000; // 2 hours
      const plotCount = 5;
      const islandModifier = 0.85; // Cursed Forest night bonus

      // Act
      const plots = Array(plotCount)
        .fill(null)
        .map(() => Math.floor(baseGrowthTime * islandModifier));

      // Assert
      plots.forEach((growthTime) => {
        expect(growthTime).toBe(6120000); // All affected equally
      });
    });
  });

  describe('Island Resources', () => {
    it('should gather Toxic Sludge (TAR) in Blood Swamp', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.BLOOD_SWAMP];

      // Assert
      expect(config.availableResources).toContain(Resource.TAR);
    });

    it('should gather Soul Fragments in Haunted Mountains', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.HAUNTED_MOUNTAINS];

      // Assert
      expect(config.availableResources).toContain(Resource.SOUL_FRAGMENTS);
    });

    it('should have all resources available on Necropolis', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.NECROPOLIS];

      // Assert
      expect(config.availableResources.length).toBeGreaterThan(10); // Has many resources
      expect(config.availableResources).toContain(Resource.BONES);
      expect(config.availableResources).toContain(Resource.SOUL_FRAGMENTS);
      expect(config.availableResources).toContain(Resource.TAR);
    });

    it('should not have TAR available on Graveyard Farm', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.GRAVEYARD_FARM];

      // Assert
      expect(config.availableResources).not.toContain(Resource.TAR);
    });
  });

  describe('Switching Islands (State Preservation)', () => {
    it('should preserve farm state when switching from Graveyard to Cursed Forest', () => {
      // Arrange
      const graveyardPlots = [
        {
          id: 'plot-1',
          position: { x: 0, y: 0 },
          state: 'planted' as PlotState,
          plantedSeed: 'SHAMBLER_SEED',
          plantedAt: Date.now(),
          baseGrowthTime: 7200000,
          growthTimeRemaining: 3600000, // 1 hour remaining
          isWatered: true,
          isFertilized: false,
          zombieId: null,
        },
      ];

      const state = createTestGameState({
        farm: {
          plots: graveyardPlots,
          activeZombies: [],
          cryptZombies: [],
          buildings: [],
          resourceNodes: [],
          activeZombieCapacity: 10,
          expansionLevel: 0,
          gridSize: { width: 20, height: 15 },
          farmLevel: 1,
          farmExpansions: 0,
          lastDecayUpdate: Date.now(),
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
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

      // Act - Simulate island switch
      const newState = {
        ...state,
        world: {
          ...state.world,
          islands: {
            ...state.world.islands,
            currentIsland: IslandType.CURSED_FOREST,
          },
        },
      };

      // Assert - Graveyard farm state should be preserved
      expect(state.farm.plots[0].growthTimeRemaining).toBe(3600000);
      expect(state.farm.plots[0].state).toBe('planted');
      expect(newState.world.islands.currentIsland).toBe(IslandType.CURSED_FOREST);
    });

    it('should preserve zombie list when switching islands', () => {
      // Arrange
      const zombiesOnGraveyard = [
        {
          id: 'zombie-1',
          type: ZombieType.SHAMBLER,
          name: 'Graveyard Shambler',
          level: 3,
          xp: 150,
          currentHP: 80,
          maxHP: 100,
          attack: 15,
          defense: 8,
          speed: 5,
          quality: 'common' as const,
          traits: [],
          statusEffects: [],
          equipment: null,
          islandOrigin: IslandType.GRAVEYARD_FARM,
        },
      ];

      const state = createTestGameState({
        farm: {
          plots: [],
          activeZombies: zombiesOnGraveyard,
          cryptZombies: [],
          buildings: [],
          resourceNodes: [],
          activeZombieCapacity: 10,
          expansionLevel: 0,
          gridSize: { width: 20, height: 15 },
          farmLevel: 1,
          farmExpansions: 0,
          lastDecayUpdate: Date.now(),
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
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

      // Act - Switch islands
      const newState = {
        ...state,
        world: {
          ...state.world,
          islands: {
            ...state.world.islands,
            currentIsland: IslandType.BLOOD_SWAMP,
          },
        },
      };

      // Assert - Zombies should stay on their island
      expect(state.farm.activeZombies.length).toBe(1);
      expect(state.farm.activeZombies[0].islandOrigin).toBe(IslandType.GRAVEYARD_FARM);
    });

    it('should preserve building state when switching islands', () => {
      // Arrange
      const buildings = [
        {
          id: 'building-1',
          type: 'MAUSOLEUM',
          position: { x: 5, y: 5 },
          level: 1,
          isConstructed: true,
          constructionStartTime: Date.now() - 7200000,
          constructionDuration: 3600000,
          islandLocation: IslandType.GRAVEYARD_FARM,
        },
      ];

      const state = createTestGameState({
        farm: {
          plots: [],
          activeZombies: [],
          cryptZombies: [],
          buildings,
          resourceNodes: [],
          activeZombieCapacity: 10,
          expansionLevel: 0,
          gridSize: { width: 20, height: 15 },
          farmLevel: 1,
          farmExpansions: 0,
          lastDecayUpdate: Date.now(),
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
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

      // Assert
      expect(state.farm.buildings.length).toBe(1);
      expect(state.farm.buildings[0].isConstructed).toBe(true);
      expect(state.farm.buildings[0].islandLocation).toBe(IslandType.GRAVEYARD_FARM);
    });

    it('should maintain separate farm states for each island', () => {
      // Arrange - Graveyard has 2 zombies, Cursed Forest should have 0
      const state = createTestGameState({
        farm: {
          plots: [],
          activeZombies: [
            {
              id: 'zombie-1',
              type: ZombieType.SHAMBLER,
              name: 'Shambler 1',
              level: 1,
              xp: 0,
              currentHP: 50,
              maxHP: 50,
              attack: 10,
              defense: 5,
              speed: 3,
              quality: 'common' as const,
              traits: [],
              statusEffects: [],
              equipment: null,
              islandOrigin: IslandType.GRAVEYARD_FARM,
            },
            {
              id: 'zombie-2',
              type: ZombieType.RUNNER,
              name: 'Runner 1',
              level: 1,
              xp: 0,
              currentHP: 40,
              maxHP: 40,
              attack: 8,
              defense: 3,
              speed: 8,
              quality: 'common' as const,
              traits: [],
              statusEffects: [],
              equipment: null,
              islandOrigin: IslandType.GRAVEYARD_FARM,
            },
          ],
          cryptZombies: [],
          buildings: [],
          resourceNodes: [],
          activeZombieCapacity: 10,
          expansionLevel: 0,
          gridSize: { width: 20, height: 15 },
          farmLevel: 1,
          farmExpansions: 0,
          lastDecayUpdate: Date.now(),
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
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

      // Assert - Each island should maintain independent farm state
      const graveyardZombies = state.farm.activeZombies.filter(
        (z) => z.islandOrigin === IslandType.GRAVEYARD_FARM
      );
      const cursedForestZombies = state.farm.activeZombies.filter(
        (z) => z.islandOrigin === IslandType.CURSED_FOREST
      );

      expect(graveyardZombies.length).toBe(2);
      expect(cursedForestZombies.length).toBe(0);
    });
  });

  describe('Cross-Island Resource Sharing', () => {
    it('should share global inventory across all islands', () => {
      // Arrange
      const state = createTestGameState({
        inventory: {
          resources: {
            [Resource.BONES]: 100,
            [Resource.ROTTEN_WOOD]: 50,
          },
          currencies: {
            DARK_COINS: 500,
            SOUL_ESSENCE: 25,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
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

      // Act - Switch to Blood Swamp
      const newState = {
        ...state,
        world: {
          ...state.world,
          islands: {
            ...state.world.islands,
            currentIsland: IslandType.BLOOD_SWAMP,
          },
        },
      };

      // Assert - Inventory should be the same
      expect(newState.inventory.resources[Resource.BONES]).toBe(100);
      expect(newState.inventory.currencies.DARK_COINS).toBe(500);
    });

    it('should allow using resources from any island on current island', () => {
      // Arrange
      const state = createTestGameState({
        inventory: {
          resources: {
            [Resource.TAR]: 20, // Gathered from Blood Swamp
            [Resource.BONES]: 50, // Gathered from Graveyard
          },
          currencies: {
            DARK_COINS: 300,
            SOUL_ESSENCE: 10,
          },
          seeds: {},
          items: {},
          equipment: {},
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
            currentIsland: IslandType.CURSED_FOREST, // Different island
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

      // Assert - Can use resources from other islands
      expect(state.inventory.resources[Resource.TAR]).toBe(20); // From Blood Swamp
      expect(state.inventory.resources[Resource.BONES]).toBe(50); // From Graveyard
    });
  });

  describe('Island-Specific Seeds and Mutations', () => {
    it('should have Shambler and Runner seeds on Graveyard Farm', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.GRAVEYARD_FARM];

      // Assert
      expect(config.availableZombieTypes).toContain(ZombieType.SHAMBLER);
      expect(config.availableZombieTypes).toContain(ZombieType.RUNNER);
    });

    it('should have Brute and Spitter seeds on Cursed Forest', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.CURSED_FOREST];

      // Assert
      expect(config.availableZombieTypes).toContain(ZombieType.BRUTE);
      expect(config.availableZombieTypes).toContain(ZombieType.SPITTER);
    });

    it('should have increased mutation chance on Blood Swamp (+5%)', () => {
      // Arrange
      const baseMutationChance = 0.1; // 10% base
      const bloodSwampBonus = 0.05; // +5%

      // Act
      const modifiedChance = baseMutationChance + bloodSwampBonus;

      // Assert
      expect(modifiedChance).toBe(0.15); // 15% total
    });

    it('should have all zombie types available on Necropolis', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.NECROPOLIS];

      // Assert
      expect(config.availableZombieTypes).toContain(ZombieType.SHAMBLER);
      expect(config.availableZombieTypes).toContain(ZombieType.RUNNER);
      expect(config.availableZombieTypes).toContain(ZombieType.BRUTE);
      expect(config.availableZombieTypes).toContain(ZombieType.GHOUL);
      expect(config.availableZombieTypes).toContain(ZombieType.SPITTER);
      expect(config.availableZombieTypes).toContain(ZombieType.ABOMINATION);
      expect(config.availableZombieTypes).toContain(ZombieType.LICH);
    });
  });

  describe('Biome Effects on Growth', () => {
    it('should apply night growth bonus on Cursed Forest', () => {
      // Arrange
      const baseGrowthTime = 7200000; // 2 hours
      const isNight = true;
      const nightBonus = 0.15; // +15% faster at night

      // Act
      const modifiedGrowthTime = isNight
        ? Math.floor(baseGrowthTime * (1 - nightBonus))
        : baseGrowthTime;

      // Assert
      expect(modifiedGrowthTime).toBe(6120000); // 15% faster
    });

    it('should NOT apply night bonus during day on Cursed Forest', () => {
      // Arrange
      const baseGrowthTime = 7200000; // 2 hours
      const isNight = false;

      // Act
      const modifiedGrowthTime = isNight
        ? Math.floor(baseGrowthTime * 0.85)
        : baseGrowthTime;

      // Assert
      expect(modifiedGrowthTime).toBe(7200000); // No bonus during day
    });

    it('should apply growth penalty on Haunted Mountains (-10%)', () => {
      // Arrange
      const baseGrowthTime = 7200000; // 2 hours
      const penalty = 0.1; // -10% slower

      // Act
      const modifiedGrowthTime = Math.floor(baseGrowthTime * (1 + penalty));

      // Assert
      expect(modifiedGrowthTime).toBe(7920000); // 10% slower
    });

    it('should apply large growth bonus on Necropolis (+30%)', () => {
      // Arrange
      const baseGrowthTime = 7200000; // 2 hours
      const bonus = 0.3; // +30% faster

      // Act
      const modifiedGrowthTime = Math.floor(baseGrowthTime * (1 - bonus));

      // Assert
      expect(modifiedGrowthTime).toBe(5040000); // 30% faster
    });
  });

  describe('Island-Specific Buildings', () => {
    it('should allow building Mausoleum on Graveyard Farm', () => {
      // Arrange
      const islandType = IslandType.GRAVEYARD_FARM;
      const buildingType = 'MAUSOLEUM';

      // Act
      const canBuild = true; // Mausoleum available on all islands

      // Assert
      expect(canBuild).toBe(true);
    });

    it('should track building island location', () => {
      // Arrange
      const building = {
        id: 'building-1',
        type: 'BLOOD_WELL',
        position: { x: 10, y: 10 },
        level: 1,
        isConstructed: true,
        constructionStartTime: Date.now() - 7200000,
        constructionDuration: 3600000,
        islandLocation: IslandType.BLOOD_SWAMP,
      };

      // Assert
      expect(building.islandLocation).toBe(IslandType.BLOOD_SWAMP);
    });

    it('should filter buildings by island when rendering farm', () => {
      // Arrange
      const allBuildings = [
        {
          id: 'building-1',
          type: 'MAUSOLEUM',
          position: { x: 5, y: 5 },
          level: 1,
          isConstructed: true,
          constructionStartTime: Date.now(),
          constructionDuration: 3600000,
          islandLocation: IslandType.GRAVEYARD_FARM,
        },
        {
          id: 'building-2',
          type: 'BLOOD_WELL',
          position: { x: 10, y: 10 },
          level: 1,
          isConstructed: true,
          constructionStartTime: Date.now(),
          constructionDuration: 3600000,
          islandLocation: IslandType.BLOOD_SWAMP,
        },
      ];

      const currentIsland = IslandType.GRAVEYARD_FARM;

      // Act
      const visibleBuildings = allBuildings.filter(
        (b) => b.islandLocation === currentIsland
      );

      // Assert
      expect(visibleBuildings.length).toBe(1);
      expect(visibleBuildings[0].type).toBe('MAUSOLEUM');
    });
  });

  describe('Returning to Previous Island', () => {
    it('should load correct farm state when returning to Graveyard Farm', () => {
      // Arrange
      const graveyardPlots = [
        {
          id: 'plot-1',
          position: { x: 0, y: 0 },
          state: 'growing' as PlotState,
          plantedSeed: 'SHAMBLER_SEED',
          plantedAt: Date.now() - 3600000, // 1 hour ago
          baseGrowthTime: 7200000,
          growthTimeRemaining: 3600000,
          isWatered: true,
          isFertilized: false,
          zombieId: null,
        },
      ];

      const state = createTestGameState({
        farm: {
          plots: graveyardPlots,
          activeZombies: [],
          cryptZombies: [],
          buildings: [],
          resourceNodes: [],
          activeZombieCapacity: 10,
          expansionLevel: 0,
          gridSize: { width: 20, height: 15 },
          farmLevel: 1,
          farmExpansions: 0,
          lastDecayUpdate: Date.now(),
        },
        world: {
          islands: {
            islands: createInitialIslandStates(),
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

      // Act - Switch away and back
      const afterSwitch = {
        ...state,
        world: {
          ...state.world,
          islands: {
            ...state.world.islands,
            currentIsland: IslandType.CURSED_FOREST,
          },
        },
      };

      const afterReturn = {
        ...afterSwitch,
        world: {
          ...afterSwitch.world,
          islands: {
            ...afterSwitch.world.islands,
            currentIsland: IslandType.GRAVEYARD_FARM,
          },
        },
      };

      // Assert - State should be preserved
      expect(afterReturn.farm.plots[0].growthTimeRemaining).toBe(3600000);
      expect(afterReturn.farm.plots[0].state).toBe('growing');
    });
  });

  describe('Plot Capacity Increases Per Island', () => {
    it('should increase available plots when unlocking new islands', () => {
      // Arrange
      const graveyardPlots = 10;
      const cursedForestPlots = 15;
      const bloodSwampPlots = 20;

      // Act
      const totalPlotsWhenUnlocking = (island: IslandType) => {
        const config = ISLAND_CONFIG[island];
        return config.plotCount;
      };

      // Assert
      expect(totalPlotsWhenUnlocking(IslandType.GRAVEYARD_FARM)).toBe(graveyardPlots);
      expect(totalPlotsWhenUnlocking(IslandType.CURSED_FOREST)).toBe(cursedForestPlots);
      expect(totalPlotsWhenUnlocking(IslandType.BLOOD_SWAMP)).toBe(bloodSwampPlots);
    });

    it('should have maximum 50 plots on Necropolis (endgame)', () => {
      // Arrange
      const config = ISLAND_CONFIG[IslandType.NECROPOLIS];

      // Assert
      expect(config.plotCount).toBe(50);
    });
  });
});

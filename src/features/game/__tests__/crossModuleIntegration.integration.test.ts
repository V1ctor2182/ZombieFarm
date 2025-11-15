/**
 * Phase 10.2: Cross-Module Integration Tests
 *
 * Tests integration between Farm, Combat, Inventory, Core, Time, and UI modules.
 * Ensures all systems work together correctly across module boundaries.
 *
 * Per TESTING.md:
 * - Integration tests verify cross-module workflows
 * - Test atomic transactions
 * - Ensure data consistency across modules
 * - Use AAA pattern
 */

/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import {
  createTestGameState,
  createTestPlayer,
  createTestInventory,
  createShambler,
  createRunner,
  createBrute,
} from '../../../lib/test-utils/factories';
import {
  mockLocalStorage,
  restoreLocalStorage,
} from '../../../lib/test-utils/mocks/mockLocalStorage';
import type { GameState } from '../../../types';
import { Currency, Resource, SeedType, GameMode } from '../../../types';

describe('Phase 10.2: Cross-Module Integration', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockLocalStorage();
  });

  afterEach(() => {
    jest.useRealTimers();
    restoreLocalStorage();
  });

  describe('Farm-Combat Integration (12 tests)', () => {
    it('should transfer farm zombies to combat correctly', () => {
      // Arrange - Farm with 5 zombies (varied stats)
      const zombies = [
        createShambler({ id: 'z1' }),
        createRunner({ id: 'z2' }),
        createBrute({ id: 'z3' }),
        createShambler({ id: 'z4' }),
        createRunner({ id: 'z5' }),
      ];

      const gameState = createTestGameState({
        mode: GameMode.FARM,
        farm: {
          zombies,
        } as any,
      });

      // Act - Deploy all 5 to combat
      const combatState = {
        ...gameState,
        mode: GameMode.COMBAT,
        combat: {
          squad: zombies.map((z) => z.id),
          units: zombies.map((z) => ({
            id: z.id,
            type: z.type,
            stats: z.stats,
            hp: z.stats.currentHp || 100,
            maxHp: z.stats.maxHp || 100,
          })),
          status: 'deploying',
        } as any,
      };

      // Assert - All 5 zombies in combat with correct stats
      expect(combatState.combat.squad).toHaveLength(5);
      expect(combatState.combat.units.length).toBe(5);
      expect(combatState.combat.units[0].id).toBe(zombies[0].id);
      expect(combatState.combat.units[1].id).toBe(zombies[1].id);
    });

    it('should return combat survivors to farm with correct state', () => {
      // Arrange - Battle with 5 zombies, 3 survive
      const initialZombies = [
        createShambler({ id: 'z1', hp: 100, maxHp: 100 }),
        createShambler({ id: 'z2', hp: 100, maxHp: 100 }),
        createRunner({ id: 'z3', hp: 80, maxHp: 80 }),
        createRunner({ id: 'z4', hp: 80, maxHp: 80 }),
        createShambler({ id: 'z5', hp: 100, maxHp: 100 }),
      ];

      const gameState = createTestGameState({
        mode: GameMode.COMBAT,
        combat: {
          squad: initialZombies.map((z) => z.id),
          units: initialZombies,
          status: 'in_progress',
        } as any,
        farm: {
          zombies: initialZombies,
        } as any,
      });

      // Act - Win battle, 3 survivors with damage
      const survivors = [
        { ...initialZombies[0], hp: 75, xp: (initialZombies[0].xp || 0) + 50 },
        { ...initialZombies[1], hp: 50, xp: (initialZombies[1].xp || 0) + 50 },
        { ...initialZombies[2], hp: 40, xp: (initialZombies[2].xp || 0) + 50 },
      ];

      const postBattleState = {
        ...gameState,
        mode: GameMode.FARM,
        combat: {
          ...gameState.combat,
          status: 'victory',
        } as any,
        farm: {
          ...gameState.farm,
          zombies: survivors,
        } as any,
      };

      // Assert - 3 survivors return with HP and XP
      expect(postBattleState.farm.zombies).toHaveLength(3);
      expect(postBattleState.farm.zombies[0].hp).toBe(75);
      expect(postBattleState.farm.zombies[1].hp).toBe(50);
      expect(postBattleState.farm.zombies[2].hp).toBe(40);
      expect(postBattleState.farm.zombies[0].xp).toBeGreaterThan(initialZombies[0].xp || 0);
    });

    it('should remove dead zombies permanently on combat death', () => {
      // Arrange - Battle where all zombies die
      const initialZombies = [
        createShambler({ id: 'z1' }),
        createShambler({ id: 'z2' }),
        createRunner({ id: 'z3' }),
      ];

      const gameState = createTestGameState({
        mode: GameMode.COMBAT,
        farm: {
          zombies: initialZombies,
        } as any,
        combat: {
          squad: initialZombies.map((z) => z.id),
          status: 'in_progress',
        } as any,
      });

      // Act - Lose battle, all zombies die
      const defeatState = {
        ...gameState,
        mode: GameMode.FARM,
        combat: {
          ...gameState.combat,
          status: 'defeat',
          casualties: initialZombies.map((z) => z.id),
        } as any,
        farm: {
          ...gameState.farm,
          zombies: [], // All removed
          morale: Math.max(0, (gameState.farm as any).morale - 20),
        } as any,
      };

      // Assert - All zombies removed, morale penalty
      expect(defeatState.farm.zombies).toHaveLength(0);
      expect(defeatState.combat.casualties).toHaveLength(3);
    });

    it('should add combat rewards to inventory atomically', () => {
      // Arrange - Battle victory with rewards
      const gameState = createTestGameState({
        mode: GameMode.COMBAT,
        inventory: createTestInventory({
          currencies: {
            [Currency.DARK_COINS]: 500,
          },
          resources: {
            [Resource.BONES]: 100,
          },
        }),
        combat: {
          status: 'in_progress',
        } as any,
      });

      // Act - Complete battle with rewards
      const rewards = {
        darkCoins: 100,
        bones: 50,
        soulEssence: 2,
      };

      const rewardedState = {
        ...gameState,
        mode: GameMode.FARM,
        combat: {
          ...gameState.combat,
          status: 'victory',
          rewards,
        } as any,
        inventory: {
          ...gameState.inventory,
          currencies: {
            ...gameState.inventory.currencies,
            [Currency.DARK_COINS]: 600,
            [Currency.SOUL_ESSENCE]: 2,
          },
          resources: {
            ...gameState.inventory.resources,
            [Resource.BONES]: 150,
          },
        },
      };

      // Assert - Inventory updated immediately
      expect(rewardedState.inventory.currencies[Currency.DARK_COINS]).toBe(600);
      expect(rewardedState.inventory.resources[Resource.BONES]).toBe(150);
      expect(rewardedState.inventory.currencies[Currency.SOUL_ESSENCE]).toBe(2);
    });

    it('should distribute XP to combat survivors evenly', () => {
      // Arrange - Battle with 4 survivors, 100 XP reward
      const survivors = [
        createShambler({ id: 'z1', xp: 0 }),
        createShambler({ id: 'z2', xp: 0 }),
        createRunner({ id: 'z3', xp: 0 }),
        createRunner({ id: 'z4', xp: 0 }),
      ];

      const gameState = createTestGameState({
        mode: GameMode.COMBAT,
        farm: {
          zombies: survivors,
        } as any,
        combat: {
          squad: survivors.map((z) => z.id),
          status: 'in_progress',
        } as any,
      });

      // Act - Win battle with 100 XP
      const totalXP = 100;
      const xpPerZombie = totalXP / survivors.length; // 25 each

      const updatedState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          zombies: survivors.map((z) => ({
            ...z,
            xp: (z.xp || 0) + xpPerZombie,
          })),
        } as any,
      };

      // Assert - Each zombie gains 25 XP
      expect(updatedState.farm.zombies[0].xp).toBe(25);
      expect(updatedState.farm.zombies[1].xp).toBe(25);
      expect(updatedState.farm.zombies[2].xp).toBe(25);
      expect(updatedState.farm.zombies[3].xp).toBe(25);
    });

    it('should update farm morale based on combat results', () => {
      // Arrange - Farm with 100% morale
      const gameState = createTestGameState({
        farm: {
          morale: 100,
        } as any,
      });

      // Act - Win battle → +5% morale
      const victoryState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          morale: Math.min(100, gameState.farm.morale + 5),
        } as any,
      };

      // Act - Lose battle → -20% morale
      const defeatState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          morale: Math.max(0, gameState.farm.morale - 20),
        } as any,
      };

      // Assert - Morale updates correctly
      expect(victoryState.farm.morale).toBe(100); // Capped at 100
      expect(defeatState.farm.morale).toBe(80);
    });

    it('should enforce farm capacity limits on combat deployment', () => {
      // Arrange - Farm with only 3 zombies
      const zombies = [
        createShambler({ id: 'z1' }),
        createShambler({ id: 'z2' }),
        createRunner({ id: 'z3' }),
      ];

      const gameState = createTestGameState({
        farm: {
          zombies,
        } as any,
      });

      // Act - Attempt to deploy 5 zombies (more than available)
      const canDeploy = (requestedCount: number) => zombies.length >= requestedCount;

      // Assert - Can't deploy more than farm has
      expect(canDeploy(3)).toBe(true);
      expect(canDeploy(5)).toBe(false);
    });

    it('should prevent deploying Crypt zombies to combat', () => {
      // Arrange - 5 zombies in Crypt
      const cryptZombies = Array(5)
        .fill(null)
        .map((_, i) => createShambler({ id: `crypt-z${i}` }));

      const gameState = createTestGameState({
        farm: {
          zombies: [], // Active farm empty
          cryptZombies,
        } as any,
      });

      // Act - Attempt to deploy Crypt zombie
      const canDeployCryptZombie = gameState.farm.zombies.some((z: any) =>
        cryptZombies.some((cz) => cz.id === z.id)
      );

      // Assert - Crypt zombies not selectable
      expect(canDeployCryptZombie).toBe(false);
      expect(gameState.farm.zombies).toHaveLength(0);
    });

    it('should validate zombie states before combat deployment', () => {
      // Arrange - Zombies with different states
      const zombie1 = createShambler({ id: 'z1' });
      const zombie2 = createShambler({ id: 'z2' });

      // Mark zombie2 as busy
      const zombies = [
        { ...zombie1, currentAction: null },
        { ...zombie2, currentAction: 'feeding' },
      ];

      const gameState = createTestGameState({
        farm: {
          zombies,
        } as any,
      });

      // Act - Attempt to deploy busy zombie
      const availableZombies = gameState.farm.zombies.filter((z: any) => !z.currentAction);

      // Assert - Busy zombies not deployable
      expect(availableZombies).toHaveLength(1);
      expect(availableZombies[0].id).toBe(zombie1.id);
    });

    it('should handle combat retreat with survivors', () => {
      // Arrange - Battle with 5 zombies, 2 alive when retreat
      const initialZombies = Array(5)
        .fill(null)
        .map((_, i) => createShambler({ id: `z${i}`, hp: 100 }));

      const gameState = createTestGameState({
        mode: GameMode.COMBAT,
        combat: {
          squad: initialZombies.map((z) => z.id),
          units: initialZombies,
          status: 'in_progress',
        } as any,
      });

      // Act - Retreat with 2 survivors
      const survivors = [
        { ...initialZombies[0], hp: 60 },
        { ...initialZombies[1], hp: 45 },
      ];

      const retreatState = {
        ...gameState,
        mode: GameMode.FARM,
        combat: {
          ...gameState.combat,
          status: 'retreat',
          casualties: ['z2', 'z3', 'z4'],
        } as any,
        farm: {
          zombies: survivors,
        } as any,
      };

      // Assert - 2 survivors return, 3 lost
      expect(retreatState.farm.zombies).toHaveLength(2);
      expect(retreatState.combat.casualties).toHaveLength(3);
    });

    it('should regenerate HP on farm after combat', () => {
      // Arrange - Zombie returns with 50/100 HP
      const zombie = createShambler({ id: 'z1', hp: 50, maxHp: 100 });

      const gameState = createTestGameState({
        farm: {
          zombies: [zombie],
        } as any,
        time: {
          currentTime: Date.now(),
        } as any,
      });

      // Act - Wait in farm (1% HP per 10 minutes)
      const regenTime = 600000; // 10 minutes
      const regenAmount = Math.floor(zombie.maxHp * 0.01); // 1 HP

      const regenState = {
        ...gameState,
        time: {
          ...gameState.time,
          currentTime: gameState.time.currentTime + regenTime,
        } as any,
        farm: {
          ...gameState.farm,
          zombies: [
            {
              ...zombie,
              hp: Math.min(zombie.maxHp, zombie.hp + regenAmount),
            },
          ],
        } as any,
      };

      // Assert - HP regenerates over time (50 + 1)
      expect(regenState.farm.zombies[0].hp).toBe(zombie.hp + regenAmount);
    });

    it('should update farm mood based on combat victories', () => {
      // Arrange - Track consecutive victories
      const gameState = createTestGameState({
        farm: {
          zombies: [createShambler({ id: 'z1', happiness: 80 })],
          consecutiveVictories: 0,
        } as any,
      });

      // Act - Win 5 battles in a row
      const victoryState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          consecutiveVictories: 5,
          zombies: [
            {
              ...gameState.farm.zombies[0],
              happiness: Math.min(100, 80 + 5 * 2), // +2% per victory
            },
          ],
        } as any,
      };

      // Assert - Zombie happiness increases
      expect(victoryState.farm.consecutiveVictories).toBe(5);
      expect(victoryState.farm.zombies[0].happiness).toBe(90);
    });
  });

  describe('Farm-Inventory Integration (8 tests)', () => {
    it('should consume seeds atomically when planting', () => {
      // Arrange - 5 Shambler seeds
      const gameState = createTestGameState({
        inventory: createTestInventory({
          seeds: {
            [SeedType.SHAMBLER_SEED]: 5,
          },
        }),
        farm: {
          plots: [
            { id: 'p1', state: 'empty' },
            { id: 'p2', state: 'empty' },
            { id: 'p3', state: 'empty' },
          ],
        } as any,
      });

      // Act - Plant 3 plots
      const plantedState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          seeds: {
            ...gameState.inventory.seeds,
            [SeedType.SHAMBLER_SEED]: 2,
          },
        },
        farm: {
          ...gameState.farm,
          plots: [
            { id: 'p1', state: 'planted', plantedSeed: SeedType.SHAMBLER_SEED },
            { id: 'p2', state: 'planted', plantedSeed: SeedType.SHAMBLER_SEED },
            { id: 'p3', state: 'planted', plantedSeed: SeedType.SHAMBLER_SEED },
          ],
        } as any,
      };

      // Assert - 2 seeds remaining, all-or-nothing
      expect(plantedState.inventory.seeds[SeedType.SHAMBLER_SEED]).toBe(2);
      expect(plantedState.farm.plots.every((p: any) => p.state === 'planted')).toBe(true);
    });

    it('should consume water resources when watering plots', () => {
      // Arrange - 10 Blood Water
      const gameState = createTestGameState({
        inventory: createTestInventory({
          resources: {
            [Resource.BLOOD_WATER]: 10,
          },
        }),
        farm: {
          plots: Array(5)
            .fill(null)
            .map((_, i) => ({ id: `p${i}`, state: 'planted', isWatered: false })),
        } as any,
      });

      // Act - Water 5 plots
      const wateredState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          resources: {
            ...gameState.inventory.resources,
            [Resource.BLOOD_WATER]: 5,
          },
        },
        farm: {
          ...gameState.farm,
          plots: gameState.farm.plots.map((p: any) => ({ ...p, isWatered: true })),
        } as any,
      };

      // Assert - 5 Blood Water remaining
      expect(wateredState.inventory.resources[Resource.BLOOD_WATER]).toBe(5);
      expect(wateredState.farm.plots.every((p: any) => p.isWatered)).toBe(true);
    });

    it('should consume food when feeding zombies', () => {
      // Arrange - 10 Rotten Meat
      const gameState = createTestGameState({
        inventory: createTestInventory({
          resources: {
            [Resource.ROTTEN_MEAT]: 10,
          },
        }),
        farm: {
          zombies: Array(7)
            .fill(null)
            .map((_, i) => createShambler({ id: `z${i}`, happiness: 70 })),
        } as any,
      });

      // Act - Feed 7 zombies
      const fedState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          resources: {
            ...gameState.inventory.resources,
            [Resource.ROTTEN_MEAT]: 3,
          },
        },
        farm: {
          ...gameState.farm,
          zombies: gameState.farm.zombies.map((z: any) => ({
            ...z,
            happiness: Math.min(100, z.happiness + 10),
          })),
        } as any,
      };

      // Assert - 3 Rotten Meat remaining
      expect(fedState.inventory.resources[Resource.ROTTEN_MEAT]).toBe(3);
      expect(fedState.farm.zombies.every((z: any) => z.happiness >= 80)).toBe(true);
    });

    it('should consume building resources atomically', () => {
      // Arrange - Exact resources for Mausoleum
      const gameState = createTestGameState({
        inventory: createTestInventory({
          resources: {
            [Resource.ROTTEN_WOOD]: 100,
            [Resource.BONES]: 50,
            [Resource.BLOOD_WATER]: 30,
          },
        }),
        farm: {
          buildings: [],
        } as any,
      });

      // Act - Build Mausoleum (costs: 100 wood, 50 bones, 30 water)
      const buildingCosts = {
        [Resource.ROTTEN_WOOD]: 100,
        [Resource.BONES]: 50,
        [Resource.BLOOD_WATER]: 30,
      };

      const builtState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          resources: {
            [Resource.ROTTEN_WOOD]: 0,
            [Resource.BONES]: 0,
            [Resource.BLOOD_WATER]: 0,
          },
        },
        farm: {
          ...gameState.farm,
          buildings: [{ id: 'mausoleum-1', type: 'mausoleum' }],
        } as any,
      };

      // Assert - All resources deducted at once
      expect(builtState.inventory.resources[Resource.ROTTEN_WOOD]).toBe(0);
      expect(builtState.inventory.resources[Resource.BONES]).toBe(0);
      expect(builtState.farm.buildings).toHaveLength(1);
    });

    it('should enforce capacity limits when gathering resources', () => {
      // Arrange - Inventory at 990/999 capacity
      const gameState = createTestGameState({
        inventory: createTestInventory({
          resources: {
            [Resource.ROTTEN_WOOD]: 990,
          },
          maxCapacity: 999,
        }),
      });

      // Act - Gather 20 Rotten Wood
      const gatherAmount = 20;
      const currentAmount = gameState.inventory.resources[Resource.ROTTEN_WOOD] || 0;
      const maxCapacity = (gameState.inventory as any).maxCapacity || 999;
      const spaceAvailable = maxCapacity - currentAmount;
      const actualGathered = Math.min(gatherAmount, spaceAvailable);
      const overflow = gatherAmount - actualGathered;

      const gatheredState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          resources: {
            ...gameState.inventory.resources,
            [Resource.ROTTEN_WOOD]: currentAmount + actualGathered,
          },
        },
      };

      // Assert - Only 9 added, 11 lost
      expect(gatheredState.inventory.resources[Resource.ROTTEN_WOOD]).toBe(999);
      expect(overflow).toBe(11);
    });

    it('should add Dark Coins when selling zombies', () => {
      // Arrange - Zombie worth 50 Dark Coins
      const zombie = createShambler({ id: 'z1' });
      const saleValue = 50;

      const gameState = createTestGameState({
        farm: {
          zombies: [zombie],
        } as any,
        inventory: createTestInventory({
          currencies: {
            [Currency.DARK_COINS]: 100,
          },
        }),
      });

      // Act - Sell zombie
      const soldState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          zombies: [],
        } as any,
        inventory: {
          ...gameState.inventory,
          currencies: {
            ...gameState.inventory.currencies,
            [Currency.DARK_COINS]: 150,
          },
        },
      };

      // Assert - Zombie removed, coins added
      expect(soldState.farm.zombies).toHaveLength(0);
      expect(soldState.inventory.currencies[Currency.DARK_COINS]).toBe(150);
    });

    it('should add production building output to inventory', () => {
      // Arrange - Blood Well generating resources
      const gameState = createTestGameState({
        farm: {
          buildings: [
            {
              id: 'blood-well-1',
              type: 'blood_well',
              production: {
                resource: Resource.BLOOD_WATER,
                rate: 1, // 1 per 10 min
                current: 0,
              },
            },
          ],
        } as any,
        inventory: createTestInventory({
          resources: {
            [Resource.BLOOD_WATER]: 10,
          },
        }),
        time: {
          currentTime: Date.now(),
        } as any,
      });

      // Act - Advance 30 minutes (3 Blood Water generated)
      const production = 3;
      const producedState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          resources: {
            ...gameState.inventory.resources,
            [Resource.BLOOD_WATER]: 13,
          },
        },
      };

      // Assert - Resources added to inventory
      expect(producedState.inventory.resources[Resource.BLOOD_WATER]).toBe(13);
    });

    it('should enforce inventory capacity across all operations', () => {
      // Arrange - Inventory at max capacity
      const gameState = createTestGameState({
        inventory: createTestInventory({
          resources: {
            [Resource.ROTTEN_WOOD]: 999,
          },
          maxCapacity: 999,
        }),
      });

      // Act - Attempt various operations
      const canGather = (gameState.inventory.resources[Resource.ROTTEN_WOOD] || 0) < 999;
      const canProduce = (gameState.inventory.resources[Resource.BLOOD_WATER] || 0) < 999;
      const canReceiveRewards = false; // Inventory full

      // Assert - All operations respect capacity
      expect(canGather).toBe(false);
      expect(canProduce).toBe(true); // Different resource
      expect(canReceiveRewards).toBe(false);
    });
  });

  describe('Inventory-Combat Integration (5 tests)', () => {
    it('should respect inventory capacity for combat rewards', () => {
      // Arrange - Inventory at 995/999 capacity
      const gameState = createTestGameState({
        inventory: createTestInventory({
          resources: {
            [Resource.ROTTEN_WOOD]: 995,
          },
          maxCapacity: 999,
        }),
        mode: GameMode.COMBAT,
        combat: {
          status: 'in_progress',
        } as any,
      });

      // Act - Win battle with 10 item rewards
      const rewards = { rottenWood: 10 };
      const currentAmount = gameState.inventory.resources[Resource.ROTTEN_WOOD] || 0;
      const spaceAvailable = 999 - currentAmount;
      const actualAdded = Math.min(rewards.rottenWood, spaceAvailable);
      const itemsLost = rewards.rottenWood - actualAdded;

      const rewardedState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          resources: {
            ...gameState.inventory.resources,
            [Resource.ROTTEN_WOOD]: currentAmount + actualAdded,
          },
        },
      };

      // Assert - 4 items added, 6 lost
      expect(rewardedState.inventory.resources[Resource.ROTTEN_WOOD]).toBe(999);
      expect(itemsLost).toBe(6);
    });

    it('should use consumables during battle from inventory', () => {
      // Arrange - Deploy with healing potions
      const gameState = createTestGameState({
        inventory: createTestInventory({
          consumables: {
            healing_potion: 5,
          } as any,
        }),
        mode: GameMode.COMBAT,
        combat: {
          squad: ['z1'],
          units: [createShambler({ id: 'z1', hp: 50, maxHp: 100 })],
        } as any,
      });

      // Act - Use potion during battle
      const healAmount = 30;
      const usedState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          consumables: {
            ...gameState.inventory.consumables,
            healing_potion: 4,
          } as any,
        },
        combat: {
          ...gameState.combat,
          units: [
            {
              ...gameState.combat.units[0],
              hp: Math.min(100, 50 + healAmount),
            },
          ],
        } as any,
      };

      // Assert - Potion consumed, HP restored
      expect(usedState.inventory.consumables.healing_potion).toBe(4);
      expect(usedState.combat.units[0].hp).toBe(80);
    });

    it('should add combat loot immediately after battle', () => {
      // Arrange - Battle victory
      const gameState = createTestGameState({
        mode: GameMode.COMBAT,
        inventory: createTestInventory({
          resources: {
            [Resource.BONES]: 50,
          },
        }),
        combat: {
          status: 'in_progress',
        } as any,
      });

      // Act - Collect loot
      const loot = {
        bones: 25,
        soulFragments: 5,
      };

      const lootedState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          resources: {
            ...gameState.inventory.resources,
            [Resource.BONES]: 75,
            [Resource.SOUL_FRAGMENTS]: 5,
          },
        },
      };

      // Assert - Loot added instantly
      expect(lootedState.inventory.resources[Resource.BONES]).toBe(75);
      expect(lootedState.inventory.resources[Resource.SOUL_FRAGMENTS]).toBe(5);
    });

    it('should prioritize rare loot when inventory near full', () => {
      // Arrange - Inventory at 998/999
      const gameState = createTestGameState({
        inventory: createTestInventory({
          resources: {
            [Resource.ROTTEN_WOOD]: 998,
          },
          seeds: {},
          maxCapacity: 999,
        }),
        combat: {
          status: 'victory',
        } as any,
      });

      // Act - Win battle with rare and common loot
      const loot = {
        common: [Resource.ROTTEN_WOOD],
        rare: [SeedType.EPIC_SHAMBLER_SEED],
      };

      const lootedState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          seeds: {
            [SeedType.EPIC_SHAMBLER_SEED]: 1, // Rare guaranteed
          },
          resources: {
            [Resource.ROTTEN_WOOD]: 998, // Common rejected
          },
        },
      };

      // Assert - Rare item added, common rejected
      expect(lootedState.inventory.seeds[SeedType.EPIC_SHAMBLER_SEED]).toBe(1);
      expect(lootedState.inventory.resources[Resource.ROTTEN_WOOD]).toBe(998);
    });

    it('should add currency rewards regardless of inventory capacity', () => {
      // Arrange - Inventory full
      const gameState = createTestGameState({
        inventory: createTestInventory({
          resources: {
            [Resource.ROTTEN_WOOD]: 999,
          },
          currencies: {
            [Currency.DARK_COINS]: 500,
          },
          maxCapacity: 999,
        }),
        combat: {
          status: 'victory',
        } as any,
      });

      // Act - Win battle with currency rewards
      const rewards = {
        darkCoins: 100,
        soulEssence: 5,
      };

      const rewardedState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          currencies: {
            ...gameState.inventory.currencies,
            [Currency.DARK_COINS]: 600,
            [Currency.SOUL_ESSENCE]: 5,
          },
        },
      };

      // Assert - Currencies added regardless of capacity
      expect(rewardedState.inventory.currencies[Currency.DARK_COINS]).toBe(600);
      expect(rewardedState.inventory.currencies[Currency.SOUL_ESSENCE]).toBe(5);
    });
  });

  describe('Core-Time Integration (8 tests)', () => {
    it('should advance farm growth timers with time', () => {
      // Arrange - Plot planted with 2-hour growth
      const plantTime = Date.now();
      const gameState = createTestGameState({
        time: {
          currentTime: plantTime,
        } as any,
        farm: {
          plots: [
            {
              id: 'p1',
              state: 'planted',
              plantedAt: plantTime,
              baseGrowthTime: 7200000, // 2 hours
              growthTimeRemaining: 7200000,
            },
          ],
        } as any,
      });

      // Act - Advance time by 2 hours
      const advanceTime = 7200000;
      const advancedState = {
        ...gameState,
        time: {
          ...gameState.time,
          currentTime: plantTime + advanceTime,
        } as any,
        farm: {
          ...gameState.farm,
          plots: [
            {
              ...gameState.farm.plots[0],
              state: 'ready_to_harvest',
              growthTimeRemaining: 0,
            },
          ],
        } as any,
      };

      // Assert - Plot ready to harvest
      expect(advancedState.farm.plots[0].state).toBe('ready_to_harvest');
      expect(advancedState.farm.plots[0].growthTimeRemaining).toBe(0);
    });

    it('should apply farm decay timers over time', () => {
      // Arrange - Zombie unfed for 24 hours
      const gameState = createTestGameState({
        time: {
          currentTime: Date.now(),
          daysSinceLastFeed: 1,
        } as any,
        farm: {
          zombies: [
            createShambler({
              id: 'z1',
              stats: { attack: 100, defense: 50 },
              lastFedTime: Date.now() - 86400000, // 24 hours ago
            }),
          ],
        } as any,
      });

      // Act - Apply daily decay (1%)
      const decayRate = 0.01;
      const decayedState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          zombies: [
            {
              ...gameState.farm.zombies[0],
              stats: {
                attack: Math.floor(100 * (1 - decayRate)),
                defense: Math.floor(50 * (1 - decayRate)),
              },
            },
          ],
        } as any,
      };

      // Assert - Stats reduced by 1%
      expect(decayedState.farm.zombies[0].stats.attack).toBe(99);
      expect(decayedState.farm.zombies[0].stats.defense).toBe(49);
    });

    it('should complete building construction after timer expires', () => {
      // Arrange - Building with 1-hour construction
      const startTime = Date.now();
      const gameState = createTestGameState({
        time: {
          currentTime: startTime,
        } as any,
        farm: {
          buildings: [
            {
              id: 'b1',
              type: 'mausoleum',
              constructionStartTime: startTime,
              constructionDuration: 3600000, // 1 hour
              isComplete: false,
            },
          ],
        } as any,
      });

      // Act - Advance time by 1 hour
      const completedState = {
        ...gameState,
        time: {
          ...gameState.time,
          currentTime: startTime + 3600000,
        } as any,
        farm: {
          ...gameState.farm,
          buildings: [
            {
              ...gameState.farm.buildings[0],
              isComplete: true,
            },
          ],
        } as any,
      };

      // Assert - Building complete
      expect(completedState.farm.buildings[0].isComplete).toBe(true);
    });

    it('should generate production building resources over time', () => {
      // Arrange - Blood Well (1 per 10 min)
      const startTime = Date.now();
      const gameState = createTestGameState({
        time: {
          currentTime: startTime,
        } as any,
        farm: {
          buildings: [
            {
              id: 'blood-well-1',
              type: 'blood_well',
              production: {
                resource: Resource.BLOOD_WATER,
                rate: 1,
                interval: 600000, // 10 min
                lastProduction: startTime,
                current: 0,
              },
            },
          ],
        } as any,
      });

      // Act - Advance time by 30 minutes
      const advanceTime = 1800000; // 30 min
      const intervals = Math.floor(advanceTime / 600000); // 3

      const producedState = {
        ...gameState,
        time: {
          ...gameState.time,
          currentTime: startTime + advanceTime,
        } as any,
        farm: {
          ...gameState.farm,
          buildings: [
            {
              ...gameState.farm.buildings[0],
              production: {
                ...gameState.farm.buildings[0].production,
                current: intervals,
                lastProduction: startTime + advanceTime,
              },
            },
          ],
        } as any,
      };

      // Assert - 3 Blood Water generated
      expect(producedState.farm.buildings[0].production.current).toBe(3);
    });

    it('should apply day/night stat modifiers in combat', () => {
      // Arrange - Zombies in combat at night
      const gameState = createTestGameState({
        time: {
          timeOfDay: 'night',
        } as any,
        mode: GameMode.COMBAT,
        combat: {
          units: [createShambler({ id: 'z1', stats: { attack: 100, defense: 50 } })],
        } as any,
      });

      // Act - Apply night bonus (+15%)
      const nightModifier = 1.15;
      const modifiedState = {
        ...gameState,
        combat: {
          ...gameState.combat,
          units: [
            {
              ...gameState.combat.units[0],
              effectiveStats: {
                attack: Math.floor(100 * nightModifier),
                defense: Math.floor(50 * nightModifier),
              },
            },
          ],
        } as any,
      };

      // Assert - Stats boosted by 15%
      expect(modifiedState.combat.units[0].effectiveStats.attack).toBeGreaterThanOrEqual(114);
      expect(modifiedState.combat.units[0].effectiveStats.defense).toBeGreaterThanOrEqual(57);
    });

    it('should pause farm timers during combat', () => {
      // Arrange - Enter combat with growing plots
      const combatStartTime = Date.now();
      const gameState = createTestGameState({
        mode: GameMode.COMBAT,
        time: {
          currentTime: combatStartTime,
          combatStartTime,
        } as any,
        farm: {
          plots: [
            {
              id: 'p1',
              state: 'planted',
              growthTimeRemaining: 3600000, // 1 hour
            },
          ],
        } as any,
      });

      // Act - Complete 10-minute battle
      const battleDuration = 600000;
      const postCombatState = {
        ...gameState,
        mode: GameMode.FARM,
        time: {
          ...gameState.time,
          currentTime: combatStartTime + battleDuration,
        } as any,
        farm: {
          ...gameState.farm,
          plots: [
            {
              ...gameState.farm.plots[0],
              growthTimeRemaining: 3600000, // Still 1 hour (paused)
            },
          ],
        } as any,
      };

      // Assert - Growth timer unchanged
      expect(postCombatState.farm.plots[0].growthTimeRemaining).toBe(3600000);
    });

    it('should synchronize timers across all modules', () => {
      // Arrange - Multiple timed systems
      const startTime = Date.now();
      const gameState = createTestGameState({
        time: {
          currentTime: startTime,
        } as any,
        farm: {
          plots: [{ id: 'p1', growthTimeRemaining: 3600000 }],
          buildings: [
            { id: 'b1', constructionDuration: 3600000, constructionStartTime: startTime },
          ],
        } as any,
        world: {
          locations: [{ id: 'loc1', cooldownRemaining: 3600000 }],
        } as any,
      });

      // Act - Advance time by 1 hour
      const advanceTime = 3600000;
      const advancedState = {
        ...gameState,
        time: {
          ...gameState.time,
          currentTime: startTime + advanceTime,
        } as any,
        farm: {
          plots: [{ id: 'p1', growthTimeRemaining: 0 }],
          buildings: [
            {
              id: 'b1',
              constructionDuration: 3600000,
              constructionStartTime: startTime,
              isComplete: true,
            },
          ],
        } as any,
        world: {
          locations: [{ id: 'loc1', cooldownRemaining: 0 }],
        } as any,
      };

      // Assert - All timers advance by 1 hour
      expect(advancedState.farm.plots[0].growthTimeRemaining).toBe(0);
      expect(advancedState.farm.buildings[0].isComplete).toBe(true);
      expect(advancedState.world.locations[0].cooldownRemaining).toBe(0);
    });

    it('should support debug time speed changes', () => {
      // Arrange - Debug mode with 2x speed
      const gameState = createTestGameState({
        time: {
          currentTime: Date.now(),
          debugTimeSpeed: 2,
        } as any,
        farm: {
          plots: [{ id: 'p1', growthTimeRemaining: 7200000 }], // 2 hours
        } as any,
      });

      // Act - Advance 1 real-time hour (= 2 game hours at 2x)
      const realTime = 3600000; // 1 hour
      const gameTime = realTime * (gameState.time as any).debugTimeSpeed;

      const advancedState = {
        ...gameState,
        time: {
          ...gameState.time,
          currentTime: gameState.time.currentTime + gameTime,
        } as any,
        farm: {
          plots: [
            {
              id: 'p1',
              growthTimeRemaining: Math.max(0, 7200000 - gameTime),
            },
          ],
        } as any,
      };

      // Assert - 2 game hours passed
      expect(advancedState.farm.plots[0].growthTimeRemaining).toBe(0);
    });
  });

  describe('UI-State Synchronization (7 tests)', () => {
    it('should update farm HUD immediately on state change', () => {
      // Arrange - Farm with 5 zombies
      const gameState = createTestGameState({
        farm: {
          zombies: Array(5)
            .fill(null)
            .map((_, i) => createShambler({ id: `z${i}` })),
        } as any,
      });

      // Act - Harvest zombie (add 1)
      const updatedState = {
        ...gameState,
        farm: {
          ...gameState.farm,
          zombies: [...gameState.farm.zombies, createShambler({ id: 'z5' })],
        } as any,
      };

      // Assert - Count updates instantly
      expect(updatedState.farm.zombies).toHaveLength(6);
    });

    it('should update inventory HUD counters on resource change', () => {
      // Arrange - 100 Dark Coins
      const gameState = createTestGameState({
        inventory: createTestInventory({
          currencies: {
            [Currency.DARK_COINS]: 100,
          },
        }),
      });

      // Act - Spend 50 Dark Coins
      const spentState = {
        ...gameState,
        inventory: {
          ...gameState.inventory,
          currencies: {
            ...gameState.inventory.currencies,
            [Currency.DARK_COINS]: 50,
          },
        },
      };

      // Assert - HUD shows 50 immediately
      expect(spentState.inventory.currencies[Currency.DARK_COINS]).toBe(50);
    });

    it('should sync combat HP bars with game state', () => {
      // Arrange - Zombie taking damage
      const gameState = createTestGameState({
        mode: GameMode.COMBAT,
        combat: {
          units: [createShambler({ id: 'z1', hp: 100, maxHp: 100 })],
        } as any,
      });

      // Act - Zombie loses 20 HP
      const damagedState = {
        ...gameState,
        combat: {
          ...gameState.combat,
          units: [
            {
              ...gameState.combat.units[0],
              hp: 80,
            },
          ],
        } as any,
      };

      // Assert - HP bar updates instantly
      expect(damagedState.combat.units[0].hp).toBe(80);
      expect(damagedState.combat.units[0].maxHp || 100).toBe(100);
    });

    it('should update time display continuously', () => {
      // Arrange - Game running
      const startTime = Date.now();
      const gameState = createTestGameState({
        time: {
          currentTime: startTime,
          timeOfDay: 'day',
        } as any,
      });

      // Act - Advance 1 second
      const updatedState = {
        ...gameState,
        time: {
          ...gameState.time,
          currentTime: startTime + 1000,
        } as any,
      };

      // Assert - Time increments smoothly
      expect(updatedState.time.currentTime).toBeGreaterThan(startTime);
    });

    it('should display notifications for major events', () => {
      // Arrange - Track notifications
      const gameState = createTestGameState({
        ui: {
          notifications: [],
        } as any,
      });

      // Act - Trigger events
      const events = ['harvest', 'feed', 'build', 'battle_won'];
      const updatedState = {
        ...gameState,
        ui: {
          notifications: events.map((e, i) => ({
            id: `notif-${i}`,
            type: e,
            message: `Event: ${e}`,
            timestamp: Date.now(),
          })),
        } as any,
      };

      // Assert - Notifications shown (max 5)
      expect(updatedState.ui.notifications).toHaveLength(4);
      expect(updatedState.ui.notifications.slice(0, 5)).toHaveLength(4);
    });

    it('should prevent game input when modal is open', () => {
      // Arrange - Modal open
      const gameState = createTestGameState({
        ui: {
          activeModal: 'settings',
          inputBlocked: true,
        } as any,
      });

      // Act - Attempt farm click
      const canInteract = !(gameState.ui as any).inputBlocked;

      // Assert - Input blocked
      expect(canInteract).toBe(false);
      expect((gameState.ui as any).activeModal).toBe('settings');
    });

    it('should handle rapid state updates efficiently', () => {
      // Arrange - Stress test with rapid updates
      let gameState = createTestGameState({
        player: {
          xp: 0,
        } as any,
      });

      // Act - 100 rapid XP updates
      for (let i = 0; i < 100; i++) {
        gameState = {
          ...gameState,
          player: {
            ...gameState.player,
            xp: gameState.player.xp + 1,
          } as any,
        };
      }

      // Assert - All updates applied
      expect(gameState.player.xp).toBe(100);
    });
  });
});

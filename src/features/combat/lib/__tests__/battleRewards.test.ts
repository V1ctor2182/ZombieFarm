/**
 * Battle Rewards Tests
 *
 * Tests Phase 6.3: Battle Rewards
 * Validates XP distribution, Dark Coins calculation, and loot generation.
 *
 * Test Coverage:
 * - XP calculation and distribution
 * - Dark Coins rewards
 * - Resource loot drops
 * - Special rewards (seeds, blueprints, Soul Essence)
 * - Conquest bonuses
 * - Retreat penalties
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import {
  calculateBattleRewards,
  distributeXP,
  generateLootDrops,
  applyConquestBonus,
  type BattleResult,
  type Rewards,
  type LootDrop,
  type Location,
} from '../battleRewards';
import { createMockZombie } from '../../test-utils/combatTestHelpers';
import type { Zombie } from '../../../../types/farm';
import type { CombatUnit } from '../../../../types/combat';

describe('Battle Rewards - XP Calculation', () => {
  it('should calculate base XP based on enemy levels', () => {
    const battleResult: BattleResult = {
      victory: true,
      survivors: [createMockZombie({ id: 'zombie1', level: 3 })],
      casualties: [createMockZombie({ id: 'zombie_dead', level: 2 })], // One casualty
      enemiesDefeated: [
        { id: 'enemy1', type: 'Peasant', level: 2 },
        { id: 'enemy2', type: 'Soldier', level: 3 },
      ],
      location: { id: 'village_1', tier: 1, isFirstClear: false } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    // Base XP: (level * 10) per enemy = (2 * 10) + (3 * 10) = 50 XP (no flawless bonus due to casualty)
    expect(rewards.xp).toBe(50);
  });

  it('should grant bonus XP for flawless victory (no casualties)', () => {
    const battleResult: BattleResult = {
      victory: true,
      survivors: [
        createMockZombie({ id: 'zombie1' }),
        createMockZombie({ id: 'zombie2' }),
      ],
      casualties: [], // No deaths
      enemiesDefeated: [
        { id: 'enemy1', type: 'Peasant', level: 2 },
      ],
      location: { id: 'village_1', tier: 1, isFirstClear: false } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    // Flawless victory grants +50% XP bonus
    const baseXP = 20; // 2 * 10
    const bonusXP = baseXP * 1.5;
    expect(rewards.xp).toBe(bonusXP);
  });

  it('should distribute XP evenly among survivors', () => {
    const survivors: Zombie[] = [
      createMockZombie({ id: 'zombie1', level: 3, xp: 100 }),
      createMockZombie({ id: 'zombie2', level: 2, xp: 50 }),
      createMockZombie({ id: 'zombie3', level: 1, xp: 0 }),
    ];

    const totalXP = 90; // Will be divided by 3 = 30 XP each

    const result = distributeXP(survivors, totalXP);

    expect(result[0].xp).toBe(130); // 100 + 30
    expect(result[1].xp).toBe(80);  // 50 + 30
    expect(result[2].xp).toBe(30);  // 0 + 30
  });

  it('should handle single survivor receiving all XP', () => {
    const survivors: Zombie[] = [
      createMockZombie({ id: 'zombie1', level: 5, xp: 200 }),
    ];

    const totalXP = 100;

    const result = distributeXP(survivors, totalXP);

    expect(result[0].xp).toBe(300); // 200 + 100
  });

  it('should not grant XP on defeat', () => {
    const battleResult: BattleResult = {
      victory: false, // Defeat
      survivors: [],
      casualties: [createMockZombie({ id: 'zombie1' })],
      enemiesDefeated: [],
      location: { id: 'village_1', tier: 1, isFirstClear: false } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    expect(rewards.xp).toBe(0);
  });
});

describe('Battle Rewards - Dark Coins', () => {
  it('should calculate base Dark Coins based on enemy levels', () => {
    const battleResult: BattleResult = {
      victory: true,
      survivors: [createMockZombie({ id: 'zombie1' })],
      casualties: [],
      enemiesDefeated: [
        { id: 'enemy1', type: 'Peasant', level: 2 },
        { id: 'enemy2', type: 'Soldier', level: 4 },
      ],
      location: { id: 'village_1', tier: 1, isFirstClear: false } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    // Base coins: (level * 5) per enemy = (2 * 5) + (4 * 5) = 30 coins
    expect(rewards.darkCoins).toBe(30);
  });

  it('should apply conquest bonus on first clear (+50%)', () => {
    const battleResult: BattleResult = {
      victory: true,
      survivors: [createMockZombie({ id: 'zombie1' })],
      casualties: [],
      enemiesDefeated: [
        { id: 'enemy1', type: 'Peasant', level: 2 },
      ],
      location: { id: 'village_1', tier: 1, isFirstClear: true } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    // Base: 2 * 5 = 10 coins
    // First clear bonus: +50% = 15 coins
    expect(rewards.darkCoins).toBe(15);
  });

  it('should apply difficulty multiplier based on location tier', () => {
    const battleResult: BattleResult = {
      victory: true,
      survivors: [createMockZombie({ id: 'zombie1' })],
      casualties: [],
      enemiesDefeated: [
        { id: 'enemy1', type: 'Peasant', level: 2 },
      ],
      location: { id: 'castle_1', tier: 3, isFirstClear: false } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    // Base: 2 * 5 = 10 coins
    // Tier 3 multiplier: 2.0x = 20 coins
    expect(rewards.darkCoins).toBeGreaterThan(10);
  });

  it('should not grant coins on defeat', () => {
    const battleResult: BattleResult = {
      victory: false,
      survivors: [],
      casualties: [createMockZombie({ id: 'zombie1' })],
      enemiesDefeated: [],
      location: { id: 'village_1', tier: 1, isFirstClear: false } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    expect(rewards.darkCoins).toBe(0);
  });
});

describe('Battle Rewards - Resource Loot', () => {
  it('should generate random loot drops based on location tier', () => {
    const location: Location = {
      id: 'village_1',
      tier: 1,
      isFirstClear: false,
      lootTable: ['Bones', 'Rotten Wood', 'Corpse Dust'],
    };

    // Use seeded RNG for deterministic tests
    const rng = {
      random: () => 0.5, // Fixed value for testing
    };

    const loot = generateLootDrops(location, rng as any);

    expect(loot).toBeDefined();
    expect(Array.isArray(loot)).toBe(true);
  });

  it('should increase loot quantity for higher tiers', () => {
    const lowTierLocation: Location = {
      id: 'village_1',
      tier: 1,
      isFirstClear: false,
      lootTable: ['Bones'],
    };

    const highTierLocation: Location = {
      id: 'castle_1',
      tier: 5,
      isFirstClear: false,
      lootTable: ['Bones'],
    };

    const rng = { random: () => 0.5 };

    const lowTierLoot = generateLootDrops(lowTierLocation, rng as any);
    const highTierLoot = generateLootDrops(highTierLocation, rng as any);

    // Higher tier should generally drop more items
    const lowTierTotal = lowTierLoot.reduce((sum, item) => sum + item.quantity, 0);
    const highTierTotal = highTierLoot.reduce((sum, item) => sum + item.quantity, 0);

    expect(highTierTotal).toBeGreaterThanOrEqual(lowTierTotal);
  });

  it('should respect location-specific loot tables', () => {
    const location: Location = {
      id: 'lumber_mill',
      tier: 2,
      isFirstClear: false,
      lootTable: ['Rotten Wood'], // Only drops wood
    };

    const rng = { random: () => 0.5 };
    const loot = generateLootDrops(location, rng as any);

    // All loot should be Rotten Wood
    expect(loot.every((item) => item.resource === 'Rotten Wood')).toBe(true);
  });

  it('should grant no loot on defeat', () => {
    const battleResult: BattleResult = {
      victory: false,
      survivors: [],
      casualties: [createMockZombie({ id: 'zombie1' })],
      enemiesDefeated: [],
      location: { id: 'village_1', tier: 1, isFirstClear: false, lootTable: ['Bones'] } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    expect(rewards.resources).toHaveLength(0);
  });
});

describe('Battle Rewards - Special Rewards', () => {
  it('should grant zombie seeds on first clear (rare, 5% chance)', () => {
    const battleResult: BattleResult = {
      victory: true,
      survivors: [createMockZombie({ id: 'zombie1' })],
      casualties: [],
      enemiesDefeated: [
        { id: 'enemy1', type: 'Peasant', level: 2 },
      ],
      location: { id: 'village_1', tier: 1, isFirstClear: true } as Location,
    };

    // Use seeded RNG to force seed drop
    const rng = { random: () => 0.03 }; // Below 5% threshold

    const rewards = calculateBattleRewards(battleResult, rng as any);

    // May include zombie seed
    expect(rewards.specialRewards).toBeDefined();
  });

  it('should grant blueprints on first clear (rare, 3% chance)', () => {
    const battleResult: BattleResult = {
      victory: true,
      survivors: [createMockZombie({ id: 'zombie1' })],
      casualties: [],
      enemiesDefeated: [
        { id: 'enemy1', type: 'Soldier', level: 3 },
      ],
      location: { id: 'military_camp', tier: 2, isFirstClear: true } as Location,
    };

    const rng = { random: () => 0.01 }; // Below 3% threshold

    const rewards = calculateBattleRewards(battleResult, rng as any);

    expect(rewards.specialRewards).toBeDefined();
  });

  it('should grant Soul Essence for epic enemies/bosses', () => {
    const battleResult: BattleResult = {
      victory: true,
      survivors: [createMockZombie({ id: 'zombie1' })],
      casualties: [],
      enemiesDefeated: [
        { id: 'boss1', type: 'Paladin', level: 10, isBoss: true },
      ],
      location: { id: 'cathedral', tier: 5, isFirstClear: true } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    // Boss kills grant Soul Essence
    expect(rewards.soulEssence).toBeGreaterThan(0);
  });

  it('should not grant special rewards on repeated clears', () => {
    const battleResult: BattleResult = {
      victory: true,
      survivors: [createMockZombie({ id: 'zombie1' })],
      casualties: [],
      enemiesDefeated: [
        { id: 'enemy1', type: 'Peasant', level: 2 },
      ],
      location: { id: 'village_1', tier: 1, isFirstClear: false } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    // Seeds and blueprints only on first clear
    expect(rewards.specialRewards.filter((r) => r.type === 'seed' || r.type === 'blueprint')).toHaveLength(0);
  });
});

describe('Battle Rewards - Conquest Bonuses', () => {
  it('should apply +50% bonus on first location clear', () => {
    const baseRewards: Rewards = {
      xp: 100,
      darkCoins: 50,
      resources: [],
      specialRewards: [],
      soulEssence: 0,
    };

    const bonusRewards = applyConquestBonus(baseRewards, true);

    expect(bonusRewards.xp).toBe(150); // +50%
    expect(bonusRewards.darkCoins).toBe(75); // +50%
  });

  it('should not apply bonus on repeated clears', () => {
    const baseRewards: Rewards = {
      xp: 100,
      darkCoins: 50,
      resources: [],
      specialRewards: [],
      soulEssence: 0,
    };

    const normalRewards = applyConquestBonus(baseRewards, false);

    expect(normalRewards.xp).toBe(100); // No bonus
    expect(normalRewards.darkCoins).toBe(50); // No bonus
  });
});

describe('Battle Rewards - Retreat Penalties', () => {
  it('should grant partial rewards (50% XP) on retreat', () => {
    const battleResult: BattleResult = {
      victory: false,
      retreat: true,
      survivors: [createMockZombie({ id: 'zombie1' })],
      casualties: [],
      enemiesDefeated: [
        { id: 'enemy1', type: 'Peasant', level: 2 },
      ],
      location: { id: 'village_1', tier: 1, isFirstClear: false } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    // Base XP would be 20, retreat grants 50% = 10
    expect(rewards.xp).toBe(10);
  });

  it('should grant no coins on retreat', () => {
    const battleResult: BattleResult = {
      victory: false,
      retreat: true,
      survivors: [createMockZombie({ id: 'zombie1' })],
      casualties: [],
      enemiesDefeated: [
        { id: 'enemy1', type: 'Peasant', level: 2 },
      ],
      location: { id: 'village_1', tier: 1, isFirstClear: false } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    expect(rewards.darkCoins).toBe(0);
  });

  it('should grant no conquest progress on retreat', () => {
    const battleResult: BattleResult = {
      victory: false,
      retreat: true,
      survivors: [createMockZombie({ id: 'zombie1' })],
      casualties: [],
      enemiesDefeated: [],
      location: { id: 'village_1', tier: 1, isFirstClear: true } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    // Location should NOT be marked as conquered
    expect(rewards.locationConquered).toBe(false);
  });
});

describe('Battle Rewards - Edge Cases', () => {
  it('should handle battles with no enemies defeated', () => {
    const battleResult: BattleResult = {
      victory: false,
      survivors: [],
      casualties: [createMockZombie({ id: 'zombie1' })],
      enemiesDefeated: [], // No kills
      location: { id: 'village_1', tier: 1, isFirstClear: false } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    expect(rewards.xp).toBe(0);
    expect(rewards.darkCoins).toBe(0);
  });

  it('should handle maximum rewards for epic victories', () => {
    const battleResult: BattleResult = {
      victory: true,
      survivors: [
        createMockZombie({ id: 'zombie1' }),
        createMockZombie({ id: 'zombie2' }),
        createMockZombie({ id: 'zombie3' }),
      ],
      casualties: [], // Flawless
      enemiesDefeated: Array.from({ length: 10 }, (_, i) => ({
        id: `enemy${i}`,
        type: 'Knight',
        level: 10,
      })),
      location: { id: 'castle', tier: 5, isFirstClear: true } as Location,
    };

    const rewards = calculateBattleRewards(battleResult);

    // Epic rewards
    expect(rewards.xp).toBeGreaterThan(1000);
    expect(rewards.darkCoins).toBeGreaterThan(500);
  });

  it('should handle empty survivors array', () => {
    const survivors: Zombie[] = [];
    const totalXP = 100;

    const result = distributeXP(survivors, totalXP);

    expect(result).toHaveLength(0);
  });
});

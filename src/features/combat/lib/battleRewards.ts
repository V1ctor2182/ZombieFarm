/**
 * Battle Rewards System
 *
 * Implements Phase 6.3: Battle rewards calculation
 * Handles XP distribution, Dark Coins, loot drops, and special rewards.
 *
 * Per DOMAIN-COMBAT.md:
 * - XP: Base (enemyLevel * 10) + flawless bonus (+50%)
 * - Dark Coins: Base (enemyLevel * 5) + conquest bonus (+50% first clear)
 * - Resources: Random loot drops based on location tier
 * - Special Rewards: Seeds (5%), Blueprints (3%), Soul Essence (bosses)
 * - Retreat: 50% XP, no coins/loot
 */

import type { Zombie } from '../../../types/farm';
import type { CombatUnit } from '../../../types/combat';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Battle Result
 *
 * Outcome of a completed battle
 */
export interface BattleResult {
  /** Was battle won? */
  readonly victory: boolean;

  /** Was battle retreated? */
  readonly retreat?: boolean;

  /** Surviving zombies */
  readonly survivors: ReadonlyArray<Zombie | CombatUnit>;

  /** Casualties (dead zombies) */
  readonly casualties: ReadonlyArray<Zombie | CombatUnit>;

  /** Enemies defeated */
  readonly enemiesDefeated: ReadonlyArray<EnemyDefeated>;

  /** Location raided */
  readonly location: Location;
}

/**
 * Enemy Defeated
 */
export interface EnemyDefeated {
  /** Enemy ID */
  readonly id: string;

  /** Enemy type */
  readonly type: string;

  /** Enemy level */
  readonly level: number;

  /** Is boss? */
  readonly isBoss?: boolean;
}

/**
 * Location
 */
export interface Location {
  /** Location ID */
  readonly id: string;

  /** Location tier (1-5) */
  readonly tier: number;

  /** Is this first clear? */
  readonly isFirstClear: boolean;

  /** Loot table (optional) */
  readonly lootTable?: ReadonlyArray<string>;
}

/**
 * Rewards
 */
export interface Rewards {
  /** Experience points */
  readonly xp: number;

  /** Dark Coins earned */
  readonly darkCoins: number;

  /** Resource loot drops */
  readonly resources: ReadonlyArray<LootDrop>;

  /** Special rewards (seeds, blueprints) */
  readonly specialRewards: ReadonlyArray<SpecialReward>;

  /** Soul Essence (from bosses) */
  readonly soulEssence: number;

  /** Was location conquered? */
  readonly locationConquered?: boolean;
}

/**
 * Loot Drop
 */
export interface LootDrop {
  /** Resource type */
  readonly resource: string;

  /** Quantity dropped */
  readonly quantity: number;
}

/**
 * Special Reward
 */
export interface SpecialReward {
  /** Reward type */
  readonly type: 'seed' | 'blueprint' | 'unlock';

  /** Reward ID */
  readonly id: string;

  /** Display name */
  readonly name: string;
}

/**
 * Random number generator interface
 */
export interface Random {
  random(): number;
}

// ============================================================================
// REWARD CALCULATION
// ============================================================================

/**
 * Calculate battle rewards
 *
 * Per DOMAIN-COMBAT.md:
 * - XP: (enemyLevel * 10) per enemy, +50% for flawless victory
 * - Dark Coins: (enemyLevel * 5) per enemy, +50% for first clear
 * - Loot: Random based on location tier
 * - Special: Seeds (5%), Blueprints (3%), Soul Essence (bosses)
 *
 * @param result - Battle result
 * @param rng - Random number generator (optional, for testing)
 * @returns Calculated rewards
 */
export function calculateBattleRewards(result: BattleResult, rng?: Random): Rewards {
  // No rewards on defeat (unless retreat with partial XP)
  if (!result.victory && !result.retreat) {
    return {
      xp: 0,
      darkCoins: 0,
      resources: [],
      specialRewards: [],
      soulEssence: 0,
      locationConquered: false,
    };
  }

  // Calculate base XP
  let xp = result.enemiesDefeated.reduce((total, enemy) => total + enemy.level * 10, 0);

  // Flawless victory bonus (+50% XP)
  if (result.victory && result.casualties.length === 0) {
    xp = Math.floor(xp * 1.5);
  }

  // Retreat penalty (50% XP, no other rewards)
  if (result.retreat) {
    return {
      xp: Math.floor(xp * 0.5),
      darkCoins: 0,
      resources: [],
      specialRewards: [],
      soulEssence: 0,
      locationConquered: false,
    };
  }

  // Calculate base Dark Coins
  let darkCoins = result.enemiesDefeated.reduce((total, enemy) => total + enemy.level * 5, 0);

  // Apply difficulty multiplier based on tier
  const tierMultiplier = getTierMultiplier(result.location.tier);
  darkCoins = Math.floor(darkCoins * tierMultiplier);

  // Conquest bonus (+50% on first clear)
  if (result.location.isFirstClear) {
    darkCoins = Math.floor(darkCoins * 1.5);
  }

  // Generate loot drops
  const resources = generateLootDrops(result.location, rng || Math);

  // Generate special rewards
  const specialRewards = generateSpecialRewards(result, rng || Math);

  // Calculate Soul Essence (from bosses)
  const soulEssence = result.enemiesDefeated
    .filter((enemy) => enemy.isBoss)
    .reduce((total) => total + 1, 0);

  return {
    xp,
    darkCoins,
    resources,
    specialRewards,
    soulEssence,
    locationConquered: result.victory,
  };
}

/**
 * Get tier-based difficulty multiplier
 */
function getTierMultiplier(tier: number): number {
  switch (tier) {
    case 1:
      return 1.0;
    case 2:
      return 1.25;
    case 3:
      return 2.0;
    case 4:
      return 2.5;
    case 5:
      return 3.0;
    default:
      return 1.0;
  }
}

// ============================================================================
// XP DISTRIBUTION
// ============================================================================

/**
 * Distribute XP evenly among survivors
 *
 * Per DOMAIN-COMBAT.md:
 * - Divide total XP by number of survivors
 * - Add XP to each survivor's current XP
 *
 * @param survivors - Zombies that survived battle
 * @param totalXP - Total XP to distribute
 * @returns Zombies with updated XP
 */
export function distributeXP(
  survivors: ReadonlyArray<Zombie>,
  totalXP: number
): ReadonlyArray<Zombie> {
  if (survivors.length === 0) return [];

  const xpPerZombie = Math.floor(totalXP / survivors.length);

  return survivors.map((zombie) => ({
    ...zombie,
    xp: zombie.xp + xpPerZombie,
  }));
}

// ============================================================================
// LOOT GENERATION
// ============================================================================

/**
 * Generate random loot drops
 *
 * Per DOMAIN-COMBAT.md:
 * - Loot table based on location
 * - Quantity scales with tier
 * - RNG-based drop rates
 *
 * @param location - Location raided
 * @param rng - Random number generator
 * @returns Array of loot drops
 */
export function generateLootDrops(location: Location, rng: Random): ReadonlyArray<LootDrop> {
  const lootTable = location.lootTable || ['Bones', 'Rotten Wood', 'Corpse Dust'];
  const drops: LootDrop[] = [];

  // Generate 1-3 loot drops based on tier
  const numDrops = Math.min(3, 1 + Math.floor(location.tier / 2));

  for (let i = 0; i < numDrops; i++) {
    const resourceIndex = Math.floor(rng.random() * lootTable.length);
    const resource = lootTable[resourceIndex];

    // Quantity scales with tier (tier 1: 1-5, tier 5: 5-25)
    const minQuantity = location.tier;
    const maxQuantity = location.tier * 5;
    const quantity = minQuantity + Math.floor(rng.random() * (maxQuantity - minQuantity + 1));

    drops.push({
      resource,
      quantity,
    });
  }

  return drops;
}

/**
 * Generate special rewards
 *
 * Per DOMAIN-COMBAT.md:
 * - Seeds: 5% chance on first clear
 * - Blueprints: 3% chance on first clear
 *
 * @param result - Battle result
 * @param rng - Random number generator
 * @returns Array of special rewards
 */
function generateSpecialRewards(result: BattleResult, rng: Random): ReadonlyArray<SpecialReward> {
  const rewards: SpecialReward[] = [];

  // Only on first clear
  if (!result.location.isFirstClear) {
    return rewards;
  }

  // Zombie seed (5% chance)
  if (rng.random() < 0.05) {
    rewards.push({
      type: 'seed',
      id: `seed_${result.location.id}`,
      name: 'Zombie Seed',
    });
  }

  // Blueprint (3% chance)
  if (rng.random() < 0.03) {
    rewards.push({
      type: 'blueprint',
      id: `blueprint_${result.location.id}`,
      name: 'Structure Blueprint',
    });
  }

  return rewards;
}

// ============================================================================
// CONQUEST BONUS
// ============================================================================

/**
 * Apply conquest bonus to rewards
 *
 * Per DOMAIN-COMBAT.md:
 * - First clear: +50% XP and Dark Coins
 *
 * @param rewards - Base rewards
 * @param isFirstClear - Is this first clear of location?
 * @returns Rewards with bonus applied
 */
export function applyConquestBonus(rewards: Rewards, isFirstClear: boolean): Rewards {
  if (!isFirstClear) {
    return rewards;
  }

  return {
    ...rewards,
    xp: Math.floor(rewards.xp * 1.5),
    darkCoins: Math.floor(rewards.darkCoins * 1.5),
  };
}

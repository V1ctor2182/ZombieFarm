/**
 * Seed Inventory Helper Functions
 *
 * Provides utility functions for managing zombie seeds in the player's inventory.
 *
 * @module features/farm/lib/seedInventory
 */

import type { GameState } from '../../../types/global';
import type { SeedType } from '../../../types/resources';
import { gameConfig } from '../../../lib/config/zombieFarmConfig';

/**
 * Seed Information
 *
 * Extended seed data combining config with inventory count
 */
export interface SeedInfo {
  /** Seed type ID */
  readonly type: SeedType;

  /** Display name */
  readonly name: string;

  /** Description */
  readonly description: string;

  /** Zombie type this seed produces */
  readonly zombieType: string;

  /** Purchase cost */
  readonly cost: {
    readonly currencies?: Readonly<Record<string, number>>;
    readonly resources?: Readonly<Record<string, number>>;
  };

  /** Current count in inventory */
  readonly count: number;

  /** Tier (basic, advanced, elite, special) */
  readonly tier: 'basic' | 'advanced' | 'elite' | 'special';

  /** Is available from start? */
  readonly availableFromStart: boolean;

  /** Requires unlock condition */
  readonly requiresUnlock?: string;

  /** Is currently unlocked for player */
  readonly isUnlocked: boolean;
}

/**
 * Get available seeds from inventory
 *
 * Returns all seeds the player currently has in their inventory (count > 0).
 *
 * @param state - Current game state
 * @returns Array of seed information for seeds with count > 0
 */
export function getAvailableSeeds(state: GameState): SeedInfo[] {
  const inventory = state.inventory;
  const seeds = inventory.seeds;
  const playerLevel = state.player.level;
  const unlockedTech = state.player.unlockedTech;

  const availableSeeds: SeedInfo[] = [];

  // Iterate through all seed types in configuration
  Object.entries(gameConfig.SEEDS).forEach(([seedTypeKey, seedConfig]) => {
    const seedType = seedTypeKey as SeedType;
    const count = seeds[seedType] || 0;

    // Only include seeds with count > 0
    if (count > 0) {
      // Determine tier based on seed type
      let tier: 'basic' | 'advanced' | 'elite' | 'special';
      if (seedType.includes('shambler') || seedType.includes('runner')) {
        tier = 'basic';
      } else if (seedType.includes('brute') || seedType.includes('spitter') || seedType.includes('ghoul')) {
        tier = 'advanced';
      } else if (seedType.includes('abomination') || seedType.includes('lich') || seedType.includes('knight')) {
        tier = 'elite';
      } else {
        tier = 'special';
      }

      // Check if unlocked (simplified - would need full unlock logic)
      const availableFromStart = 'availableFromStart' in seedConfig ? seedConfig.availableFromStart : false;
      const requiresUnlock = 'requiresUnlock' in seedConfig ? seedConfig.requiresUnlock : undefined;
      const isUnlocked = availableFromStart || checkUnlockCondition(requiresUnlock, playerLevel, unlockedTech);

      availableSeeds.push({
        type: seedType,
        name: seedConfig.name,
        description: seedConfig.description,
        zombieType: seedConfig.zombieType,
        cost: seedConfig.cost,
        count,
        tier,
        availableFromStart,
        requiresUnlock,
        isUnlocked,
      });
    }
  });

  return availableSeeds;
}

/**
 * Get all seeds (including unavailable ones)
 *
 * Returns all configured seeds with their inventory counts (may be 0).
 * Useful for shop/crafting UIs.
 *
 * @param state - Current game state
 * @returns Array of all seed information
 */
export function getAllSeeds(state: GameState): SeedInfo[] {
  const inventory = state.inventory;
  const seeds = inventory.seeds;
  const playerLevel = state.player.level;
  const unlockedTech = state.player.unlockedTech;

  const allSeeds: SeedInfo[] = [];

  Object.entries(gameConfig.SEEDS).forEach(([seedTypeKey, seedConfig]) => {
    const seedType = seedTypeKey as SeedType;
    const count = seeds[seedType] || 0;

    let tier: 'basic' | 'advanced' | 'elite' | 'special';
    if (seedType.includes('shambler') || seedType.includes('runner')) {
      tier = 'basic';
    } else if (seedType.includes('brute') || seedType.includes('spitter') || seedType.includes('ghoul')) {
      tier = 'advanced';
    } else if (seedType.includes('abomination') || seedType.includes('lich') || seedType.includes('knight')) {
      tier = 'elite';
    } else {
      tier = 'special';
    }

    const availableFromStart = 'availableFromStart' in seedConfig ? seedConfig.availableFromStart : false;
    const requiresUnlock = 'requiresUnlock' in seedConfig ? seedConfig.requiresUnlock : undefined;
    const isUnlocked = availableFromStart || checkUnlockCondition(requiresUnlock, playerLevel, unlockedTech);

    allSeeds.push({
      type: seedType,
      name: seedConfig.name,
      description: seedConfig.description,
      zombieType: seedConfig.zombieType,
      cost: seedConfig.cost,
      count,
      tier,
      availableFromStart,
      requiresUnlock,
      isUnlocked,
    });
  });

  return allSeeds;
}

/**
 * Get seed count for a specific seed type
 *
 * @param state - Current game state
 * @param seedType - Seed type to query
 * @returns Number of seeds in inventory (0 if none)
 */
export function getSeedCount(state: GameState, seedType: SeedType): number {
  return state.inventory.seeds[seedType] || 0;
}

/**
 * Check if player has at least one seed of any type
 *
 * @param state - Current game state
 * @returns True if player has any seeds
 */
export function hasAnySeeds(state: GameState): boolean {
  const seeds = state.inventory.seeds;
  return Object.values(seeds).some((count) => count > 0);
}

/**
 * Get seeds by tier
 *
 * @param state - Current game state
 * @param tier - Tier to filter by
 * @returns Seeds matching the specified tier
 */
export function getSeedsByTier(state: GameState, tier: 'basic' | 'advanced' | 'elite' | 'special'): SeedInfo[] {
  const allSeeds = getAvailableSeeds(state);
  return allSeeds.filter((seed) => seed.tier === tier);
}

/**
 * Check if player can afford a seed
 *
 * @param state - Current game state
 * @param seedType - Seed type to check
 * @returns True if player has enough currency to buy the seed
 */
export function canAffordSeed(state: GameState, seedType: SeedType): boolean {
  const seedConfig = gameConfig.SEEDS[seedType];
  if (!seedConfig) return false;

  const currencies = state.inventory.currencies;
  const cost = seedConfig.cost.currencies;

  if (!cost) return true; // No cost

  // Check all currency requirements
  for (const [currencyKey, amount] of Object.entries(cost)) {
    const playerAmount = currencies[currencyKey as keyof typeof currencies] || 0;
    if (playerAmount < amount) {
      return false;
    }
  }

  return true;
}

/**
 * Check unlock condition
 *
 * Simple unlock condition checker. Checks:
 * - Level requirements (e.g., "necromancer_level_3" -> requires level 3+)
 * - Tech requirements (checks unlockedTech array)
 *
 * @param requiresUnlock - Unlock condition string
 * @param playerLevel - Current player level
 * @param unlockedTech - Array of unlocked tech IDs
 * @returns True if unlocked
 */
function checkUnlockCondition(requiresUnlock: string | undefined, playerLevel: number, unlockedTech: readonly string[]): boolean {
  if (!requiresUnlock) return true;

  // Check level requirement
  const levelMatch = requiresUnlock.match(/level_(\d+)/);
  if (levelMatch) {
    const requiredLevel = parseInt(levelMatch[1], 10);
    if (playerLevel < requiredLevel) return false;
  }

  // Check tech unlock
  if (unlockedTech.includes(requiresUnlock)) {
    return true;
  }

  // Default: not unlocked
  return false;
}

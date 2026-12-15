/**
 * Island Travel System
 *
 * Handles island travel validation, cost deduction, and state transitions.
 * Works with gameMachine to orchestrate travel between islands.
 */

import { IslandType } from '@/types/island';
import { ISLAND_CONFIG } from '@/lib/config/islands';
import type { GameState } from '@/types/global';

/**
 * Travel validation result
 */
export interface TravelValidationResult {
  canTravel: boolean;
  reason?: string;
  missingRequirements?: string[];
  cost?: {
    darkCoins: number;
    soulEssence: number;
  };
}

/**
 * Validate if player can travel to island
 *
 * Checks:
 * 1. Island is unlocked
 * 2. Not already on the island
 * 3. Has enough resources to pay travel cost
 *
 * @param targetIsland - Island to travel to
 * @param gameState - Current game state
 * @returns Validation result with detailed information
 */
export function validateTravel(
  targetIsland: IslandType,
  gameState: GameState
): TravelValidationResult {
  const config = ISLAND_CONFIG[targetIsland];
  const islandState = gameState.world.islands[targetIsland];
  const currentIsland = gameState.world.currentIsland;

  // Check if already on the island
  if (currentIsland === targetIsland) {
    return {
      canTravel: false,
      reason: 'Already on this island',
    };
  }

  // Check if island is unlocked
  if (!islandState.unlocked) {
    return {
      canTravel: false,
      reason: 'Island not unlocked',
      missingRequirements: ['Island must be unlocked first'],
    };
  }

  // Check travel cost
  if (config.travelCost) {
    const { darkCoins = 0, soulEssence = 0 } = config.travelCost;
    const playerDarkCoins = gameState.inventory.currencies.darkCoins || 0;
    const playerSoulEssence = gameState.inventory.currencies.soulEssence || 0;

    const missingRequirements: string[] = [];

    if (darkCoins > 0 && playerDarkCoins < darkCoins) {
      missingRequirements.push(
        `Need ${darkCoins} Dark Coins (have ${playerDarkCoins})`
      );
    }

    if (soulEssence > 0 && playerSoulEssence < soulEssence) {
      missingRequirements.push(
        `Need ${soulEssence} Soul Essence (have ${playerSoulEssence})`
      );
    }

    if (missingRequirements.length > 0) {
      return {
        canTravel: false,
        reason: 'Insufficient resources for travel',
        missingRequirements,
        cost: { darkCoins, soulEssence },
      };
    }

    return {
      canTravel: true,
      cost: { darkCoins, soulEssence },
    };
  }

  // No travel cost - can travel freely
  return {
    canTravel: true,
    cost: { darkCoins: 0, soulEssence: 0 },
  };
}

/**
 * Calculate travel cost deduction
 *
 * Returns the updated inventory after deducting travel costs.
 *
 * @param targetIsland - Island to travel to
 * @param currentInventory - Current inventory state
 * @returns Updated inventory with travel costs deducted
 */
export function deductTravelCost(
  targetIsland: IslandType,
  currentInventory: GameState['inventory']
): GameState['inventory'] {
  const config = ISLAND_CONFIG[targetIsland];

  if (!config.travelCost) {
    return currentInventory; // No cost, return unchanged
  }

  const { darkCoins = 0, soulEssence = 0 } = config.travelCost;

  return {
    ...currentInventory,
    currencies: {
      ...currentInventory.currencies,
      darkCoins: Math.max(0, currentInventory.currencies.darkCoins - darkCoins),
      soulEssence: Math.max(
        0,
        currentInventory.currencies.soulEssence - soulEssence
      ),
    },
  };
}

/**
 * Check if island unlock requirements are met
 *
 * @param targetIsland - Island to check
 * @param gameState - Current game state
 * @returns True if all requirements are met
 */
export function meetsUnlockRequirements(
  targetIsland: IslandType,
  gameState: GameState
): boolean {
  const config = ISLAND_CONFIG[targetIsland];

  // No requirements - always met (e.g., Graveyard Farm)
  if (!config.unlockRequirements) {
    return true;
  }

  const {
    zombiesRaised,
    raidsCompleted,
    playerLevel,
    buildings,
    zombieTypes,
    unlockedIslands,
  } = config.unlockRequirements;

  // Check zombies raised
  if (
    zombiesRaised !== undefined &&
    gameState.player.stats.totalZombiesRaised < zombiesRaised
  ) {
    return false;
  }

  // Check raids completed
  if (
    raidsCompleted !== undefined &&
    gameState.player.stats.raidsCompleted < raidsCompleted
  ) {
    return false;
  }

  // Check player level
  if (playerLevel !== undefined && gameState.player.level < playerLevel) {
    return false;
  }

  // Check buildings (TODO: implement when building system exists)
  if (buildings !== undefined && buildings.length > 0) {
    // For now, assume not met
    console.warn('Building requirements not yet implemented');
    return false;
  }

  // Check zombie types (TODO: implement when zombie type tracking exists)
  if (zombieTypes !== undefined && zombieTypes.length > 0) {
    // For now, assume not met
    console.warn('Zombie type requirements not yet implemented');
    return false;
  }

  // Check unlocked islands
  if (unlockedIslands !== undefined && unlockedIslands.length > 0) {
    const hasAll = unlockedIslands.every((requiredIsland) =>
      gameState.world.unlockedIslands.includes(requiredIsland)
    );
    if (!hasAll) {
      return false;
    }
  }

  return true;
}

/**
 * Check if player can afford to unlock island
 *
 * @param targetIsland - Island to unlock
 * @param gameState - Current game state
 * @returns True if player has enough resources
 */
export function canAffordUnlock(
  targetIsland: IslandType,
  gameState: GameState
): boolean {
  const config = ISLAND_CONFIG[targetIsland];

  // No unlock cost
  if (!config.unlockCost) {
    return true;
  }

  const { darkCoins = 0, soulEssence = 0 } = config.unlockCost;
  const playerDarkCoins = gameState.inventory.currencies.darkCoins || 0;
  const playerSoulEssence = gameState.inventory.currencies.soulEssence || 0;

  return playerDarkCoins >= darkCoins && playerSoulEssence >= soulEssence;
}

/**
 * Calculate unlock cost deduction
 *
 * Returns the updated inventory after deducting unlock costs.
 *
 * @param targetIsland - Island to unlock
 * @param currentInventory - Current inventory state
 * @returns Updated inventory with unlock costs deducted
 */
export function deductUnlockCost(
  targetIsland: IslandType,
  currentInventory: GameState['inventory']
): GameState['inventory'] {
  const config = ISLAND_CONFIG[targetIsland];

  if (!config.unlockCost) {
    return currentInventory; // No cost, return unchanged
  }

  const { darkCoins = 0, soulEssence = 0 } = config.unlockCost;

  return {
    ...currentInventory,
    currencies: {
      ...currentInventory.currencies,
      darkCoins: Math.max(0, currentInventory.currencies.darkCoins - darkCoins),
      soulEssence: Math.max(
        0,
        currentInventory.currencies.soulEssence - soulEssence
      ),
    },
  };
}

/**
 * Get missing unlock requirements as user-friendly strings
 *
 * @param targetIsland - Island to check
 * @param gameState - Current game state
 * @returns Array of missing requirement descriptions
 */
export function getMissingUnlockRequirements(
  targetIsland: IslandType,
  gameState: GameState
): string[] {
  const config = ISLAND_CONFIG[targetIsland];
  const missing: string[] = [];

  if (!config.unlockRequirements) {
    return missing;
  }

  const {
    zombiesRaised,
    raidsCompleted,
    playerLevel,
    buildings,
    zombieTypes,
    unlockedIslands,
  } = config.unlockRequirements;

  // Check each requirement
  if (
    zombiesRaised !== undefined &&
    gameState.player.stats.totalZombiesRaised < zombiesRaised
  ) {
    const remaining = zombiesRaised - gameState.player.stats.totalZombiesRaised;
    missing.push(
      `Raise ${remaining} more zombie${remaining !== 1 ? 's' : ''} (${gameState.player.stats.totalZombiesRaised}/${zombiesRaised})`
    );
  }

  if (
    raidsCompleted !== undefined &&
    gameState.player.stats.raidsCompleted < raidsCompleted
  ) {
    const remaining = raidsCompleted - gameState.player.stats.raidsCompleted;
    missing.push(
      `Complete ${remaining} more raid${remaining !== 1 ? 's' : ''} (${gameState.player.stats.raidsCompleted}/${raidsCompleted})`
    );
  }

  if (playerLevel !== undefined && gameState.player.level < playerLevel) {
    missing.push(
      `Reach level ${playerLevel} (currently level ${gameState.player.level})`
    );
  }

  if (buildings !== undefined && buildings.length > 0) {
    missing.push(`Build: ${buildings.join(', ')}`);
  }

  if (zombieTypes !== undefined && zombieTypes.length > 0) {
    missing.push(`Raise zombie types: ${zombieTypes.join(', ')}`);
  }

  if (unlockedIslands !== undefined && unlockedIslands.length > 0) {
    const lockedIslands = unlockedIslands.filter(
      (island) => !gameState.world.unlockedIslands.includes(island)
    );
    if (lockedIslands.length > 0) {
      const islandNames = lockedIslands.map((id) => ISLAND_CONFIG[id].name);
      missing.push(`Unlock: ${islandNames.join(', ')}`);
    }
  }

  // Check unlock cost
  if (config.unlockCost) {
    const { darkCoins = 0, soulEssence = 0 } = config.unlockCost;
    const playerDarkCoins = gameState.inventory.currencies.darkCoins || 0;
    const playerSoulEssence = gameState.inventory.currencies.soulEssence || 0;

    if (darkCoins > 0 && playerDarkCoins < darkCoins) {
      missing.push(
        `Need ${darkCoins - playerDarkCoins} more Dark Coins (${playerDarkCoins}/${darkCoins})`
      );
    }

    if (soulEssence > 0 && playerSoulEssence < soulEssence) {
      missing.push(
        `Need ${soulEssence - playerSoulEssence} more Soul Essence (${playerSoulEssence}/${soulEssence})`
      );
    }
  }

  return missing;
}

/**
 * Validate island unlock attempt
 *
 * @param targetIsland - Island to unlock
 * @param gameState - Current game state
 * @returns Validation result
 */
export function validateUnlock(
  targetIsland: IslandType,
  gameState: GameState
): {
  canUnlock: boolean;
  reason?: string;
  missingRequirements?: string[];
} {
  const islandState = gameState.world.islands[targetIsland];

  // Already unlocked
  if (islandState.unlocked) {
    return {
      canUnlock: false,
      reason: 'Island already unlocked',
    };
  }

  // Check requirements
  if (!meetsUnlockRequirements(targetIsland, gameState)) {
    return {
      canUnlock: false,
      reason: 'Requirements not met',
      missingRequirements: getMissingUnlockRequirements(targetIsland, gameState),
    };
  }

  // Check cost
  if (!canAffordUnlock(targetIsland, gameState)) {
    const config = ISLAND_CONFIG[targetIsland];
    const missing = [];
    if (config.unlockCost?.darkCoins) {
      missing.push(`${config.unlockCost.darkCoins} Dark Coins`);
    }
    if (config.unlockCost?.soulEssence) {
      missing.push(`${config.unlockCost.soulEssence} Soul Essence`);
    }
    return {
      canUnlock: false,
      reason: 'Insufficient resources',
      missingRequirements: [`Need: ${missing.join(', ')}`],
    };
  }

  return {
    canUnlock: true,
  };
}

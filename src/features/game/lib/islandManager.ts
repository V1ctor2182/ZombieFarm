/**
 * Island Manager
 *
 * Client-side logic for managing island unlocks, travel, and requirements.
 * This module does NOT manipulate state directly - it only checks conditions
 * and provides helper functions for UI components.
 */

import { IslandType } from '@types/island';
import { ISLAND_CONFIG } from '@lib/config/islands';
import type { GameState } from '@types/global';

/**
 * Check if island is unlocked based on prerequisites
 *
 * @param island - Island to check
 * @param gameState - Current game state
 * @returns true if island is unlocked and meets all requirements
 */
export function checkIslandUnlocked(island: IslandType, gameState: GameState): boolean {
  const config = ISLAND_CONFIG[island];

  // Always unlocked (Graveyard Farm)
  if (!config.unlockRequirements) {
    return true;
  }

  const { zombiesRaised, raidsCompleted, playerLevel, buildings, zombieTypes, unlockedIslands } =
    config.unlockRequirements;

  // Check zombies raised requirement
  if (zombiesRaised !== undefined && gameState.player.stats.totalZombiesRaised < zombiesRaised) {
    return false;
  }

  // Check raids completed requirement
  if (raidsCompleted !== undefined && gameState.player.stats.raidsWon < raidsCompleted) {
    return false;
  }

  // Check player level requirement
  if (playerLevel !== undefined && gameState.player.level < playerLevel) {
    return false;
  }

  // Check buildings requirement (TODO: implement when building system exists)
  if (buildings !== undefined && buildings.length > 0) {
    // For now, assume not met
    // TODO: Check if player has built any of the required buildings
    console.warn('Building requirements not yet implemented');
  }

  // Check zombie types requirement (TODO: implement when zombie tracking exists)
  if (zombieTypes !== undefined && zombieTypes.length > 0) {
    // For now, assume not met
    // TODO: Check if player has raised any of the required zombie types
    console.warn('Zombie type requirements not yet implemented');
  }

  // Check unlocked islands requirement
  if (unlockedIslands !== undefined && unlockedIslands.length > 0) {
    const hasAllRequired = unlockedIslands.every((requiredIsland) =>
      gameState.world.islands.unlockedIslands.includes(requiredIsland)
    );
    if (!hasAllRequired) {
      return false;
    }
  }

  // All requirements met
  return true;
}

/**
 * Check if player can afford to unlock island
 *
 * @param island - Island to unlock
 * @param gameState - Current game state
 * @returns true if player has enough resources to unlock
 */
export function canAffordUnlock(island: IslandType, gameState: GameState): boolean {
  const config = ISLAND_CONFIG[island];

  // No unlock cost (already unlocked or free)
  if (!config.unlockCost) {
    return true;
  }

  const { darkCoins, soulEssence } = config.unlockCost;

  // Check Dark Coins
  if (darkCoins !== undefined) {
    const playerDarkCoins = gameState.inventory.currencies.darkCoins || 0;
    if (playerDarkCoins < darkCoins) {
      return false;
    }
  }

  // Check Soul Essence
  if (soulEssence !== undefined) {
    const playerSoulEssence = gameState.inventory.currencies.soulEssence || 0;
    if (playerSoulEssence < soulEssence) {
      return false;
    }
  }

  return true;
}

/**
 * Check if player can afford to travel to island
 *
 * @param island - Island to travel to
 * @param gameState - Current game state
 * @returns true if player has enough resources to travel
 */
export function canAffordTravel(island: IslandType, gameState: GameState): boolean {
  const config = ISLAND_CONFIG[island];

  // No travel cost (free travel)
  if (!config.travelCost) {
    return true;
  }

  const { darkCoins, soulEssence } = config.travelCost;

  // Check Dark Coins
  if (darkCoins !== undefined) {
    const playerDarkCoins = gameState.inventory.currencies.darkCoins || 0;
    if (playerDarkCoins < darkCoins) {
      return false;
    }
  }

  // Check Soul Essence
  if (soulEssence !== undefined) {
    const playerSoulEssence = gameState.inventory.currencies.soulEssence || 0;
    if (playerSoulEssence < soulEssence) {
      return false;
    }
  }

  return true;
}

/**
 * Get island prerequisites as user-friendly strings
 *
 * @param island - Island to get prerequisites for
 * @returns Array of prerequisite description strings
 */
export function getIslandPrerequisites(island: IslandType): string[] {
  const config = ISLAND_CONFIG[island];

  // No prerequisites
  if (!config.unlockRequirements) {
    return [];
  }

  const prereqs: string[] = [];
  const { zombiesRaised, raidsCompleted, playerLevel, buildings, zombieTypes, unlockedIslands } =
    config.unlockRequirements;

  if (zombiesRaised !== undefined) {
    prereqs.push(`Raise ${zombiesRaised} zombie${zombiesRaised !== 1 ? 's' : ''}`);
  }

  if (raidsCompleted !== undefined) {
    prereqs.push(`Complete ${raidsCompleted} raid${raidsCompleted !== 1 ? 's' : ''}`);
  }

  if (playerLevel !== undefined) {
    prereqs.push(`Reach level ${playerLevel}`);
  }

  if (buildings !== undefined && buildings.length > 0) {
    prereqs.push(`Build: ${buildings.join(', ')}`);
  }

  if (zombieTypes !== undefined && zombieTypes.length > 0) {
    prereqs.push(`Raise zombie types: ${zombieTypes.join(', ')}`);
  }

  if (unlockedIslands !== undefined && unlockedIslands.length > 0) {
    const islandNames = unlockedIslands.map((id) => ISLAND_CONFIG[id].name);
    prereqs.push(`Unlock: ${islandNames.join(', ')}`);
  }

  return prereqs;
}

/**
 * Get unlock cost as user-friendly string
 *
 * @param island - Island to get unlock cost for
 * @returns Unlock cost description or null if free
 */
export function getUnlockCostString(island: IslandType): string | null {
  const config = ISLAND_CONFIG[island];

  if (!config.unlockCost) {
    return null;
  }

  const costs: string[] = [];
  const { darkCoins, soulEssence } = config.unlockCost;

  if (darkCoins !== undefined) {
    costs.push(`${darkCoins} Dark Coins`);
  }

  if (soulEssence !== undefined) {
    costs.push(`${soulEssence} Soul Essence`);
  }

  return costs.join(' + ');
}

/**
 * Get travel cost as user-friendly string
 *
 * @param island - Island to get travel cost for
 * @returns Travel cost description or null if free
 */
export function getTravelCostString(island: IslandType): string | null {
  const config = ISLAND_CONFIG[island];

  if (!config.travelCost) {
    return null;
  }

  const costs: string[] = [];
  const { darkCoins, soulEssence } = config.travelCost;

  if (darkCoins !== undefined) {
    costs.push(`${darkCoins} Dark Coins`);
  }

  if (soulEssence !== undefined) {
    costs.push(`${soulEssence} Soul Essence`);
  }

  return costs.join(' + ');
}

/**
 * Check if all prerequisites are met (but player may not have unlocked yet)
 *
 * @param island - Island to check
 * @param gameState - Current game state
 * @returns true if all prerequisites are met
 */
export function meetsPrerequisites(island: IslandType, gameState: GameState): boolean {
  return checkIslandUnlocked(island, gameState);
}

/**
 * Get island unlock status
 *
 * @param island - Island to check
 * @param gameState - Current game state
 * @returns Status object with details
 */
export function getIslandUnlockStatus(
  island: IslandType,
  gameState: GameState
): {
  isUnlocked: boolean;
  meetsRequirements: boolean;
  canAffordUnlock: boolean;
  canAffordTravel: boolean;
  missingRequirements: string[];
  unlockCost: string | null;
  travelCost: string | null;
} {
  const isUnlocked = gameState.world.islands.islands[island]?.unlocked || false;
  const meetsRequirements = checkIslandUnlocked(island, gameState);
  const affordUnlock = canAffordUnlock(island, gameState);
  const affordTravel = canAffordTravel(island, gameState);
  const prerequisites = getIslandPrerequisites(island);
  const unlockCost = getUnlockCostString(island);
  const travelCost = getTravelCostString(island);

  // Calculate missing requirements
  const missingRequirements: string[] = [];
  if (!meetsRequirements) {
    missingRequirements.push(...prerequisites);
  }
  if (!affordUnlock && unlockCost) {
    missingRequirements.push(`Need: ${unlockCost}`);
  }

  return {
    isUnlocked,
    meetsRequirements,
    canAffordUnlock: affordUnlock,
    canAffordTravel: affordTravel,
    missingRequirements,
    unlockCost,
    travelCost,
  };
}

/**
 * Unlock island
 *
 * Dispatches event to game machine to unlock island.
 * Does NOT modify state directly.
 *
 * @param island - Island to unlock
 * @param gameService - XState game service
 */
export function unlockIsland(island: IslandType, gameService: any): void {
  gameService.send({
    type: 'island.unlock',
    payload: { island },
  });
}

/**
 * Travel to island
 *
 * Dispatches event to game machine to travel to island.
 * Does NOT modify state directly.
 *
 * @param island - Island to travel to
 * @param gameService - XState game service
 */
export function travelToIsland(island: IslandType, gameService: any): void {
  gameService.send({
    type: 'island.travel',
    payload: { island },
  });
}

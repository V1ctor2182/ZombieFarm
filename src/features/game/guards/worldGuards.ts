/**
 * World Guards
 *
 * XState guards for world/island-related validation:
 * - Island unlock eligibility
 * - Island travel eligibility
 */

import type { GameState } from '../../../types/global';
import type { GameEvent } from '../../../types/events';
import { IslandType } from '../../../types/global';
import { ISLAND_CONFIG } from '../../../lib/config/islands';

/**
 * Check if player can unlock island
 * Validates prerequisites and unlock cost
 */
export function canUnlockIsland({ context, event }: { context: GameState; event: GameEvent }): boolean {
  if (event.type !== 'island.unlocked') return false;

  const island = event.payload.island as IslandType;
  const config = ISLAND_CONFIG[island];

  // Check if already unlocked
  if (context.world.islands[island].unlocked) return false;

  // Check prerequisites
  if (config.unlockRequirements) {
    const { zombiesRaised, raidsCompleted, playerLevel } = config.unlockRequirements;
    if (zombiesRaised && context.player.stats.totalZombiesRaised < zombiesRaised)
      return false;
    if (raidsCompleted && context.player.stats.raidsCompleted < raidsCompleted) return false;
    if (playerLevel && context.player.level < playerLevel) return false;
  }

  // Check unlock cost
  if (config.unlockCost) {
    const { darkCoins, soulEssence } = config.unlockCost;
    if (darkCoins && context.inventory.currencies.darkCoins < darkCoins) return false;
    if (soulEssence && context.inventory.currencies.soulEssence < soulEssence) return false;
  }

  return true;
}

/**
 * Check if player can travel to island
 * Validates island is unlocked and player has travel cost
 */
export function canTravelToIsland({ context, event }: { context: GameState; event: GameEvent }): boolean {
  if (event.type !== 'island.traveled') return false;

  const island = event.payload.island as IslandType;
  const config = ISLAND_CONFIG[island];

  // Check if unlocked
  if (!context.world.islands[island].unlocked) return false;

  // Check travel cost
  if (config.travelCost) {
    const { darkCoins, soulEssence } = config.travelCost;
    if (darkCoins && context.inventory.currencies.darkCoins < darkCoins) return false;
    if (soulEssence && context.inventory.currencies.soulEssence < soulEssence) return false;
  }

  return true;
}

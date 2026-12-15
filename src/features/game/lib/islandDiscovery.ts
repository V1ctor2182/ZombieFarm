/**
 * Island Discovery System
 *
 * Handles island discovery triggers, tracking, and milestones.
 * Islands can be discovered through:
 * - Exploration milestones (farm completion %)
 * - Quest completion
 * - Combat victories
 * - Player level thresholds
 */

import { IslandType } from '@/types/island';
import { ISLAND_CONFIG } from '@/lib/config/islands';
import type { GameState } from '@/types/global';

/**
 * Discovery trigger types
 */
export enum DiscoveryTrigger {
  EXPLORATION = 'exploration', // Farm completion milestone
  QUEST = 'quest', // Quest completion
  COMBAT = 'combat', // Boss/raid victory
  LEVEL = 'level', // Player level threshold
  MANUAL = 'manual', // Direct discovery (rare)
}

/**
 * Discovery event
 */
export interface DiscoveryEvent {
  island: IslandType;
  trigger: DiscoveryTrigger;
  timestamp: number;
  context?: string; // Additional context (quest name, boss name, etc.)
}

/**
 * Island discovery tracking
 */
export interface IslandDiscoveryProgress {
  islandId: IslandType;
  discoveredAt: number | null;
  explorationProgress: number; // 0-100%
  secretsFound: number;
  achievementsUnlocked: string[];
  discoveryTrigger?: DiscoveryTrigger;
}

/**
 * Check if island should be auto-discovered based on game state
 *
 * @param island - Island to check
 * @param gameState - Current game state
 * @returns Discovery trigger if island should be discovered, null otherwise
 */
export function checkAutoDiscovery(
  island: IslandType,
  gameState: GameState
): DiscoveryTrigger | null {
  const islandState = gameState.world.islands[island];

  // Already discovered
  if (islandState.discovered) {
    return null;
  }

  // Graveyard Farm is always discovered
  if (island === IslandType.GRAVEYARD_FARM) {
    return DiscoveryTrigger.MANUAL;
  }

  // Check level threshold
  const levelTriggers: Partial<Record<IslandType, number>> = {
    [IslandType.BLOOD_SWAMP]: 3,
    [IslandType.CURSED_FOREST]: 5,
    [IslandType.FROZEN_WASTES]: 10,
    [IslandType.VOLCANIC_CRYPTS]: 15,
    [IslandType.NECROPOLIS]: 25,
  };

  const requiredLevel = levelTriggers[island];
  if (requiredLevel && gameState.player.level >= requiredLevel) {
    return DiscoveryTrigger.LEVEL;
  }

  // Check exploration milestone (based on current island progress)
  const currentIslandProgress = calculateIslandProgress(gameState);
  const explorationTriggers: Partial<Record<IslandType, number>> = {
    [IslandType.BLOOD_SWAMP]: 25, // 25% completion
    [IslandType.CURSED_FOREST]: 40,
    [IslandType.FROZEN_WASTES]: 60,
    [IslandType.VOLCANIC_CRYPTS]: 75,
    [IslandType.NECROPOLIS]: 90,
  };

  const requiredProgress = explorationTriggers[island];
  if (requiredProgress && currentIslandProgress >= requiredProgress) {
    return DiscoveryTrigger.EXPLORATION;
  }

  // Check combat victories
  const combatTriggers: Partial<Record<IslandType, number>> = {
    [IslandType.BLOOD_SWAMP]: 2, // Win 2 raids
    [IslandType.CURSED_FOREST]: 5,
    [IslandType.FROZEN_WASTES]: 10,
    [IslandType.VOLCANIC_CRYPTS]: 15,
    [IslandType.NECROPOLIS]: 25,
  };

  const requiredWins = combatTriggers[island];
  if (requiredWins && gameState.player.stats.battlesWon >= requiredWins) {
    return DiscoveryTrigger.COMBAT;
  }

  return null;
}

/**
 * Calculate current island progress (exploration %)
 *
 * Based on:
 * - Plots planted/harvested
 * - Zombies raised
 * - Buildings constructed
 * - Resources gathered
 *
 * @param gameState - Current game state
 * @returns Progress percentage (0-100)
 */
export function calculateIslandProgress(gameState: GameState): number {
  const currentIsland = gameState.world.currentIsland;
  const config = ISLAND_CONFIG[currentIsland];
  const islandState = gameState.world.islands[currentIsland];

  let progressPoints = 0;
  let maxPoints = 100;

  // Plots (40% of progress)
  const plotsUsed = gameState.farm.plots.length;
  const plotsAvailable = config.plotCount;
  progressPoints += (plotsUsed / plotsAvailable) * 40;

  // Zombies raised on this island (30% of progress)
  const zombiesRaised = islandState.zombiesRaised;
  const zombiesTarget = Math.min(plotsAvailable * 2, 20); // Target: 2x plots or 20
  progressPoints += Math.min((zombiesRaised / zombiesTarget) * 30, 30);

  // Buildings (20% of progress)
  const buildingsBuilt = gameState.farm.buildings.length;
  const buildingsTarget = 5;
  progressPoints += Math.min((buildingsBuilt / buildingsTarget) * 20, 20);

  // Discoveries (10% of progress)
  const discoveries = islandState.discoveries.length;
  const discoveriesTarget = 3;
  progressPoints += Math.min((discoveries / discoveriesTarget) * 10, 10);

  return Math.min(Math.round(progressPoints), 100);
}

/**
 * Get all islands ready to be discovered
 *
 * @param gameState - Current game state
 * @returns Array of islands that meet discovery criteria
 */
export function getDiscoverableIslands(gameState: GameState): IslandType[] {
  const discoverable: IslandType[] = [];

  for (const island of Object.values(IslandType)) {
    const trigger = checkAutoDiscovery(island, gameState);
    if (trigger !== null) {
      discoverable.push(island);
    }
  }

  return discoverable;
}

/**
 * Process island discovery
 *
 * Called when an island is discovered through any trigger.
 *
 * @param island - Island being discovered
 * @param trigger - Discovery trigger type
 * @param gameState - Current game state
 * @param context - Optional context string
 * @returns Updated island state with discovery recorded
 */
export function processDiscovery(
  island: IslandType,
  trigger: DiscoveryTrigger,
  gameState: GameState,
  context?: string
): {
  islandState: GameState['world']['islands'][IslandType];
  event: DiscoveryEvent;
} {
  const currentIslandState = gameState.world.islands[island];
  const timestamp = Date.now();

  const event: DiscoveryEvent = {
    island,
    trigger,
    timestamp,
    context,
  };

  const updatedIslandState = {
    ...currentIslandState,
    discovered: true,
    lastVisit: currentIslandState.lastVisit || timestamp,
  };

  return {
    islandState: updatedIslandState,
    event,
  };
}

/**
 * Get discovery rewards
 *
 * Returns rewards for discovering an island.
 *
 * @param island - Island being discovered
 * @returns Reward amounts
 */
export function getDiscoveryRewards(island: IslandType): {
  darkCoins: number;
  soulEssence: number;
  xp: number;
} {
  const rewards = {
    [IslandType.GRAVEYARD_FARM]: { darkCoins: 0, soulEssence: 0, xp: 0 },
    [IslandType.BLOOD_SWAMP]: { darkCoins: 50, soulEssence: 0, xp: 100 },
    [IslandType.CURSED_FOREST]: { darkCoins: 100, soulEssence: 5, xp: 200 },
    [IslandType.FROZEN_WASTES]: { darkCoins: 200, soulEssence: 10, xp: 400 },
    [IslandType.VOLCANIC_CRYPTS]: { darkCoins: 300, soulEssence: 15, xp: 600 },
    [IslandType.NECROPOLIS]: { darkCoins: 500, soulEssence: 25, xp: 1000 },
  };

  return rewards[island];
}

/**
 * Get island secrets/discoveries
 *
 * Returns discoverable secrets for an island.
 *
 * @param island - Island to get secrets for
 * @returns Array of secret IDs
 */
export function getIslandSecrets(island: IslandType): string[] {
  const secrets: Record<IslandType, string[]> = {
    [IslandType.GRAVEYARD_FARM]: [
      'hidden_crypt',
      'ancient_tombstone',
      'forgotten_ritual_site',
    ],
    [IslandType.BLOOD_SWAMP]: [
      'blood_pool',
      'sunken_corpse_cache',
      'swamp_altar',
    ],
    [IslandType.CURSED_FOREST]: [
      'cursed_tree',
      'forest_shrine',
      'moonlight_clearing',
    ],
    [IslandType.FROZEN_WASTES]: [
      'frozen_graveyard',
      'ice_cavern',
      'ancient_battlefield',
    ],
    [IslandType.VOLCANIC_CRYPTS]: [
      'magma_chamber',
      'obsidian_altar',
      'fire_tomb',
    ],
    [IslandType.NECROPOLIS]: [
      'grand_library',
      'soul_forge',
      'throne_of_bones',
      'master_crypt',
      'dark_portal',
    ],
  };

  return secrets[island];
}

/**
 * Check if all islands have been discovered
 *
 * @param gameState - Current game state
 * @returns True if all islands are discovered
 */
export function allIslandsDiscovered(gameState: GameState): boolean {
  return Object.values(IslandType).every(
    (island) => gameState.world.islands[island].discovered
  );
}

/**
 * Get total discovery progress across all islands
 *
 * @param gameState - Current game state
 * @returns Overall discovery progress (0-100%)
 */
export function getTotalDiscoveryProgress(gameState: GameState): number {
  const totalIslands = Object.values(IslandType).length;
  const discoveredCount = Object.values(IslandType).filter(
    (island) => gameState.world.islands[island].discovered
  ).length;

  return Math.round((discoveredCount / totalIslands) * 100);
}

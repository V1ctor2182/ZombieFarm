/**
 * Initial World State Factory
 *
 * Creates the default world state with:
 * - Initial island states from config
 * - Starting area unlocked
 * - Graveyard Farm as current island
 */

import type { WorldState } from '../../../types/world';
import { IslandType } from '../../../types/global';
import { createInitialIslandStates } from '../../../lib/config/islands';

/**
 * Create initial world state
 */
export function createInitialWorld(): WorldState {
  const islands = createInitialIslandStates();

  return {
    locations: [],
    unlockedLocations: [],
    conqueredLocations: [],
    currentRegion: 'starting_area',
    unlockedRegions: ['starting_area'],
    islands,
    currentIsland: IslandType.GRAVEYARD_FARM,
    unlockedIslands: [IslandType.GRAVEYARD_FARM],
    discoveredIslands: [IslandType.GRAVEYARD_FARM],
    totalTravels: 0,
  };
}

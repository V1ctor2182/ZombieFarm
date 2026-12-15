/**
 * Island Farm State Management
 *
 * Manages per-island farm states, allowing the player to maintain
 * separate farm configurations on each island.
 *
 * Per FINALIZATION_PLAN.md Phase 2 specifications.
 */

import type { FarmState, Plot, Zombie, Building } from '../../../types/farm';
import type { IslandType } from '../../../types/island';
import type { ResourceNode } from '../../../types/resources';
import { PlotState } from '../../../types/farm';
import { getIslandPlotCount } from '../../../lib/config/islandGrowthModifiers';
import { gameConfig } from '../../../lib/config/zombieFarmConfig';

/**
 * Per-Island Farm State
 *
 * Stores farm configuration specific to each island.
 * Resources are shared globally, but farm layout is per-island.
 */
export interface PerIslandFarmState {
  /** Island identifier */
  readonly islandId: IslandType;

  /** Plots on this island */
  readonly plots: ReadonlyArray<Plot>;

  /** Buildings placed on this island */
  readonly buildings: ReadonlyArray<Building>;

  /** Active zombies roaming this island */
  readonly activeZombies: ReadonlyArray<Zombie>;

  /** Resource nodes on this island */
  readonly resourceNodes: ReadonlyArray<ResourceNode>;

  /** Last time this island was visited */
  readonly lastVisited: number;

  /** Total time spent on this island (ms) */
  readonly timeSpent: number;
}

/**
 * All Island Farm States
 *
 * Container for all per-island farm configurations.
 */
export interface AllIslandFarmStates {
  /** Farm states keyed by island ID */
  readonly [islandId: string]: PerIslandFarmState;
}

/**
 * Create initial per-island farm state
 *
 * Generates empty farm state for a specific island with appropriate plot count.
 *
 * @param islandType - Island to create state for
 * @returns Initial farm state for that island
 */
export function createInitialIslandFarmState(islandType: IslandType): PerIslandFarmState {
  const plotCount = getIslandPlotCount(islandType);
  const plots = createEmptyPlots(plotCount);

  return {
    islandId: islandType,
    plots,
    buildings: [],
    activeZombies: [],
    resourceNodes: [],
    lastVisited: Date.now(),
    timeSpent: 0,
  };
}

/**
 * Create empty plots for an island
 *
 * @param count - Number of plots to create
 * @returns Array of empty plots
 */
function createEmptyPlots(count: number): Plot[] {
  const plots: Plot[] = [];

  for (let i = 0; i < count; i++) {
    plots.push({
      id: `plot_${i}`,
      position: { x: (i % 5) * 2, y: Math.floor(i / 5) * 2 }, // Grid layout
      state: PlotState.EMPTY,
      plantedSeed: null,
      plantedAt: null,
      baseGrowthTime: null,
      growthTimeRemaining: null,
      isWatered: false,
      isFertilized: false,
      zombieId: null,
    });
  }

  return plots;
}

/**
 * Convert PerIslandFarmState to standard FarmState
 *
 * Merges island-specific state with global farm configuration.
 *
 * @param islandState - Per-island farm state
 * @param cryptZombies - Zombies in the Crypt (shared across islands)
 * @param activeZombieCapacity - Current zombie capacity (from player state)
 * @param expansionLevel - Farm expansion level (shared across islands)
 * @returns Standard FarmState for use in farm services
 */
export function islandStateToFarmState(
  islandState: PerIslandFarmState,
  cryptZombies: ReadonlyArray<Zombie>,
  activeZombieCapacity: number,
  expansionLevel: number
): FarmState {
  return {
    plots: islandState.plots,
    activeZombies: islandState.activeZombies,
    cryptZombies,
    buildings: islandState.buildings,
    resourceNodes: islandState.resourceNodes,
    activeZombieCapacity,
    expansionLevel,
    gridSize: gameConfig.FARM.INITIAL_GRID_SIZE,
  };
}

/**
 * Update island state from FarmState changes
 *
 * After farm services modify FarmState, this updates the island-specific state.
 *
 * @param islandState - Current island state
 * @param farmState - Modified farm state
 * @returns Updated island state
 */
export function updateIslandStateFromFarm(
  islandState: PerIslandFarmState,
  farmState: FarmState
): PerIslandFarmState {
  return {
    ...islandState,
    plots: farmState.plots,
    activeZombies: farmState.activeZombies,
    buildings: farmState.buildings,
    resourceNodes: farmState.resourceNodes,
    lastVisited: Date.now(),
  };
}

/**
 * Create initial states for all islands
 *
 * Generates empty farm states for all islands.
 * Called during new game initialization.
 *
 * @returns All island farm states
 */
export function createAllIslandFarmStates(): AllIslandFarmStates {
  const islands: Record<string, PerIslandFarmState> = {};

  // Create state for each island
  const islandTypes = [
    'graveyard_farm',
    'cursed_forest',
    'blood_swamp',
    'haunted_mountains',
    'necropolis',
  ];

  for (const islandId of islandTypes) {
    islands[islandId] = createInitialIslandFarmState(islandId as IslandType);
  }

  return islands;
}

/**
 * Get island state or create if missing
 *
 * Safely retrieves island state, creating it if it doesn't exist.
 * Useful for migrating old saves.
 *
 * @param allStates - All island states
 * @param islandType - Island to get
 * @returns Island farm state
 */
export function getOrCreateIslandState(
  allStates: AllIslandFarmStates,
  islandType: IslandType
): PerIslandFarmState {
  if (allStates[islandType]) {
    return allStates[islandType];
  }

  // Create new state if missing
  return createInitialIslandFarmState(islandType);
}

/**
 * Update island visit tracking
 *
 * Updates lastVisited timestamp and increments timeSpent.
 *
 * @param islandState - Island state to update
 * @param timeElapsed - Time spent on island since last update (ms)
 * @returns Updated island state
 */
export function updateIslandVisitTracking(
  islandState: PerIslandFarmState,
  timeElapsed: number
): PerIslandFarmState {
  return {
    ...islandState,
    lastVisited: Date.now(),
    timeSpent: islandState.timeSpent + timeElapsed,
  };
}

/**
 * Validate island state structure
 *
 * Checks if island state has valid structure.
 * Used for save validation and migration.
 *
 * @param state - State to validate
 * @returns True if valid
 */
export function validateIslandState(state: any): state is PerIslandFarmState {
  if (!state || typeof state !== 'object') return false;

  // Check required fields
  if (!state.islandId || typeof state.islandId !== 'string') return false;
  if (!Array.isArray(state.plots)) return false;
  if (!Array.isArray(state.buildings)) return false;
  if (!Array.isArray(state.activeZombies)) return false;
  if (!Array.isArray(state.resourceNodes)) return false;
  if (typeof state.lastVisited !== 'number') return false;
  if (typeof state.timeSpent !== 'number') return false;

  return true;
}

/**
 * Migrate old farm state to per-island structure
 *
 * Converts old single-farm state to island-based system.
 * Used for save migration from Phase 1 to Phase 2.
 *
 * @param oldFarmState - Old FarmState structure
 * @param currentIsland - Island the player was on (default: Graveyard)
 * @returns Per-island farm states
 */
export function migrateFarmStateToIslands(
  oldFarmState: FarmState,
  currentIsland: IslandType = 'graveyard_farm' as IslandType
): AllIslandFarmStates {
  // Create empty states for all islands
  const allStates = createAllIslandFarmStates();

  // Migrate old farm state to the current island
  allStates[currentIsland] = {
    islandId: currentIsland,
    plots: oldFarmState.plots,
    buildings: oldFarmState.buildings,
    activeZombies: oldFarmState.activeZombies,
    resourceNodes: oldFarmState.resourceNodes,
    lastVisited: Date.now(),
    timeSpent: 0,
  };

  return allStates;
}

/**
 * Calculate total zombies across all islands
 *
 * @param allStates - All island states
 * @returns Total active zombie count
 */
export function getTotalZombiesAcrossIslands(allStates: AllIslandFarmStates): number {
  return Object.values(allStates).reduce(
    (total, island) => total + island.activeZombies.length,
    0
  );
}

/**
 * Calculate total buildings across all islands
 *
 * @param allStates - All island states
 * @returns Total building count
 */
export function getTotalBuildingsAcrossIslands(allStates: AllIslandFarmStates): number {
  return Object.values(allStates).reduce((total, island) => total + island.buildings.length, 0);
}

/**
 * Get most recently visited island
 *
 * @param allStates - All island states
 * @returns Island ID of most recent visit
 */
export function getMostRecentlyVisitedIsland(allStates: AllIslandFarmStates): IslandType {
  let mostRecent: IslandType = 'graveyard_farm' as IslandType;
  let mostRecentTime = 0;

  for (const [islandId, state] of Object.entries(allStates)) {
    if (state.lastVisited > mostRecentTime) {
      mostRecentTime = state.lastVisited;
      mostRecent = islandId as IslandType;
    }
  }

  return mostRecent;
}

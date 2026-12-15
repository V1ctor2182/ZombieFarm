/**
 * State Migration System
 *
 * Handles migration of old game save states to current version.
 * Ensures backward compatibility when state structure changes.
 *
 * Migration Strategy:
 * - Each version has a migration function (e.g., migrate_1_0_to_2_5)
 * - Migrations run sequentially from old version to current
 * - Missing fields are added with sensible defaults
 * - Renamed fields are mapped to new names
 * - Data structure changes are handled gracefully
 *
 * Version History:
 * - 1.0.0: Initial save format (Phase 1)
 * - 2.5.0: Technical cleanup - added world state, tutorial, restructured context
 *
 * @see META/PHASE-2.5-TECHNICAL-CLEANUP.md for Phase 2.5 changes
 * @see ARCHITECTURE.md for state structure documentation
 */

import type { GameState } from '@/types/global';
import { GameMode } from '@/types/global';
import type { WorldState } from '@/types/world';
import type { IslandState } from '@/types/island';
import { IslandType } from '@/types/island';
import type { TutorialState } from '@/types/tutorial';

/**
 * Current save version
 *
 * Increment this when making breaking changes to state structure.
 * Use semantic versioning: MAJOR.MINOR.PATCH
 */
export const CURRENT_STATE_VERSION = '2.5.0';

/**
 * Migrates game state from any old version to current version.
 *
 * Applies migrations sequentially in version order.
 *
 * @param oldState - The old game state to migrate
 * @returns Migrated game state compatible with current version
 *
 * @example
 * ```typescript
 * const saved = JSON.parse(localStorage.getItem('save'));
 * const migrated = migrateGameState(saved);
 * // migrated is now compatible with current GameState type
 * ```
 */
export function migrateGameState(oldState: any): GameState {
  const version = oldState.meta?.version || oldState.version || '1.0.0';

  let state = oldState;

  // Migration from 1.0.0 → 2.5.0
  if (compareVersions(version, '2.5.0') < 0) {
    state = migrate_1_0_to_2_5(state);
  }

  // Future migrations will be added here as needed
  // if (compareVersions(version, '3.0.0') < 0) {
  //   state = migrate_2_5_to_3_0(state);
  // }

  // Validate final state
  return validateAndFixGameState(state);
}

/**
 * Migration: 1.0.0 → 2.5.0
 *
 * Phase 2.5 Technical Cleanup Changes:
 * - Add world state with island information
 * - Add tutorial state
 * - Ensure all required fields exist
 * - Add WORLD game mode support
 * - Migrate legacy currency structure if needed
 *
 * @param state - State from version 1.0.0
 * @returns State compatible with version 2.5.0
 */
function migrate_1_0_to_2_5(state: any): any {
  console.log('[Migration] Migrating save from 1.0.0 to 2.5.0');

  const migrated = {
    ...state,

    // Add world state if missing
    world: state.world || createDefaultWorldState(),

    // Add tutorial state if missing
    tutorial: state.tutorial || createDefaultTutorialState(),

    // Update metadata
    meta: {
      ...state.meta,
      version: '2.5.0',
      lastSavedAt: state.meta?.lastSavedAt || Date.now(),
      createdAt: state.meta?.createdAt || Date.now(),
      totalPlayTime: state.meta?.totalPlayTime || 0,
    },

    // Ensure mode is valid (add WORLD if needed, but don't change existing mode)
    mode: isValidGameMode(state.mode) ? state.mode : GameMode.FARM,

    // Ensure settings exist
    settings: state.settings || createDefaultSettings(),

    // Migrate inventory if needed (old format had currencies at root)
    inventory: migrateInventory(state),

    // Ensure time state exists
    time: state.time || createDefaultTimeState(),

    // Ensure UI state exists
    ui: state.ui || createDefaultUIState(),
  };

  return migrated;
}

/**
 * Creates default WorldState for new saves or migrations
 */
function createDefaultWorldState(): WorldState {
  // Create all island states
  const islands: Record<IslandType, IslandState> = {
    [IslandType.GRAVEYARD_FARM]: {
      id: IslandType.GRAVEYARD_FARM,
      unlocked: true, // Starting island is unlocked
      discovered: true,
      visitCount: 1,
      zombiesRaised: 0,
      discoveries: [],
      unlockedAt: Date.now(),
      lastVisit: Date.now(),
    },
    [IslandType.BLOOD_SWAMP]: {
      id: IslandType.BLOOD_SWAMP,
      unlocked: false,
      discovered: false,
      visitCount: 0,
      zombiesRaised: 0,
      discoveries: [],
      unlockedAt: null,
      lastVisit: null,
    },
    [IslandType.CURSED_FOREST]: {
      id: IslandType.CURSED_FOREST,
      unlocked: false,
      discovered: false,
      visitCount: 0,
      zombiesRaised: 0,
      discoveries: [],
      unlockedAt: null,
      lastVisit: null,
    },
    [IslandType.FROZEN_WASTES]: {
      id: IslandType.FROZEN_WASTES,
      unlocked: false,
      discovered: false,
      visitCount: 0,
      zombiesRaised: 0,
      discoveries: [],
      unlockedAt: null,
      lastVisit: null,
    },
    [IslandType.VOLCANIC_CRYPTS]: {
      id: IslandType.VOLCANIC_CRYPTS,
      unlocked: false,
      discovered: false,
      visitCount: 0,
      zombiesRaised: 0,
      discoveries: [],
      unlockedAt: null,
      lastVisit: null,
    },
    [IslandType.NECROPOLIS]: {
      id: IslandType.NECROPOLIS,
      unlocked: false,
      discovered: false,
      visitCount: 0,
      zombiesRaised: 0,
      discoveries: [],
      unlockedAt: null,
      lastVisit: null,
    },
  };

  return {
    locations: [],
    unlockedLocations: [],
    conqueredLocations: [],
    currentRegion: 'graveyard',
    unlockedRegions: ['graveyard'],
    islands,
    currentIsland: IslandType.GRAVEYARD_FARM,
    unlockedIslands: [IslandType.GRAVEYARD_FARM],
    discoveredIslands: [IslandType.GRAVEYARD_FARM],
    totalTravels: 0,
  };
}

/**
 * Creates default TutorialState
 */
function createDefaultTutorialState(): TutorialState {
  return {
    currentStep: null,
    completedSteps: [],
    isActive: false,
    skipped: false,
    startedAt: null,
    completedAt: null,
  };
}

/**
 * Creates default settings
 */
function createDefaultSettings() {
  return {
    audio: {
      musicVolume: 70,
      sfxVolume: 80,
      muted: false,
    },
    graphics: {
      quality: 'medium' as const,
      particles: true,
      shadows: true,
      animations: true,
    },
    gameplay: {
      autosave: true,
      notifications: true,
      tutorialCompleted: false,
    },
  };
}

/**
 * Creates default time state
 */
function createDefaultTimeState() {
  return {
    day: 1,
    hour: 8,
    minute: 0,
    season: 'spring',
    isDaytime: true,
    weather: 'clear',
    lastUpdate: Date.now(),
  };
}

/**
 * Creates default UI state
 */
function createDefaultUIState() {
  return {
    activeModal: null,
    notifications: [],
    activePanels: [],
    hudVisible: true,
    tooltip: null,
    loading: {
      isLoading: false,
      message: undefined,
      progress: undefined,
      cancellable: false,
    },
    confirmDialog: null,
  };
}

/**
 * Migrates inventory structure
 *
 * Handles old format where currencies might be at root level.
 */
function migrateInventory(state: any) {
  if (state.inventory) {
    return state.inventory;
  }

  // Old format might have had currencies at root
  return {
    resources: state.resources || {},
    currencies: {
      darkCoins: state.darkCoins || 0,
      soulEssence: state.soulEssence || 0,
    },
    seeds: state.seeds || {},
    items: state.items || [],
    capacity: state.inventoryCapacity || 999,
    currentCount: 0,
  };
}

/**
 * Checks if a mode string is a valid GameMode enum value
 */
function isValidGameMode(mode: any): mode is GameMode {
  const validModes = ['loading', 'tutorial', 'farm', 'combat', 'world', 'paused', 'gameOver'];
  return typeof mode === 'string' && validModes.includes(mode);
}

/**
 * Validates and fixes game state to ensure all required fields exist
 *
 * This is the final safety net - even if migrations miss something,
 * this function ensures the state is valid.
 *
 * @param state - State to validate
 * @returns Valid GameState with all required fields
 */
function validateAndFixGameState(state: any): GameState {
  // Ensure player exists
  if (!state.player) {
    throw new Error('Invalid save: missing player data');
  }

  // Ensure farm exists
  if (!state.farm) {
    throw new Error('Invalid save: missing farm data');
  }

  // Ensure inventory exists
  if (!state.inventory) {
    state.inventory = migrateInventory(state);
  }

  // Ensure world exists
  if (!state.world) {
    state.world = createDefaultWorldState();
  }

  // Ensure tutorial exists
  if (!state.tutorial) {
    state.tutorial = createDefaultTutorialState();
  }

  // Ensure time exists
  if (!state.time) {
    state.time = createDefaultTimeState();
  }

  // Ensure UI exists
  if (!state.ui) {
    state.ui = createDefaultUIState();
  }

  // Ensure settings exist
  if (!state.settings) {
    state.settings = createDefaultSettings();
  }

  // Ensure metadata exists
  if (!state.meta) {
    state.meta = {
      version: CURRENT_STATE_VERSION,
      createdAt: Date.now(),
      lastSavedAt: Date.now(),
      totalPlayTime: 0,
    };
  }

  // Ensure mode is valid
  if (!isValidGameMode(state.mode)) {
    console.warn(`[Migration] Invalid game mode "${state.mode}", defaulting to FARM`);
    state.mode = 'farm';
  }

  return state as GameState;
}

/**
 * Compares two semantic version strings
 *
 * @param v1 - First version (e.g., '1.0.0')
 * @param v2 - Second version (e.g., '2.5.0')
 * @returns -1 if v1 < v2, 0 if equal, 1 if v1 > v2
 *
 * @example
 * ```typescript
 * compareVersions('1.0.0', '2.5.0') // -1 (1.0.0 < 2.5.0)
 * compareVersions('2.5.0', '2.5.0') // 0 (equal)
 * compareVersions('3.0.0', '2.5.0') // 1 (3.0.0 > 2.5.0)
 * ```
 */
export function compareVersions(v1: string, v2: string): number {
  const parts1 = v1.split('.').map(Number);
  const parts2 = v2.split('.').map(Number);

  for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
    const p1 = parts1[i] || 0;
    const p2 = parts2[i] || 0;

    if (p1 < p2) return -1;
    if (p1 > p2) return 1;
  }

  return 0;
}

/**
 * Checks if a save version is compatible with current version
 *
 * @param saveVersion - Version from save file
 * @returns True if save can be migrated
 */
export function isCompatibleVersion(saveVersion: string): boolean {
  // We can migrate from any 1.x or 2.x version
  const majorVersion = parseInt(saveVersion.split('.')[0], 10);
  return majorVersion >= 1 && majorVersion <= 2;
}

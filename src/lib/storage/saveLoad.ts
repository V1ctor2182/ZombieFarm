/**
 * Save/Load System
 *
 * Handles game state persistence to localStorage.
 * Provides save, load, validation, and migration functionality.
 *
 * Per ARCHITECTURE.md:
 * - Local-only persistence (no server)
 * - JSON serialization with versioning
 * - Migration support for old saves
 * - Error handling and recovery
 *
 * @see src/lib/storage/stateMigration.ts for migration logic
 */

import type { GameState, SaveMetadata } from '../../types';
import { migrateGameState, CURRENT_STATE_VERSION, compareVersions } from './stateMigration';

// Re-export for backward compatibility
export { compareVersions } from './stateMigration';

/**
 * Wrapper for backward compatibility with old tests
 * Old signature: migrateSaveData(data, fromVersion)
 * New implementation uses migrateGameState which reads version from data.meta.version
 *
 * @deprecated Use migrateGameState from stateMigration.ts directly
 */
export function migrateSaveData(data: GameState, fromVersion?: string): GameState {
  // If fromVersion is provided, set it in the data for the new migration system
  if (fromVersion) {
    data = {
      ...data,
      meta: {
        ...data.meta,
        version: fromVersion,
      },
    };
  }
  return migrateGameState(data);
}

/**
 * Current save version (re-exported from migration module)
 */
export const CURRENT_SAVE_VERSION = CURRENT_STATE_VERSION;

/**
 * localStorage key for save data
 */
export const SAVE_KEY = 'zombiefarm_save';

/**
 * Error codes for save/load operations
 */
export enum SaveLoadErrorCode {
  NO_SAVE_FOUND = 'NO_SAVE_FOUND',
  INVALID_JSON = 'INVALID_JSON',
  INVALID_STRUCTURE = 'INVALID_STRUCTURE',
  SERIALIZATION_ERROR = 'SERIALIZATION_ERROR',
  STORAGE_FULL = 'STORAGE_FULL',
  MIGRATION_ERROR = 'MIGRATION_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
}

/**
 * Custom error class for save/load operations
 */
export class SaveLoadError extends Error {
  constructor(
    message: string,
    public code: SaveLoadErrorCode
  ) {
    super(message);
    this.name = 'SaveLoadError';
    Object.setPrototypeOf(this, SaveLoadError.prototype);
  }
}

/**
 * Result type for save/load operations
 */
export type SaveLoadResult<T = void> =
  | { success: true; data?: T; error?: never }
  | { success: false; error: SaveLoadError; data?: never };

/**
 * Validation result type
 */
export type ValidationResult = {
  valid: boolean;
  errors: string[];
};

/**
 * Save data structure (wraps GameState with metadata)
 */
type SaveData = {
  meta: SaveMetadata;
  state: GameState;
};

/**
 * Saves game state to localStorage
 *
 * @param gameState - The game state to save
 * @returns Result indicating success or error
 */
export function saveGame(gameState: GameState): SaveLoadResult {
  try {
    // Get existing save count if any
    let saveCount = 1;
    try {
      const existing = localStorage.getItem(SAVE_KEY);
      if (existing) {
        const parsed = JSON.parse(existing);
        saveCount = (parsed.meta?.saveCount || 0) + 1;
      }
    } catch {
      // If parsing fails, start fresh with count 1
    }

    // Create save data with metadata
    const saveData: SaveData = {
      meta: {
        version: CURRENT_SAVE_VERSION,
        lastSaved: Date.now(),
        saveCount,
        createdAt: gameState.meta?.createdAt || Date.now(),
      },
      state: gameState,
    };

    // Serialize to JSON
    let serialized: string;
    try {
      serialized = JSON.stringify(saveData);
    } catch (error) {
      throw new SaveLoadError(
        `Failed to serialize game state: ${error instanceof Error ? error.message : 'Unknown error'}`,
        SaveLoadErrorCode.SERIALIZATION_ERROR
      );
    }

    // Save to localStorage
    try {
      localStorage.setItem(SAVE_KEY, serialized);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        throw new SaveLoadError(
          'localStorage quota exceeded. Please free up storage space.',
          SaveLoadErrorCode.STORAGE_FULL
        );
      }
      throw new SaveLoadError(
        `Failed to write to localStorage: ${error instanceof Error ? error.message : 'Unknown error'}`,
        SaveLoadErrorCode.STORAGE_FULL
      );
    }

    return { success: true };
  } catch (error) {
    if (error instanceof SaveLoadError) {
      return { success: false, error };
    }
    return {
      success: false,
      error: new SaveLoadError(
        `Unexpected error during save: ${error instanceof Error ? error.message : 'Unknown error'}`,
        SaveLoadErrorCode.SERIALIZATION_ERROR
      ),
    };
  }
}

/**
 * Loads game state from localStorage
 *
 * @returns Result with loaded game state or error
 */
export function loadGame(): SaveLoadResult<GameState> {
  try {
    // Check if save exists
    const savedData = localStorage.getItem(SAVE_KEY);
    if (!savedData) {
      throw new SaveLoadError('No save data found', SaveLoadErrorCode.NO_SAVE_FOUND);
    }

    // Parse JSON
    let parsed: SaveData;
    try {
      parsed = JSON.parse(savedData);
    } catch (error) {
      throw new SaveLoadError(
        'Save data is corrupted (invalid JSON)',
        SaveLoadErrorCode.INVALID_JSON
      );
    }

    // Validate structure
    const validation = validateSaveData(parsed.state);
    if (!validation.valid) {
      throw new SaveLoadError(
        `Save data structure is invalid: ${validation.errors.join(', ')}`,
        SaveLoadErrorCode.INVALID_STRUCTURE
      );
    }

    // Migrate if necessary using new migration system
    const version = parsed.meta?.version || '1.0.0';
    let gameState = parsed.state;
    if (version !== CURRENT_SAVE_VERSION) {
      try {
        console.log(`[SaveLoad] Migrating save from ${version} to ${CURRENT_SAVE_VERSION}`);
        gameState = migrateGameState(gameState);
      } catch (error) {
        throw new SaveLoadError(
          `Failed to migrate save from version ${version}: ${error instanceof Error ? error.message : 'Unknown error'}`,
          SaveLoadErrorCode.MIGRATION_ERROR
        );
      }
    }

    return { success: true, data: gameState };
  } catch (error) {
    if (error instanceof SaveLoadError) {
      return { success: false, error };
    }
    return {
      success: false,
      error: new SaveLoadError(
        `Unexpected error during load: ${error instanceof Error ? error.message : 'Unknown error'}`,
        SaveLoadErrorCode.INVALID_JSON
      ),
    };
  }
}

/**
 * Validates game state structure
 *
 * @param data - The data to validate
 * @returns Validation result with any errors
 */
export function validateSaveData(data: any): ValidationResult {
  const errors: string[] = [];

  // Check top-level structure
  if (!data || typeof data !== 'object') {
    errors.push('Save data must be an object');
    return { valid: false, errors };
  }

  // Validate player
  if (!data.player || typeof data.player !== 'object') {
    errors.push('Missing or invalid player data');
  } else {
    if (!data.player.id || typeof data.player.id !== 'string') {
      errors.push('Player missing valid id');
    }
    if (!data.player.name || typeof data.player.name !== 'string') {
      errors.push('Player missing valid name');
    }
    if (typeof data.player.level !== 'number' || data.player.level < 1) {
      errors.push('Player missing valid level');
    }
    if (typeof data.player.xp !== 'number' || data.player.xp < 0) {
      errors.push('Player missing valid xp');
    }
  }

  // Validate farm (flexible structure)
  if (!data.farm || typeof data.farm !== 'object') {
    errors.push('Missing or invalid farm data');
  } else {
    // Check for either 'plots' or 'activeZombies' patterns
    if (data.farm.plots !== undefined && !Array.isArray(data.farm.plots)) {
      errors.push('Farm plots must be an array');
    }
    if (data.farm.activeZombies !== undefined && !Array.isArray(data.farm.activeZombies)) {
      errors.push('Farm activeZombies must be an array');
    }
    if (data.farm.buildings !== undefined && !Array.isArray(data.farm.buildings)) {
      errors.push('Farm buildings must be an array');
    }
  }

  // Validate inventory
  if (!data.inventory || typeof data.inventory !== 'object') {
    errors.push('Missing or invalid inventory data');
  }

  // Validate time
  if (!data.time || typeof data.time !== 'object') {
    errors.push('Missing or invalid time data');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Legacy migration functions (deprecated - use stateMigration.ts instead)
 *
 * These are kept for reference but no longer used.
 * All migration logic is now in src/lib/storage/stateMigration.ts
 *
 * @deprecated Use migrateGameState from stateMigration.ts
 */

/**
 * Clears all save data from localStorage
 */
export function clearSaveData(): void {
  localStorage.removeItem(SAVE_KEY);
}

/**
 * Checks if save data exists
 *
 * @returns True if valid save data exists
 */
export function hasSaveData(): boolean {
  try {
    const savedData = localStorage.getItem(SAVE_KEY);
    if (!savedData) return false;

    // Try to parse to verify it's valid JSON
    JSON.parse(savedData);
    return true;
  } catch {
    return false;
  }
}

/**
 * Gets save metadata without loading full game state
 *
 * @returns Save metadata or null if no save exists
 */
export function getSaveMetadata(): SaveMetadata | null {
  try {
    const savedData = localStorage.getItem(SAVE_KEY);
    if (!savedData) return null;

    const parsed: SaveData = JSON.parse(savedData);
    return parsed.meta || null;
  } catch {
    return null;
  }
}

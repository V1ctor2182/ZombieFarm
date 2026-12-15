/**
 * UI Guards
 *
 * XState guards for UI-related validation:
 * - Tutorial completion checks
 * - Save eligibility checks
 */

import type { GameState } from '../../../types/global';
import { GameMode } from '../../../types/global';

/**
 * Check if tutorial is completed
 */
export function isTutorialComplete({ context }: { context: GameState }): boolean {
  return context.player.tutorialFlags.completedFull;
}

/**
 * Check if game can be saved
 * Prevents saving during loading state
 */
export function canSave({ context }: { context: GameState }): boolean {
  return context.mode !== GameMode.LOADING;
}

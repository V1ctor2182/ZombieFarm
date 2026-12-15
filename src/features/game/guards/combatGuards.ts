/**
 * Combat Guards
 *
 * XState guards for combat-related validation:
 * - Zombie availability checks
 */

import type { GameState } from '../../../types/global';

/**
 * Check if player has zombies available for combat
 */
export function hasZombiesAvailable({ context }: { context: GameState }): boolean {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  return context.farm.activeZombieIds.length > 0;
}

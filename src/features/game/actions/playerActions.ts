/**
 * Player Actions
 *
 * XState actions for player state updates:
 * - XP gain and level up
 * - Player progression
 */

import { assign } from 'xstate';
import type { GameState } from '../../../types/global';
import type { GameEvent } from '../../../types/events';
import { gameConfig } from '../../../lib/config/zombieFarmConfig';

/**
 * Update player XP
 * Handles XP gain and auto-level up when threshold reached
 */
export const updatePlayerXp = assign({
  player: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'player.xpGained') return context.player;

    const newXp = context.player.xp + event.payload.amount;
    const xpForNextLevel = context.player.xpToNextLevel;

    // Check if level up threshold reached
    if (newXp >= xpForNextLevel) {
      const newLevel = context.player.level + 1;
      const remainingXp = newXp - xpForNextLevel;

      return {
        ...context.player,
        level: newLevel,
        xp: remainingXp,
        xpToNextLevel: gameConfig.PROGRESSION.PLAYER_XP_CURVE(newLevel),
      };
    }

    return {
      ...context.player,
      xp: newXp,
    };
  },
});

/**
 * Level up player
 * Explicit level up action (less common than auto-level up in updatePlayerXp)
 */
export const levelUpPlayer = assign({
  player: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'player.levelUp') return context.player;

    return {
      ...context.player,
      level: event.payload.newLevel,
      xp: 0,
      xpToNextLevel: gameConfig.PROGRESSION.PLAYER_XP_CURVE(event.payload.newLevel),
    };
  },
});

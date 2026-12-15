/**
 * Combat Actions
 *
 * XState actions for combat state management:
 * - Battle initialization
 * - Battle results and rewards
 * - Combat state transitions
 */

import { assign } from 'xstate';
import type { GameState } from '../../../types/global';
import type { GameEvent } from '../../../types/events';
import type { CombatState } from '../../../types/combat';
import { GameMode } from '../../../types/global';
import { gameConfig } from '../../../lib/config/zombieFarmConfig';

/**
 * Initialize battle state
 * Sets up combat state and switches to COMBAT mode
 */
export const initializeBattle = assign({
  combat: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'battle.initiated') return context.combat;

    const combatState: CombatState = {
      battleId: event.payload.battleId,
      locationId: event.payload.locationId,
      isActive: true,
      phase: 'preparation',
      zombieSquad: [],
      enemies: [],
      obstacles: [],
      currentWave: 0,
      totalWaves: 1,
      battleStartTime: event.payload.timestamp,
    };

    return combatState;
  },
  mode: () => GameMode.COMBAT,
});

/**
 * Apply battle results
 * Processes rewards (XP, coins, resources), updates stats, clears combat state
 */
export const applyBattleResults = assign({
  combat: () => null, // Clear combat state
  mode: () => GameMode.FARM,
  inventory: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'battle.ended') return context.inventory;

    const { result } = event.payload;
    const rewards = result.rewards;

    return {
      ...context.inventory,
      currencies: {
        ...context.inventory.currencies,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        darkCoins: context.inventory.currencies.darkCoins + (rewards.darkCoins || 0),
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        soulEssence: context.inventory.currencies.soulEssence + (rewards.soulEssence || 0),
      },
      resources: {
        ...context.inventory.resources,
        ...Object.entries(rewards.resources || {}).reduce(
          (acc, [resource, amount]) => ({
            ...acc,
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            [resource]: (context.inventory.resources[resource] || 0) + amount,
          }),
          {}
        ),
      },
    };
  },
  player: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'battle.ended') return context.player;

    const { result } = event.payload;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const xpGained = result.rewards.xp || 0;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const newXp = context.player.xp + xpGained;
    const xpForNextLevel = context.player.xpToNextLevel;

    // Update battle stats
    const stats = {
      ...context.player.stats,
      battlesWon: result.victory
        ? context.player.stats.battlesWon + 1
        : context.player.stats.battlesWon,
      battlesLost: !result.victory
        ? context.player.stats.battlesLost + 1
        : context.player.stats.battlesLost,
      zombiesLost: context.player.stats.zombiesLost + result.casualties.length,
    };

    // Check for level up
    if (newXp >= xpForNextLevel) {
      const newLevel = context.player.level + 1;
      const remainingXp = newXp - xpForNextLevel;

      return {
        ...context.player,
        level: newLevel,
        xp: remainingXp,
        xpToNextLevel: gameConfig.PROGRESSION.PLAYER_XP_CURVE(newLevel),
        stats,
      };
    }

    return {
      ...context.player,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      xp: newXp,
      stats,
    };
  },
});

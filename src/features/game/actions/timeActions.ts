/**
 * Time Actions
 *
 * XState actions for time/game flow management:
 * - Day/hour updates
 * - Game initialization
 * - Save progress
 * - Mode updates
 * - Tutorial completion
 */

import { assign } from 'xstate';
import type { GameState } from '../../../types/global';
import type { GameEvent } from '../../../types/events';
import { GameMode } from '../../../types/global';

/**
 * Update day
 * Increments day counter and updates timestamp
 */
export const updateDay = assign({
  time: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'time.dayChanged') return context.time;

    return {
      ...context.time,
      day: event.payload.newDay,
      lastUpdate: event.payload.timestamp,
    };
  },
});

/**
 * Update hour
 * Updates hour, isDaytime flag, and timestamp
 */
export const updateHour = assign({
  time: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'time.hourChanged') return context.time;

    return {
      ...context.time,
      hour: event.payload.newHour,
      isDaytime: event.payload.isDaytime,
      lastUpdate: event.payload.timestamp,
    };
  },
});

/**
 * Initialize game on start
 * Updates lastUpdate timestamp to current time
 */
export const initializeGame = assign({
  time: ({ context }: { context: GameState }) => ({
    ...context.time,
    lastUpdate: Date.now(),
  }),
});

/**
 * Save game progress
 * Updates lastSavedAt timestamp
 */
export const saveProgress = assign({
  meta: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'game.saved') return context.meta;

    return {
      ...context.meta,
      lastSavedAt: event.payload.timestamp,
    };
  },
});

/**
 * Update game mode
 * Sets the current game mode
 */
export const updateMode = assign({
  mode: (_: { context: GameState }, mode: GameMode) => mode,
});

/**
 * Complete tutorial
 * Marks tutorial as fully completed
 */
export const completeTutorial = assign({
  player: ({ context }: { context: GameState }) => ({
    ...context.player,
    tutorialFlags: {
      ...context.player.tutorialFlags,
      completedFull: true,
    },
  }),
});

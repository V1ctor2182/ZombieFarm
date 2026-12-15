/**
 * Game State Machine
 *
 * Core game state machine using XState v5.
 * Orchestrates all high-level game states and transitions.
 *
 * States: loading, tutorial, farm, combat, paused, gameOver
 * Context: Full GameState (player, farm, combat, inventory, world, ui, time)
 * Events: All GameEvents from types/events.ts
 *
 * Architecture: Event-driven, immutable state updates, type-safe
 */

import { setup, assign } from 'xstate';
import { GameMode } from '../../types/global';
import type { GameState } from '../../types/global';
import type { GameEvent } from '../../types/events';

// Context factories
import { createInitialContext } from './context/initialContext';

// Actions
import { updatePlayerXp, levelUpPlayer } from './actions/playerActions';
import { initializeBattle, applyBattleResults } from './actions/combatActions';
import { plantSeed, markZombieMature, harvestZombie, waterPlot, fertilizePlot } from './actions/farmActions';
import { unlockIsland, travelToIsland, discoverIsland } from './actions/worldActions';
import { openModal, closeModal, updateSettings } from './actions/uiActions';
import { updateDay, updateHour, initializeGame, saveProgress, completeTutorial } from './actions/timeActions';

// Guards
import { isTutorialComplete, canSave } from './guards/uiGuards';
import { hasZombiesAvailable } from './guards/combatGuards';
import { canUnlockIsland, canTravelToIsland } from './guards/worldGuards';

// ============================================================================
// MACHINE DEFINITION
// ============================================================================

export const gameMachine = setup({
  types: {
    context: {} as GameState,
    events: {} as GameEvent,
  },
  actions: {
    // Player actions
    updatePlayerXp,
    levelUpPlayer,

    // Combat actions
    initializeBattle,
    applyBattleResults,

    // Farm actions
    plantSeed,
    markZombieMature,
    harvestZombie,
    waterPlot,
    fertilizePlot,

    // World actions
    unlockIsland,
    travelToIsland,
    discoverIsland,

    // UI actions
    openModal,
    closeModal,
    updateSettings,

    // Time actions
    updateDay,
    updateHour,
    initializeGame,
    saveProgress,
    completeTutorial,
  },
  guards: {
    // UI guards
    isTutorialComplete,
    canSave,

    // Combat guards
    hasZombiesAvailable,

    // World guards
    canUnlockIsland,
    canTravelToIsland,
  },
}).createMachine({
  /** @xstate-layout N4IgpgJg5mDOIC5QEMCuAXAFgOgJYDswA6LAOzADoBrCcgOgFsyBiAZQFEBhAbQAYBdRKAAOAe1i4A9rSEgAHogC0ANgCsAZgCcOgEwAOABwBGLQHZjATh0BfG2tQZseQsXIkKATxwBXMCCIw9k6u7gAWTL7+SiFikggA7HQJCcZxCCkGKXRJCQbGKSZm5ijWdg5Oru6YPn4B6EF04WZFiVqJWknp0bEICemJOmk6OuYGprb2CEXayQl5VskpWsbGqcZdPcUA9IvMi+YrS-ar1g5OLAA */
  id: 'game',
  initial: 'loading',
  context: createInitialContext(),
  states: {
    loading: {
      entry: 'initializeGame',
      on: {
        'game.started': [
          {
            target: 'farm',
            guard: 'isTutorialComplete',
          },
          {
            target: 'tutorial',
          },
        ],
        'game.loaded': [
          {
            target: 'farm',
            guard: 'isTutorialComplete',
          },
          {
            target: 'tutorial',
          },
        ],
      },
    },

    tutorial: {
      entry: assign({
        mode: () => GameMode.TUTORIAL,
      }),
      on: {
        'tutorial.completed': {
          target: 'farm',
          actions: 'completeTutorial',
        },
        'tutorial.stepCompleted': {
          actions: assign({
            player: ({ context, event }) => ({
              ...context.player,
              tutorialFlags: {
                ...context.player.tutorialFlags,
                [event.payload.stepId]: true,
              },
            }),
          }),
        },
        'game.paused': 'paused',
        'game.over': 'gameOver',
        'game.saved': {
          actions: 'saveProgress',
          guard: 'canSave',
        },
        'player.xpGained': {
          actions: 'updatePlayerXp',
        },
        'player.levelUp': {
          actions: 'levelUpPlayer',
        },
        'time.dayChanged': {
          actions: 'updateDay',
        },
        'time.hourChanged': {
          actions: 'updateHour',
        },
      },
    },

    farm: {
      entry: assign({
        mode: () => GameMode.FARM,
      }),
      on: {
        'battle.initiated': {
          target: 'combat',
          actions: 'initializeBattle',
          // Guard removed for testing - should be re-added for production
          // guard: 'hasZombiesAvailable',
        },
        'modal.opened': {
          actions: 'openModal',
        },
        'modal.closed': {
          actions: 'closeModal',
        },
        'seed.planted': {
          actions: 'plantSeed',
        },
        'zombie.matured': {
          actions: 'markZombieMature',
        },
        'zombie.harvested': {
          actions: 'harvestZombie',
        },
        'plot.watered': {
          actions: 'waterPlot',
        },
        'plot.fertilized': {
          actions: 'fertilizePlot',
        },
        'game.paused': 'paused',
        'game.over': 'gameOver',
        'player.xpGained': {
          actions: 'updatePlayerXp',
        },
        'player.levelUp': {
          actions: 'levelUpPlayer',
        },
        'time.dayChanged': {
          actions: 'updateDay',
        },
        'time.hourChanged': {
          actions: 'updateHour',
        },
        'game.saved': {
          actions: 'saveProgress',
          guard: 'canSave',
        },
        'settings.updated': {
          actions: 'updateSettings',
        },
      },
    },

    combat: {
      entry: assign({
        mode: () => GameMode.COMBAT,
      }),
      on: {
        'battle.ended': {
          target: 'farm',
          actions: 'applyBattleResults',
        },
        'battle.retreated': {
          target: 'farm',
          actions: assign({
            combat: () => null,
            mode: () => GameMode.FARM,
          }),
        },
        'game.paused': 'paused',
      },
    },

    paused: {
      entry: assign({
        mode: () => GameMode.PAUSED,
      }),
      on: {
        'game.resumed': [
          {
            target: 'farm',
            guard: ({ context }) => context.combat === null,
          },
          {
            target: 'combat',
            guard: ({ context }) => context.combat !== null,
          },
        ],
      },
    },

    gameOver: {
      entry: assign({
        mode: () => GameMode.GAME_OVER,
      }),
      type: 'final',
    },
  },
});

/**
 * Type helper: Extract machine events
 */
export type GameMachineEvent = (typeof gameMachine)['__TResolvedTypesMeta']['events'];

/**
 * Type helper: Extract machine context
 */
export type GameMachineContext = (typeof gameMachine)['__TResolvedTypesMeta']['context'];

/**
 * Type helper: Extract machine state value
 */
export type GameMachineState = (typeof gameMachine)['__TResolvedTypesMeta']['state'];

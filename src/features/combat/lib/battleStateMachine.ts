/**
 * Battle State Machine
 *
 * XState machine for managing battle phases, turn order, and state transitions.
 * Implements Phase 3.1-3.2 specifications from DOMAIN-COMBAT.md.
 *
 * Per DOMAIN-COMBAT.md: Battle Flow section
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { createMachine, assign } from 'xstate';
import type { CombatState } from '../../../types/combat';
import { BattlePhase, UnitAIState } from '../../../types/combat';

// ============================================================================
// STATE MACHINE CONTEXT
// ============================================================================

export interface BattleContext {
  /** Current battle state */
  battle: CombatState | null;

  /** Elapsed battle time (seconds) */
  elapsedTime: number;

  /** Current turn number */
  turnNumber: number;

  /** Units that have acted this turn */
  actedThisTurn: Set<string>;

  /** Battle error (if any) */
  error: string | null;

  /** Turn order queue */
  turnOrder: string[];

  /** Current acting unit ID */
  currentActorId: string | null;
}

// ============================================================================
// STATE MACHINE EVENTS
// ============================================================================

export type BattleEvent =
  | { type: 'START_BATTLE'; battle: CombatState }
  | { type: 'TICK'; deltaTime: number }
  | { type: 'UNIT_ACTED'; unitId: string }
  | { type: 'TURN_END' }
  | { type: 'WAVE_COMPLETED' }
  | { type: 'SPAWN_NEXT_WAVE' }
  | { type: 'ALL_ENEMIES_DEFEATED' }
  | { type: 'ALL_ZOMBIES_DEFEATED' }
  | { type: 'INITIATE_RETREAT' }
  | { type: 'RETREAT_COMPLETE' }
  | { type: 'BATTLE_ERROR'; error: string };

// ============================================================================
// STATE MACHINE
// ============================================================================

/**
 * Battle State Machine
 *
 * States:
 * - idle: No battle active
 * - preparation: Squad selection, pre-battle
 * - active: Battle in progress
 *   - combat: Units acting
 *   - waveTransition: Spawning next wave
 * - victory: Player won
 * - defeat: Player lost
 * - retreat: Retreating from battle
 * - error: Battle error occurred
 *
 * Per DOMAIN-COMBAT.md battle flow specifications
 */
export const battleMachine = createMachine<BattleContext, BattleEvent>(
  {
    id: 'battle',
    initial: 'idle',
    context: {
      battle: null,
      elapsedTime: 0,
      turnNumber: 0,
      actedThisTurn: new Set(),
      error: null,
      turnOrder: [],
      currentActorId: null,
    },
    states: {
      idle: {
        on: {
          START_BATTLE: {
            target: 'preparation',
            actions: ['initializeBattle'],
          },
        },
      },

      preparation: {
        entry: ['setPreparationPhase'],
        on: {
          START_BATTLE: {
            target: 'active',
            actions: ['setActivePhase'],
          },
          BATTLE_ERROR: {
            target: 'error',
            actions: ['setError'],
          },
        },
      },

      active: {
        initial: 'combat',
        entry: ['setActivePhase', 'calculateTurnOrder'],
        on: {
          TICK: {
            actions: ['updateBattleTime', 'processTick'],
          },
          ALL_ENEMIES_DEFEATED: {
            target: 'checkVictory',
          },
          ALL_ZOMBIES_DEFEATED: {
            target: 'defeat',
          },
          INITIATE_RETREAT: {
            target: 'retreat',
          },
          BATTLE_ERROR: {
            target: 'error',
            actions: ['setError'],
          },
        },
        states: {
          combat: {
            on: {
              WAVE_COMPLETED: {
                target: 'waveTransition',
              },
              TURN_END: {
                actions: ['nextTurn'],
              },
              UNIT_ACTED: {
                actions: ['markUnitActed'],
              },
            },
          },

          waveTransition: {
            entry: ['prepareNextWave'],
            on: {
              SPAWN_NEXT_WAVE: {
                target: 'combat',
                actions: ['spawnNextWave'],
              },
            },
          },
        },
      },

      checkVictory: {
        always: [
          {
            target: 'victory',
            cond: 'allWavesCompleted',
          },
          {
            target: 'active.waveTransition',
          },
        ],
      },

      victory: {
        entry: ['setVictoryPhase', 'calculateRewards'],
        type: 'final',
      },

      defeat: {
        entry: ['setDefeatPhase', 'recordDefeat'],
        type: 'final',
      },

      retreat: {
        entry: ['setRetreatPhase', 'startRetreatCountdown'],
        on: {
          RETREAT_COMPLETE: {
            target: 'defeat',
          },
          TICK: {
            actions: ['updateRetreatCountdown'],
          },
        },
      },

      error: {
        entry: ['logError'],
        type: 'final',
      },
    },
  },
  {
    actions: {
      initializeBattle: assign((context, event) => {
        if (event.type !== 'START_BATTLE') return context;

        return {
          ...context,
          battle: event.battle,
          elapsedTime: 0,
          turnNumber: 0,
          actedThisTurn: new Set(),
          error: null,
        };
      }),

      setPreparationPhase: assign((context) => ({
        ...context,
        battle: context.battle
          ? {
              ...context.battle,
              phase: BattlePhase.PREPARATION,
            }
          : null,
      })),

      setActivePhase: assign((context) => ({
        ...context,
        battle: context.battle
          ? {
              ...context.battle,
              phase: BattlePhase.ACTIVE,
            }
          : null,
      })),

      setVictoryPhase: assign((context) => ({
        ...context,
        battle: context.battle
          ? {
              ...context.battle,
              phase: BattlePhase.VICTORY,
            }
          : null,
      })),

      setDefeatPhase: assign((context) => ({
        ...context,
        battle: context.battle
          ? {
              ...context.battle,
              phase: BattlePhase.DEFEAT,
            }
          : null,
      })),

      setRetreatPhase: assign((context) => ({
        ...context,
        battle: context.battle
          ? {
              ...context.battle,
              phase: BattlePhase.RETREAT,
              isRetreating: true,
              retreatCountdown: 10, // 10 second retreat countdown
            }
          : null,
      })),

      setError: assign((context, event) => {
        if (event.type !== 'BATTLE_ERROR') return context;

        return {
          ...context,
          error: event.error,
        };
      }),

      updateBattleTime: assign((context, event) => {
        if (event.type !== 'TICK') return context;

        return {
          ...context,
          elapsedTime: context.elapsedTime + event.deltaTime,
          battle: context.battle
            ? {
                ...context.battle,
                battleDuration: context.battle.battleDuration + event.deltaTime,
              }
            : null,
        };
      }),

      calculateTurnOrder: assign((context) => {
        if (!context.battle) return context;

        // Calculate turn order based on speed
        const allUnits = [
          ...context.battle.playerSquad.map((z) => ({ id: z.id, speed: z.stats.speed })),
          ...context.battle.enemies.map((e) => ({ id: e.id, speed: e.stats.speed })),
        ];

        // Sort by speed (descending) - faster units act first
        const turnOrder = allUnits.sort((a, b) => b.speed - a.speed).map((u) => u.id);

        return {
          ...context,
          turnOrder,
          currentActorId: turnOrder[0] ?? null,
        };
      }),

      nextTurn: assign((context) => {
        // Check if all units have acted this turn
        const totalUnits = context.turnOrder.length;
        const actedCount = context.actedThisTurn.size;

        if (actedCount >= totalUnits) {
          // Start new turn
          return {
            ...context,
            turnNumber: context.turnNumber + 1,
            actedThisTurn: new Set(),
            currentActorId: context.turnOrder[0] ?? null,
          };
        }

        // Move to next unit in turn order
        const currentIndex = context.turnOrder.indexOf(context.currentActorId ?? '');
        const nextIndex = (currentIndex + 1) % context.turnOrder.length;

        return {
          ...context,
          currentActorId: context.turnOrder[nextIndex] ?? null,
        };
      }),

      markUnitActed: assign((context, event) => {
        if (event.type !== 'UNIT_ACTED') return context;

        const newActed = new Set(context.actedThisTurn);
        newActed.add(event.unitId);

        return {
          ...context,
          actedThisTurn: newActed,
        };
      }),

      prepareNextWave: assign((context) => {
        // Preparation for next wave (could add delay here)
        return context;
      }),

      spawnNextWave: assign((context) => {
        if (!context.battle) return context;

        const nextWave = context.battle.currentWave + 1;

        // This will be populated by the wave spawning service
        return {
          ...context,
          battle: {
            ...context.battle,
            currentWave: nextWave,
            // Enemies will be added by wave spawning service
          },
        };
      }),

      processTick: assign((context) => {
        // Process combat actions, movement, etc.
        // This is called every tick during active battle
        return context;
      }),

      calculateRewards: assign((context) => {
        // Calculate battle rewards (XP, loot, etc.)
        return context;
      }),

      recordDefeat: assign((context) => {
        // Record defeat statistics
        return context;
      }),

      startRetreatCountdown: assign((context) => ({
        ...context,
        battle: context.battle
          ? {
              ...context.battle,
              retreatCountdown: 10,
            }
          : null,
      })),

      updateRetreatCountdown: assign((context, event) => {
        if (event.type !== 'TICK' || !context.battle) return context;

        const newCountdown = Math.max(0, context.battle.retreatCountdown - event.deltaTime);

        return {
          ...context,
          battle: {
            ...context.battle,
            retreatCountdown: newCountdown,
          },
        };
      }),

      logError: (context) => {
        console.error('Battle error:', context.error);
      },
    },

    guards: {
      allWavesCompleted: (context) => {
        if (!context.battle) return false;
        return context.battle.currentWave >= context.battle.totalWaves;
      },
    },
  }
);

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Checks if battle should end in victory
 *
 * Per DOMAIN-COMBAT.md:
 * - Victory when all enemies eliminated
 * - Must complete all waves
 *
 * @param battle - Current battle state
 * @returns True if victory conditions met
 */
export function checkVictoryCondition(battle: CombatState): boolean {
  const allEnemiesDead = battle.enemies.every((e) => e.isDead);
  const allWavesCompleted = battle.currentWave >= battle.totalWaves;

  return allEnemiesDead && allWavesCompleted;
}

/**
 * Checks if battle should end in defeat
 *
 * Per DOMAIN-COMBAT.md:
 * - Defeat when all zombies destroyed
 *
 * @param battle - Current battle state
 * @returns True if defeat conditions met
 */
export function checkDefeatCondition(battle: CombatState): boolean {
  return battle.playerSquad.every((z) => z.isDead);
}

/**
 * Checks if current wave is completed
 *
 * @param battle - Current battle state
 * @returns True if wave completed
 */
export function checkWaveCompleted(battle: CombatState): boolean {
  return battle.enemies.every((e) => e.isDead);
}

/**
 * Gets units that should act this tick (based on speed/initiative)
 *
 * @param battle - Current battle state
 * @param actedThisTurn - Units that have already acted
 * @returns Array of unit IDs that should act
 */
export function getActiveUnits(battle: CombatState, actedThisTurn: Set<string>): string[] {
  const allUnits = [
    ...battle.playerSquad.filter((z) => !z.isDead && z.aiState !== UnitAIState.STUNNED),
    ...battle.enemies.filter((e) => !e.isDead && e.aiState !== UnitAIState.STUNNED),
  ];

  // Filter out units that have already acted
  return allUnits.filter((u) => !actedThisTurn.has(u.id)).map((u) => u.id);
}

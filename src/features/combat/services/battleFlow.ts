/**
 * Battle Flow State Machine
 *
 * Implements Phase 6.1: Turn-based battle flow orchestration
 * Manages battle initialization, turn processing, victory/defeat conditions, and rewards.
 *
 * Per DOMAIN-COMBAT.md:
 * - Battle states: INITIALIZING, BATTLE_START, PLAYER_TURN, ENEMY_TURN, VICTORY, DEFEAT, RETREAT
 * - Turn-based combat flow with initiative order
 * - Victory/defeat detection
 * - Retreat mechanics with 10-second countdown
 * - Post-battle reward calculation
 */

import type {
  CombatUnit,
  Enemy,
  BattlePhase,
  BattleState as CombatBattleState,
  Obstacle,
  BattleLogEntry,
} from '../../../types/combat';
import { BattlePhase as BP, UnitAIState } from '../../../types/combat';
import type { Zombie } from '../../../types/farm';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Battle Configuration
 *
 * Input data required to initialize a battle
 */
export interface BattleConfig {
  /** Location being raided */
  readonly locationId: string;

  /** Player's zombie squad */
  readonly squad: ReadonlyArray<CombatUnit>;

  /** Enemy units at this location */
  readonly enemies: ReadonlyArray<Enemy>;

  /** Obstacles and fortifications (optional) */
  readonly obstacles?: ReadonlyArray<Obstacle>;

  /** Total waves (default: 1) */
  readonly totalWaves?: number;
}

/**
 * Battle State
 *
 * Complete state of an ongoing battle
 */
export interface BattleState extends CombatBattleState {
  // Extends CombatBattleState with additional fields if needed
}

/**
 * Turn Order
 *
 * Initiative-based turn order (unit IDs sorted by speed)
 */
export type TurnOrder = ReadonlyArray<string>;

/**
 * Battle Rewards
 *
 * Rewards earned from battle victory
 */
export interface Rewards {
  /** Experience points */
  readonly xp: number;

  /** Dark Coins earned */
  readonly darkCoins: number;

  /** Resource loot drops */
  readonly resources: ReadonlyArray<LootDrop>;

  /** Special rewards (seeds, blueprints) */
  readonly specialRewards: ReadonlyArray<SpecialReward>;

  /** Soul Essence (from bosses) */
  readonly soulEssence: number;

  /** Was location conquered? */
  readonly locationConquered?: boolean;
}

/**
 * Loot Drop
 */
export interface LootDrop {
  /** Resource type */
  readonly resource: string;

  /** Quantity dropped */
  readonly quantity: number;
}

/**
 * Special Reward
 */
export interface SpecialReward {
  /** Reward type */
  readonly type: 'seed' | 'blueprint' | 'unlock';

  /** Reward ID */
  readonly id: string;

  /** Display name */
  readonly name: string;
}

// ============================================================================
// BATTLE INITIALIZATION
// ============================================================================

/**
 * Initialize a battle from configuration
 *
 * Per DOMAIN-COMBAT.md:
 * - Validate squad composition
 * - Load enemy composition
 * - Set up battlefield spawn zones
 * - Initialize battle state
 *
 * @param config - Battle configuration
 * @returns Initialized battle state
 * @throws Error if squad is empty or invalid
 */
export function initializeBattle(config: BattleConfig): BattleState {
  // Validate squad
  if (!config.squad || config.squad.length === 0) {
    throw new Error('Squad cannot be empty');
  }

  // Position zombies on left side (spawn zone)
  const positionedSquad = config.squad.map((zombie, index) => ({
    ...zombie,
    position: {
      x: 100 + index * 50, // Spread zombies horizontally
      y: 540, // Center of battlefield (1080px height / 2)
    },
    aiState: UnitAIState.IDLE,
    targetId: null,
    lastAttackAt: 0,
    isDead: false,
  }));

  // Position enemies on right side (spawn zone)
  const positionedEnemies = config.enemies.map((enemy, index) => ({
    ...enemy,
    position: {
      x: 1600 + index * 50, // Right side of battlefield
      y: 540,
    },
    aiState: UnitAIState.IDLE,
    targetId: null,
    lastAttackAt: 0,
    isDead: false,
  }));

  // Create initial battle state
  const battleState: BattleState = {
    battleId: `battle_${Date.now()}`,
    locationId: config.locationId,
    phase: BP.PREPARATION,
    playerSquad: positionedSquad,
    enemies: positionedEnemies,
    obstacles: config.obstacles || [],
    currentWave: 1,
    totalWaves: config.totalWaves || 1,
    battleDuration: 0,
    activeEffects: [],
    battleLog: [],
    startedAt: Date.now(),
    isRetreating: false,
    retreatCountdown: 0,
  };

  return battleState;
}

// ============================================================================
// TURN PROCESSING
// ============================================================================

/**
 * Process one turn for player or enemy side
 *
 * Per DOMAIN-COMBAT.md:
 * - Start of turn: Update status effects, apply DoT
 * - Action phase: Process unit actions in initiative order
 * - End of turn: Remove expired effects, check victory/defeat
 *
 * @param state - Current battle state
 * @param turn - Which side's turn ('player' or 'enemy')
 * @returns Updated battle state after turn
 */
export function processTurn(state: BattleState, turn: 'player' | 'enemy'): BattleState {
  let updatedState = { ...state };

  // Add turn start log entry
  const logEntry: BattleLogEntry = {
    id: `log_${Date.now()}`,
    timestamp: Date.now(),
    type: 'TURN_START',
    message: `${turn === 'player' ? 'Player' : 'Enemy'} turn started`,
    data: { turn },
  };

  updatedState = {
    ...updatedState,
    battleLog: [...updatedState.battleLog, logEntry],
  };

  // Process status effects (DoT damage, duration updates)
  if (turn === 'player') {
    updatedState = processStatusEffectsForSide(updatedState, 'player');
  } else {
    updatedState = processStatusEffectsForSide(updatedState, 'enemy');
  }

  // Process actions for this turn's side
  // (Simplified: actual combat actions would integrate with existing damageCalculation.ts)

  return updatedState;
}

/**
 * Process status effects for one side
 */
function processStatusEffectsForSide(state: BattleState, side: 'player' | 'enemy'): BattleState {
  if (side === 'player') {
    const updatedSquad = state.playerSquad.map((zombie) => {
      if (!zombie.statusEffects || zombie.statusEffects.length === 0) return zombie;

      let updatedZombie = { ...zombie };
      let currentHP = zombie.stats.hp;

      // Process each status effect
      zombie.statusEffects.forEach((effect) => {
        // Apply DoT damage
        if (effect.effect === 'POISONED' || effect.effect === 'BURNING') {
          const dotDamage = Math.ceil(zombie.stats.maxHp * effect.strength);
          currentHP = Math.max(0, currentHP - dotDamage);
        }
      });

      // Update HP
      updatedZombie = {
        ...updatedZombie,
        stats: { ...updatedZombie.stats, hp: currentHP },
      };

      // Update status effect durations
      const updatedEffects = zombie.statusEffects
        .map((effect) => ({
          ...effect,
          duration: effect.duration - 1, // Decrement by 1 turn
        }))
        .filter((effect) => effect.duration > 0); // Remove expired

      updatedZombie = {
        ...updatedZombie,
        statusEffects: updatedEffects,
      };

      return updatedZombie;
    });

    return {
      ...state,
      playerSquad: updatedSquad,
    };
  } else {
    const updatedEnemies = state.enemies.map((enemy) => {
      if (!enemy.statusEffects || enemy.statusEffects.length === 0) return enemy;

      let updatedEnemy = { ...enemy };
      let currentHP = enemy.stats.hp;

      // Process each status effect
      enemy.statusEffects.forEach((effect) => {
        if (effect.effect === 'POISONED' || effect.effect === 'BURNING') {
          const dotDamage = Math.ceil(enemy.stats.maxHp * effect.strength);
          currentHP = Math.max(0, currentHP - dotDamage);
        }
      });

      updatedEnemy = {
        ...updatedEnemy,
        stats: { ...updatedEnemy.stats, hp: currentHP },
      };

      // Update status effect durations
      const updatedEffects = enemy.statusEffects
        .map((effect) => ({
          ...effect,
          duration: effect.duration - 1,
        }))
        .filter((effect) => effect.duration > 0);

      updatedEnemy = {
        ...updatedEnemy,
        statusEffects: updatedEffects,
      };

      return updatedEnemy;
    });

    return {
      ...state,
      enemies: updatedEnemies,
    };
  }
}

// ============================================================================
// INITIATIVE & TURN ORDER
// ============================================================================

/**
 * Calculate initiative order based on unit speed
 *
 * Per DOMAIN-COMBAT.md:
 * - Faster units act first
 * - Ties are broken by stable sort (original order)
 *
 * @param units - All combat units (zombies + enemies)
 * @returns Turn order (unit IDs sorted by speed, descending)
 */
export function calculateInitiative(units: ReadonlyArray<CombatUnit>): TurnOrder {
  const sorted = [...units].sort((a, b) => {
    // Sort by speed descending (fastest first)
    return b.stats.speed - a.stats.speed;
  });

  return sorted.map((unit) => unit.id);
}

// ============================================================================
// VICTORY & DEFEAT CONDITIONS
// ============================================================================

/**
 * Check if victory condition is met
 *
 * Per DOMAIN-COMBAT.md:
 * - All enemies defeated (HP <= 0)
 * - All waves completed
 *
 * @param state - Current battle state
 * @returns true if player has won
 */
export function checkVictoryCondition(state: BattleState): boolean {
  const allEnemiesDead = state.enemies.length === 0 || state.enemies.every((e) => e.stats.hp <= 0);
  const allWavesComplete = state.currentWave >= state.totalWaves;

  return allEnemiesDead && allWavesComplete;
}

/**
 * Check if defeat condition is met
 *
 * Per DOMAIN-COMBAT.md:
 * - All zombies defeated (HP <= 0)
 *
 * @param state - Current battle state
 * @returns true if player has lost
 */
export function checkDefeatCondition(state: BattleState): boolean {
  const allZombiesDead = state.playerSquad.length === 0 || state.playerSquad.every((z) => z.stats.hp <= 0);

  return allZombiesDead;
}

// ============================================================================
// RETREAT MECHANICS
// ============================================================================

/**
 * Process retreat request
 *
 * Per DOMAIN-COMBAT.md:
 * - 10-second countdown before retreat completes
 * - Enemies continue attacking during countdown
 * - Save survivors with current HP
 *
 * @param state - Current battle state
 * @returns Updated state with retreat initiated
 */
export function processRetreat(state: BattleState): BattleState {
  // Cannot retreat if already retreating or battle is over
  if (state.isRetreating || state.phase === BP.VICTORY || state.phase === BP.DEFEAT) {
    return state;
  }

  // Initiate retreat
  const retreatState: BattleState = {
    ...state,
    phase: BP.RETREAT,
    isRetreating: true,
    retreatCountdown: state.retreatCountdown > 0 ? state.retreatCountdown : 10, // 10 seconds
    battleLog: [
      ...state.battleLog,
      {
        id: `log_${Date.now()}`,
        timestamp: Date.now(),
        type: 'RETREAT_INITIATED',
        message: 'Retreat initiated! Countdown: 10 seconds',
        data: { countdown: 10 },
      },
    ],
  };

  return retreatState;
}

// ============================================================================
// BATTLE REWARDS
// ============================================================================

/**
 * Apply battle rewards to survivors
 *
 * This is a placeholder - actual implementation is in battleRewards.ts
 *
 * @param state - Final battle state
 * @returns Rewards earned
 */
export function applyBattleRewards(state: BattleState): Rewards {
  // Placeholder implementation
  // Full implementation in battleRewards.ts
  return {
    xp: 0,
    darkCoins: 0,
    resources: [],
    specialRewards: [],
    soulEssence: 0,
    locationConquered: false,
  };
}

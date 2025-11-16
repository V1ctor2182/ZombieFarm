/**
 * Turn Processor
 *
 * Implements Phase 6.2: Turn-based action processing
 * Handles turn phases, unit actions, status effects, and death checks.
 *
 * Per DOMAIN-COMBAT.md:
 * - Start of turn: Update status effects, apply DoT
 * - Action phase: Execute unit actions sequentially
 * - End of turn: Remove expired effects, check deaths
 */

import type {
  CombatUnit,
  Enemy,
  BattleState,
  ActiveStatusEffect,
  BattleLogEntry,
} from '../../../types/combat';
import { StatusEffect, UnitAIState } from '../../../types/combat';
import { applyDamage, canAttack, type DamageResult } from './damageCalculation';
import { tickStatusEffects, type StatusEffectTickResult } from './statusEffects';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Turn Phase
 */
export type TurnPhase = 'START_OF_TURN' | 'ACTION' | 'END_OF_TURN';

/**
 * Action Result
 *
 * Result of a single unit action
 */
export interface ActionResult {
  /** Damage dealt to target */
  readonly damageDealt: number;

  /** Updated attacker */
  readonly attackerUpdated: CombatUnit | Enemy;

  /** Updated target */
  readonly targetUpdated: CombatUnit | Enemy;

  /** Was action successful? */
  readonly success: boolean;

  /** Action log entry */
  readonly logEntry?: BattleLogEntry;
}

// ============================================================================
// TURN PHASE PROCESSING
// ============================================================================

/**
 * Process a single turn phase
 *
 * Per DOMAIN-COMBAT.md:
 * - START_OF_TURN: Update status effects, apply DoT
 * - ACTION: Execute unit actions in initiative order
 * - END_OF_TURN: Remove expired effects, check deaths
 *
 * @param state - Current battle state
 * @param phase - Turn phase to process
 * @returns Updated battle state
 */
export function processTurnPhase(state: BattleState, phase: TurnPhase): BattleState {
  switch (phase) {
    case 'START_OF_TURN':
      return processStartOfTurn(state);

    case 'ACTION':
      return processActionPhase(state);

    case 'END_OF_TURN':
      return processEndOfTurn(state);

    default:
      return state;
  }
}

/**
 * Process start of turn
 *
 * - Update status effect durations
 * - Apply DoT damage
 * - Update cooldowns
 */
function processStartOfTurn(state: BattleState): BattleState {
  let updatedState = { ...state };

  // Process status effects for all units
  updatedState = processAllStatusEffects(updatedState);

  // Add log entry
  const logEntry: BattleLogEntry = {
    id: `log_${Date.now()}`,
    timestamp: Date.now(),
    type: 'TURN_START',
    message: 'Turn started - status effects processed',
    data: { phase: 'START_OF_TURN' },
  };

  updatedState = {
    ...updatedState,
    battleLog: [...updatedState.battleLog, logEntry],
  };

  return updatedState;
}

/**
 * Process action phase
 *
 * - Execute all unit actions
 * - Apply damage and effects
 */
function processActionPhase(state: BattleState): BattleState {
  let updatedState = { ...state };

  // Process zombie actions
  updatedState.playerSquad.forEach((zombie) => {
    if (zombie.stats.hp > 0 && !isStunned(zombie)) {
      // Find target
      const target = updatedState.enemies.find((e) => e.stats.hp > 0);
      if (target) {
        // Execute action (simplified - would integrate with existing combat systems)
        const canAct = canAttackNow(zombie);
        if (canAct) {
          const logEntry: BattleLogEntry = {
            id: `log_${Date.now()}_${zombie.id}`,
            timestamp: Date.now(),
            type: 'UNIT_ATTACKED',
            message: `${zombie.name} attempted to attack`,
            data: { attackerId: zombie.id, targetId: target.id },
          };

          updatedState = {
            ...updatedState,
            battleLog: [...updatedState.battleLog, logEntry],
          };
        }
      }
    }
  });

  return updatedState;
}

/**
 * Process end of turn
 *
 * - Remove expired status effects
 * - Check for unit deaths
 */
function processEndOfTurn(state: BattleState): BattleState {
  let updatedState = { ...state };

  // Remove dead units
  updatedState = removeDeadUnits(updatedState);

  // Add log entry
  const logEntry: BattleLogEntry = {
    id: `log_${Date.now()}`,
    timestamp: Date.now(),
    type: 'TURN_END',
    message: 'Turn ended',
    data: { phase: 'END_OF_TURN' },
  };

  updatedState = {
    ...updatedState,
    battleLog: [...updatedState.battleLog, logEntry],
  };

  return updatedState;
}

// ============================================================================
// STATUS EFFECT PROCESSING
// ============================================================================

/**
 * Update status effects for all units
 *
 * - Apply DoT damage
 * - Decrement durations
 * - Remove expired effects
 *
 * @param units - Units to update
 * @returns Updated units with status effects processed
 */
export function updateStatusEffects(units: ReadonlyArray<CombatUnit>): ReadonlyArray<CombatUnit> {
  return units.map((unit) => {
    if (!unit.statusEffects || unit.statusEffects.length === 0) return unit;

    let updatedUnit = { ...unit };
    let currentHP = unit.stats.hp;

    // Apply DoT from each effect
    unit.statusEffects.forEach((effect) => {
      if (effect.effect === StatusEffect.POISONED) {
        const dotDamage = Math.ceil(unit.stats.maxHp * effect.strength);
        currentHP = Math.max(0, currentHP - dotDamage);
      } else if (effect.effect === StatusEffect.BURNING) {
        const dotDamage = Math.ceil(unit.stats.maxHp * effect.strength);
        currentHP = Math.max(0, currentHP - dotDamage);
      } else if (effect.effect === StatusEffect.BLEEDING) {
        const dotDamage = Math.ceil(unit.stats.maxHp * effect.strength);
        currentHP = Math.max(0, currentHP - dotDamage);
      }
    });

    // Update HP
    updatedUnit = {
      ...updatedUnit,
      stats: { ...updatedUnit.stats, hp: currentHP },
    };

    // Decrement durations and remove expired
    const updatedEffects = unit.statusEffects
      .map((effect) => ({
        ...effect,
        duration: effect.duration - 1,
      }))
      .filter((effect) => effect.duration > 0);

    updatedUnit = {
      ...updatedUnit,
      statusEffects: updatedEffects,
    };

    return updatedUnit;
  });
}

/**
 * Process status effects for entire battle state
 */
function processAllStatusEffects(state: BattleState): BattleState {
  const updatedSquad = updateStatusEffects(state.playerSquad);
  const updatedEnemies = updateStatusEffects(state.enemies as ReadonlyArray<CombatUnit>) as ReadonlyArray<Enemy>;

  return {
    ...state,
    playerSquad: updatedSquad,
    enemies: updatedEnemies,
  };
}

// ============================================================================
// UNIT ACTIONS
// ============================================================================

/**
 * Execute a single unit action
 *
 * Per DOMAIN-COMBAT.md:
 * - Check cooldowns
 * - Check if stunned
 * - Apply damage to target
 * - Update timestamps
 *
 * @param attacker - Unit performing action
 * @param target - Target unit
 * @returns Action result
 */
export function executeUnitAction(
  attacker: CombatUnit | Enemy,
  target: CombatUnit | Enemy
): ActionResult {
  // Check if stunned
  if (isStunned(attacker)) {
    return {
      damageDealt: 0,
      attackerUpdated: attacker,
      targetUpdated: target,
      success: false,
    };
  }

  // Check cooldown
  if (!canAttackNow(attacker)) {
    return {
      damageDealt: 0,
      attackerUpdated: attacker,
      targetUpdated: target,
      success: false,
    };
  }

  // Calculate damage (simplified - would use damageCalculation.ts)
  const baseDamage = Math.max(1, attacker.stats.attack - target.stats.defense);
  const updatedTarget: CombatUnit | Enemy = {
    ...target,
    stats: {
      ...target.stats,
      hp: Math.max(0, target.stats.hp - baseDamage),
    },
  };

  // Update attacker's last attack timestamp
  const updatedAttacker: CombatUnit | Enemy = {
    ...attacker,
    lastAttackAt: Date.now(),
  };

  return {
    damageDealt: baseDamage,
    attackerUpdated: updatedAttacker,
    targetUpdated: updatedTarget,
    success: true,
  };
}

/**
 * Check if unit can attack now (cooldown check)
 */
function canAttackNow(unit: CombatUnit | Enemy): boolean {
  const timeSinceLastAttack = (Date.now() - unit.lastAttackAt) / 1000; // Convert to seconds
  return timeSinceLastAttack >= unit.stats.attackCooldown;
}

/**
 * Check if unit is stunned
 */
function isStunned(unit: CombatUnit | Enemy): boolean {
  if (!unit.statusEffects) return false;
  return unit.statusEffects.some((effect) => effect.effect === StatusEffect.STUNNED && effect.duration > 0);
}

// ============================================================================
// DEATH CHECKS
// ============================================================================

/**
 * Check if unit is dead
 *
 * Per DOMAIN-COMBAT.md:
 * - HP <= 0 means death
 *
 * @param unit - Unit to check
 * @returns true if dead
 */
export function checkUnitDeath(unit: CombatUnit | Enemy): boolean {
  return unit.stats.hp <= 0;
}

/**
 * Remove dead units from battle state
 *
 * Per DOMAIN-COMBAT.md:
 * - Remove units with HP <= 0
 * - Log death events
 *
 * @param state - Current battle state
 * @returns Updated battle state with dead units removed
 */
export function removeDeadUnits(state: BattleState): BattleState {
  let updatedState = { ...state };

  // Identify dead zombies
  const deadZombies = state.playerSquad.filter((z) => checkUnitDeath(z));

  // Log deaths
  deadZombies.forEach((zombie) => {
    const logEntry: BattleLogEntry = {
      id: `log_death_${zombie.id}`,
      timestamp: Date.now(),
      type: 'UNIT_DIED',
      message: `${zombie.name} has fallen`,
      data: { unitId: zombie.id, side: 'player' },
    };

    updatedState = {
      ...updatedState,
      battleLog: [...updatedState.battleLog, logEntry],
    };
  });

  // Identify dead enemies
  const deadEnemies = state.enemies.filter((e) => checkUnitDeath(e));

  // Log deaths
  deadEnemies.forEach((enemy) => {
    const logEntry: BattleLogEntry = {
      id: `log_death_${enemy.id}`,
      timestamp: Date.now(),
      type: 'UNIT_DIED',
      message: `${enemy.name} has been defeated`,
      data: { unitId: enemy.id, side: 'enemy' },
    };

    updatedState = {
      ...updatedState,
      battleLog: [...updatedState.battleLog, logEntry],
    };
  });

  // Remove dead units
  updatedState = {
    ...updatedState,
    playerSquad: state.playerSquad.filter((z) => !checkUnitDeath(z)),
    enemies: state.enemies.filter((e) => !checkUnitDeath(e)),
  };

  return updatedState;
}

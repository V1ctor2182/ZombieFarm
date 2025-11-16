/**
 * Battle Engine
 *
 * Main battle simulation engine that integrates movement, engagement, and state management.
 * Orchestrates Phase 3 combat mechanics.
 *
 * Per DOMAIN-COMBAT.md complete battle flow
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-non-null-assertion */

import type { CombatState, CombatUnit, Enemy, DamageType } from '../../../types/combat';
import { BattlePhase, UnitAIState, DamageType as DT } from '../../../types/combat';
import {
  updateUnitMovement,
  isInRangeOfTarget,
  type MovementTick,
} from './movement';
import {
  decideZombieEngagement,
  decideEnemyEngagement,
  getFlankingPosition,
  EngagementAction,
} from './engagement';
import {
  checkVictoryCondition,
  checkDefeatCondition,
  checkWaveCompleted,
} from './battleStateMachine';
import {
  applyDamage,
  canAttack,
  type DamageResult,
} from './damageCalculation';
import {
  tickStatusEffects,
  applyStatusEffect,
  type StatusEffectTickResult,
} from './statusEffects';

// ============================================================================
// TYPES
// ============================================================================

export interface BattleTickResult {
  /** Updated battle state */
  readonly updatedBattle: CombatState;

  /** Events that occurred this tick */
  readonly events: BattleTickEvent[];

  /** Should battle end? */
  readonly shouldEnd: boolean;

  /** End result (if battle should end) */
  readonly endResult: 'victory' | 'defeat' | null;
}

export type BattleTickEvent =
  | {
      type: 'UNIT_MOVED';
      unitId: string;
      oldPosition: { x: number; y: number };
      newPosition: { x: number; y: number };
    }
  | { type: 'UNIT_ENGAGED'; unitId: string; targetId: string }
  | { type: 'UNIT_TARGET_SWITCHED'; unitId: string; oldTargetId: string; newTargetId: string }
  | { type: 'UNIT_RETREATED'; unitId: string }
  | {
      type: 'UNIT_ATTACKED';
      attackerId: string;
      targetId: string;
      damage: number;
      damageType: DamageType;
      isCritical: boolean;
    }
  | { type: 'UNIT_DAMAGED'; unitId: string; damage: number; currentHp: number }
  | { type: 'UNIT_DIED'; unitId: string; killedBy: string }
  | {
      type: 'STATUS_EFFECT_APPLIED';
      unitId: string;
      effect: string;
      duration: number;
    }
  | { type: 'STATUS_EFFECT_REMOVED'; unitId: string; effect: string }
  | { type: 'WAVE_COMPLETED'; waveNumber: number }
  | { type: 'BATTLE_VICTORY' }
  | { type: 'BATTLE_DEFEAT' };

// ============================================================================
// BATTLE ENGINE
// ============================================================================

/**
 * Processes one tick of battle simulation
 *
 * Integrates:
 * - Movement system (Phase 3.3-3.4)
 * - Engagement system (Phase 3.5-3.6)
 * - State machine (Phase 3.1-3.2)
 *
 * @param battle - Current battle state
 * @param deltaTime - Time elapsed since last tick (seconds)
 * @returns Battle tick result with updated state and events
 */
export function processBattleTick(
  battle: CombatState,
  deltaTime: number = 0.016 // ~60 FPS default
): BattleTickResult {
  const events: BattleTickEvent[] = [];

  // Only process if battle is active
  if (battle.phase !== BattlePhase.ACTIVE) {
    return {
      updatedBattle: battle,
      events: [],
      shouldEnd: false,
      endResult: null,
    };
  }

  // Step 1: Process all zombie actions
  const zombieResults = processZombieActions(battle, deltaTime, events);
  let updatedBattle = zombieResults.battle;

  // Step 2: Process all enemy actions
  const enemyResults = processEnemyActions(updatedBattle, deltaTime, events);
  updatedBattle = enemyResults.battle;

  // Step 3: Update battle duration
  updatedBattle = {
    ...updatedBattle,
    battleDuration: updatedBattle.battleDuration + deltaTime,
  };

  // Step 4: Check victory/defeat conditions
  const shouldEnd = checkVictoryCondition(updatedBattle) || checkDefeatCondition(updatedBattle);
  const endResult = checkVictoryCondition(updatedBattle)
    ? 'victory'
    : checkDefeatCondition(updatedBattle)
      ? 'defeat'
      : null;

  // Step 5: Check wave completion
  if (checkWaveCompleted(updatedBattle) && !shouldEnd) {
    events.push({
      type: 'WAVE_COMPLETED',
      waveNumber: updatedBattle.currentWave,
    });
  }

  return {
    updatedBattle,
    events,
    shouldEnd,
    endResult,
  };
}

// ============================================================================
// ZOMBIE ACTION PROCESSING
// ============================================================================

/**
 * Processes all zombie actions for this tick
 */
function processZombieActions(
  battle: CombatState,
  deltaTime: number,
  events: BattleTickEvent[]
): { battle: CombatState } {
  const updatedZombies: CombatUnit[] = [];

  const movementTick: MovementTick = {
    deltaTime,
    allUnits: [...battle.playerSquad, ...battle.enemies],
    obstacles: battle.obstacles,
  };

  for (const zombie of battle.playerSquad) {
    // Skip dead/stunned zombies
    if (zombie.isDead || zombie.aiState === UnitAIState.STUNNED) {
      updatedZombies.push(zombie);
      continue;
    }

    // Decide what this zombie should do
    const decision = decideZombieEngagement(
      zombie,
      battle.enemies,
      battle.playerSquad,
      battle.obstacles
    );

    let updatedZombie = zombie;

    // Execute decision
    switch (decision.action) {
      case EngagementAction.ADVANCE: {
        // Move forward
        const moveResult = updateUnitMovement(zombie, null, movementTick);

        if (moveResult.moved) {
          updatedZombie = {
            ...zombie,
            position: moveResult.newPosition,
            aiState: UnitAIState.ADVANCING,
          };

          events.push({
            type: 'UNIT_MOVED',
            unitId: zombie.id,
            oldPosition: zombie.position,
            newPosition: moveResult.newPosition,
          });
        }
        break;
      }

      case EngagementAction.ENGAGE: {
        // Engage with target
        updatedZombie = {
          ...zombie,
          targetId: decision.targetId,
          aiState: UnitAIState.ENGAGING,
        };

        events.push({
          type: 'UNIT_ENGAGED',
          unitId: zombie.id,
          targetId: decision.targetId!,
        });

        // Check if in range - if not, move toward target
        const target = battle.enemies.find((e) => e.id === decision.targetId);

        if (target && !isInRangeOfTarget(zombie, target.position)) {
          const moveResult = updateUnitMovement(zombie, target.position, movementTick);

          if (moveResult.moved) {
            updatedZombie = {
              ...updatedZombie,
              position: moveResult.newPosition,
            };

            events.push({
              type: 'UNIT_MOVED',
              unitId: zombie.id,
              oldPosition: zombie.position,
              newPosition: moveResult.newPosition,
            });
          }
        }
        break;
      }

      case EngagementAction.SWITCH_TARGET: {
        // Switch to new target
        const oldTargetId = zombie.targetId;

        updatedZombie = {
          ...zombie,
          targetId: decision.targetId,
          aiState: UnitAIState.ENGAGING,
        };

        if (oldTargetId) {
          events.push({
            type: 'UNIT_TARGET_SWITCHED',
            unitId: zombie.id,
            oldTargetId,
            newTargetId: decision.targetId!,
          });
        }
        break;
      }

      case EngagementAction.FLANK: {
        // Runner flanking maneuver
        const target = battle.enemies.find((e) => e.id === decision.targetId);

        if (target) {
          const frontLineEnemies = battle.enemies.filter(
            (e) => !e.isDead && e.stats.range === 1 && e.position.x < target.position.x
          );

          const flankPos = getFlankingPosition(zombie, target, frontLineEnemies);
          const moveResult = updateUnitMovement(zombie, flankPos, movementTick);

          if (moveResult.moved) {
            updatedZombie = {
              ...zombie,
              position: moveResult.newPosition,
              aiState: UnitAIState.ADVANCING,
              targetId: decision.targetId,
            };

            events.push({
              type: 'UNIT_MOVED',
              unitId: zombie.id,
              oldPosition: zombie.position,
              newPosition: moveResult.newPosition,
            });
          }
        }
        break;
      }

      case EngagementAction.HOLD_POSITION: {
        // Stay in place
        updatedZombie = {
          ...zombie,
          aiState: UnitAIState.IDLE,
        };
        break;
      }
    }

    updatedZombies.push(updatedZombie);
  }

  return {
    battle: {
      ...battle,
      playerSquad: updatedZombies,
    },
  };
}

// ============================================================================
// ENEMY ACTION PROCESSING
// ============================================================================

/**
 * Processes all enemy actions for this tick
 */
function processEnemyActions(
  battle: CombatState,
  deltaTime: number,
  events: BattleTickEvent[]
): { battle: CombatState } {
  const updatedEnemies: Enemy[] = [];

  const movementTick: MovementTick = {
    deltaTime,
    allUnits: [...battle.playerSquad, ...battle.enemies],
    obstacles: battle.obstacles,
  };

  for (const enemy of battle.enemies) {
    // Skip dead/stunned enemies
    if (enemy.isDead || enemy.aiState === UnitAIState.STUNNED) {
      updatedEnemies.push(enemy);
      continue;
    }

    // Decide what this enemy should do
    const decision = decideEnemyEngagement(
      enemy,
      battle.playerSquad,
      battle.enemies,
      battle.obstacles
    );

    let updatedEnemy = enemy;

    // Execute decision
    switch (decision.action) {
      case EngagementAction.ADVANCE: {
        // Move forward (toward zombies)
        const moveResult = updateUnitMovement(enemy, null, movementTick);

        if (moveResult.moved) {
          updatedEnemy = {
            ...enemy,
            position: moveResult.newPosition,
            aiState: UnitAIState.ADVANCING,
          };

          events.push({
            type: 'UNIT_MOVED',
            unitId: enemy.id,
            oldPosition: enemy.position,
            newPosition: moveResult.newPosition,
          });
        }
        break;
      }

      case EngagementAction.ENGAGE: {
        // Engage with target
        updatedEnemy = {
          ...enemy,
          targetId: decision.targetId,
          aiState: UnitAIState.ENGAGING,
        };

        events.push({
          type: 'UNIT_ENGAGED',
          unitId: enemy.id,
          targetId: decision.targetId!,
        });

        // Move toward target if not in range
        const target = battle.playerSquad.find((z) => z.id === decision.targetId);

        if (target && !isInRangeOfTarget(enemy, target.position)) {
          const moveResult = updateUnitMovement(enemy, target.position, movementTick);

          if (moveResult.moved) {
            updatedEnemy = {
              ...updatedEnemy,
              position: moveResult.newPosition,
            };

            events.push({
              type: 'UNIT_MOVED',
              unitId: enemy.id,
              oldPosition: enemy.position,
              newPosition: moveResult.newPosition,
            });
          }
        }
        break;
      }

      case EngagementAction.RETREAT: {
        // Ranged unit retreating
        const target = battle.playerSquad.find((z) => z.id === decision.targetId);

        if (target) {
          // Move away from target
          const awayDirection = {
            x: enemy.position.x - target.position.x,
            y: enemy.position.y - target.position.y,
          };

          const distance = Math.sqrt(awayDirection.x ** 2 + awayDirection.y ** 2);
          const retreatPos = {
            x: enemy.position.x + (awayDirection.x / distance) * 100,
            y: enemy.position.y + (awayDirection.y / distance) * 100,
          };

          const moveResult = updateUnitMovement(enemy, retreatPos, movementTick);

          if (moveResult.moved) {
            updatedEnemy = {
              ...enemy,
              position: moveResult.newPosition,
              aiState: UnitAIState.RETREATING,
            };

            events.push({
              type: 'UNIT_RETREATED',
              unitId: enemy.id,
            });
          }
        }
        break;
      }

      case EngagementAction.SWITCH_TARGET: {
        // Switch to new target
        const oldTargetId = enemy.targetId;

        updatedEnemy = {
          ...enemy,
          targetId: decision.targetId,
          aiState: UnitAIState.ENGAGING,
        };

        if (oldTargetId) {
          events.push({
            type: 'UNIT_TARGET_SWITCHED',
            unitId: enemy.id,
            oldTargetId,
            newTargetId: decision.targetId!,
          });
        }
        break;
      }

      case EngagementAction.HOLD_POSITION: {
        // Hold position (ranged units)
        updatedEnemy = {
          ...enemy,
          aiState: UnitAIState.IDLE,
        };
        break;
      }
    }

    updatedEnemies.push(updatedEnemy);
  }

  return {
    battle: {
      ...battle,
      enemies: updatedEnemies,
    },
  };
}

// ============================================================================
// ATTACK EXECUTION
// ============================================================================

/**
 * Executes an attack from attacker to target
 *
 * Integrates Phase 4 damage calculation
 */
function executeAttack(
  attacker: CombatUnit | Enemy,
  target: CombatUnit | Enemy,
  allUnits: ReadonlyArray<CombatUnit | Enemy>,
  currentTime: number,
  events: BattleTickEvent[]
): {
  updatedAttacker: CombatUnit | Enemy;
  updatedTarget: CombatUnit | Enemy;
  aoeTargets: Map<string, CombatUnit | Enemy>;
} {
  // Determine damage type (default Physical)
  const damageType = getDamageTypeForUnit(attacker);

  // Apply damage
  const damageResult = applyDamage(
    target,
    attacker.stats.attack,
    damageType,
    attacker,
    allUnits
  );

  // Record attack event
  events.push({
    type: 'UNIT_ATTACKED',
    attackerId: attacker.id,
    targetId: target.id,
    damage: damageResult.damageDealt,
    damageType,
    isCritical: damageResult.isCritical,
  });

  // Record damage event
  events.push({
    type: 'UNIT_DAMAGED',
    unitId: target.id,
    damage: damageResult.damageDealt,
    currentHp: damageResult.updatedTarget.stats.hp,
  });

  // Record death if occurred
  if (damageResult.targetDied) {
    events.push({
      type: 'UNIT_DIED',
      unitId: target.id,
      killedBy: attacker.id,
    });
  }

  // Apply status effects
  let updatedTargetWithEffects = damageResult.updatedTarget;
  for (const statusApp of damageResult.statusEffectsApplied) {
    updatedTargetWithEffects = applyStatusEffect(
      updatedTargetWithEffects,
      statusApp.effect,
      statusApp.duration,
      statusApp.strength,
      currentTime
    );

    events.push({
      type: 'STATUS_EFFECT_APPLIED',
      unitId: statusApp.targetId,
      effect: statusApp.effect,
      duration: statusApp.duration,
    });
  }

  // Update attacker's last attack time
  const updatedAttacker = {
    ...attacker,
    lastAttackAt: currentTime,
  };

  // Handle AoE targets
  const aoeTargets = new Map<string, CombatUnit | Enemy>();
  for (const aoeTargetId of damageResult.aoeTargets) {
    const aoeTarget = allUnits.find((u) => u.id === aoeTargetId);
    if (aoeTarget && aoeTarget.id !== target.id) {
      // Apply reduced AoE damage (50% of primary)
      const aoeDamageResult = applyDamage(
        aoeTarget,
        Math.floor(attacker.stats.attack * 0.5),
        damageType,
        attacker,
        []
      );

      aoeTargets.set(aoeTargetId, aoeDamageResult.updatedTarget);

      events.push({
        type: 'UNIT_DAMAGED',
        unitId: aoeTargetId,
        damage: aoeDamageResult.damageDealt,
        currentHp: aoeDamageResult.updatedTarget.stats.hp,
      });

      if (aoeDamageResult.targetDied) {
        events.push({
          type: 'UNIT_DIED',
          unitId: aoeTargetId,
          killedBy: attacker.id,
        });
      }
    }
  }

  return {
    updatedAttacker,
    updatedTarget: updatedTargetWithEffects,
    aoeTargets,
  };
}

/**
 * Gets damage type for a unit's attack
 *
 * Default is Physical, but some units have special damage types
 */
function getDamageTypeForUnit(unit: CombatUnit | Enemy): DamageType {
  // Check unit type for special damage types
  const type = unit.type.toLowerCase();

  if (type === 'spitter') return DT.TOXIC;
  if (type === 'mage') return DT.FIRE;
  if (type === 'priest' || type === 'paladin') return DT.HOLY;
  if (type === 'necromancer') return DT.DARK;

  // Default to physical
  return DT.PHYSICAL;
}

// ============================================================================
// BATTLE UTILITIES
// ============================================================================

/**
 * Gets current battle statistics
 */
export function getBattleStats(battle: CombatState): {
  zombiesAlive: number;
  zombiesTotal: number;
  enemiesAlive: number;
  enemiesTotal: number;
  currentWave: number;
  totalWaves: number;
  duration: number;
} {
  return {
    zombiesAlive: battle.playerSquad.filter((z) => !z.isDead).length,
    zombiesTotal: battle.playerSquad.length,
    enemiesAlive: battle.enemies.filter((e) => !e.isDead).length,
    enemiesTotal: battle.enemies.length,
    currentWave: battle.currentWave,
    totalWaves: battle.totalWaves,
    duration: battle.battleDuration,
  };
}

/**
 * Validates that battle state is coherent
 */
export function validateBattleState(battle: CombatState): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (battle.playerSquad.length === 0) {
    errors.push('No zombies in squad');
  }

  if (battle.currentWave < 1) {
    errors.push('Invalid wave number');
  }

  if (battle.currentWave > battle.totalWaves) {
    errors.push('Current wave exceeds total waves');
  }

  if (battle.battleDuration < 0) {
    errors.push('Negative battle duration');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

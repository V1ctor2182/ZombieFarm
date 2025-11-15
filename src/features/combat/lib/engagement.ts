/**
 * Engagement System
 *
 * Handles advanced targeting logic, AI decision-making, and combat engagement rules.
 * Implements Phase 3.5-3.6 specifications from DOMAIN-COMBAT.md.
 *
 * Per DOMAIN-COMBAT.MD: Engagement & Targeting section
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
/* eslint-disable @typescript-eslint/no-unused-vars */

import type { CombatUnit, Enemy, Obstacle, Position } from '../../../types/combat';
import { TargetPriority, UnitAIState } from '../../../types/combat';
import { ZombieType } from '../../../types/farm';
import { calculateDistance } from './movement';
import { selectTarget, hasLineOfSight, findTargetsInRange } from '../services/targeting';

// ============================================================================
// TYPES
// ============================================================================

export interface EngagementDecision {
  /** Should unit engage in combat? */
  readonly shouldEngage: boolean;

  /** Target to engage (if any) */
  readonly targetId: string | null;

  /** Recommended action */
  readonly action: EngagementAction;

  /** Reason for decision (for debugging) */
  readonly reason: string;
}

export enum EngagementAction {
  ADVANCE = 'advance', // Continue moving forward
  ENGAGE = 'engage', // Attack current target
  SWITCH_TARGET = 'switchTarget', // Change to new target
  RETREAT = 'retreat', // Fall back
  HOLD_POSITION = 'holdPosition', // Stop and wait
  FLANK = 'flank', // Attempt to go around enemies
}

// ============================================================================
// ENGAGEMENT DECISION MAKING
// ============================================================================

/**
 * Determines what a zombie unit should do this tick
 *
 * Per DOMAIN-COMBAT.md:
 * - Brutes target front-line enemies
 * - Runners attempt to flank backline
 * - Ranged zombies (Spitters) target weak/low HP enemies
 * - All zombies select targets based on AI priority
 *
 * @param zombie - Zombie unit making decision
 * @param enemies - All enemy units
 * @param allies - Allied zombie units
 * @param obstacles - Battlefield obstacles
 * @returns Engagement decision
 */
export function decideZombieEngagement(
  zombie: CombatUnit,
  enemies: ReadonlyArray<Enemy>,
  allies: ReadonlyArray<CombatUnit>,
  obstacles: ReadonlyArray<Obstacle>
): EngagementDecision {
  // Dead or stunned zombies don't engage
  if (zombie.isDead || zombie.aiState === UnitAIState.STUNNED) {
    return {
      shouldEngage: false,
      targetId: null,
      action: EngagementAction.HOLD_POSITION,
      reason: 'Unit is dead or stunned',
    };
  }

  // Get zombie-specific AI behavior
  const aiProfile = getZombieAIProfile(zombie);

  // Find available targets
  const availableTargets = findTargetsInRange(
    zombie.position,
    zombie.stats.range * 32, // Convert tiles to pixels
    enemies.filter((e) => !e.isDead),
    obstacles
  );

  // No targets in range - advance forward
  if (availableTargets.length === 0) {
    return {
      shouldEngage: false,
      targetId: null,
      action: EngagementAction.ADVANCE,
      reason: 'No targets in range',
    };
  }

  // Select best target based on zombie type
  const bestTarget = selectTarget(zombie.position, availableTargets, aiProfile.targetPriority);

  if (!bestTarget) {
    return {
      shouldEngage: false,
      targetId: null,
      action: EngagementAction.ADVANCE,
      reason: 'No valid targets found',
    };
  }

  // Check if we should switch from current target
  if (zombie.targetId && zombie.targetId !== bestTarget.id) {
    const currentTarget = enemies.find((e) => e.id === zombie.targetId);

    if (currentTarget && !currentTarget.isDead) {
      // Check if new target is significantly better
      if (!shouldSwitchTarget(zombie, currentTarget, bestTarget, aiProfile)) {
        return {
          shouldEngage: true,
          targetId: zombie.targetId,
          action: EngagementAction.ENGAGE,
          reason: 'Current target still valid',
        };
      }
    }
  }

  // Special behavior for Runners - attempt flanking
  if (zombie.type === ZombieType.RUNNER) {
    const shouldFlank = shouldAttemptFlank(zombie, bestTarget, enemies, allies);

    if (shouldFlank) {
      return {
        shouldEngage: false,
        targetId: bestTarget.id,
        action: EngagementAction.FLANK,
        reason: 'Runner attempting to flank backline',
      };
    }
  }

  // Engage new/current best target
  return {
    shouldEngage: true,
    targetId: bestTarget.id,
    action:
      zombie.targetId === bestTarget.id ? EngagementAction.ENGAGE : EngagementAction.SWITCH_TARGET,
    reason: `Engaging ${bestTarget.name}`,
  };
}

/**
 * Determines what an enemy unit should do this tick
 *
 * Per DOMAIN-COMBAT.md:
 * - Enemies prioritize closest zombie by default
 * - Archers target low-armor zombies
 * - Priests heal allies or attack high-threat zombies
 * - Knights and Paladins target highest threat
 *
 * @param enemy - Enemy unit making decision
 * @param zombies - All zombie units
 * @param allies - Allied enemy units
 * @param obstacles - Battlefield obstacles
 * @returns Engagement decision
 */
export function decideEnemyEngagement(
  enemy: Enemy,
  zombies: ReadonlyArray<CombatUnit>,
  allies: ReadonlyArray<Enemy>,
  obstacles: ReadonlyArray<Obstacle>
): EngagementDecision {
  // Dead or stunned enemies don't engage
  if (enemy.isDead || enemy.aiState === UnitAIState.STUNNED) {
    return {
      shouldEngage: false,
      targetId: null,
      action: EngagementAction.HOLD_POSITION,
      reason: 'Unit is dead or stunned',
    };
  }

  const aiProfile = enemy.aiProfile;

  // Priests may prioritize healing over attacking
  if (enemy.type === 'priest' && shouldPriestHeal(enemy, allies)) {
    const woundedAlly = findMostWoundedAlly(allies);

    if (woundedAlly) {
      return {
        shouldEngage: true, // "Engage" with healing
        targetId: woundedAlly.id,
        action: EngagementAction.ENGAGE,
        reason: 'Priest healing wounded ally',
      };
    }
  }

  // Find available targets
  const availableTargets = findTargetsInRange(
    enemy.position,
    enemy.stats.range * 32,
    zombies.filter((z) => !z.isDead),
    obstacles
  );

  // No targets - check if we should advance or retreat
  if (availableTargets.length === 0) {
    // Ranged units stay back, melee advance
    if (enemy.stats.range > 1) {
      return {
        shouldEngage: false,
        targetId: null,
        action: EngagementAction.HOLD_POSITION,
        reason: 'Ranged unit holding position',
      };
    }

    return {
      shouldEngage: false,
      targetId: null,
      action: EngagementAction.ADVANCE,
      reason: 'No targets in range - advancing',
    };
  }

  // Select best target
  const bestTarget = selectTarget(enemy.position, availableTargets, aiProfile.targetPriority);

  if (!bestTarget) {
    return {
      shouldEngage: false,
      targetId: null,
      action: EngagementAction.ADVANCE,
      reason: 'No valid targets',
    };
  }

  // Check if ranged unit should retreat (target too close)
  if (enemy.stats.range > 1 && aiProfile.canRetreat) {
    const distance = calculateDistance(enemy.position, bestTarget.position);

    if (distance < 300) {
      // Too close for ranged unit
      return {
        shouldEngage: false,
        targetId: bestTarget.id,
        action: EngagementAction.RETREAT,
        reason: 'Ranged unit retreating from close threat',
      };
    }
  }

  // Engage target
  return {
    shouldEngage: true,
    targetId: bestTarget.id,
    action:
      enemy.targetId === bestTarget.id ? EngagementAction.ENGAGE : EngagementAction.SWITCH_TARGET,
    reason: `Engaging ${bestTarget.name}`,
  };
}

// ============================================================================
// AI BEHAVIOR HELPERS
// ============================================================================

/**
 * Gets AI profile for zombie type
 *
 * Per DOMAIN-COMBAT.md:
 * - Brutes target front-line (CLOSEST)
 * - Runners target backline (RANGED priority)
 * - Spitters target weak units (WEAKEST)
 * - Others target closest
 */
function getZombieAIProfile(zombie: CombatUnit): {
  targetPriority: TargetPriority;
  aggression: number;
} {
  switch (zombie.type) {
    case ZombieType.BRUTE:
      return {
        targetPriority: TargetPriority.CLOSEST,
        aggression: 0.9,
      };

    case ZombieType.RUNNER:
      return {
        targetPriority: TargetPriority.RANGED,
        aggression: 0.8,
      };

    case ZombieType.SPITTER:
      return {
        targetPriority: TargetPriority.WEAKEST,
        aggression: 0.7,
      };

    case ZombieType.BONE_KNIGHT:
      return {
        targetPriority: TargetPriority.HIGHEST_THREAT,
        aggression: 0.8,
      };

    case ZombieType.SHAMBLER:
    default:
      return {
        targetPriority: TargetPriority.CLOSEST,
        aggression: 0.6,
      };
  }
}

/**
 * Determines if zombie should switch from current target to new target
 *
 * Per DOMAIN-COMBAT.md:
 * - Don't switch if current target still valid
 * - Switch if current target dead
 * - Switch if new target significantly better (for aggressive AI)
 *
 * @returns True if should switch targets
 */
function shouldSwitchTarget(
  zombie: CombatUnit,
  currentTarget: Enemy,
  newTarget: Enemy,
  aiProfile: { targetPriority: TargetPriority; aggression: number }
): boolean {
  // Always switch if current target is dead
  if (currentTarget.isDead) return true;

  // Calculate priority scores
  const currentScore = calculateTargetPriorityScore(
    zombie,
    currentTarget,
    aiProfile.targetPriority
  );
  const newScore = calculateTargetPriorityScore(zombie, newTarget, aiProfile.targetPriority);

  // Switch if new target is significantly better (20% threshold)
  const threshold = 1.2;
  return newScore > currentScore * threshold;
}

/**
 * Calculates priority score for a target
 *
 * Higher score = better target
 */
function calculateTargetPriorityScore(
  attacker: CombatUnit,
  target: Enemy,
  priority: TargetPriority
): number {
  switch (priority) {
    case TargetPriority.CLOSEST: {
      const distance = calculateDistance(attacker.position, target.position);
      return 1000 - distance; // Closer = higher score
    }

    case TargetPriority.WEAKEST: {
      const hpPercent = target.stats.hp / target.stats.maxHp;
      return (1 - hpPercent) * 100; // Lower HP = higher score
    }

    case TargetPriority.LOWEST_ARMOR: {
      return 100 - target.stats.defense; // Lower defense = higher score
    }

    case TargetPriority.HIGHEST_THREAT: {
      return target.stats.attack; // Higher attack = higher score
    }

    case TargetPriority.RANGED: {
      // Prioritize ranged units
      const isRanged = target.stats.range > 1;
      const distance = calculateDistance(attacker.position, target.position);
      return isRanged ? 200 - distance : 50 - distance;
    }

    case TargetPriority.SUPPORT: {
      // Prioritize support units (priests, mages)
      const isSupport =
        target.type === 'priest' || target.type === 'mage' || target.type === 'necromancer';
      const distance = calculateDistance(attacker.position, target.position);
      return isSupport ? 200 - distance : 50 - distance;
    }

    default:
      return 50;
  }
}

/**
 * Determines if Runner should attempt flanking maneuver
 *
 * Per DOMAIN-COMBAT.md:
 * - Runners attempt to bypass front-line enemies
 * - Go for vulnerable backline units (archers, mages)
 * - Only flank if there's an opening
 *
 * @returns True if should attempt flanking
 */
function shouldAttemptFlank(
  runner: CombatUnit,
  target: Enemy,
  allEnemies: ReadonlyArray<Enemy>,
  allies: ReadonlyArray<CombatUnit>
): boolean {
  // Only flank if target is ranged/support
  const isBacklineTarget =
    target.stats.range > 1 || target.type === 'mage' || target.type === 'priest';

  if (!isBacklineTarget) return false;

  // Check if there are front-line enemies in the way
  const frontLineEnemies = allEnemies.filter(
    (e) =>
      !e.isDead &&
      e.stats.range === 1 && // Melee
      e.position.x < target.position.x && // In front of target
      Math.abs(e.position.y - runner.position.y) < 200 // In runner's path
  );

  // Only attempt flank if there are front-line units to bypass
  return frontLineEnemies.length > 0;
}

/**
 * Determines if Priest should prioritize healing over attacking
 *
 * Per DOMAIN-COMBAT.md:
 * - Priests heal allies when critically wounded (<50% HP)
 * - Otherwise attack zombies
 */
function shouldPriestHeal(priest: Enemy, allies: ReadonlyArray<Enemy>): boolean {
  // Check if any ally is critically wounded
  const criticallyWounded = allies.some(
    (ally) => !ally.isDead && ally.id !== priest.id && ally.stats.hp < ally.stats.maxHp * 0.5
  );

  return criticallyWounded;
}

/**
 * Finds most wounded ally for healing
 */
function findMostWoundedAlly(allies: ReadonlyArray<Enemy>): Enemy | null {
  let mostWounded: Enemy | null = null;
  let lowestHpPercent = 1.0;

  for (const ally of allies) {
    if (ally.isDead) continue;

    const hpPercent = ally.stats.hp / ally.stats.maxHp;

    if (hpPercent < lowestHpPercent) {
      lowestHpPercent = hpPercent;
      mostWounded = ally;
    }
  }

  return mostWounded;
}

// ============================================================================
// TARGET VALIDATION
// ============================================================================

/**
 * Validates that a target is still valid for engagement
 *
 * @param attacker - Unit attempting to engage
 * @param targetId - Target ID
 * @param allTargets - All possible targets
 * @param obstacles - Obstacles on battlefield
 * @returns True if target is still valid
 */
export function isTargetValid(
  attacker: CombatUnit | Enemy,
  targetId: string,
  allTargets: ReadonlyArray<CombatUnit | Enemy>,
  obstacles: ReadonlyArray<Obstacle>
): boolean {
  const target = allTargets.find((t) => t.id === targetId);

  if (!target) return false;
  if (target.isDead) return false;

  // Check range
  const distance = calculateDistance(attacker.position, target.position);
  const maxRange = attacker.stats.range * 32; // Convert tiles to pixels

  if (distance > maxRange) return false;

  // Check line of sight
  if (!hasLineOfSight(attacker.position, target.position, obstacles)) {
    return false;
  }

  return true;
}

/**
 * Gets next position for flanking maneuver
 *
 * @param runner - Runner attempting flank
 * @param target - Target to flank toward
 * @param frontLineEnemies - Enemies to bypass
 * @returns Position to move toward
 */
export function getFlankingPosition(
  runner: CombatUnit,
  target: Enemy,
  frontLineEnemies: ReadonlyArray<Enemy>
): Position {
  // Try to go around via top or bottom
  const avgFrontLineY =
    frontLineEnemies.reduce((sum, e) => sum + e.position.y, 0) / frontLineEnemies.length;

  // Go opposite direction from front line
  const flankDirection = runner.position.y < avgFrontLineY ? -1 : 1;

  return {
    x: target.position.x - 100, // Position near target
    y: runner.position.y + flankDirection * 150, // Move around
  };
}

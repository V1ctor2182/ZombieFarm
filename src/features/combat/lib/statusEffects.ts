/**
 * Status Effects System
 *
 * Handles all status effect application, duration, and tick logic.
 * Implements Combat Phase 5 specifications.
 *
 * Per DOMAIN-COMBAT.md:
 * - Poisoned: 2% HP/sec for 10s
 * - Burning: 3% HP/sec for 5s, spreads to nearby units
 * - Stunned: Cannot act for 2s
 * - Fear: Flee for 3s
 * - Bleeding: 1% HP/sec for 8s
 * - Weakened: -20% attack for 5s
 * - Slowed: -50% speed for 4s
 */

import type {
  CombatUnit,
  Enemy,
  StatusEffect,
  ActiveStatusEffect,
} from '../../../types/combat';
import type { Position } from '../../../types/global';
import { StatusEffect as SE, UnitAIState } from '../../../types/combat';

// ============================================================================
// TYPES
// ============================================================================

export interface StatusEffectTickResult {
  /** Damage dealt by DoT effects this tick */
  readonly dotDamage: number;

  /** Updated unit with new HP/stats */
  readonly updatedUnit: CombatUnit | Enemy;

  /** Units affected by spreading effects (e.g., fire spread) */
  readonly spreadTargets: ReadonlyArray<string>;

  /** Effects that expired this tick */
  readonly expiredEffects: ReadonlyArray<StatusEffect>;

  /** Did unit die from DoT? */
  readonly unitDied: boolean;
}

export interface StatusEffectConfig {
  /** Effect type */
  readonly effect: StatusEffect;

  /** Damage per second (for DoT effects) */
  readonly damagePerSecond: number;

  /** Default duration in seconds */
  readonly defaultDuration: number;

  /** Can this effect stack? */
  readonly canStack: boolean;

  /** Can this effect spread to nearby units? */
  readonly canSpread: boolean;

  /** Spread chance (0-1) */
  readonly spreadChance: number;

  /** Spread radius in pixels */
  readonly spreadRadius: number;
}

// ============================================================================
// STATUS EFFECT CONFIGURATION
// ============================================================================

/**
 * Configuration for all status effects
 *
 * Per DOMAIN-COMBAT.md specifications
 */
export const STATUS_EFFECT_CONFIGS: Record<StatusEffect, StatusEffectConfig> = {
  [SE.POISONED]: {
    effect: SE.POISONED,
    damagePerSecond: 0.02, // 2% of max HP
    defaultDuration: 10,
    canStack: false, // Refreshes duration instead
    canSpread: false,
    spreadChance: 0,
    spreadRadius: 0,
  },

  [SE.BURNING]: {
    effect: SE.BURNING,
    damagePerSecond: 0.03, // 3% of max HP
    defaultDuration: 5,
    canStack: false,
    canSpread: true,
    spreadChance: 0.3, // 30% chance to spread per tick
    spreadRadius: 64, // 2 tiles (32px per tile)
  },

  [SE.STUNNED]: {
    effect: SE.STUNNED,
    damagePerSecond: 0,
    defaultDuration: 2,
    canStack: false,
    canSpread: false,
    spreadChance: 0,
    spreadRadius: 0,
  },

  [SE.FEAR]: {
    effect: SE.FEAR,
    damagePerSecond: 0,
    defaultDuration: 3,
    canStack: false,
    canSpread: false,
    spreadChance: 0,
    spreadRadius: 0,
  },

  [SE.BLEEDING]: {
    effect: SE.BLEEDING,
    damagePerSecond: 0.01, // 1% of max HP
    defaultDuration: 8,
    canStack: false,
    canSpread: false,
    spreadChance: 0,
    spreadRadius: 0,
  },

  [SE.WEAKENED]: {
    effect: SE.WEAKENED,
    damagePerSecond: 0,
    defaultDuration: 5,
    canStack: false,
    canSpread: false,
    spreadChance: 0,
    spreadRadius: 0,
  },

  [SE.SLOWED]: {
    effect: SE.SLOWED,
    damagePerSecond: 0,
    defaultDuration: 4,
    canStack: false,
    canSpread: false,
    spreadChance: 0,
    spreadRadius: 0,
  },

  [SE.BUFFED]: {
    effect: SE.BUFFED,
    damagePerSecond: 0,
    defaultDuration: 10,
    canStack: true, // Multiple buffs can stack
    canSpread: false,
    spreadChance: 0,
    spreadRadius: 0,
  },
};

// ============================================================================
// STATUS EFFECT APPLICATION
// ============================================================================

/**
 * Applies a status effect to a unit
 *
 * Per DOMAIN-COMBAT.md:
 * - If effect already exists and can't stack, refresh duration
 * - If effect can stack, add as separate instance
 * - Some effects modify AI state (Fear, Stunned)
 *
 * @param unit - Unit to apply effect to
 * @param effect - Effect type to apply
 * @param duration - Duration in seconds (uses default if not provided)
 * @param strength - Effect strength (damage per tick, stat modifier, etc.)
 * @param currentTime - Current game time
 * @returns Updated unit with new status effect
 */
export function applyStatusEffect(
  unit: CombatUnit | Enemy,
  effect: StatusEffect,
  duration?: number,
  strength?: number,
  currentTime: number = Date.now()
): CombatUnit | Enemy {
  const config = STATUS_EFFECT_CONFIGS[effect];
  const effectDuration = duration ?? config.defaultDuration;
  const effectStrength = strength ?? 0;

  // Check if effect already exists
  const existingEffect = unit.statusEffects.find((e) => e === effect);

  let updatedEffects: StatusEffect[] = [...unit.statusEffects];
  let updatedActiveEffects: ActiveStatusEffect[] = [];

  if (existingEffect && !config.canStack) {
    // Effect already exists and doesn't stack - would be refreshed in active effects
    // (Handled by battle system managing ActiveStatusEffect array)
  } else {
    // Add new effect
    if (!existingEffect) {
      updatedEffects.push(effect);
    }
  }

  // Update AI state for certain effects
  let newAiState = unit.aiState;
  if (effect === SE.STUNNED) {
    newAiState = UnitAIState.STUNNED;
  } else if (effect === SE.FEAR) {
    newAiState = UnitAIState.FLEEING;
  }

  return {
    ...unit,
    statusEffects: updatedEffects,
    aiState: newAiState,
  };
}

/**
 * Removes a status effect from a unit
 *
 * @param unit - Unit to remove effect from
 * @param effect - Effect type to remove
 * @returns Updated unit without the effect
 */
export function removeStatusEffect(
  unit: CombatUnit | Enemy,
  effect: StatusEffect
): CombatUnit | Enemy {
  const updatedEffects = unit.statusEffects.filter((e) => e !== effect);

  // Restore AI state if removing Stun or Fear
  let newAiState = unit.aiState;
  if (effect === SE.STUNNED && unit.aiState === UnitAIState.STUNNED) {
    newAiState = UnitAIState.IDLE;
  } else if (effect === SE.FEAR && unit.aiState === UnitAIState.FLEEING) {
    newAiState = UnitAIState.IDLE;
  }

  return {
    ...unit,
    statusEffects: updatedEffects,
    aiState: newAiState,
  };
}

// ============================================================================
// STATUS EFFECT TICKING (DoT)
// ============================================================================

/**
 * Processes one tick of status effects for a unit
 *
 * Per DOMAIN-COMBAT.md:
 * - DoT effects (Poisoned, Burning, Bleeding) deal damage each tick
 * - Burning can spread to nearby units
 * - Durations count down
 * - Expired effects are removed
 *
 * @param unit - Unit with status effects
 * @param activeEffects - Active status effects for this unit
 * @param deltaTime - Time elapsed since last tick (seconds)
 * @param nearbyUnits - Units near this unit (for spread effects)
 * @param currentTime - Current game time
 * @returns Tick result with updated unit and effects
 */
export function tickStatusEffects(
  unit: CombatUnit | Enemy,
  activeEffects: ReadonlyArray<ActiveStatusEffect>,
  deltaTime: number,
  nearbyUnits: ReadonlyArray<CombatUnit | Enemy> = [],
  currentTime: number = Date.now()
): StatusEffectTickResult {
  let totalDotDamage = 0;
  const spreadTargets: string[] = [];
  const expiredEffects: StatusEffect[] = [];

  // Process each active effect
  for (const activeEffect of activeEffects) {
    const config = STATUS_EFFECT_CONFIGS[activeEffect.effect];

    // Apply DoT damage
    if (config.damagePerSecond > 0) {
      // Calculate damage for this tick
      const tickDamage = Math.floor(activeEffect.strength * deltaTime);
      totalDotDamage += tickDamage;
    }

    // Handle spread effects (Burning)
    if (config.canSpread && Math.random() < config.spreadChance * deltaTime) {
      const targets = findUnitsInRadius(unit.position, config.spreadRadius, nearbyUnits);
      spreadTargets.push(...targets.map((t) => t.id));
    }

    // Check if effect expired
    const timeElapsed = currentTime - activeEffect.appliedAt;
    if (timeElapsed >= activeEffect.duration * 1000) {
      expiredEffects.push(activeEffect.effect);
    }
  }

  // Apply damage to unit
  const newHp = Math.max(0, unit.stats.hp - totalDotDamage);
  const unitDied = newHp === 0;

  // Remove expired effects
  let updatedUnit = unit;
  for (const expiredEffect of expiredEffects) {
    updatedUnit = removeStatusEffect(updatedUnit, expiredEffect);
  }

  // Update HP
  updatedUnit = {
    ...updatedUnit,
    stats: {
      ...updatedUnit.stats,
      hp: newHp,
    },
    isDead: unitDied,
  };

  return {
    dotDamage: totalDotDamage,
    updatedUnit,
    spreadTargets,
    expiredEffects,
    unitDied,
  };
}

// ============================================================================
// STATUS EFFECT QUERIES
// ============================================================================

/**
 * Checks if unit has a specific status effect
 */
export function hasStatusEffect(unit: CombatUnit | Enemy, effect: StatusEffect): boolean {
  return unit.statusEffects.includes(effect);
}

/**
 * Gets all DoT effects on a unit
 */
export function getDotEffects(unit: CombatUnit | Enemy): ReadonlyArray<StatusEffect> {
  return unit.statusEffects.filter((effect) => {
    const config = STATUS_EFFECT_CONFIGS[effect];
    return config.damagePerSecond > 0;
  });
}

/**
 * Checks if unit is disabled (stunned, feared)
 */
export function isUnitDisabled(unit: CombatUnit | Enemy): boolean {
  return hasStatusEffect(unit, SE.STUNNED) || hasStatusEffect(unit, SE.FEAR);
}

/**
 * Checks if unit can move (not stunned, not rooted)
 */
export function canUnitMove(unit: CombatUnit | Enemy): boolean {
  return !hasStatusEffect(unit, SE.STUNNED);
}

/**
 * Checks if unit can attack (not stunned, not feared)
 */
export function canUnitAttack(unit: CombatUnit | Enemy): boolean {
  return !isUnitDisabled(unit);
}

// ============================================================================
// STAT MODIFIERS
// ============================================================================

/**
 * Calculates modified attack stat based on status effects
 *
 * Per DOMAIN-COMBAT.md:
 * - Weakened: -20% attack
 * - Buffed: +20% attack (or custom amount)
 */
export function getModifiedAttack(
  unit: CombatUnit | Enemy,
  activeEffects: ReadonlyArray<ActiveStatusEffect>
): number {
  let attack = unit.stats.attack;

  for (const effect of activeEffects) {
    if (effect.effect === SE.WEAKENED) {
      attack = Math.floor(attack * 0.8); // -20%
    } else if (effect.effect === SE.BUFFED) {
      // Strength represents buff percentage (e.g., 0.2 = +20%)
      attack = Math.floor(attack * (1 + effect.strength));
    }
  }

  return Math.max(1, attack);
}

/**
 * Calculates modified speed stat based on status effects
 *
 * Per DOMAIN-COMBAT.md:
 * - Slowed: -50% speed
 */
export function getModifiedSpeed(
  unit: CombatUnit | Enemy,
  activeEffects: ReadonlyArray<ActiveStatusEffect>
): number {
  let speed = unit.stats.speed;

  for (const effect of activeEffects) {
    if (effect.effect === SE.SLOWED) {
      speed = Math.floor(speed * 0.5); // -50%
    }
  }

  return Math.max(1, speed);
}

/**
 * Calculates modified defense stat based on status effects
 */
export function getModifiedDefense(
  unit: CombatUnit | Enemy,
  activeEffects: ReadonlyArray<ActiveStatusEffect>
): number {
  let defense = unit.stats.defense;

  for (const effect of activeEffects) {
    if (effect.effect === SE.BUFFED) {
      // Some buffs may increase defense
      defense = Math.floor(defense * (1 + effect.strength));
    }
  }

  return Math.max(0, defense);
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Finds all units within radius of position
 */
export function findUnitsInRadius(
  position: Position,
  radius: number,
  units: ReadonlyArray<CombatUnit | Enemy>
): ReadonlyArray<CombatUnit | Enemy> {
  return units.filter((unit) => {
    if (unit.isDead) return false;

    const dx = unit.position.x - position.x;
    const dy = unit.position.y - position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance <= radius;
  });
}

/**
 * Creates an active status effect
 */
export function createActiveStatusEffect(
  effect: StatusEffect,
  unitId: string,
  duration: number,
  strength: number,
  currentTime: number = Date.now()
): ActiveStatusEffect {
  return {
    effect,
    unitId,
    duration,
    strength,
    appliedAt: currentTime,
  };
}

/**
 * Updates active status effect duration
 */
export function updateStatusEffectDuration(
  activeEffect: ActiveStatusEffect,
  deltaTime: number
): ActiveStatusEffect {
  return {
    ...activeEffect,
    duration: Math.max(0, activeEffect.duration - deltaTime),
  };
}

/**
 * Checks if active status effect has expired
 */
export function hasStatusEffectExpired(
  activeEffect: ActiveStatusEffect,
  currentTime: number
): boolean {
  const timeElapsed = currentTime - activeEffect.appliedAt;
  return timeElapsed >= activeEffect.duration * 1000;
}

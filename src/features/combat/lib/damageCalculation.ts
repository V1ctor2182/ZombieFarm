/**
 * Damage Calculation System
 *
 * Implements all 6 damage types and damage application mechanics.
 * Implements Combat Phase 4.1-4.8 specifications.
 *
 * Per DOMAIN-COMBAT.md:
 * - Physical: Standard damage reduced by armor (Attack - Defense, min 1)
 * - Toxic: Bypasses armor, applies Poisoned (2% HP/sec for 10s)
 * - Fire: AoE damage, applies Burning (3% HP/sec for 5s), spreads
 * - Dark: Bypasses armor, applies Fear (3s retreat)
 * - Explosive: High AoE damage (1.5x), damages all units in radius
 * - Holy: 2x damage vs undead, applies Stun (2s)
 */

import type { CombatUnit, Enemy, DamageType, StatusEffect, ActiveStatusEffect } from '../../../types/combat';
import { DamageType as DT, StatusEffect as SE } from '../../../types/combat';

// ============================================================================
// TYPES
// ============================================================================

export interface DamageResult {
  /** Final damage amount dealt */
  readonly damageDealt: number;

  /** Was this a critical hit? */
  readonly isCritical: boolean;

  /** Status effects applied (if any) */
  readonly statusEffectsApplied: ReadonlyArray<StatusEffectApplication>;

  /** AoE targets hit (if AoE damage) */
  readonly aoeTargets: ReadonlyArray<string>;

  /** Updated target with reduced HP */
  readonly updatedTarget: CombatUnit | Enemy;

  /** Did target die from this damage? */
  readonly targetDied: boolean;
}

export interface StatusEffectApplication {
  /** Effect type */
  readonly effect: StatusEffect;

  /** Duration in seconds */
  readonly duration: number;

  /** Strength (damage per tick, stat modifier, etc.) */
  readonly strength: number;

  /** Target unit ID */
  readonly targetId: string;
}

export interface DamageCalculation {
  /** Base damage before modifiers */
  readonly baseDamage: number;

  /** Final damage after all modifiers */
  readonly finalDamage: number;

  /** Damage type */
  readonly damageType: DamageType;

  /** Was damage reduced by armor? */
  readonly armorApplied: boolean;

  /** Modifiers applied (crit, weakness, resistance, etc.) */
  readonly modifiers: ReadonlyArray<DamageModifier>;
}

export interface DamageModifier {
  /** Modifier type */
  readonly type: 'critical' | 'weakness' | 'resistance' | 'immunity' | 'holy_vs_undead';

  /** Multiplier (2.0 for crit, 1.5 for weakness, 0.5 for resistance, etc.) */
  readonly multiplier: number;

  /** Description */
  readonly description: string;
}

// ============================================================================
// CORE DAMAGE APPLICATION
// ============================================================================

/**
 * Applies damage to a target unit
 *
 * Per DOMAIN-COMBAT.md:
 * - Calculate base damage based on type
 * - Apply modifiers (crit, resistances, weaknesses)
 * - Reduce target HP (never below 0)
 * - Apply status effects if applicable
 * - Check for death
 *
 * @param target - Unit taking damage
 * @param amount - Base damage amount (usually attacker's attack stat)
 * @param type - Damage type
 * @param source - Unit dealing damage
 * @param nearbyUnits - Units near target (for AoE and spreading effects)
 * @returns Damage result with updated target
 */
export function applyDamage(
  target: CombatUnit | Enemy,
  amount: number,
  type: DamageType,
  source: CombatUnit | Enemy,
  nearbyUnits: ReadonlyArray<CombatUnit | Enemy> = []
): DamageResult {
  // Calculate damage
  const calculation = calculateDamage(target, amount, type, source);

  // Apply critical hit if applicable
  const isCritical = shouldCriticalHit(source);
  const critMultiplier = isCritical ? (source.stats.critMultiplier ?? 2.0) : 1.0;
  const finalDamage = Math.floor(calculation.finalDamage * critMultiplier);

  // Apply damage to target
  const newHp = Math.max(0, target.stats.hp - finalDamage);
  const targetDied = newHp === 0;

  const updatedTarget: CombatUnit | Enemy = {
    ...target,
    stats: {
      ...target.stats,
      hp: newHp,
    },
    isDead: targetDied,
  };

  // Determine status effects to apply
  const statusEffectsApplied = getStatusEffectsForDamageType(
    type,
    target.id,
    target.stats.maxHp
  );

  // Handle AoE damage
  const aoeTargets: string[] = [];
  if (isAoEDamageType(type)) {
    const radius = getAoERadius(type);
    const targetsInRadius = findTargetsInRadius(target.position, radius, nearbyUnits);
    aoeTargets.push(...targetsInRadius.map((t) => t.id));
  }

  return {
    damageDealt: finalDamage,
    isCritical,
    statusEffectsApplied,
    aoeTargets,
    updatedTarget,
    targetDied,
  };
}

// ============================================================================
// DAMAGE TYPE CALCULATIONS
// ============================================================================

/**
 * Calculates damage based on type and target
 *
 * Per DOMAIN-COMBAT.md:
 * - Physical: Attack - Defense (min 1)
 * - Toxic: Full attack (ignores armor)
 * - Fire: Attack * 0.75 (slightly lower, but AoE)
 * - Dark: Full attack (ignores armor)
 * - Explosive: Attack * 1.5 (high burst damage)
 * - Holy: Attack * 2 (vs undead), Attack * 1 (vs living)
 */
export function calculateDamage(
  target: CombatUnit | Enemy,
  attackValue: number,
  damageType: DamageType,
  source: CombatUnit | Enemy
): DamageCalculation {
  const modifiers: DamageModifier[] = [];
  let baseDamage = attackValue;
  let armorApplied = false;

  // Apply damage type formula
  switch (damageType) {
    case DT.PHYSICAL: {
      // Physical: Attack - Defense (minimum 1)
      baseDamage = Math.max(1, attackValue - target.stats.defense);
      armorApplied = true;
      break;
    }

    case DT.TOXIC: {
      // Toxic: Bypasses armor completely
      baseDamage = attackValue;
      armorApplied = false;
      break;
    }

    case DT.FIRE: {
      // Fire: Slightly reduced damage (0.75x) due to AoE
      baseDamage = Math.floor(attackValue * 0.75);
      armorApplied = false;
      break;
    }

    case DT.DARK: {
      // Dark: Bypasses armor (psychic/magical damage)
      baseDamage = attackValue;
      armorApplied = false;
      break;
    }

    case DT.EXPLOSIVE: {
      // Explosive: High damage (1.5x) but reduced by armor
      baseDamage = Math.max(1, Math.floor(attackValue * 1.5) - target.stats.defense);
      armorApplied = true;
      break;
    }

    case DT.HOLY: {
      // Holy: 2x damage vs undead, normal vs living
      const isUndead = isUndeadUnit(target);
      const multiplier = isUndead ? 2.0 : 1.0;
      baseDamage = Math.floor(attackValue * multiplier);
      armorApplied = false;

      if (isUndead) {
        modifiers.push({
          type: 'holy_vs_undead',
          multiplier: 2.0,
          description: 'Holy damage deals double damage to undead',
        });
      }
      break;
    }

    default: {
      // Fallback to physical
      baseDamage = Math.max(1, attackValue - target.stats.defense);
      armorApplied = true;
    }
  }

  // Apply resistances
  const resistance = target.stats.resistances[damageType] ?? 0;
  let finalDamage = baseDamage;

  if (resistance > 0) {
    if (resistance >= 1.0) {
      // Immunity (100%+ resistance)
      finalDamage = 0;
      modifiers.push({
        type: 'immunity',
        multiplier: 0,
        description: `Immune to ${damageType} damage`,
      });
    } else {
      // Resistance (reduces damage)
      finalDamage = Math.floor(baseDamage * (1 - resistance));
      modifiers.push({
        type: 'resistance',
        multiplier: 1 - resistance,
        description: `${Math.floor(resistance * 100)}% resistance to ${damageType}`,
      });
    }
  } else if (resistance < 0) {
    // Weakness (negative resistance = takes more damage)
    finalDamage = Math.floor(baseDamage * (1 + Math.abs(resistance)));
    modifiers.push({
      type: 'weakness',
      multiplier: 1 + Math.abs(resistance),
      description: `${Math.floor(Math.abs(resistance) * 100)}% weakness to ${damageType}`,
    });
  }

  // Ensure minimum 1 damage (unless immune)
  if (finalDamage > 0 && resistance < 1.0) {
    finalDamage = Math.max(1, finalDamage);
  }

  return {
    baseDamage,
    finalDamage,
    damageType,
    armorApplied,
    modifiers,
  };
}

// ============================================================================
// STATUS EFFECT APPLICATION
// ============================================================================

/**
 * Determines which status effects to apply based on damage type
 *
 * Per DOMAIN-COMBAT.md:
 * - Toxic → Poisoned (2% HP/sec for 10s)
 * - Fire → Burning (3% HP/sec for 5s)
 * - Dark → Fear (flee for 3s)
 * - Holy → Stun (2s, undead only)
 */
export function getStatusEffectsForDamageType(
  damageType: DamageType,
  targetId: string,
  targetMaxHp: number
): ReadonlyArray<StatusEffectApplication> {
  const effects: StatusEffectApplication[] = [];

  switch (damageType) {
    case DT.TOXIC: {
      // Poisoned: 2% max HP per second for 10 seconds
      effects.push({
        effect: SE.POISONED,
        duration: 10,
        strength: targetMaxHp * 0.02, // 2% HP per tick
        targetId,
      });
      break;
    }

    case DT.FIRE: {
      // Burning: 3% max HP per second for 5 seconds
      effects.push({
        effect: SE.BURNING,
        duration: 5,
        strength: targetMaxHp * 0.03, // 3% HP per tick
        targetId,
      });
      break;
    }

    case DT.DARK: {
      // Fear: Flee for 3 seconds
      effects.push({
        effect: SE.FEAR,
        duration: 3,
        strength: 0, // No damage, just movement effect
        targetId,
      });
      break;
    }

    case DT.HOLY: {
      // Stun: Cannot act for 2 seconds (undead only)
      // Note: Caller should check if target is undead before applying
      effects.push({
        effect: SE.STUNNED,
        duration: 2,
        strength: 0, // No damage, just disable actions
        targetId,
      });
      break;
    }

    // Physical and Explosive don't apply status effects by default
    case DT.PHYSICAL:
    case DT.EXPLOSIVE:
    default:
      break;
  }

  return effects;
}

// ============================================================================
// AOE DAMAGE
// ============================================================================

/**
 * Checks if damage type has AoE effect
 */
export function isAoEDamageType(damageType: DamageType): boolean {
  return damageType === DT.FIRE || damageType === DT.EXPLOSIVE;
}

/**
 * Gets AoE radius for damage type (in pixels)
 *
 * Per DOMAIN-COMBAT.md:
 * - Fire: 2-tile radius (64px, since tiles are 32px)
 * - Explosive: 3-tile radius (96px)
 */
export function getAoERadius(damageType: DamageType): number {
  switch (damageType) {
    case DT.FIRE:
      return 64; // 2 tiles * 32px
    case DT.EXPLOSIVE:
      return 96; // 3 tiles * 32px
    default:
      return 0;
  }
}

/**
 * Finds all targets within radius of position
 */
export function findTargetsInRadius(
  position: { x: number; y: number },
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

// ============================================================================
// CRITICAL HITS
// ============================================================================

/**
 * Determines if attack is a critical hit
 *
 * Per DOMAIN-COMBAT.md:
 * - Base crit chance: 10%
 * - Units can have higher/lower crit rates
 * - Crit multiplier: 2x damage by default
 */
export function shouldCriticalHit(attacker: CombatUnit | Enemy): boolean {
  const critRate = attacker.stats.critRate ?? 0.1; // Default 10%
  return Math.random() < critRate;
}

/**
 * Gets critical hit multiplier for unit
 */
export function getCriticalMultiplier(attacker: CombatUnit | Enemy): number {
  return attacker.stats.critMultiplier ?? 2.0; // Default 2x
}

// ============================================================================
// UNIT TYPE HELPERS
// ============================================================================

/**
 * Checks if unit is undead (zombie)
 *
 * Used for Holy damage multiplier
 */
export function isUndeadUnit(unit: CombatUnit | Enemy): boolean {
  // Zombies are undead
  // Check if unit is a CombatUnit (zombie) vs Enemy (human)
  // Simple heuristic: enemies have 'type' that's an EnemyType enum
  // CombatUnits have 'type' that's a ZombieType
  const enemyTypes = [
    'peasant',
    'militia',
    'archer',
    'crossbowman',
    'soldier',
    'knight',
    'brute',
    'mage',
    'priest',
    'necromancer',
    'paladin',
    'general',
    'boss',
  ];

  return !enemyTypes.includes(unit.type.toLowerCase());
}

// ============================================================================
// ATTACK COOLDOWN
// ============================================================================

/**
 * Checks if unit can attack (cooldown ready)
 *
 * Per DOMAIN-COMBAT.md:
 * - Each unit has attack cooldown (e.g., Shambler 2s, Runner 1.5s, Brute 3s)
 * - Cannot attack again until cooldown expires
 */
export function canAttack(unit: CombatUnit | Enemy, currentTime: number): boolean {
  const timeSinceLastAttack = currentTime - unit.lastAttackAt;
  return timeSinceLastAttack >= unit.stats.attackCooldown;
}

/**
 * Gets time remaining until unit can attack again
 */
export function getAttackCooldownRemaining(
  unit: CombatUnit | Enemy,
  currentTime: number
): number {
  const timeSinceLastAttack = currentTime - unit.lastAttackAt;
  const remaining = unit.stats.attackCooldown - timeSinceLastAttack;
  return Math.max(0, remaining);
}

// ============================================================================
// DAMAGE VALIDATION
// ============================================================================

/**
 * Validates damage calculation inputs
 */
export function validateDamageInputs(
  target: CombatUnit | Enemy,
  amount: number,
  damageType: DamageType,
  source: CombatUnit | Enemy
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (amount < 0) {
    errors.push('Damage amount cannot be negative');
  }

  if (target.isDead) {
    errors.push('Cannot damage dead unit');
  }

  if (source.isDead) {
    errors.push('Dead unit cannot deal damage');
  }

  if (target.stats.hp <= 0) {
    errors.push('Target HP is already 0');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

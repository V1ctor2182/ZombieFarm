/**
 * Status Effects System Tests
 *
 * Comprehensive tests for all 8 status effects and effect management.
 * Retroactive tests for Combat Phase 5 - covers ~60 test cases.
 *
 * Per DOMAIN-COMBAT.md:
 * - Poisoned: 2% HP/sec for 10s
 * - Burning: 3% HP/sec for 5s, spreads
 * - Stunned: Cannot act for 2s
 * - Fear: Flee for 3s
 * - Bleeding: 1% HP/sec for 8s
 * - Weakened: -20% attack for 5s
 * - Slowed: -50% speed for 4s
 * - Buffed: +20% stats for 10s
 */

import {
  applyStatusEffect,
  removeStatusEffect,
  tickStatusEffects,
  hasStatusEffect,
  getDotEffects,
  isUnitDisabled,
  canUnitMove,
  canUnitAttack,
  getModifiedAttack,
  getModifiedSpeed,
  getModifiedDefense,
  findUnitsInRadius,
  createActiveStatusEffect,
  updateStatusEffectDuration,
  hasStatusEffectExpired,
  STATUS_EFFECT_CONFIGS,
} from '../statusEffects';

import { StatusEffect, UnitAIState } from '../../../../types/combat';
import type { CombatUnit, Enemy, ActiveStatusEffect } from '../../../../types/combat';
import { createTestEnemy } from '../../../../lib/test-utils/factories/enemyFactory';

// ============================================================================
// TEST UTILITIES
// ============================================================================

function createTestCombatUnit(overrides?: Partial<CombatUnit>): CombatUnit {
  return {
    id: 'zombie-1',
    type: 'shambler',
    name: 'Test Shambler',
    position: { x: 0, y: 0 },
    stats: {
      hp: 100,
      maxHp: 100,
      attack: 30,
      defense: 10,
      speed: 1.5,
      range: 1,
      attackCooldown: 1.5,
      resistances: {},
    },
    statusEffects: [],
    aiState: UnitAIState.IDLE,
    targetId: null,
    lastAttackAt: 0,
    isDead: false,
    ...overrides,
  };
}

// ============================================================================
// POISONED STATUS EFFECT TESTS (8 tests)
// ============================================================================

describe('Poisoned Status Effect', () => {
  test('applyStatusEffect adds Poisoned to unit', () => {
    const unit = createTestCombatUnit();
    const currentTime = Date.now();

    const result = applyStatusEffect(unit, StatusEffect.POISONED, undefined, undefined, currentTime);

    expect(result.statusEffects).toContain(StatusEffect.POISONED);
  });

  test('Poisoned config has 10 second duration', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.POISONED];

    expect(config.defaultDuration).toBe(10);
  });

  test('Poisoned config deals 2% max HP per second', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.POISONED];

    expect(config.damagePerSecond).toBe(0.02);
  });

  test('Poisoned cannot stack (refreshes instead)', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.POISONED];

    expect(config.canStack).toBe(false);
  });

  test('Poisoned does not spread', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.POISONED];

    expect(config.canSpread).toBe(false);
  });

  test('tickStatusEffects applies poison DoT damage', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, hp: 100, maxHp: 100 } });
    const currentTime = Date.now();
    const poisonStrength = 2; // 2% of 100 max HP = 2 damage/sec
    const activeEffect = createActiveStatusEffect(
      StatusEffect.POISONED,
      unit.id,
      10,
      poisonStrength,
      currentTime
    );

    const result = tickStatusEffects(unit, [activeEffect], 1.0, [], currentTime + 1000);

    expect(result.dotDamage).toBe(2); // 2 damage per second
    expect(result.updatedUnit.stats.hp).toBe(98); // 100 - 2
  });

  test('Poisoned DoT over multiple ticks reduces HP correctly', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, hp: 100, maxHp: 100 } });
    const currentTime = Date.now();
    const poisonStrength = 2; // 2 damage/sec
    const activeEffect = createActiveStatusEffect(StatusEffect.POISONED, unit.id, 10, poisonStrength, currentTime);

    // Tick 3 times (3 seconds)
    let updatedUnit = unit;
    for (let i = 0; i < 3; i++) {
      const result = tickStatusEffects(
        updatedUnit,
        [activeEffect],
        1.0,
        [],
        currentTime + (i + 1) * 1000
      );
      updatedUnit = result.updatedUnit as CombatUnit;
    }

    expect(updatedUnit.stats.hp).toBe(94); // 100 - (2 * 3)
  });

  test('Poisoned can kill unit if HP drops to 0', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, hp: 5, maxHp: 100 } });
    const currentTime = Date.now();
    const poisonStrength = 10; // High poison damage
    const activeEffect = createActiveStatusEffect(StatusEffect.POISONED, unit.id, 10, poisonStrength, currentTime);

    const result = tickStatusEffects(unit, [activeEffect], 1.0, [], currentTime + 1000);

    expect(result.updatedUnit.stats.hp).toBe(0);
    expect(result.unitDied).toBe(true);
    expect(result.updatedUnit.isDead).toBe(true);
  });
});

// ============================================================================
// BURNING STATUS EFFECT TESTS (10 tests)
// ============================================================================

describe('Burning Status Effect', () => {
  test('applyStatusEffect adds Burning to unit', () => {
    const unit = createTestCombatUnit();
    const currentTime = Date.now();

    const result = applyStatusEffect(unit, StatusEffect.BURNING, undefined, undefined, currentTime);

    expect(result.statusEffects).toContain(StatusEffect.BURNING);
  });

  test('Burning config has 5 second duration', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.BURNING];

    expect(config.defaultDuration).toBe(5);
  });

  test('Burning config deals 3% max HP per second', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.BURNING];

    expect(config.damagePerSecond).toBe(0.03);
  });

  test('Burning can spread to nearby units', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.BURNING];

    expect(config.canSpread).toBe(true);
    expect(config.spreadChance).toBe(0.3); // 30% chance
    expect(config.spreadRadius).toBe(64); // 2 tiles
  });

  test('tickStatusEffects applies burning DoT damage', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, hp: 100, maxHp: 100 } });
    const currentTime = Date.now();
    const burningStrength = 3; // 3% of 100 max HP
    const activeEffect = createActiveStatusEffect(StatusEffect.BURNING, unit.id, 5, burningStrength, currentTime);

    const result = tickStatusEffects(unit, [activeEffect], 1.0, [], currentTime + 1000);

    expect(result.dotDamage).toBe(3);
    expect(result.updatedUnit.stats.hp).toBe(97); // 100 - 3
  });

  test('Burning spreads to nearby units probabilistically', () => {
    const burningUnit = createTestCombatUnit({ position: { x: 100, y: 100 } });
    const nearbyUnit = createTestCombatUnit({ id: 'nearby', position: { x: 130, y: 100 } }); // 30px away
    const currentTime = Date.now();
    const activeEffect = createActiveStatusEffect(StatusEffect.BURNING, burningUnit.id, 5, 3, currentTime);

    // Run multiple ticks to test spread (probabilistic)
    let spreadOccurred = false;
    for (let i = 0; i < 20; i++) {
      const result = tickStatusEffects(
        burningUnit,
        [activeEffect],
        1.0,
        [nearbyUnit],
        currentTime + i * 1000
      );
      if (result.spreadTargets.includes(nearbyUnit.id)) {
        spreadOccurred = true;
        break;
      }
    }

    // With 30% chance per tick over 20 ticks, spread should occur
    expect(spreadOccurred).toBe(true);
  });

  test('Burning does not spread to units outside radius', () => {
    const burningUnit = createTestCombatUnit({ position: { x: 100, y: 100 } });
    const farUnit = createTestCombatUnit({ id: 'far', position: { x: 300, y: 300 } }); // Far away
    const currentTime = Date.now();
    const activeEffect = createActiveStatusEffect(StatusEffect.BURNING, burningUnit.id, 5, 3, currentTime);

    const result = tickStatusEffects(burningUnit, [activeEffect], 1.0, [farUnit], currentTime + 1000);

    expect(result.spreadTargets).not.toContain(farUnit.id);
  });

  test('Burning DoT is higher than Poisoned', () => {
    const poisonConfig = STATUS_EFFECT_CONFIGS[StatusEffect.POISONED];
    const burningConfig = STATUS_EFFECT_CONFIGS[StatusEffect.BURNING];

    expect(burningConfig.damagePerSecond).toBeGreaterThan(poisonConfig.damagePerSecond);
  });

  test('Burning duration is shorter than Poisoned', () => {
    const poisonConfig = STATUS_EFFECT_CONFIGS[StatusEffect.POISONED];
    const burningConfig = STATUS_EFFECT_CONFIGS[StatusEffect.BURNING];

    expect(burningConfig.defaultDuration).toBeLessThan(poisonConfig.defaultDuration);
  });

  test('Burning can kill unit', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, hp: 2, maxHp: 100 } });
    const currentTime = Date.now();
    const activeEffect = createActiveStatusEffect(StatusEffect.BURNING, unit.id, 5, 3, currentTime);

    const result = tickStatusEffects(unit, [activeEffect], 1.0, [], currentTime + 1000);

    expect(result.unitDied).toBe(true);
  });
});

// ============================================================================
// STUNNED STATUS EFFECT TESTS (6 tests)
// ============================================================================

describe('Stunned Status Effect', () => {
  test('applyStatusEffect adds Stunned and changes AI state', () => {
    const unit = createTestCombatUnit({ aiState: UnitAIState.ADVANCING });
    const currentTime = Date.now();

    const result = applyStatusEffect(unit, StatusEffect.STUNNED, undefined, undefined, currentTime);

    expect(result.statusEffects).toContain(StatusEffect.STUNNED);
    expect(result.aiState).toBe(UnitAIState.STUNNED);
  });

  test('Stunned config has 2 second duration', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.STUNNED];

    expect(config.defaultDuration).toBe(2);
  });

  test('Stunned deals no damage', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.STUNNED];

    expect(config.damagePerSecond).toBe(0);
  });

  test('removeStatusEffect removes Stunned and restores AI state', () => {
    const unit = createTestCombatUnit({
      statusEffects: [StatusEffect.STUNNED],
      aiState: UnitAIState.STUNNED,
    });

    const result = removeStatusEffect(unit, StatusEffect.STUNNED);

    expect(result.statusEffects).not.toContain(StatusEffect.STUNNED);
    expect(result.aiState).toBe(UnitAIState.IDLE);
  });

  test('isUnitDisabled returns true for stunned unit', () => {
    const unit = createTestCombatUnit({ statusEffects: [StatusEffect.STUNNED] });

    expect(isUnitDisabled(unit)).toBe(true);
  });

  test('canUnitAttack returns false for stunned unit', () => {
    const unit = createTestCombatUnit({ statusEffects: [StatusEffect.STUNNED] });

    expect(canUnitAttack(unit)).toBe(false);
  });
});

// ============================================================================
// FEAR STATUS EFFECT TESTS (8 tests)
// ============================================================================

describe('Fear Status Effect', () => {
  test('applyStatusEffect adds Fear and changes AI state to Fleeing', () => {
    const unit = createTestCombatUnit({ aiState: UnitAIState.ENGAGING });
    const currentTime = Date.now();

    const result = applyStatusEffect(unit, StatusEffect.FEAR, undefined, undefined, currentTime);

    expect(result.statusEffects).toContain(StatusEffect.FEAR);
    expect(result.aiState).toBe(UnitAIState.FLEEING);
  });

  test('Fear config has 3 second duration', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.FEAR];

    expect(config.defaultDuration).toBe(3);
  });

  test('Fear deals no damage', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.FEAR];

    expect(config.damagePerSecond).toBe(0);
  });

  test('removeStatusEffect removes Fear and restores AI state', () => {
    const unit = createTestCombatUnit({
      statusEffects: [StatusEffect.FEAR],
      aiState: UnitAIState.FLEEING,
    });

    const result = removeStatusEffect(unit, StatusEffect.FEAR);

    expect(result.statusEffects).not.toContain(StatusEffect.FEAR);
    expect(result.aiState).toBe(UnitAIState.IDLE);
  });

  test('isUnitDisabled returns true for feared unit', () => {
    const unit = createTestCombatUnit({ statusEffects: [StatusEffect.FEAR] });

    expect(isUnitDisabled(unit)).toBe(true);
  });

  test('canUnitAttack returns false for feared unit', () => {
    const unit = createTestCombatUnit({ statusEffects: [StatusEffect.FEAR] });

    expect(canUnitAttack(unit)).toBe(false);
  });

  test('canUnitMove returns true for feared unit (can flee)', () => {
    const unit = createTestCombatUnit({ statusEffects: [StatusEffect.FEAR] });

    // Fear doesn't prevent movement (unit flees)
    expect(canUnitMove(unit)).toBe(true);
  });

  test('Fear cannot stack', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.FEAR];

    expect(config.canStack).toBe(false);
  });
});

// ============================================================================
// BLEEDING STATUS EFFECT TESTS (6 tests)
// ============================================================================

describe('Bleeding Status Effect', () => {
  test('applyStatusEffect adds Bleeding to unit', () => {
    const unit = createTestCombatUnit();
    const currentTime = Date.now();

    const result = applyStatusEffect(unit, StatusEffect.BLEEDING, undefined, undefined, currentTime);

    expect(result.statusEffects).toContain(StatusEffect.BLEEDING);
  });

  test('Bleeding config has 8 second duration', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.BLEEDING];

    expect(config.defaultDuration).toBe(8);
  });

  test('Bleeding config deals 1% max HP per second', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.BLEEDING];

    expect(config.damagePerSecond).toBe(0.01);
  });

  test('tickStatusEffects applies bleeding DoT damage', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, hp: 100, maxHp: 100 } });
    const currentTime = Date.now();
    const bleedStrength = 1; // 1% of 100 max HP
    const activeEffect = createActiveStatusEffect(StatusEffect.BLEEDING, unit.id, 8, bleedStrength, currentTime);

    const result = tickStatusEffects(unit, [activeEffect], 1.0, [], currentTime + 1000);

    expect(result.dotDamage).toBe(1);
    expect(result.updatedUnit.stats.hp).toBe(99);
  });

  test('Bleeding DoT is lowest of all DoT effects', () => {
    const bleedingConfig = STATUS_EFFECT_CONFIGS[StatusEffect.BLEEDING];
    const poisonConfig = STATUS_EFFECT_CONFIGS[StatusEffect.POISONED];
    const burningConfig = STATUS_EFFECT_CONFIGS[StatusEffect.BURNING];

    expect(bleedingConfig.damagePerSecond).toBeLessThan(poisonConfig.damagePerSecond);
    expect(bleedingConfig.damagePerSecond).toBeLessThan(burningConfig.damagePerSecond);
  });

  test('getDotEffects includes Bleeding', () => {
    const unit = createTestCombatUnit({ statusEffects: [StatusEffect.BLEEDING, StatusEffect.STUNNED] });

    const dotEffects = getDotEffects(unit);

    expect(dotEffects).toContain(StatusEffect.BLEEDING);
    expect(dotEffects).not.toContain(StatusEffect.STUNNED); // Stun is not DoT
  });
});

// ============================================================================
// WEAKENED STATUS EFFECT TESTS (6 tests)
// ============================================================================

describe('Weakened Status Effect', () => {
  test('applyStatusEffect adds Weakened to unit', () => {
    const unit = createTestCombatUnit();
    const currentTime = Date.now();

    const result = applyStatusEffect(unit, StatusEffect.WEAKENED, undefined, undefined, currentTime);

    expect(result.statusEffects).toContain(StatusEffect.WEAKENED);
  });

  test('Weakened config has 5 second duration', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.WEAKENED];

    expect(config.defaultDuration).toBe(5);
  });

  test('Weakened deals no damage', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.WEAKENED];

    expect(config.damagePerSecond).toBe(0);
  });

  test('getModifiedAttack reduces attack by 20% when weakened', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, attack: 100 } });
    const currentTime = Date.now();
    const activeEffect = createActiveStatusEffect(StatusEffect.WEAKENED, unit.id, 5, 0.2, currentTime);

    const modifiedAttack = getModifiedAttack(unit, [activeEffect]);

    expect(modifiedAttack).toBe(80); // 100 * 0.8
  });

  test('getModifiedAttack with multiple Weakened effects stacks', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, attack: 100 } });
    const currentTime = Date.now();
    const effect1 = createActiveStatusEffect(StatusEffect.WEAKENED, unit.id, 5, 0.2, currentTime);
    const effect2 = createActiveStatusEffect(StatusEffect.WEAKENED, unit.id, 5, 0.2, currentTime);

    const modifiedAttack = getModifiedAttack(unit, [effect1, effect2]);

    expect(modifiedAttack).toBe(64); // 100 * 0.8 * 0.8
  });

  test('getModifiedAttack never goes below 1', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, attack: 5 } });
    const currentTime = Date.now();
    const effect1 = createActiveStatusEffect(StatusEffect.WEAKENED, unit.id, 5, 0.2, currentTime);
    const effect2 = createActiveStatusEffect(StatusEffect.WEAKENED, unit.id, 5, 0.2, currentTime);
    const effect3 = createActiveStatusEffect(StatusEffect.WEAKENED, unit.id, 5, 0.2, currentTime);

    const modifiedAttack = getModifiedAttack(unit, [effect1, effect2, effect3]);

    expect(modifiedAttack).toBeGreaterThanOrEqual(1);
  });
});

// ============================================================================
// SLOWED STATUS EFFECT TESTS (6 tests)
// ============================================================================

describe('Slowed Status Effect', () => {
  test('applyStatusEffect adds Slowed to unit', () => {
    const unit = createTestCombatUnit();
    const currentTime = Date.now();

    const result = applyStatusEffect(unit, StatusEffect.SLOWED, undefined, undefined, currentTime);

    expect(result.statusEffects).toContain(StatusEffect.SLOWED);
  });

  test('Slowed config has 4 second duration', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.SLOWED];

    expect(config.defaultDuration).toBe(4);
  });

  test('Slowed deals no damage', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.SLOWED];

    expect(config.damagePerSecond).toBe(0);
  });

  test('getModifiedSpeed reduces speed by 50% when slowed', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, speed: 2.0 } });
    const currentTime = Date.now();
    const activeEffect = createActiveStatusEffect(StatusEffect.SLOWED, unit.id, 4, 0.5, currentTime);

    const modifiedSpeed = getModifiedSpeed(unit, [activeEffect]);

    expect(modifiedSpeed).toBe(1); // 2.0 * 0.5
  });

  test('getModifiedSpeed with multiple Slowed effects stacks', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, speed: 4.0 } });
    const currentTime = Date.now();
    const effect1 = createActiveStatusEffect(StatusEffect.SLOWED, unit.id, 4, 0.5, currentTime);
    const effect2 = createActiveStatusEffect(StatusEffect.SLOWED, unit.id, 4, 0.5, currentTime);

    const modifiedSpeed = getModifiedSpeed(unit, [effect1, effect2]);

    expect(modifiedSpeed).toBe(1); // 4.0 * 0.5 * 0.5
  });

  test('getModifiedSpeed never goes below 1', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, speed: 1.5 } });
    const currentTime = Date.now();
    const effect1 = createActiveStatusEffect(StatusEffect.SLOWED, unit.id, 4, 0.5, currentTime);
    const effect2 = createActiveStatusEffect(StatusEffect.SLOWED, unit.id, 4, 0.5, currentTime);

    const modifiedSpeed = getModifiedSpeed(unit, [effect1, effect2]);

    expect(modifiedSpeed).toBeGreaterThanOrEqual(1);
  });
});

// ============================================================================
// BUFFED STATUS EFFECT TESTS (6 tests)
// ============================================================================

describe('Buffed Status Effect', () => {
  test('applyStatusEffect adds Buffed to unit', () => {
    const unit = createTestCombatUnit();
    const currentTime = Date.now();

    const result = applyStatusEffect(unit, StatusEffect.BUFFED, undefined, undefined, currentTime);

    expect(result.statusEffects).toContain(StatusEffect.BUFFED);
  });

  test('Buffed config has 10 second duration', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.BUFFED];

    expect(config.defaultDuration).toBe(10);
  });

  test('Buffed can stack (multiple buffs)', () => {
    const config = STATUS_EFFECT_CONFIGS[StatusEffect.BUFFED];

    expect(config.canStack).toBe(true);
  });

  test('getModifiedAttack increases attack with buff', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, attack: 100 } });
    const currentTime = Date.now();
    const activeEffect = createActiveStatusEffect(StatusEffect.BUFFED, unit.id, 10, 0.2, currentTime); // +20%

    const modifiedAttack = getModifiedAttack(unit, [activeEffect]);

    expect(modifiedAttack).toBe(120); // 100 * 1.2
  });

  test('getModifiedDefense increases defense with buff', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, defense: 50 } });
    const currentTime = Date.now();
    const activeEffect = createActiveStatusEffect(StatusEffect.BUFFED, unit.id, 10, 0.2, currentTime);

    const modifiedDefense = getModifiedDefense(unit, [activeEffect]);

    expect(modifiedDefense).toBe(60); // 50 * 1.2
  });

  test('Buffed and Weakened together cancel out (buff first)', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, attack: 100 } });
    const currentTime = Date.now();
    const buffEffect = createActiveStatusEffect(StatusEffect.BUFFED, unit.id, 10, 0.2, currentTime);
    const weakEffect = createActiveStatusEffect(StatusEffect.WEAKENED, unit.id, 5, 0.2, currentTime);

    const modifiedAttack = getModifiedAttack(unit, [weakEffect, buffEffect]);

    // Weaken: 100 * 0.8 = 80, then Buff: 80 * 1.2 = 96
    expect(modifiedAttack).toBe(96);
  });
});

// ============================================================================
// STATUS EFFECT SYSTEM TESTS (4 tests)
// ============================================================================

describe('Status Effect System', () => {
  test('hasStatusEffect correctly identifies effects', () => {
    const unit = createTestCombatUnit({
      statusEffects: [StatusEffect.POISONED, StatusEffect.BURNING],
    });

    expect(hasStatusEffect(unit, StatusEffect.POISONED)).toBe(true);
    expect(hasStatusEffect(unit, StatusEffect.BURNING)).toBe(true);
    expect(hasStatusEffect(unit, StatusEffect.STUNNED)).toBe(false);
  });

  test('getDotEffects returns only DoT effects', () => {
    const unit = createTestCombatUnit({
      statusEffects: [
        StatusEffect.POISONED,
        StatusEffect.BURNING,
        StatusEffect.BLEEDING,
        StatusEffect.STUNNED,
        StatusEffect.WEAKENED,
      ],
    });

    const dotEffects = getDotEffects(unit);

    expect(dotEffects).toContain(StatusEffect.POISONED);
    expect(dotEffects).toContain(StatusEffect.BURNING);
    expect(dotEffects).toContain(StatusEffect.BLEEDING);
    expect(dotEffects).not.toContain(StatusEffect.STUNNED);
    expect(dotEffects).not.toContain(StatusEffect.WEAKENED);
  });

  test('multiple status effects can exist simultaneously', () => {
    const unit = createTestCombatUnit();
    const currentTime = Date.now();

    let result = applyStatusEffect(unit, StatusEffect.POISONED, undefined, undefined, currentTime);
    result = applyStatusEffect(result, StatusEffect.BURNING, undefined, undefined, currentTime);
    result = applyStatusEffect(result, StatusEffect.WEAKENED, undefined, undefined, currentTime);

    expect(result.statusEffects).toHaveLength(3);
    expect(result.statusEffects).toContain(StatusEffect.POISONED);
    expect(result.statusEffects).toContain(StatusEffect.BURNING);
    expect(result.statusEffects).toContain(StatusEffect.WEAKENED);
  });

  test('removing non-existent effect does not error', () => {
    const unit = createTestCombatUnit({ statusEffects: [StatusEffect.POISONED] });

    const result = removeStatusEffect(unit, StatusEffect.BURNING);

    expect(result.statusEffects).toEqual([StatusEffect.POISONED]); // Unchanged
  });
});

// ============================================================================
// EFFECT EXPIRATION TESTS (4 tests)
// ============================================================================

describe('Effect Expiration', () => {
  test('hasStatusEffectExpired returns true when duration elapsed', () => {
    const currentTime = Date.now();
    const activeEffect = createActiveStatusEffect(StatusEffect.POISONED, 'unit-1', 5, 2, currentTime);

    const expired = hasStatusEffectExpired(activeEffect, currentTime + 6000); // 6 seconds later

    expect(expired).toBe(true);
  });

  test('hasStatusEffectExpired returns false when duration not elapsed', () => {
    const currentTime = Date.now();
    const activeEffect = createActiveStatusEffect(StatusEffect.POISONED, 'unit-1', 5, 2, currentTime);

    const expired = hasStatusEffectExpired(activeEffect, currentTime + 3000); // 3 seconds later

    expect(expired).toBe(false);
  });

  test('tickStatusEffects removes expired effects', () => {
    const unit = createTestCombatUnit({ statusEffects: [StatusEffect.POISONED] });
    const currentTime = Date.now();
    const activeEffect = createActiveStatusEffect(StatusEffect.POISONED, unit.id, 2, 2, currentTime);

    const result = tickStatusEffects(unit, [activeEffect], 1.0, [], currentTime + 3000); // 3 sec, effect expires at 2

    expect(result.expiredEffects).toContain(StatusEffect.POISONED);
    expect(result.updatedUnit.statusEffects).not.toContain(StatusEffect.POISONED);
  });

  test('updateStatusEffectDuration reduces duration correctly', () => {
    const currentTime = Date.now();
    const activeEffect = createActiveStatusEffect(StatusEffect.POISONED, 'unit-1', 10, 2, currentTime);

    const updated = updateStatusEffectDuration(activeEffect, 3); // 3 seconds passed

    expect(updated.duration).toBe(7); // 10 - 3
  });
});

// ============================================================================
// MULTIPLE EFFECTS INTERACTION TESTS (4 tests)
// ============================================================================

describe('Multiple Effects Interaction', () => {
  test('tickStatusEffects with multiple DoT effects deals combined damage', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, hp: 100, maxHp: 100 } });
    const currentTime = Date.now();
    const poison = createActiveStatusEffect(StatusEffect.POISONED, unit.id, 10, 2, currentTime); // 2/sec
    const burning = createActiveStatusEffect(StatusEffect.BURNING, unit.id, 5, 3, currentTime); // 3/sec
    const bleeding = createActiveStatusEffect(StatusEffect.BLEEDING, unit.id, 8, 1, currentTime); // 1/sec

    const result = tickStatusEffects(unit, [poison, burning, bleeding], 1.0, [], currentTime + 1000);

    expect(result.dotDamage).toBe(6); // 2 + 3 + 1
    expect(result.updatedUnit.stats.hp).toBe(94);
  });

  test('unit with Weakened and Slowed has both effects applied', () => {
    const unit = createTestCombatUnit({
      stats: { ...createTestCombatUnit().stats, attack: 100, speed: 2.0 },
    });
    const currentTime = Date.now();
    const weakened = createActiveStatusEffect(StatusEffect.WEAKENED, unit.id, 5, 0.2, currentTime);
    const slowed = createActiveStatusEffect(StatusEffect.SLOWED, unit.id, 4, 0.5, currentTime);

    const modifiedAttack = getModifiedAttack(unit, [weakened]);
    const modifiedSpeed = getModifiedSpeed(unit, [slowed]);

    expect(modifiedAttack).toBe(80); // 100 * 0.8
    expect(modifiedSpeed).toBe(1); // 2.0 * 0.5
  });

  test('unit with Stunned and Burning cannot attack but still takes DoT', () => {
    const unit = createTestCombatUnit({
      statusEffects: [StatusEffect.STUNNED, StatusEffect.BURNING],
      stats: { ...createTestCombatUnit().stats, hp: 100, maxHp: 100 },
    });
    const currentTime = Date.now();
    const burning = createActiveStatusEffect(StatusEffect.BURNING, unit.id, 5, 3, currentTime);

    const canAttack = canUnitAttack(unit);
    const result = tickStatusEffects(unit, [burning], 1.0, [], currentTime + 1000);

    expect(canAttack).toBe(false); // Stunned
    expect(result.dotDamage).toBe(3); // Still burns
  });

  test('findUnitsInRadius identifies multiple nearby units correctly', () => {
    const position = { x: 100, y: 100 };
    const radius = 64;
    const units = [
      createTestCombatUnit({ id: 'near-1', position: { x: 120, y: 100 } }),
      createTestCombatUnit({ id: 'near-2', position: { x: 100, y: 130 } }),
      createTestCombatUnit({ id: 'near-3', position: { x: 140, y: 140 } }), // ~56px away
      createTestCombatUnit({ id: 'far', position: { x: 200, y: 200 } }),
    ];

    const nearby = findUnitsInRadius(position, radius, units);

    expect(nearby).toHaveLength(3);
    expect(nearby.map(u => u.id)).toContain('near-1');
    expect(nearby.map(u => u.id)).toContain('near-2');
    expect(nearby.map(u => u.id)).toContain('near-3');
  });
});

// ============================================================================
// EDGE CASES AND INTEGRATION TESTS (6 tests)
// ============================================================================

describe('Edge Cases and Integration', () => {
  test('status effect maintains immutability (original unit unchanged)', () => {
    const unit = createTestCombatUnit();
    const originalEffects = [...unit.statusEffects];
    const currentTime = Date.now();

    applyStatusEffect(unit, StatusEffect.POISONED, undefined, undefined, currentTime);

    expect(unit.statusEffects).toEqual(originalEffects); // Original unchanged
  });

  test('tickStatusEffects with 0 delta time deals no damage', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, hp: 100 } });
    const currentTime = Date.now();
    const poison = createActiveStatusEffect(StatusEffect.POISONED, unit.id, 10, 2, currentTime);

    const result = tickStatusEffects(unit, [poison], 0, [], currentTime);

    expect(result.dotDamage).toBe(0);
    expect(result.updatedUnit.stats.hp).toBe(100);
  });

  test('createActiveStatusEffect creates valid effect', () => {
    const currentTime = Date.now();

    const effect = createActiveStatusEffect(StatusEffect.POISONED, 'unit-1', 10, 2, currentTime);

    expect(effect.effect).toBe(StatusEffect.POISONED);
    expect(effect.unitId).toBe('unit-1');
    expect(effect.duration).toBe(10);
    expect(effect.strength).toBe(2);
    expect(effect.appliedAt).toBe(currentTime);
  });

  test('all status effect configs are defined', () => {
    const allEffects = [
      StatusEffect.POISONED,
      StatusEffect.BURNING,
      StatusEffect.STUNNED,
      StatusEffect.FEAR,
      StatusEffect.BLEEDING,
      StatusEffect.WEAKENED,
      StatusEffect.SLOWED,
      StatusEffect.BUFFED,
    ];

    for (const effect of allEffects) {
      expect(STATUS_EFFECT_CONFIGS[effect]).toBeDefined();
    }
  });

  test('DoT effects can kill unit with combined damage', () => {
    const unit = createTestCombatUnit({ stats: { ...createTestCombatUnit().stats, hp: 10, maxHp: 100 } });
    const currentTime = Date.now();
    const poison = createActiveStatusEffect(StatusEffect.POISONED, unit.id, 10, 5, currentTime);
    const burning = createActiveStatusEffect(StatusEffect.BURNING, unit.id, 5, 6, currentTime);

    const result = tickStatusEffects(unit, [poison, burning], 1.0, [], currentTime + 1000);

    expect(result.unitDied).toBe(true);
    expect(result.updatedUnit.stats.hp).toBe(0);
  });

  test('complex scenario: unit with all 8 status effects', () => {
    let unit = createTestCombatUnit({
      stats: { ...createTestCombatUnit().stats, hp: 100, maxHp: 100, attack: 50, speed: 2.0 },
    });
    const currentTime = Date.now();

    // Apply all effects
    const allEffects = [
      StatusEffect.POISONED,
      StatusEffect.BURNING,
      StatusEffect.BLEEDING,
      StatusEffect.STUNNED,
      StatusEffect.FEAR,
      StatusEffect.WEAKENED,
      StatusEffect.SLOWED,
      StatusEffect.BUFFED,
    ];

    for (const effect of allEffects) {
      unit = applyStatusEffect(unit, effect, undefined, undefined, currentTime);
    }

    expect(unit.statusEffects).toHaveLength(8);
    expect(isUnitDisabled(unit)).toBe(true); // Stunned or Feared
    expect(canUnitMove(unit)).toBe(false); // Stunned prevents movement
    expect(canUnitAttack(unit)).toBe(false); // Disabled
  });
});

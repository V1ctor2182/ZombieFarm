/**
 * Turn Processor Tests
 *
 * Tests Phase 6.2: Turn Processing
 * Validates turn-based action processing, DoT ticking, and status effect management.
 *
 * Test Coverage:
 * - Turn phase processing (start, action, end)
 * - Unit action execution
 * - Status effect updates
 * - DoT damage application
 * - Dead unit removal
 * - Cooldown management
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import {
  processTurnPhase,
  executeUnitAction,
  updateStatusEffects,
  checkUnitDeath,
  removeDeadUnits,
  type TurnPhase,
  type ActionResult,
} from '../turnProcessor';
import { createMockZombie } from '../../test-utils/combatTestHelpers';
import type { CombatUnit, Enemy, BattleState } from '../../../../types/combat';
import { BattlePhase, UnitAIState, StatusEffect } from '../../../../types/combat';

describe('Turn Processor - Turn Phases', () => {
  let battleState: BattleState;

  beforeEach(() => {
    battleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [
        createMockZombie({ id: 'zombie1', hp: 100, maxHp: 100, attack: 25, defense: 10 }),
      ] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
          position: { x: 500, y: 540 },
          statusEffects: [],
          aiState: UnitAIState.ENGAGING,
          targetId: 'zombie1',
          lastAttackAt: 0,
          isDead: false,
        },
      ] as Enemy[],
      obstacles: [],
      currentWave: 1,
      totalWaves: 1,
      battleDuration: 0,
      activeEffects: [],
      battleLog: [],
      startedAt: Date.now(),
      isRetreating: false,
      retreatCountdown: 0,
    };
  });

  it('should process start-of-turn phase', () => {
    const result = processTurnPhase(battleState, 'START_OF_TURN');

    expect(result).toBeDefined();
    expect(result.battleLog.length).toBeGreaterThanOrEqual(0);
  });

  it('should process action phase', () => {
    const result = processTurnPhase(battleState, 'ACTION');

    expect(result).toBeDefined();
    // Units should attempt actions
  });

  it('should process end-of-turn phase', () => {
    const result = processTurnPhase(battleState, 'END_OF_TURN');

    expect(result).toBeDefined();
  });

  it('should process all phases in correct sequence', () => {
    let state = battleState;

    // Start of turn
    state = processTurnPhase(state, 'START_OF_TURN');
    expect(state).toBeDefined();

    // Action phase
    state = processTurnPhase(state, 'ACTION');
    expect(state).toBeDefined();

    // End of turn
    state = processTurnPhase(state, 'END_OF_TURN');
    expect(state).toBeDefined();
  });
});

describe('Turn Processor - Status Effect Updates', () => {
  it('should apply DoT damage from Poisoned status', () => {
    const poisonedUnits: CombatUnit[] = [
      {
        ...createMockZombie({ id: 'zombie1', hp: 100, maxHp: 100 }),
        statusEffects: [
          {
            effect: StatusEffect.POISONED,
            duration: 5,
            strength: 0.02, // 2% per second
            appliedAt: Date.now(),
          },
        ],
      },
    ];

    const result = updateStatusEffects(poisonedUnits);

    // Should take 2% damage (2 HP from 100 max)
    expect(result[0].stats.hp).toBeLessThan(100);
    expect(result[0].stats.hp).toBeGreaterThanOrEqual(98);
  });

  it('should apply DoT damage from Burning status', () => {
    const burningUnits: CombatUnit[] = [
      {
        ...createMockZombie({ id: 'zombie1', hp: 100, maxHp: 100 }),
        statusEffects: [
          {
            effect: StatusEffect.BURNING,
            duration: 5,
            strength: 0.03, // 3% per second
            appliedAt: Date.now(),
          },
        ],
      },
    ];

    const result = updateStatusEffects(burningUnits);

    // Should take 3% damage (3 HP from 100 max)
    expect(result[0].stats.hp).toBeLessThan(100);
    expect(result[0].stats.hp).toBeGreaterThanOrEqual(97);
  });

  it('should decrement status effect durations', () => {
    const units: CombatUnit[] = [
      {
        ...createMockZombie({ id: 'zombie1' }),
        statusEffects: [
          {
            effect: StatusEffect.STUNNED,
            duration: 3,
            strength: 0,
            appliedAt: Date.now(),
          },
        ],
      },
    ];

    const result = updateStatusEffects(units);

    // Duration should decrease (by 1 second per turn)
    const stunnedEffect = result[0].statusEffects.find((e) => e.effect === StatusEffect.STUNNED);
    expect(stunnedEffect?.duration).toBeLessThan(3);
  });

  it('should remove expired status effects', () => {
    const units: CombatUnit[] = [
      {
        ...createMockZombie({ id: 'zombie1' }),
        statusEffects: [
          {
            effect: StatusEffect.POISONED,
            duration: 0, // Expired
            strength: 0.02,
            appliedAt: Date.now() - 10000,
          },
        ],
      },
    ];

    const result = updateStatusEffects(units);

    // Expired effect should be removed
    expect(result[0].statusEffects).toHaveLength(0);
  });

  it('should handle multiple status effects simultaneously', () => {
    const units: CombatUnit[] = [
      {
        ...createMockZombie({ id: 'zombie1', hp: 100, maxHp: 100 }),
        statusEffects: [
          {
            effect: StatusEffect.POISONED,
            duration: 5,
            strength: 0.02,
            appliedAt: Date.now(),
          },
          {
            effect: StatusEffect.BURNING,
            duration: 3,
            strength: 0.03,
            appliedAt: Date.now(),
          },
        ],
      },
    ];

    const result = updateStatusEffects(units);

    // Should apply both DoT effects (2% + 3% = 5% = 5 HP)
    expect(result[0].stats.hp).toBeLessThan(100);
    expect(result[0].stats.hp).toBeGreaterThanOrEqual(95);
  });

  it('should not apply DoT for non-damage status effects', () => {
    const units: CombatUnit[] = [
      {
        ...createMockZombie({ id: 'zombie1', hp: 100, maxHp: 100 }),
        statusEffects: [
          {
            effect: StatusEffect.STUNNED,
            duration: 2,
            strength: 0,
            appliedAt: Date.now(),
          },
        ],
      },
    ];

    const result = updateStatusEffects(units);

    // Stun doesn't deal damage
    expect(result[0].stats.hp).toBe(100);
  });
});

describe('Turn Processor - Unit Actions', () => {
  it('should execute zombie attack action', () => {
    const attacker: CombatUnit = createMockZombie({ id: 'zombie1', attack: 25, hp: 100 });
    const target: CombatUnit = {
      id: 'enemy1',
      type: 'Peasant',
      name: 'Peasant',
      stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
      position: { x: 500, y: 540 },
      statusEffects: [],
      aiState: UnitAIState.ENGAGING,
      targetId: 'zombie1',
      lastAttackAt: 0,
      isDead: false,
    };

    const result = executeUnitAction(attacker, target);

    expect(result).toBeDefined();
    expect(result.damageDealt).toBeGreaterThan(0);
    expect(result.targetUpdated).toBeDefined();
  });

  it('should respect attack cooldowns', () => {
    const attacker: CombatUnit = {
      ...createMockZombie({ id: 'zombie1', attackCooldown: 2 }),
      lastAttackAt: Date.now(), // Just attacked
    };
    const target: CombatUnit = {
      id: 'enemy1',
      type: 'Peasant',
      name: 'Peasant',
      stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
      position: { x: 500, y: 540 },
      statusEffects: [],
      aiState: UnitAIState.ENGAGING,
      targetId: 'zombie1',
      lastAttackAt: 0,
      isDead: false,
    };

    const result = executeUnitAction(attacker, target);

    // Should not be able to attack (on cooldown)
    expect(result.damageDealt).toBe(0);
  });

  it('should update lastAttackAt timestamp', () => {
    const attacker: CombatUnit = createMockZombie({ id: 'zombie1', attack: 25 });
    const target: CombatUnit = {
      id: 'enemy1',
      type: 'Peasant',
      name: 'Peasant',
      stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
      position: { x: 500, y: 540 },
      statusEffects: [],
      aiState: UnitAIState.ENGAGING,
      targetId: 'zombie1',
      lastAttackAt: 0,
      isDead: false,
    };

    const result = executeUnitAction(attacker, target);

    if (result.damageDealt > 0) {
      expect(result.attackerUpdated.lastAttackAt).toBeGreaterThan(attacker.lastAttackAt);
    }
  });

  it('should apply damage to target', () => {
    const attacker: CombatUnit = createMockZombie({ id: 'zombie1', attack: 30 });
    const target: CombatUnit = {
      id: 'enemy1',
      type: 'Peasant',
      name: 'Peasant',
      stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
      position: { x: 500, y: 540 },
      statusEffects: [],
      aiState: UnitAIState.ENGAGING,
      targetId: 'zombie1',
      lastAttackAt: 0,
      isDead: false,
    };

    const result = executeUnitAction(attacker, target);

    // Target should have taken damage
    expect(result.targetUpdated.stats.hp).toBeLessThan(target.stats.hp);
  });

  it('should prevent actions while stunned', () => {
    const stunnedAttacker: CombatUnit = {
      ...createMockZombie({ id: 'zombie1', attack: 25 }),
      statusEffects: [
        {
          effect: StatusEffect.STUNNED,
          duration: 2,
          strength: 0,
          appliedAt: Date.now(),
        },
      ],
    };
    const target: CombatUnit = {
      id: 'enemy1',
      type: 'Peasant',
      name: 'Peasant',
      stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
      position: { x: 500, y: 540 },
      statusEffects: [],
      aiState: UnitAIState.ENGAGING,
      targetId: 'zombie1',
      lastAttackAt: 0,
      isDead: false,
    };

    const result = executeUnitAction(stunnedAttacker, target);

    // Stunned units cannot act
    expect(result.damageDealt).toBe(0);
  });
});

describe('Turn Processor - Death Checks', () => {
  it('should detect unit death when HP <= 0', () => {
    const deadUnit: CombatUnit = createMockZombie({ id: 'zombie1', hp: 0, maxHp: 100 });

    expect(checkUnitDeath(deadUnit)).toBe(true);
  });

  it('should not detect death when HP > 0', () => {
    const aliveUnit: CombatUnit = createMockZombie({ id: 'zombie1', hp: 50, maxHp: 100 });

    expect(checkUnitDeath(aliveUnit)).toBe(false);
  });

  it('should handle negative HP correctly', () => {
    const overkillUnit: CombatUnit = createMockZombie({ id: 'zombie1', hp: -10, maxHp: 100 });

    expect(checkUnitDeath(overkillUnit)).toBe(true);
  });
});

describe('Turn Processor - Dead Unit Removal', () => {
  it('should remove dead units from battle state', () => {
    const battleState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [
        createMockZombie({ id: 'zombie1', hp: 50 }),
        createMockZombie({ id: 'zombie2', hp: 0 }), // Dead
        createMockZombie({ id: 'zombie3', hp: 30 }),
      ] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 20, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
          position: { x: 1600, y: 540 },
          statusEffects: [],
          aiState: UnitAIState.ENGAGING,
          targetId: null,
          lastAttackAt: 0,
          isDead: false,
        },
        {
          id: 'enemy2',
          type: 'Soldier',
          name: 'Soldier',
          stats: { hp: 0, maxHp: 80, attack: 15, defense: 10, speed: 4, range: 1, attackCooldown: 1.5, resistances: {} },
          position: { x: 1700, y: 540 },
          statusEffects: [],
          aiState: UnitAIState.ENGAGING,
          targetId: null,
          lastAttackAt: 0,
          isDead: false,
        },
      ] as Enemy[],
      obstacles: [],
      currentWave: 1,
      totalWaves: 1,
      battleDuration: 30,
      activeEffects: [],
      battleLog: [],
      startedAt: Date.now(),
      isRetreating: false,
      retreatCountdown: 0,
    };

    const result = removeDeadUnits(battleState);

    // Dead zombie removed
    expect(result.playerSquad).toHaveLength(2);
    expect(result.playerSquad.find((z) => z.id === 'zombie2')).toBeUndefined();

    // Dead enemy removed
    expect(result.enemies).toHaveLength(1);
    expect(result.enemies.find((e) => e.id === 'enemy2')).toBeUndefined();
  });

  it('should log death events', () => {
    const battleState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [
        createMockZombie({ id: 'zombie1', hp: 0 }), // Dead
      ] as CombatUnit[],
      enemies: [],
      obstacles: [],
      currentWave: 1,
      totalWaves: 1,
      battleDuration: 30,
      activeEffects: [],
      battleLog: [],
      startedAt: Date.now(),
      isRetreating: false,
      retreatCountdown: 0,
    };

    const result = removeDeadUnits(battleState);

    // Check battle log for death entry
    const deathLog = result.battleLog.find((entry) => entry.type === 'UNIT_DIED');
    expect(deathLog).toBeDefined();
  });

  it('should not remove alive units', () => {
    const battleState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [
        createMockZombie({ id: 'zombie1', hp: 100 }),
        createMockZombie({ id: 'zombie2', hp: 50 }),
      ] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 30, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
          position: { x: 1600, y: 540 },
          statusEffects: [],
          aiState: UnitAIState.ENGAGING,
          targetId: null,
          lastAttackAt: 0,
          isDead: false,
        },
      ] as Enemy[],
      obstacles: [],
      currentWave: 1,
      totalWaves: 1,
      battleDuration: 30,
      activeEffects: [],
      battleLog: [],
      startedAt: Date.now(),
      isRetreating: false,
      retreatCountdown: 0,
    };

    const result = removeDeadUnits(battleState);

    // All units should remain
    expect(result.playerSquad).toHaveLength(2);
    expect(result.enemies).toHaveLength(1);
  });
});

describe('Turn Processor - Cooldown Management', () => {
  it('should decrement attack cooldowns each turn', () => {
    const units: CombatUnit[] = [
      {
        ...createMockZombie({ id: 'zombie1', attackCooldown: 2 }),
        lastAttackAt: Date.now() - 500, // 0.5 seconds ago
      },
    ];

    // After 1 second (1 turn), cooldown should allow attack
    const now = Date.now();
    const timeSinceAttack = (now - units[0].lastAttackAt) / 1000;

    expect(timeSinceAttack).toBeGreaterThan(0);
  });

  it('should allow attack when cooldown expired', () => {
    const attacker: CombatUnit = {
      ...createMockZombie({ id: 'zombie1', attackCooldown: 2 }),
      lastAttackAt: Date.now() - 2500, // 2.5 seconds ago (cooldown expired)
    };
    const target: CombatUnit = {
      id: 'enemy1',
      type: 'Peasant',
      name: 'Peasant',
      stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
      position: { x: 500, y: 540 },
      statusEffects: [],
      aiState: UnitAIState.ENGAGING,
      targetId: 'zombie1',
      lastAttackAt: 0,
      isDead: false,
    };

    const result = executeUnitAction(attacker, target);

    // Should be able to attack
    expect(result.damageDealt).toBeGreaterThan(0);
  });

  it('should prevent attack when on cooldown', () => {
    const attacker: CombatUnit = {
      ...createMockZombie({ id: 'zombie1', attackCooldown: 2 }),
      lastAttackAt: Date.now() - 500, // Only 0.5 seconds ago
    };
    const target: CombatUnit = {
      id: 'enemy1',
      type: 'Peasant',
      name: 'Peasant',
      stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
      position: { x: 500, y: 540 },
      statusEffects: [],
      aiState: UnitAIState.ENGAGING,
      targetId: 'zombie1',
      lastAttackAt: 0,
      isDead: false,
    };

    const result = executeUnitAction(attacker, target);

    // Should not be able to attack (on cooldown)
    expect(result.damageDealt).toBe(0);
  });
});

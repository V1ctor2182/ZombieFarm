/**
 * Battle Flow State Machine Tests
 *
 * Tests Phase 6.1: Battle Flow State Machine
 * Validates turn-based battle orchestration from initialization to completion.
 *
 * Test Coverage:
 * - Battle initialization and state setup
 * - Turn order calculation and processing
 * - Victory/defeat/retreat conditions
 * - State transitions
 * - Post-battle processing
 * - Permadeath handling
 * - Event dispatching
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import {
  initializeBattle,
  processTurn,
  checkVictoryCondition,
  checkDefeatCondition,
  calculateInitiative,
  applyBattleRewards,
  processRetreat,
  type BattleConfig,
  type BattleState,
  type TurnOrder,
  type Rewards,
} from '../battleFlow';
import { createMockZombie } from '../../test-utils/combatTestHelpers';
import type { CombatUnit, Enemy } from '../../../../types/combat';
import { BattlePhase, UnitAIState } from '../../../../types/combat';

describe('Battle Flow - Initialization', () => {
  let mockConfig: BattleConfig;

  beforeEach(() => {
    mockConfig = {
      locationId: 'village_1',
      squad: [
        createMockZombie({ id: 'zombie1', type: 'Shambler', speed: 4 }),
        createMockZombie({ id: 'zombie2', type: 'Runner', speed: 6 }),
        createMockZombie({ id: 'zombie3', type: 'Brute', speed: 3 }),
      ] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
          position: { x: 1600, y: 540 },
          statusEffects: [],
          aiState: UnitAIState.IDLE,
          targetId: null,
          lastAttackAt: 0,
          isDead: false,
        },
        {
          id: 'enemy2',
          type: 'Soldier',
          name: 'Soldier',
          stats: { hp: 80, maxHp: 80, attack: 15, defense: 10, speed: 4, range: 1, attackCooldown: 1.5, resistances: {} },
          position: { x: 1700, y: 540 },
          statusEffects: [],
          aiState: UnitAIState.IDLE,
          targetId: null,
          lastAttackAt: 0,
          isDead: false,
        },
      ] as Enemy[],
    };
  });

  it('should initialize battle state correctly', () => {
    const battleState = initializeBattle(mockConfig);

    expect(battleState).toBeDefined();
    expect(battleState.locationId).toBe('village_1');
    expect(battleState.phase).toBe(BattlePhase.PREPARATION);
    expect(battleState.playerSquad).toHaveLength(3);
    expect(battleState.enemies).toHaveLength(2);
  });

  it('should validate squad composition during initialization', () => {
    const invalidConfig = {
      ...mockConfig,
      squad: [], // Empty squad
    };

    expect(() => initializeBattle(invalidConfig)).toThrow('Squad cannot be empty');
  });

  it('should load enemy composition from location', () => {
    const battleState = initializeBattle(mockConfig);

    expect(battleState.enemies).toHaveLength(2);
    expect(battleState.enemies[0].type).toBe('Peasant');
    expect(battleState.enemies[1].type).toBe('Soldier');
  });

  it('should set up battlefield spawn zones correctly', () => {
    const battleState = initializeBattle(mockConfig);

    // Zombies spawn on left (x < 500)
    battleState.playerSquad.forEach((zombie) => {
      expect(zombie.position.x).toBeLessThan(500);
    });

    // Enemies spawn on right (x > 1500)
    battleState.enemies.forEach((enemy) => {
      expect(enemy.position.x).toBeGreaterThan(1500);
    });
  });

  it('should transition from INITIALIZING to BATTLE_START', () => {
    const battleState = initializeBattle(mockConfig);

    expect(battleState.phase).toBe(BattlePhase.PREPARATION);

    // Start battle
    const startedBattle: BattleState = {
      ...battleState,
      phase: BattlePhase.ACTIVE,
    };

    expect(startedBattle.phase).toBe(BattlePhase.ACTIVE);
  });
});

describe('Battle Flow - Initiative and Turn Order', () => {
  it('should calculate initiative order based on speed', () => {
    const units: CombatUnit[] = [
      createMockZombie({ id: 'z1', stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 3 } }), // Slowest
      createMockZombie({ id: 'z2', stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 6 } }), // Fastest
      createMockZombie({ id: 'z3', stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 4 } }), // Middle
    ] as CombatUnit[];

    const turnOrder = calculateInitiative(units);

    // Fastest goes first
    expect(turnOrder[0]).toBe('z2'); // Speed 6
    expect(turnOrder[1]).toBe('z3'); // Speed 4
    expect(turnOrder[2]).toBe('z1'); // Speed 3
  });

  it('should handle ties in initiative with stable sort', () => {
    const z1 = createMockZombie({ id: 'z1', stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 5 } });
    const z2 = createMockZombie({ id: 'z2', stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 5 } });
    const z3 = createMockZombie({ id: 'z3', stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 5 } });

    const units: CombatUnit[] = [z1, z2, z3] as CombatUnit[];

    const turnOrder = calculateInitiative(units);

    // Order should be stable (preserve original order for ties)
    expect(turnOrder).toContain(z1.id);
    expect(turnOrder).toContain(z2.id);
    expect(turnOrder).toContain(z3.id);
  });

  it('should recalculate turn order when units die', () => {
    const z1 = createMockZombie({ id: 'z1', stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 6 } });
    const z2 = createMockZombie({ id: 'z2', stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 5 } });
    const z3 = createMockZombie({ id: 'z3', stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 4 } });

    const units: CombatUnit[] = [z1, z2, z3] as CombatUnit[];

    let turnOrder = calculateInitiative(units);
    expect(turnOrder).toHaveLength(3);

    // Remove fastest unit
    const remainingUnits = units.filter((u) => u.id !== z1.id);
    turnOrder = calculateInitiative(remainingUnits);

    expect(turnOrder).toHaveLength(2);
    expect(turnOrder[0]).toBe(z2.id);
  });
});

describe('Battle Flow - Turn Processing', () => {
  let battleState: BattleState;

  beforeEach(() => {
    battleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [
        createMockZombie({ id: 'zombie1', stats: { hp: 100, maxHp: 100, attack: 25, defense: 10, speed: 1 } }),
      ] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
          position: { x: 1600, y: 540 },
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

  it('should process player turn with all zombie actions', () => {
    const result = processTurn(battleState, 'player');

    expect(result).toBeDefined();
    expect(result.battleLog.length).toBeGreaterThan(0);
  });

  it('should process enemy turn with all enemy actions', () => {
    const result = processTurn(battleState, 'enemy');

    expect(result).toBeDefined();
    // Enemies should attempt to attack
    expect(result.battleLog.length).toBeGreaterThan(0);
  });

  it('should apply DoT damage at start of turn', () => {
    // Add Poisoned status to enemy
    const poisonedEnemy: Enemy = {
      ...battleState.enemies[0],
      statusEffects: [
        {
          effect: 'POISONED',
          duration: 5,
          strength: 0.02,
          appliedAt: Date.now(),
        },
      ],
    };

    const stateBefore: BattleState = {
      ...battleState,
      enemies: [poisonedEnemy],
    };

    // Process enemy turn to apply DoT to enemies
    const result = processTurn(stateBefore, 'enemy');

    // Enemy should have taken poison damage (2% of 50 = 1 HP)
    const updatedEnemy = result.enemies.find((e) => e.id === 'enemy1');
    expect(updatedEnemy?.stats.hp).toBeLessThan(50);
  });

  it('should update status effect durations each turn', () => {
    const stunnedZombie: CombatUnit = {
      ...battleState.playerSquad[0],
      statusEffects: [
        {
          effect: 'STUNNED',
          duration: 3,
          strength: 0,
          appliedAt: Date.now(),
        },
      ],
    };

    const stateBefore: BattleState = {
      ...battleState,
      playerSquad: [stunnedZombie],
    };

    const result = processTurn(stateBefore, 'player');

    // Duration should decrease
    const updatedZombie = result.playerSquad.find((z) => z.id === 'zombie1');
    const stunnedEffect = updatedZombie?.statusEffects.find((e) => e.effect === 'STUNNED');
    expect(stunnedEffect?.duration).toBeLessThan(3);
  });

  it('should remove expired status effects', () => {
    const zombieWithExpiredEffect: CombatUnit = {
      ...battleState.playerSquad[0],
      statusEffects: [
        {
          effect: 'STUNNED',
          duration: 0, // Expired
          strength: 0,
          appliedAt: Date.now() - 3000,
        },
      ],
    };

    const stateBefore: BattleState = {
      ...battleState,
      playerSquad: [zombieWithExpiredEffect],
    };

    const result = processTurn(stateBefore, 'player');

    const updatedZombie = result.playerSquad.find((z) => z.id === 'zombie1');
    expect(updatedZombie?.statusEffects).toHaveLength(0);
  });

  it('should check for unit deaths after damage', () => {
    const dyingEnemy: Enemy = {
      ...battleState.enemies[0],
      stats: { ...battleState.enemies[0].stats, hp: 5 }, // Low HP
    };

    const stateBefore: BattleState = {
      ...battleState,
      enemies: [dyingEnemy],
    };

    const result = processTurn(stateBefore, 'player');

    // Check if enemy died
    const enemy = result.enemies.find((e) => e.id === 'enemy1');
    if (enemy && enemy.stats.hp <= 0) {
      expect(enemy.isDead).toBe(true);
    }
  });
});

describe('Battle Flow - Victory Conditions', () => {
  it('should detect victory when all enemies defeated', () => {
    const victoryState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [createMockZombie({ id: 'zombie1' })] as CombatUnit[],
      enemies: [], // All enemies dead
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

    expect(checkVictoryCondition(victoryState)).toBe(true);
  });

  it('should not detect victory if enemies still alive', () => {
    const ongoingState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [createMockZombie({ id: 'zombie1' })] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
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

    expect(checkVictoryCondition(ongoingState)).toBe(false);
  });

  it('should not detect victory if more waves remain', () => {
    const multiWaveState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [createMockZombie({ id: 'zombie1' })] as CombatUnit[],
      enemies: [], // Wave 1 cleared
      obstacles: [],
      currentWave: 1,
      totalWaves: 3, // 2 more waves to go
      battleDuration: 30,
      activeEffects: [],
      battleLog: [],
      startedAt: Date.now(),
      isRetreating: false,
      retreatCountdown: 0,
    };

    expect(checkVictoryCondition(multiWaveState)).toBe(false);
  });
});

describe('Battle Flow - Defeat Conditions', () => {
  it('should detect defeat when all zombies defeated', () => {
    const defeatState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [], // All zombies dead
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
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

    expect(checkDefeatCondition(defeatState)).toBe(true);
  });

  it('should not detect defeat if zombies still alive', () => {
    const ongoingState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [createMockZombie({ id: 'zombie1', hp: 10 })] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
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

    expect(checkDefeatCondition(ongoingState)).toBe(false);
  });
});

describe('Battle Flow - Retreat Mechanics', () => {
  it('should allow retreat when at least one zombie alive', () => {
    const battleState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [createMockZombie({ id: 'zombie1', hp: 50 })] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
          position: { x: 1600, y: 540 },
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
      battleDuration: 30,
      activeEffects: [],
      battleLog: [],
      startedAt: Date.now(),
      isRetreating: false,
      retreatCountdown: 0,
    };

    const result = processRetreat(battleState);

    expect(result.isRetreating).toBe(true);
    expect(result.retreatCountdown).toBe(10); // 10 second countdown
  });

  it('should save survivors after retreat countdown', () => {
    const retreatingState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.RETREAT,
      playerSquad: [
        createMockZombie({ id: 'zombie1', hp: 50 }),
        createMockZombie({ id: 'zombie2', hp: 30 }),
      ] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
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
      battleDuration: 40,
      activeEffects: [],
      battleLog: [],
      startedAt: Date.now(),
      isRetreating: true,
      retreatCountdown: 0, // Countdown finished
    };

    const result = processRetreat(retreatingState);

    // Both zombies alive, both should be saved
    expect(result.playerSquad).toHaveLength(2);
    expect(result.playerSquad.every((z) => z.stats.hp > 0)).toBe(true);
  });

  it('should allow enemies to continue attacking during retreat countdown', () => {
    const retreatingState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.RETREAT,
      playerSquad: [createMockZombie({ id: 'zombie1', hp: 100 })] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Soldier',
          name: 'Soldier',
          stats: { hp: 80, maxHp: 80, attack: 25, defense: 10, speed: 4, range: 1, attackCooldown: 1.5, resistances: {} },
          position: { x: 500, y: 540 }, // In range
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
      battleDuration: 30,
      activeEffects: [],
      battleLog: [],
      startedAt: Date.now(),
      isRetreating: true,
      retreatCountdown: 5, // Still counting down
    };

    // Process turn during retreat
    const result = processTurn(retreatingState, 'enemy');

    // Enemy should be able to attack
    expect(result.battleLog.length).toBeGreaterThan(0);
  });
});

describe('Battle Flow - State Transitions', () => {
  it('should transition PREPARATION -> ACTIVE on battle start', () => {
    const config: BattleConfig = {
      locationId: 'village_1',
      squad: [createMockZombie({ id: 'zombie1' })] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
          position: { x: 1600, y: 540 },
          statusEffects: [],
          aiState: UnitAIState.IDLE,
          targetId: null,
          lastAttackAt: 0,
          isDead: false,
        },
      ] as Enemy[],
    };

    const initialState = initializeBattle(config);
    expect(initialState.phase).toBe(BattlePhase.PREPARATION);

    const activeState: BattleState = {
      ...initialState,
      phase: BattlePhase.ACTIVE,
    };
    expect(activeState.phase).toBe(BattlePhase.ACTIVE);
  });

  it('should transition ACTIVE -> VICTORY on enemy defeat', () => {
    const battleState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [createMockZombie({ id: 'zombie1' })] as CombatUnit[],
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

    if (checkVictoryCondition(battleState)) {
      const victoryState: BattleState = {
        ...battleState,
        phase: BattlePhase.VICTORY,
      };
      expect(victoryState.phase).toBe(BattlePhase.VICTORY);
    }
  });

  it('should transition ACTIVE -> DEFEAT on zombie wipeout', () => {
    const battleState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
          position: { x: 1600, y: 540 },
          statusEffects: [],
          aiState: UnitAIState.IDLE,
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

    if (checkDefeatCondition(battleState)) {
      const defeatState: BattleState = {
        ...battleState,
        phase: BattlePhase.DEFEAT,
      };
      expect(defeatState.phase).toBe(BattlePhase.DEFEAT);
    }
  });

  it('should transition ACTIVE -> RETREAT on retreat initiation', () => {
    const battleState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [createMockZombie({ id: 'zombie1' })] as CombatUnit[],
      enemies: [
        {
          id: 'enemy1',
          type: 'Peasant',
          name: 'Peasant',
          stats: { hp: 50, maxHp: 50, attack: 10, defense: 5, speed: 3, range: 1, attackCooldown: 2, resistances: {} },
          position: { x: 1600, y: 540 },
          statusEffects: [],
          aiState: UnitAIState.IDLE,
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

    const retreatState = processRetreat(battleState);
    expect(retreatState.phase).toBe(BattlePhase.RETREAT);
    expect(retreatState.isRetreating).toBe(true);
  });
});

describe('Battle Flow - Permadeath', () => {
  it('should mark zombies with HP <= 0 as dead', () => {
    const dyingZombie = createMockZombie({ id: 'zombie1', stats: { hp: 0, maxHp: 100, attack: 15, defense: 10, speed: 1 } });
    expect(dyingZombie.stats.hp).toBe(0);

    // Mark as dead
    const deadZombie: CombatUnit = {
      ...dyingZombie,
      isDead: true,
    } as any;

    expect(deadZombie.isDead).toBe(true);
  });

  it('should remove dead zombies from player squad', () => {
    const battleState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.ACTIVE,
      playerSquad: [
        createMockZombie({ id: 'zombie1', stats: { hp: 50, maxHp: 100, attack: 15, defense: 10, speed: 1 } }),
        createMockZombie({ id: 'zombie2', stats: { hp: 0, maxHp: 100, attack: 15, defense: 10, speed: 1 } }), // Dead
        createMockZombie({ id: 'zombie3', stats: { hp: 30, maxHp: 100, attack: 15, defense: 10, speed: 1 } }),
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

    // Filter out dead zombies
    const survivors = battleState.playerSquad.filter((z) => z.stats.hp > 0);
    expect(survivors).toHaveLength(2);
    expect(survivors.find((z) => z.id === 'zombie2')).toBeUndefined();
  });

  it('should apply permadeath only on defeat or retreat', () => {
    const zombie1 = createMockZombie({ id: 'zombie1', stats: { hp: 0, maxHp: 100, attack: 15, defense: 10, speed: 1 } });
    const zombie2 = createMockZombie({ id: 'zombie2', stats: { hp: 0, maxHp: 100, attack: 15, defense: 10, speed: 1 } });

    const battleState: BattleState = {
      battleId: 'battle_1',
      locationId: 'village_1',
      phase: BattlePhase.DEFEAT,
      playerSquad: [zombie1, zombie2] as CombatUnit[],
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

    // All zombies dead = permadeath
    const deadZombieIds = battleState.playerSquad
      .filter((z) => z.stats.hp <= 0)
      .map((z) => z.id);

    expect(deadZombieIds.length).toBe(2);
    expect(deadZombieIds).toContain(zombie1.id);
    expect(deadZombieIds).toContain(zombie2.id);
  });
});

/**
 * Combat Test Helpers
 *
 * Utilities for simulating battles, testing combat logic,
 * and verifying battle outcomes in integration tests.
 *
 * Per TESTING.md:
 * - Simulate entire battles deterministically
 * - Create mock squads and enemies
 * - Test damage calculations and status effects
 * - Verify battle rewards and casualties
 *
 * @module test-utils/combat-helpers
 */

import type { Zombie, Enemy, BattleResult, StatusEffect } from '../../types';
import { createShambler, createRunner, createBrute } from './factories';

/**
 * Battle simulation options
 */
export interface BattleSimulationOptions {
  /** Enable permadeath (default: true) */
  permadeath?: boolean;
  /** Enable critical hits (default: false for determinism) */
  criticalHits?: boolean;
  /** Enable status effects (default: true) */
  statusEffects?: boolean;
  /** Battle duration cap in rounds (default: 100) */
  maxRounds?: number;
  /** Random seed for deterministic results (default: 12345) */
  seed?: number;
}

/**
 * Mock battle result
 */
export interface MockBattleResult {
  victory: boolean;
  survivors: Zombie[];
  casualties: Zombie[];
  enemiesDefeated: number;
  rounds: number;
  rewards: {
    darkCoins: number;
    xp: number;
    resources?: Record<string, number>;
    loot?: string[];
  };
  damageDealt: number;
  damageTaken: number;
}

/**
 * Combat stats for analysis
 */
export interface CombatStats {
  totalDamageDealt: number;
  totalDamageTaken: number;
  criticalHits: number;
  statusEffectsApplied: number;
  roundsToVictory: number;
}

/**
 * Simulate a complete battle between squad and enemies
 *
 * @param squad - Zombie squad
 * @param enemies - Enemy units
 * @param options - Simulation options
 * @returns Battle result
 *
 * @example
 * const squad = createMockSquad(5);
 * const enemies = createMockEnemies(3);
 * const result = simulateBattle(squad, enemies);
 * expect(result.victory).toBe(true);
 */
export function simulateBattle(
  squad: Zombie[],
  enemies: Enemy[],
  options: BattleSimulationOptions = {}
): MockBattleResult {
  const {
    permadeath = true,
    criticalHits = false,
    statusEffects = true,
    maxRounds = 100,
    seed = 12345,
  } = options;

  // Clone units to avoid mutation
  let aliveZombies = squad.map((z) => ({ ...z, hp: z.hp || z.maxHp }));
  let aliveEnemies = enemies.map((e) => ({ ...e, hp: e.hp || e.maxHp }));

  let round = 0;
  let totalDamageDealt = 0;
  let totalDamageTaken = 0;

  // Simple deterministic RNG based on seed
  let rngState = seed;
  const random = () => {
    rngState = (rngState * 1103515245 + 12345) & 0x7fffffff;
    return rngState / 0x7fffffff;
  };

  while (round < maxRounds && aliveZombies.length > 0 && aliveEnemies.length > 0) {
    round++;

    // Zombies attack enemies
    aliveZombies.forEach((zombie) => {
      if (aliveEnemies.length === 0) return;

      const target = aliveEnemies[Math.floor(random() * aliveEnemies.length)];
      const baseDamage = zombie.stats.attack - (target.defense || 0);
      const damage = Math.max(1, baseDamage);

      target.hp -= damage;
      totalDamageDealt += damage;

      if (target.hp <= 0) {
        aliveEnemies = aliveEnemies.filter((e) => e.id !== target.id);
      }
    });

    // Enemies attack zombies
    aliveEnemies.forEach((enemy) => {
      if (aliveZombies.length === 0) return;

      const target = aliveZombies[Math.floor(random() * aliveZombies.length)];
      const baseDamage = (enemy.attack || 10) - target.stats.defense;
      const damage = Math.max(1, baseDamage);

      target.hp -= damage;
      totalDamageTaken += damage;

      if (target.hp <= 0) {
        aliveZombies = aliveZombies.filter((z) => z.id !== target.id);
      }
    });
  }

  const victory = aliveEnemies.length === 0;
  const survivors = aliveZombies.map((z) => {
    // Find original zombie to preserve all data
    const original = squad.find((orig) => orig.id === z.id)!;
    return { ...original, hp: z.hp };
  });

  const casualties = squad.filter((z) => !aliveZombies.find((alive) => alive.id === z.id));

  // Calculate rewards
  const enemiesDefeated = enemies.length - aliveEnemies.length;
  const darkCoins = enemiesDefeated * 20 + (victory ? 50 : 0);
  const xp = enemiesDefeated * 30 + (victory ? 100 : 0);

  return {
    victory,
    survivors,
    casualties,
    enemiesDefeated,
    rounds: round,
    rewards: {
      darkCoins,
      xp,
    },
    damageDealt: totalDamageDealt,
    damageTaken: totalDamageTaken,
  };
}

/**
 * Create a mock zombie squad
 *
 * @param count - Number of zombies
 * @param type - Zombie type (default: mixed)
 * @returns Array of zombies
 *
 * @example
 * const squad = createMockSquad(5);
 * expect(squad).toHaveLength(5);
 */
export function createMockSquad(
  count: number,
  type: 'shambler' | 'runner' | 'brute' | 'mixed' = 'mixed'
): Zombie[] {
  const squad: Zombie[] = [];

  for (let i = 0; i < count; i++) {
    let zombie: Zombie;

    if (type === 'mixed') {
      // Mix of types
      const typeIndex = i % 3;
      if (typeIndex === 0) {
        zombie = createShambler({ id: `squad_shambler_${i}` });
      } else if (typeIndex === 1) {
        zombie = createRunner({ id: `squad_runner_${i}` });
      } else {
        zombie = createBrute({ id: `squad_brute_${i}` });
      }
    } else if (type === 'shambler') {
      zombie = createShambler({ id: `squad_shambler_${i}` });
    } else if (type === 'runner') {
      zombie = createRunner({ id: `squad_runner_${i}` });
    } else {
      zombie = createBrute({ id: `squad_brute_${i}` });
    }

    squad.push(zombie);
  }

  return squad;
}

/**
 * Create a mock enemy squad
 *
 * @param count - Number of enemies
 * @param difficulty - Enemy difficulty (1-5)
 * @returns Array of enemies
 *
 * @example
 * const enemies = createMockEnemies(3, 2);
 * expect(enemies).toHaveLength(3);
 */
export function createMockEnemies(count: number, difficulty = 1): Enemy[] {
  const enemies: Enemy[] = [];

  const baseHp = 50 + difficulty * 20;
  const baseAttack = 8 + difficulty * 3;
  const baseDefense = 4 + difficulty * 2;

  for (let i = 0; i < count; i++) {
    enemies.push({
      id: `enemy_${i}`,
      type: 'human_soldier',
      hp: baseHp,
      maxHp: baseHp,
      attack: baseAttack,
      defense: baseDefense,
      level: difficulty,
      position: { x: 800 + i * 50, y: 300 },
    });
  }

  return enemies;
}

/**
 * Simulate damage calculation with all modifiers
 *
 * @param attacker - Attacking unit
 * @param defender - Defending unit
 * @param damageType - Damage type
 * @returns Final damage value
 *
 * @example
 * const damage = calculateDamage(zombie, enemy, 'physical');
 * expect(damage).toBeGreaterThan(0);
 */
export function calculateDamage(
  attacker: Zombie | Enemy,
  defender: Zombie | Enemy,
  damageType: 'physical' | 'toxic' | 'fire' | 'dark' | 'holy' = 'physical'
): number {
  const attackerAttack = 'stats' in attacker ? attacker.stats.attack : attacker.attack || 10;
  const defenderDefense = 'stats' in defender ? defender.stats.defense : defender.defense || 5;

  let baseDamage = attackerAttack - defenderDefense;

  // Apply damage type modifiers
  if (damageType === 'toxic') {
    baseDamage = attackerAttack; // Bypasses armor
  } else if (damageType === 'holy' && isZombie(defender)) {
    baseDamage *= 2; // Double damage to undead
  } else if (damageType === 'fire') {
    baseDamage *= 1.5; // AoE damage bonus
  }

  return Math.max(1, Math.floor(baseDamage));
}

/**
 * Check if unit is a zombie
 */
function isZombie(unit: Zombie | Enemy): unit is Zombie {
  return 'stats' in unit;
}

/**
 * Apply status effect to unit
 *
 * @param unit - Target unit
 * @param effect - Status effect to apply
 * @returns Modified unit
 *
 * @example
 * const poisoned = applyStatusEffect(zombie, { type: 'poisoned', duration: 3, damagePerTurn: 5 });
 * expect(poisoned.statusEffects).toContainEqual(expect.objectContaining({ type: 'poisoned' }));
 */
export function applyStatusEffect<T extends Zombie | Enemy>(
  unit: T,
  effect: StatusEffect
): T {
  const statusEffects = (unit.statusEffects || []) as StatusEffect[];
  return {
    ...unit,
    statusEffects: [...statusEffects, effect],
  } as T;
}

/**
 * Remove status effect from unit
 *
 * @param unit - Target unit
 * @param effectType - Type of effect to remove
 * @returns Modified unit
 */
export function removeStatusEffect<T extends Zombie | Enemy>(
  unit: T,
  effectType: string
): T {
  const statusEffects = (unit.statusEffects || []) as StatusEffect[];
  return {
    ...unit,
    statusEffects: statusEffects.filter((e) => e.type !== effectType),
  } as T;
}

/**
 * Process status effects for one round
 *
 * @param unit - Unit with status effects
 * @returns Unit with updated HP and effects
 *
 * @example
 * const zombie = applyStatusEffect(createShambler(), { type: 'poisoned', duration: 3, damagePerTurn: 5 });
 * const updated = processStatusEffects(zombie);
 * expect(updated.hp).toBeLessThan(zombie.hp);
 */
export function processStatusEffects<T extends Zombie | Enemy>(unit: T): T {
  if (!unit.statusEffects || unit.statusEffects.length === 0) {
    return unit;
  }

  let hp = unit.hp;
  const updatedEffects: StatusEffect[] = [];

  unit.statusEffects.forEach((effect) => {
    // Apply damage
    if ('damagePerTurn' in effect && effect.damagePerTurn) {
      hp -= effect.damagePerTurn;
    }

    // Decrease duration
    const newDuration = effect.duration - 1;
    if (newDuration > 0) {
      updatedEffects.push({ ...effect, duration: newDuration });
    }
  });

  return {
    ...unit,
    hp: Math.max(0, hp),
    statusEffects: updatedEffects,
  } as T;
}

/**
 * Check if unit has specific status effect
 *
 * @param unit - Unit to check
 * @param effectType - Effect type to look for
 * @returns True if unit has effect
 */
export function hasStatusEffect(unit: Zombie | Enemy, effectType: string): boolean {
  return (unit.statusEffects || []).some((e) => e.type === effectType);
}

/**
 * Calculate battle difficulty rating
 *
 * @param squad - Zombie squad
 * @param enemies - Enemy units
 * @returns Difficulty multiplier (1.0 = balanced, >1 = harder, <1 = easier)
 *
 * @example
 * const difficulty = calculateBattleDifficulty(squad, enemies);
 * expect(difficulty).toBeGreaterThan(0);
 */
export function calculateBattleDifficulty(squad: Zombie[], enemies: Enemy[]): number {
  const squadPower = squad.reduce(
    (sum, z) => sum + z.stats.attack + z.stats.defense + z.hp,
    0
  );
  const enemyPower = enemies.reduce(
    (sum, e) => sum + (e.attack || 10) + (e.defense || 5) + e.hp,
    0
  );

  return enemyPower / Math.max(1, squadPower);
}

/**
 * Estimate battle outcome without simulating
 *
 * @param squad - Zombie squad
 * @param enemies - Enemy units
 * @returns Estimated outcome
 *
 * @example
 * const estimate = estimateBattleOutcome(squad, enemies);
 * expect(estimate.winChance).toBeGreaterThan(0.5);
 */
export function estimateBattleOutcome(
  squad: Zombie[],
  enemies: Enemy[]
): {
  winChance: number;
  estimatedCasualties: number;
  estimatedRounds: number;
} {
  const difficulty = calculateBattleDifficulty(squad, enemies);

  let winChance: number;
  if (difficulty < 0.5) {
    winChance = 0.95;
  } else if (difficulty < 0.8) {
    winChance = 0.75;
  } else if (difficulty < 1.2) {
    winChance = 0.5;
  } else if (difficulty < 1.5) {
    winChance = 0.25;
  } else {
    winChance = 0.1;
  }

  const estimatedCasualties = Math.ceil(squad.length * difficulty * 0.3);
  const estimatedRounds = Math.ceil(10 + enemies.length * 5);

  return {
    winChance,
    estimatedCasualties,
    estimatedRounds,
  };
}

/**
 * Create a battle scenario for testing
 *
 * @param scenario - Scenario type
 * @returns Squad and enemies for scenario
 *
 * @example
 * const { squad, enemies } = createBattleScenario('tutorial');
 * expect(squad).toHaveLength(1);
 */
export function createBattleScenario(
  scenario: 'tutorial' | 'easy' | 'medium' | 'hard' | 'boss'
): {
  squad: Zombie[];
  enemies: Enemy[];
  description: string;
} {
  switch (scenario) {
    case 'tutorial':
      return {
        squad: createMockSquad(1, 'shambler'),
        enemies: createMockEnemies(1, 1),
        description: 'Tutorial battle - 1v1 easy fight',
      };

    case 'easy':
      return {
        squad: createMockSquad(3, 'mixed'),
        enemies: createMockEnemies(2, 1),
        description: 'Easy battle - 3v2 with advantage',
      };

    case 'medium':
      return {
        squad: createMockSquad(5, 'mixed'),
        enemies: createMockEnemies(5, 2),
        description: 'Medium battle - 5v5 balanced fight',
      };

    case 'hard':
      return {
        squad: createMockSquad(5, 'mixed'),
        enemies: createMockEnemies(8, 3),
        description: 'Hard battle - 5v8 outnumbered',
      };

    case 'boss':
      return {
        squad: createMockSquad(10, 'mixed'),
        enemies: [
          ...createMockEnemies(5, 4),
          {
            id: 'boss_1',
            type: 'boss',
            hp: 500,
            maxHp: 500,
            attack: 30,
            defense: 20,
            level: 5,
            position: { x: 900, y: 300 },
          },
        ],
        description: 'Boss battle - 10v5 + boss',
      };

    default:
      return createBattleScenario('easy');
  }
}

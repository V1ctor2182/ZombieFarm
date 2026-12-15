/**
 * Island Enemy Configuration
 *
 * Defines all enemy types per island biome for the raid system.
 * Each island has unique enemies with stats, abilities, and loot tables.
 *
 * @module lib/config/islandEnemies
 */

import { DamageType, type EnemyAbility, type CombatStats, TargetPriority } from '@/types/combat';
import { Resource } from '@/types/resources';

/**
 * Enemy Configuration
 *
 * Complete definition of an enemy type.
 */
export interface EnemyConfig {
  /** Unique enemy ID */
  readonly id: string;

  /** Display name */
  readonly name: string;

  /** Enemy type (melee, ranged, magic, boss) */
  readonly type: 'melee' | 'ranged' | 'magic' | 'boss';

  /** Base combat stats */
  readonly stats: Omit<CombatStats, 'hp' | 'maxHp'> & { hp: number; maxHp: number };

  /** Special abilities (IDs) */
  readonly abilities: readonly string[];

  /** Primary damage type */
  readonly damageType: DamageType;

  /** Loot table (resources/items dropped) */
  readonly lootTable: readonly LootItem[];

  /** Description/lore */
  readonly description?: string;

  /** AI targeting priority */
  readonly targetPriority: TargetPriority;

  /** Island this enemy appears on */
  readonly island: string;
}

/**
 * Loot Item
 */
export interface LootItem {
  /** Resource type */
  readonly resource: Resource;

  /** Drop chance (0-1) */
  readonly chance: number;

  /** Amount range */
  readonly amount: { min: number; max: number };
}

/**
 * Ability Definitions
 */
export const ENEMY_ABILITIES: Record<string, EnemyAbility> = {
  poison_spit: {
    id: 'poison_spit',
    name: 'Poison Spit',
    cooldown: 5,
    lastUsedAt: null,
    effect: {
      type: 'damage',
      damage: 10,
      damageType: DamageType.TOXIC,
      targetType: 'single',
    },
  },
  regeneration: {
    id: 'regeneration',
    name: 'Regeneration',
    cooldown: 10,
    lastUsedAt: null,
    effect: {
      type: 'heal',
      heal: 20,
      targetType: 'self',
    },
  },
  phasing: {
    id: 'phasing',
    name: 'Phase Through',
    cooldown: 8,
    lastUsedAt: null,
    effect: {
      type: 'buff',
      targetType: 'self',
    },
  },
  curse: {
    id: 'curse',
    name: 'Curse',
    cooldown: 12,
    lastUsedAt: null,
    effect: {
      type: 'debuff',
      targetType: 'single',
    },
  },
  summon_minions: {
    id: 'summon_minions',
    name: 'Summon Minions',
    cooldown: 20,
    lastUsedAt: null,
    effect: {
      type: 'summon',
      targetType: 'self',
    },
  },
  aoe_smash: {
    id: 'aoe_smash',
    name: 'Ground Smash',
    cooldown: 15,
    lastUsedAt: null,
    effect: {
      type: 'damage',
      damage: 30,
      damageType: DamageType.PHYSICAL,
      aoeRadius: 2,
      targetType: 'aoe',
    },
  },
  freeze: {
    id: 'freeze',
    name: 'Freeze',
    cooldown: 10,
    lastUsedAt: null,
    effect: {
      type: 'debuff',
      damageType: DamageType.FIRE,
      targetType: 'single',
    },
  },
  breath_weapon: {
    id: 'breath_weapon',
    name: 'Breath Weapon',
    cooldown: 18,
    lastUsedAt: null,
    effect: {
      type: 'damage',
      damage: 50,
      damageType: DamageType.FIRE,
      aoeRadius: 3,
      targetType: 'aoe',
    },
  },
  enrage: {
    id: 'enrage',
    name: 'Enrage',
    cooldown: 15,
    lastUsedAt: null,
    effect: {
      type: 'buff',
      targetType: 'self',
    },
  },
  frost_aura: {
    id: 'frost_aura',
    name: 'Frost Aura',
    cooldown: 12,
    lastUsedAt: null,
    effect: {
      type: 'debuff',
      damageType: DamageType.FIRE,
      aoeRadius: 2,
      targetType: 'aoe',
    },
  },
  burn: {
    id: 'burn',
    name: 'Burning Touch',
    cooldown: 8,
    lastUsedAt: null,
    effect: {
      type: 'damage',
      damage: 15,
      damageType: DamageType.FIRE,
      targetType: 'single',
    },
  },
  lava_pool: {
    id: 'lava_pool',
    name: 'Lava Pool',
    cooldown: 20,
    lastUsedAt: null,
    effect: {
      type: 'damage',
      damage: 40,
      damageType: DamageType.FIRE,
      aoeRadius: 3,
      targetType: 'aoe',
    },
  },
  resurrection: {
    id: 'resurrection',
    name: 'Resurrection',
    cooldown: 30,
    lastUsedAt: null,
    effect: {
      type: 'resurrect',
      heal: 50,
      targetType: 'ally',
    },
  },
  soul_drain: {
    id: 'soul_drain',
    name: 'Soul Drain',
    cooldown: 10,
    lastUsedAt: null,
    effect: {
      type: 'damage',
      damage: 25,
      damageType: DamageType.DARK,
      heal: 15,
      targetType: 'single',
    },
  },
  life_drain: {
    id: 'life_drain',
    name: 'Life Drain',
    cooldown: 12,
    lastUsedAt: null,
    effect: {
      type: 'damage',
      damage: 30,
      damageType: DamageType.DARK,
      heal: 20,
      targetType: 'single',
    },
  },
  dark_magic: {
    id: 'dark_magic',
    name: 'Dark Magic',
    cooldown: 15,
    lastUsedAt: null,
    effect: {
      type: 'damage',
      damage: 60,
      damageType: DamageType.DARK,
      aoeRadius: 2,
      targetType: 'aoe',
    },
  },
  stealth: {
    id: 'stealth',
    name: 'Stealth',
    cooldown: 20,
    lastUsedAt: null,
    effect: {
      type: 'buff',
      targetType: 'self',
    },
  },
  hex: {
    id: 'hex',
    name: 'Hex',
    cooldown: 10,
    lastUsedAt: null,
    effect: {
      type: 'debuff',
      targetType: 'single',
    },
  },
};

// ============================================================================
// GRAVEYARD FARM ENEMIES
// ============================================================================

export const GRAVEYARD_ENEMIES: Record<string, EnemyConfig> = {
  bandit: {
    id: 'graveyard_bandit',
    name: 'Bandit',
    type: 'melee',
    stats: {
      hp: 80,
      maxHp: 80,
      attack: 15,
      defense: 5,
      speed: 1.5,
      range: 1,
      attackCooldown: 1.5,
      resistances: {},
    },
    abilities: [],
    damageType: DamageType.PHYSICAL,
    targetPriority: TargetPriority.CLOSEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 5, max: 15 } },
      { resource: Resource.ROTTEN_WOOD, chance: 0.3, amount: { min: 1, max: 3 } },
    ],
    description: 'Common thief. Weak and poorly armed.',
    island: 'graveyard_farm',
  },

  wild_dog: {
    id: 'graveyard_wild_dog',
    name: 'Wild Dog',
    type: 'melee',
    stats: {
      hp: 60,
      maxHp: 60,
      attack: 20,
      defense: 3,
      speed: 2.5,
      range: 1,
      attackCooldown: 1.0,
      resistances: {},
    },
    abilities: [],
    damageType: DamageType.PHYSICAL,
    targetPriority: TargetPriority.WEAKEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 3, max: 10 } },
      { resource: Resource.BONES, chance: 0.5, amount: { min: 1, max: 2 } },
    ],
    description: 'Fast and aggressive. Targets weak units.',
    island: 'graveyard_farm',
  },

  ghost: {
    id: 'graveyard_ghost',
    name: 'Ghost',
    type: 'magic',
    stats: {
      hp: 100,
      maxHp: 100,
      attack: 25,
      defense: 10,
      speed: 1.0,
      range: 3,
      attackCooldown: 2.0,
      resistances: { [DamageType.PHYSICAL]: 0.5 },
    },
    abilities: ['phasing'],
    damageType: DamageType.DARK,
    targetPriority: TargetPriority.RANGED,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 15, max: 30 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 0.2, amount: { min: 1, max: 1 } },
    ],
    description: 'Ethereal spirit. Resistant to physical damage.',
    island: 'graveyard_farm',
  },

  grave_robber: {
    id: 'graveyard_grave_robber',
    name: 'Grave Robber',
    type: 'ranged',
    stats: {
      hp: 70,
      maxHp: 70,
      attack: 18,
      defense: 8,
      speed: 1.2,
      range: 4,
      attackCooldown: 1.8,
      resistances: {},
    },
    abilities: [],
    damageType: DamageType.PHYSICAL,
    targetPriority: TargetPriority.CLOSEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 10, max: 25 } },
      { resource: Resource.CORPSE_DUST, chance: 0.4, amount: { min: 1, max: 2 } },
    ],
    description: 'Keeps distance with crossbow attacks.',
    island: 'graveyard_farm',
  },

  dark_cultist: {
    id: 'graveyard_dark_cultist',
    name: 'Dark Cultist',
    type: 'magic',
    stats: {
      hp: 120,
      maxHp: 120,
      attack: 30,
      defense: 12,
      speed: 0.8,
      range: 3,
      attackCooldown: 2.5,
      resistances: { [DamageType.DARK]: 0.5 },
    },
    abilities: ['curse'],
    damageType: DamageType.DARK,
    targetPriority: TargetPriority.HIGHEST_THREAT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 20, max: 50 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 0.3, amount: { min: 1, max: 2 } },
    ],
    description: 'Worshipper of darkness. Uses curse magic.',
    island: 'graveyard_farm',
  },
};

// ============================================================================
// BLOOD SWAMP ENEMIES
// ============================================================================

export const BLOOD_SWAMP_ENEMIES: Record<string, EnemyConfig> = {
  toxic_beast: {
    id: 'swamp_toxic_beast',
    name: 'Toxic Beast',
    type: 'melee',
    stats: {
      hp: 150,
      maxHp: 150,
      attack: 25,
      defense: 15,
      speed: 1.3,
      range: 1,
      attackCooldown: 1.8,
      resistances: { [DamageType.TOXIC]: 0.8 },
    },
    abilities: ['poison_spit'],
    damageType: DamageType.TOXIC,
    targetPriority: TargetPriority.CLOSEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 30, max: 60 } },
      { resource: Resource.BLOOD_WATER, chance: 0.6, amount: { min: 2, max: 4 } },
      { resource: Resource.TAR, chance: 0.4, amount: { min: 1, max: 2 } },
    ],
    description: 'Corrupted swamp creature. Poisons with every attack.',
    island: 'blood_swamp',
  },

  corrupted_zombie: {
    id: 'swamp_corrupted_zombie',
    name: 'Corrupted Zombie',
    type: 'melee',
    stats: {
      hp: 100,
      maxHp: 100,
      attack: 20,
      defense: 10,
      speed: 0.8,
      range: 1,
      attackCooldown: 2.0,
      resistances: { [DamageType.TOXIC]: 1.0 },
    },
    abilities: ['regeneration'],
    damageType: DamageType.PHYSICAL,
    targetPriority: TargetPriority.CLOSEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 20, max: 40 } },
      { resource: Resource.CORPSE_DUST, chance: 0.5, amount: { min: 1, max: 3 } },
    ],
    description: 'Failed zombie experiment. Slowly regenerates health.',
    island: 'blood_swamp',
  },

  poison_spitter: {
    id: 'swamp_poison_spitter',
    name: 'Poison Spitter',
    type: 'ranged',
    stats: {
      hp: 80,
      maxHp: 80,
      attack: 30,
      defense: 5,
      speed: 1.0,
      range: 5,
      attackCooldown: 2.2,
      resistances: { [DamageType.TOXIC]: 0.9 },
    },
    abilities: ['poison_spit'],
    damageType: DamageType.TOXIC,
    targetPriority: TargetPriority.WEAKEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 25, max: 50 } },
      { resource: Resource.TAR, chance: 0.5, amount: { min: 1, max: 2 } },
    ],
    description: 'Ranged toxic attacker. Deadly from a distance.',
    island: 'blood_swamp',
  },

  swamp_monster: {
    id: 'swamp_monster',
    name: 'Swamp Monster',
    type: 'boss',
    stats: {
      hp: 500,
      maxHp: 500,
      attack: 50,
      defense: 30,
      speed: 0.6,
      range: 2,
      attackCooldown: 2.5,
      resistances: { [DamageType.TOXIC]: 1.0, [DamageType.PHYSICAL]: 0.3 },
    },
    abilities: ['aoe_smash', 'regeneration'],
    damageType: DamageType.PHYSICAL,
    targetPriority: TargetPriority.HIGHEST_THREAT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 150, max: 300 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 0.8, amount: { min: 3, max: 5 } },
      { resource: Resource.TAR, chance: 1.0, amount: { min: 5, max: 10 } },
    ],
    description: 'Massive boss of the swamp. AoE ground smash attack.',
    island: 'blood_swamp',
  },

  hag: {
    id: 'swamp_hag',
    name: 'Swamp Hag',
    type: 'magic',
    stats: {
      hp: 200,
      maxHp: 200,
      attack: 40,
      defense: 20,
      speed: 0.9,
      range: 3,
      attackCooldown: 3.0,
      resistances: { [DamageType.DARK]: 0.6, [DamageType.TOXIC]: 0.7 },
    },
    abilities: ['curse', 'summon_minions'],
    damageType: DamageType.DARK,
    targetPriority: TargetPriority.RANGED,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 80, max: 150 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 0.6, amount: { min: 2, max: 4 } },
    ],
    description: 'Powerful witch of the swamp. Summons minions and curses enemies.',
    island: 'blood_swamp',
  },
};

// ============================================================================
// CURSED FOREST ENEMIES
// ============================================================================

export const CURSED_FOREST_ENEMIES: Record<string, EnemyConfig> = {
  dark_spirit: {
    id: 'forest_dark_spirit',
    name: 'Dark Spirit',
    type: 'magic',
    stats: {
      hp: 120,
      maxHp: 120,
      attack: 35,
      defense: 15,
      speed: 1.5,
      range: 3,
      attackCooldown: 2.0,
      resistances: { [DamageType.DARK]: 0.8, [DamageType.PHYSICAL]: 0.4 },
    },
    abilities: ['phasing'],
    damageType: DamageType.DARK,
    targetPriority: TargetPriority.WEAKEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 40, max: 80 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 0.4, amount: { min: 1, max: 2 } },
    ],
    description: 'Shadowy entity. Phases through attacks.',
    island: 'cursed_forest',
  },

  shadow_wolf: {
    id: 'forest_shadow_wolf',
    name: 'Shadow Wolf',
    type: 'melee',
    stats: {
      hp: 150,
      maxHp: 150,
      attack: 40,
      defense: 15,
      speed: 2.2,
      range: 1,
      attackCooldown: 1.2,
      resistances: { [DamageType.DARK]: 0.5 },
    },
    abilities: ['stealth'],
    damageType: DamageType.PHYSICAL,
    targetPriority: TargetPriority.WEAKEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 50, max: 100 } },
      { resource: Resource.BONES, chance: 0.6, amount: { min: 2, max: 4 } },
    ],
    description: 'Stealthy hunter. Strikes from shadows.',
    island: 'cursed_forest',
  },

  witch: {
    id: 'forest_witch',
    name: 'Witch',
    type: 'magic',
    stats: {
      hp: 180,
      maxHp: 180,
      attack: 45,
      defense: 20,
      speed: 1.0,
      range: 4,
      attackCooldown: 2.5,
      resistances: { [DamageType.DARK]: 0.7, [DamageType.FIRE]: 0.5 },
    },
    abilities: ['hex', 'curse'],
    damageType: DamageType.DARK,
    targetPriority: TargetPriority.HIGHEST_THREAT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 70, max: 140 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 0.5, amount: { min: 2, max: 3 } },
    ],
    description: 'Forest witch. Hexes and curses enemies.',
    island: 'cursed_forest',
  },

  werewolf: {
    id: 'forest_werewolf',
    name: 'Werewolf',
    type: 'melee',
    stats: {
      hp: 250,
      maxHp: 250,
      attack: 60,
      defense: 25,
      speed: 2.0,
      range: 1,
      attackCooldown: 1.5,
      resistances: { [DamageType.HOLY]: -0.5 },
    },
    abilities: ['regeneration', 'enrage'],
    damageType: DamageType.PHYSICAL,
    targetPriority: TargetPriority.HIGHEST_THREAT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 100, max: 200 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 0.6, amount: { min: 3, max: 5 } },
      { resource: Resource.BONES, chance: 0.8, amount: { min: 3, max: 6 } },
    ],
    description: 'Powerful lycanthrope. Enrages when wounded.',
    island: 'cursed_forest',
  },

  demon_summoner: {
    id: 'forest_demon_summoner',
    name: 'Demon Summoner',
    type: 'boss',
    stats: {
      hp: 600,
      maxHp: 600,
      attack: 70,
      defense: 40,
      speed: 0.8,
      range: 3,
      attackCooldown: 3.0,
      resistances: { [DamageType.DARK]: 0.9, [DamageType.FIRE]: 0.8, [DamageType.HOLY]: -0.3 },
    },
    abilities: ['summon_minions', 'dark_magic'],
    damageType: DamageType.DARK,
    targetPriority: TargetPriority.SUPPORT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 250, max: 500 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 1.0, amount: { min: 5, max: 10 } },
    ],
    description: 'Forest boss. Summons demon minions.',
    island: 'cursed_forest',
  },
};

// ============================================================================
// FROZEN WASTES ENEMIES
// ============================================================================

export const FROZEN_WASTES_ENEMIES: Record<string, EnemyConfig> = {
  ice_elemental: {
    id: 'frozen_ice_elemental',
    name: 'Ice Elemental',
    type: 'magic',
    stats: {
      hp: 200,
      maxHp: 200,
      attack: 40,
      defense: 30,
      speed: 1.0,
      range: 3,
      attackCooldown: 2.2,
      resistances: { [DamageType.FIRE]: -0.5, [DamageType.PHYSICAL]: 0.5 },
    },
    abilities: ['freeze'],
    damageType: DamageType.FIRE,
    targetPriority: TargetPriority.CLOSEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 100, max: 200 } },
      { resource: Resource.IRON_SCRAPS, chance: 0.5, amount: { min: 2, max: 4 } },
    ],
    description: 'Elemental of ice. Freezes enemies.',
    island: 'frozen_wastes',
  },

  frost_giant: {
    id: 'frozen_frost_giant',
    name: 'Frost Giant',
    type: 'melee',
    stats: {
      hp: 400,
      maxHp: 400,
      attack: 70,
      defense: 50,
      speed: 0.7,
      range: 2,
      attackCooldown: 2.5,
      resistances: { [DamageType.FIRE]: -0.4, [DamageType.PHYSICAL]: 0.3 },
    },
    abilities: ['aoe_smash'],
    damageType: DamageType.PHYSICAL,
    targetPriority: TargetPriority.CLOSEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 150, max: 300 } },
      { resource: Resource.BONES, chance: 0.8, amount: { min: 5, max: 10 } },
      { resource: Resource.IRON_SCRAPS, chance: 0.6, amount: { min: 3, max: 6 } },
    ],
    description: 'Massive giant. Slow but devastating.',
    island: 'frozen_wastes',
  },

  yeti: {
    id: 'frozen_yeti',
    name: 'Yeti',
    type: 'melee',
    stats: {
      hp: 350,
      maxHp: 350,
      attack: 65,
      defense: 40,
      speed: 1.5,
      range: 1,
      attackCooldown: 1.8,
      resistances: { [DamageType.FIRE]: -0.3 },
    },
    abilities: ['enrage'],
    damageType: DamageType.PHYSICAL,
    targetPriority: TargetPriority.HIGHEST_THREAT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 120, max: 250 } },
      { resource: Resource.BONES, chance: 0.7, amount: { min: 4, max: 8 } },
    ],
    description: 'Ferocious beast. Enrages when damaged.',
    island: 'frozen_wastes',
  },

  ice_wraith: {
    id: 'frozen_ice_wraith',
    name: 'Ice Wraith',
    type: 'magic',
    stats: {
      hp: 180,
      maxHp: 180,
      attack: 50,
      defense: 20,
      speed: 1.8,
      range: 3,
      attackCooldown: 2.0,
      resistances: { [DamageType.FIRE]: -0.5, [DamageType.PHYSICAL]: 0.6 },
    },
    abilities: ['frost_aura'],
    damageType: DamageType.FIRE,
    targetPriority: TargetPriority.RANGED,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 80, max: 160 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 0.5, amount: { min: 2, max: 4 } },
    ],
    description: 'Ghostly spirit. Frost aura slows nearby enemies.',
    island: 'frozen_wastes',
  },

  ice_dragon: {
    id: 'frozen_ice_dragon',
    name: 'Ice Dragon',
    type: 'boss',
    stats: {
      hp: 1000,
      maxHp: 1000,
      attack: 100,
      defense: 60,
      speed: 1.2,
      range: 4,
      attackCooldown: 3.5,
      resistances: { [DamageType.FIRE]: -0.6, [DamageType.PHYSICAL]: 0.5 },
    },
    abilities: ['breath_weapon', 'frost_aura'],
    damageType: DamageType.FIRE,
    targetPriority: TargetPriority.HIGHEST_THREAT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 500, max: 1000 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 1.0, amount: { min: 10, max: 20 } },
      { resource: Resource.IRON_SCRAPS, chance: 1.0, amount: { min: 10, max: 20 } },
    ],
    description: 'Ancient ice dragon. Devastating breath weapon.',
    island: 'frozen_wastes',
  },
};

// ============================================================================
// VOLCANIC CRYPTS ENEMIES
// ============================================================================

export const VOLCANIC_CRYPTS_ENEMIES: Record<string, EnemyConfig> = {
  fire_elemental: {
    id: 'volcanic_fire_elemental',
    name: 'Fire Elemental',
    type: 'magic',
    stats: {
      hp: 250,
      maxHp: 250,
      attack: 60,
      defense: 35,
      speed: 1.3,
      range: 3,
      attackCooldown: 2.0,
      resistances: { [DamageType.FIRE]: 1.0, [DamageType.PHYSICAL]: 0.4 },
    },
    abilities: ['burn'],
    damageType: DamageType.FIRE,
    targetPriority: TargetPriority.CLOSEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 150, max: 300 } },
      { resource: Resource.TAR, chance: 0.7, amount: { min: 3, max: 6 } },
    ],
    description: 'Living fire. Burns everything it touches.',
    island: 'volcanic_crypts',
  },

  lesser_demon: {
    id: 'volcanic_lesser_demon',
    name: 'Lesser Demon',
    type: 'melee',
    stats: {
      hp: 300,
      maxHp: 300,
      attack: 70,
      defense: 40,
      speed: 1.6,
      range: 1,
      attackCooldown: 1.5,
      resistances: { [DamageType.FIRE]: 0.8, [DamageType.HOLY]: -0.5 },
    },
    abilities: ['burn'],
    damageType: DamageType.FIRE,
    targetPriority: TargetPriority.HIGHEST_THREAT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 180, max: 350 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 0.6, amount: { min: 3, max: 5 } },
    ],
    description: 'Demon from the depths. Deals fire damage.',
    island: 'volcanic_crypts',
  },

  magma_titan: {
    id: 'volcanic_magma_titan',
    name: 'Magma Titan',
    type: 'boss',
    stats: {
      hp: 800,
      maxHp: 800,
      attack: 90,
      defense: 80,
      speed: 0.5,
      range: 2,
      attackCooldown: 3.0,
      resistances: { [DamageType.FIRE]: 1.0, [DamageType.PHYSICAL]: 0.5 },
    },
    abilities: ['aoe_smash', 'lava_pool'],
    damageType: DamageType.FIRE,
    targetPriority: TargetPriority.CLOSEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 400, max: 800 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 1.0, amount: { min: 8, max: 15 } },
      { resource: Resource.IRON_SCRAPS, chance: 1.0, amount: { min: 10, max: 20 } },
    ],
    description: 'Boss of molten stone. Creates lava pools.',
    island: 'volcanic_crypts',
  },

  fire_dragon: {
    id: 'volcanic_fire_dragon',
    name: 'Fire Dragon',
    type: 'boss',
    stats: {
      hp: 1200,
      maxHp: 1200,
      attack: 120,
      defense: 70,
      speed: 1.5,
      range: 4,
      attackCooldown: 4.0,
      resistances: { [DamageType.FIRE]: 1.0, [DamageType.PHYSICAL]: 0.6 },
    },
    abilities: ['breath_weapon', 'lava_pool'],
    damageType: DamageType.FIRE,
    targetPriority: TargetPriority.HIGHEST_THREAT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 600, max: 1200 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 1.0, amount: { min: 15, max: 30 } },
    ],
    description: 'Ancient fire dragon. Ultimate volcanic boss.',
    island: 'volcanic_crypts',
  },

  phoenix: {
    id: 'volcanic_phoenix',
    name: 'Phoenix',
    type: 'magic',
    stats: {
      hp: 500,
      maxHp: 500,
      attack: 80,
      defense: 40,
      speed: 2.0,
      range: 3,
      attackCooldown: 2.5,
      resistances: { [DamageType.FIRE]: 1.0 },
    },
    abilities: ['resurrection', 'burn'],
    damageType: DamageType.FIRE,
    targetPriority: TargetPriority.SUPPORT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 300, max: 600 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 0.9, amount: { min: 5, max: 10 } },
    ],
    description: 'Legendary bird. Can resurrect once.',
    island: 'volcanic_crypts',
  },
};

// ============================================================================
// NECROPOLIS ENEMIES (Endgame)
// ============================================================================

export const NECROPOLIS_ENEMIES: Record<string, EnemyConfig> = {
  skeleton_warrior: {
    id: 'necropolis_skeleton_warrior',
    name: 'Skeleton Warrior',
    type: 'melee',
    stats: {
      hp: 300,
      maxHp: 300,
      attack: 80,
      defense: 50,
      speed: 1.5,
      range: 1,
      attackCooldown: 1.5,
      resistances: { [DamageType.HOLY]: -0.5, [DamageType.PHYSICAL]: 0.3 },
    },
    abilities: [],
    damageType: DamageType.PHYSICAL,
    targetPriority: TargetPriority.CLOSEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 200, max: 400 } },
      { resource: Resource.BONES, chance: 1.0, amount: { min: 5, max: 10 } },
    ],
    description: 'Elite undead warrior. Heavily armored.',
    island: 'necropolis',
  },

  soul_reaper: {
    id: 'necropolis_soul_reaper',
    name: 'Soul Reaper',
    type: 'magic',
    stats: {
      hp: 600,
      maxHp: 600,
      attack: 100,
      defense: 60,
      speed: 1.8,
      range: 3,
      attackCooldown: 2.5,
      resistances: { [DamageType.DARK]: 0.9, [DamageType.HOLY]: -0.4 },
    },
    abilities: ['soul_drain'],
    damageType: DamageType.DARK,
    targetPriority: TargetPriority.WEAKEST,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 300, max: 600 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 1.0, amount: { min: 5, max: 10 } },
    ],
    description: 'Harvests souls. Drains life from enemies.',
    island: 'necropolis',
  },

  lich: {
    id: 'necropolis_lich',
    name: 'Lich',
    type: 'boss',
    stats: {
      hp: 1500,
      maxHp: 1500,
      attack: 150,
      defense: 100,
      speed: 1.0,
      range: 4,
      attackCooldown: 3.5,
      resistances: {
        [DamageType.DARK]: 1.0,
        [DamageType.HOLY]: -0.6,
        [DamageType.PHYSICAL]: 0.7,
      },
    },
    abilities: ['dark_magic', 'summon_minions', 'soul_drain'],
    damageType: DamageType.DARK,
    targetPriority: TargetPriority.SUPPORT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 800, max: 1500 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 1.0, amount: { min: 20, max: 40 } },
    ],
    description: 'Undead archmage. Master of dark magic.',
    island: 'necropolis',
  },

  death_knight: {
    id: 'necropolis_death_knight',
    name: 'Death Knight',
    type: 'melee',
    stats: {
      hp: 800,
      maxHp: 800,
      attack: 120,
      defense: 90,
      speed: 1.3,
      range: 1,
      attackCooldown: 2.0,
      resistances: { [DamageType.HOLY]: -0.5, [DamageType.PHYSICAL]: 0.5 },
    },
    abilities: ['life_drain', 'aoe_smash'],
    damageType: DamageType.DARK,
    targetPriority: TargetPriority.HIGHEST_THREAT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 500, max: 1000 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 1.0, amount: { min: 10, max: 20 } },
      { resource: Resource.IRON_SCRAPS, chance: 0.8, amount: { min: 10, max: 20 } },
    ],
    description: 'Elite undead knight. Drains life with every strike.',
    island: 'necropolis',
  },

  harbinger_of_death: {
    id: 'necropolis_harbinger',
    name: 'Harbinger of Death',
    type: 'boss',
    stats: {
      hp: 3000,
      maxHp: 3000,
      attack: 200,
      defense: 150,
      speed: 1.5,
      range: 4,
      attackCooldown: 4.0,
      resistances: {
        [DamageType.DARK]: 1.0,
        [DamageType.HOLY]: -0.7,
        [DamageType.PHYSICAL]: 0.8,
        [DamageType.FIRE]: 0.5,
        [DamageType.TOXIC]: 0.9,
      },
    },
    abilities: ['dark_magic', 'summon_minions', 'soul_drain', 'life_drain', 'aoe_smash'],
    damageType: DamageType.DARK,
    targetPriority: TargetPriority.HIGHEST_THREAT,
    lootTable: [
      { resource: Resource.DARK_COINS, chance: 1.0, amount: { min: 2000, max: 5000 } },
      { resource: Resource.SOUL_FRAGMENTS, chance: 1.0, amount: { min: 50, max: 100 } },
    ],
    description: 'FINAL BOSS. Ultimate undead entity.',
    island: 'necropolis',
  },
};

// ============================================================================
// COMBINED ENEMY DATABASE
// ============================================================================

export const ALL_ENEMIES: Record<string, EnemyConfig> = {
  ...GRAVEYARD_ENEMIES,
  ...BLOOD_SWAMP_ENEMIES,
  ...CURSED_FOREST_ENEMIES,
  ...FROZEN_WASTES_ENEMIES,
  ...VOLCANIC_CRYPTS_ENEMIES,
  ...NECROPOLIS_ENEMIES,
};

/**
 * Get enemies by island
 */
export function getEnemiesByIsland(island: string): EnemyConfig[] {
  return Object.values(ALL_ENEMIES).filter((enemy) => enemy.island === island);
}

/**
 * Get enemy by ID
 */
export function getEnemyById(id: string): EnemyConfig | undefined {
  return ALL_ENEMIES[id];
}

/**
 * Get enemies by type
 */
export function getEnemiesByType(type: 'melee' | 'ranged' | 'magic' | 'boss'): EnemyConfig[] {
  return Object.values(ALL_ENEMIES).filter((enemy) => enemy.type === type);
}

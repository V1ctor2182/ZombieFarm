/**
 * Island-Specific Buildings Configuration
 *
 * Defines unique buildings available on each island biome.
 * Per FINALIZATION_PLAN.md Phase 2 specifications.
 */

import { IslandType } from '../../types/island';
import { BuildingType } from '../../types/farm';
import { Resource, Currency } from '../../types/resources';
import { IslandResource } from './islandResources';

/**
 * Island Building Type
 *
 * Extended building types specific to different islands/biomes.
 * These are in addition to the base buildings from BuildingType enum.
 */
export enum IslandBuildingType {
  // ========== GRAVEYARD FARM (Starter Buildings) ==========
  // Uses standard buildings: CRYPT, BLOOD_WELL, BuildingType.BONE_PILE (not in enum, using BONE_MILL)

  // ========== BLOOD SWAMP ==========
  TOXIC_REFINERY = 'toxicRefinery', // Process Toxic Sludge
  SWAMP_GAS_COLLECTOR = 'swampGasCollector', // Passive resource generator
  MUTATION_CHAMBER = 'mutationChamber', // Increase mutation chance

  // ========== CURSED FOREST ==========
  DARK_ALTAR = 'darkAltar', // Soul shard generation
  SOUL_SIPHON = 'soulSiphon', // Extract essence from zombies
  SHADOW_FORGE = 'shadowForge', // Craft stealth gear

  // ========== FROZEN WASTES ==========
  ICE_FORGE = 'iceForge', // Craft ice weapons
  FROST_VAULT = 'frostVault', // Increased storage capacity
  HIBERNATION_CHAMBER = 'hibernationChamber', // Reduce decay to 0%

  // ========== VOLCANIC CRYPTS ==========
  MAGMA_FURNACE = 'magmaFurnace', // Smelt resources faster
  OBSIDIAN_SPIRE = 'obsidianSpire', // Defensive structure
  LAVA_PUMP = 'lavaPump', // Resource generator
}

/**
 * Island Building Configuration
 */
export interface IslandBuildingConfig {
  /** Building type ID */
  readonly type: IslandBuildingType;

  /** Display name */
  readonly name: string;

  /** Description */
  readonly description: string;

  /** Island where this building is available */
  readonly sourceIsland: IslandType;

  /** Construction cost */
  readonly cost: {
    readonly resources?: Readonly<Partial<Record<Resource | IslandResource, number>>>;
    readonly currencies?: Readonly<Partial<Record<Currency, number>>>;
  };

  /** Build time in minutes */
  readonly buildTimeMinutes: number;

  /** Maximum upgrade level */
  readonly maxLevel: number;

  /** Grid footprint (width x height in tiles) */
  readonly gridSize: { readonly width: number; readonly height: number };

  /** Building effects */
  readonly effect: {
    // Production
    readonly producesResource?: Resource | IslandResource;
    readonly productionRate?: number; // units per hour
    readonly capacity?: number; // max stored units

    // Conversion/Processing
    readonly convertsResource?: {
      readonly input: Readonly<Partial<Record<Resource | IslandResource, number>>>;
      readonly output: Readonly<Partial<Record<Resource | IslandResource, number>>>;
      readonly timeMinutes: number;
    };

    // Stat modifications
    readonly mutationChanceBonus?: number; // % increase to mutation chance
    readonly decayReduction?: number; // % reduction to decay rate
    readonly storageCapacityBonus?: number; // additional storage slots
    readonly defenseBonus?: number; // defense rating

    // Special effects
    readonly preventDecay?: boolean;
    readonly passiveGeneration?: boolean;
  };

  /** Unlock requirements */
  readonly prerequisites?: {
    readonly playerLevel?: number;
    readonly buildings?: ReadonlyArray<{ readonly type: BuildingType | IslandBuildingType; readonly level: number }>;
    readonly islandUnlocked?: IslandType;
  };
}

/**
 * Island Building Definitions
 *
 * Complete building configurations for all island-specific buildings.
 */
export const ISLAND_BUILDING_CONFIG: Record<IslandBuildingType, IslandBuildingConfig> = {
  // ========== BLOOD SWAMP ==========
  [IslandBuildingType.TOXIC_REFINERY]: {
    type: IslandBuildingType.TOXIC_REFINERY,
    name: 'Toxic Refinery',
    description: 'Processes Toxic Sludge into usable materials for poison weapons and toxic mutations.',
    sourceIsland: IslandType.BLOOD_SWAMP,
    cost: {
      resources: {
        [Resource.ROTTEN_WOOD]: 40,
        [Resource.IRON_SCRAPS]: 25,
        [IslandResource.TOXIC_SLUDGE]: 10,
      },
      currencies: {
        [Currency.DARK_COINS]: 150,
      },
    },
    buildTimeMinutes: 10,
    maxLevel: 3,
    gridSize: { width: 3, height: 3 },
    effect: {
      convertsResource: {
        input: { [IslandResource.TOXIC_SLUDGE]: 5 },
        output: { [Resource.CORPSE_DUST]: 3 },
        timeMinutes: 15,
      },
    },
    prerequisites: {
      islandUnlocked: IslandType.BLOOD_SWAMP,
    },
  },

  [IslandBuildingType.SWAMP_GAS_COLLECTOR]: {
    type: IslandBuildingType.SWAMP_GAS_COLLECTOR,
    name: 'Swamp Gas Collector',
    description: 'Passively collects flammable swamp gas from underground vents. Refills over time.',
    sourceIsland: IslandType.BLOOD_SWAMP,
    cost: {
      resources: {
        [Resource.ROTTEN_WOOD]: 30,
        [Resource.IRON_SCRAPS]: 20,
      },
      currencies: {
        [Currency.DARK_COINS]: 100,
      },
    },
    buildTimeMinutes: 8,
    maxLevel: 5,
    gridSize: { width: 2, height: 2 },
    effect: {
      producesResource: IslandResource.SWAMP_GAS,
      productionRate: 2, // 2 units per hour
      capacity: 20,
      passiveGeneration: true,
    },
    prerequisites: {
      islandUnlocked: IslandType.BLOOD_SWAMP,
    },
  },

  [IslandBuildingType.MUTATION_CHAMBER]: {
    type: IslandBuildingType.MUTATION_CHAMBER,
    name: 'Mutation Chamber',
    description: 'Experimental chamber that increases zombie mutation chances using Corrupted Essence.',
    sourceIsland: IslandType.BLOOD_SWAMP,
    cost: {
      resources: {
        [Resource.ROTTEN_WOOD]: 60,
        [Resource.BONES]: 40,
        [IslandResource.CORRUPTED_ESSENCE]: 15,
      },
      currencies: {
        [Currency.DARK_COINS]: 300,
      },
    },
    buildTimeMinutes: 20,
    maxLevel: 3,
    gridSize: { width: 4, height: 3 },
    effect: {
      mutationChanceBonus: 10, // +10% mutation chance for zombies on this island
    },
    prerequisites: {
      playerLevel: 8,
      buildings: [{ type: BuildingType.MUTATION_LAB, level: 1 }],
      islandUnlocked: IslandType.BLOOD_SWAMP,
    },
  },

  // ========== CURSED FOREST ==========
  [IslandBuildingType.DARK_ALTAR]: {
    type: IslandBuildingType.DARK_ALTAR,
    name: 'Dark Altar',
    description: 'Ancient altar for dark rituals. Generates Soul Shards through sacrifices and prayers.',
    sourceIsland: IslandType.CURSED_FOREST,
    cost: {
      resources: {
        [IslandResource.CURSED_LOGS]: 50,
        [Resource.BONES]: 30,
        [Resource.SOUL_FRAGMENTS]: 10,
      },
      currencies: {
        [Currency.DARK_COINS]: 200,
      },
    },
    buildTimeMinutes: 15,
    maxLevel: 5,
    gridSize: { width: 3, height: 3 },
    effect: {
      producesResource: IslandResource.SOUL_SHARDS,
      productionRate: 1, // 1 Soul Shard per hour
      capacity: 10,
    },
    prerequisites: {
      playerLevel: 6,
      islandUnlocked: IslandType.CURSED_FOREST,
    },
  },

  [IslandBuildingType.SOUL_SIPHON]: {
    type: IslandBuildingType.SOUL_SIPHON,
    name: 'Soul Siphon',
    description: 'Extracts essence from active zombies without harming them. Slow but valuable.',
    sourceIsland: IslandType.CURSED_FOREST,
    cost: {
      resources: {
        [IslandResource.CURSED_LOGS]: 40,
        [Resource.IRON_SCRAPS]: 30,
        [IslandResource.SOUL_SHARDS]: 5,
      },
      currencies: {
        [Currency.DARK_COINS]: 250,
      },
    },
    buildTimeMinutes: 12,
    maxLevel: 3,
    gridSize: { width: 2, height: 2 },
    effect: {
      producesResource: IslandResource.SHADOW_ESSENCE,
      productionRate: 0.5, // 0.5 units per hour (rare)
      capacity: 5,
    },
    prerequisites: {
      playerLevel: 10,
      buildings: [{ type: BuildingType.NECROMANCER_HUT, level: 2 }],
      islandUnlocked: IslandType.CURSED_FOREST,
    },
  },

  [IslandBuildingType.SHADOW_FORGE]: {
    type: IslandBuildingType.SHADOW_FORGE,
    name: 'Shadow Forge',
    description: 'Forges stealth equipment using Shadow Essence. Grants invisibility and evasion bonuses.',
    sourceIsland: IslandType.CURSED_FOREST,
    cost: {
      resources: {
        [IslandResource.CURSED_LOGS]: 50,
        [Resource.IRON_SCRAPS]: 40,
        [IslandResource.SHADOW_ESSENCE]: 10,
      },
      currencies: {
        [Currency.DARK_COINS]: 350,
      },
    },
    buildTimeMinutes: 18,
    maxLevel: 3,
    gridSize: { width: 3, height: 3 },
    effect: {
      convertsResource: {
        input: {
          [IslandResource.SHADOW_ESSENCE]: 2,
          [Resource.IRON_SCRAPS]: 10,
        },
        output: {
          // Output would be equipment items (not implemented in current resource system)
        },
        timeMinutes: 30,
      },
    },
    prerequisites: {
      playerLevel: 12,
      islandUnlocked: IslandType.CURSED_FOREST,
    },
  },

  // ========== FROZEN WASTES (HAUNTED_MOUNTAINS) ==========
  [IslandBuildingType.ICE_FORGE]: {
    type: IslandBuildingType.ICE_FORGE,
    name: 'Ice Forge',
    description: 'Crafts ice-based weapons and armor using Frost Crystals. Never melts, always sharp.',
    sourceIsland: IslandType.HAUNTED_MOUNTAINS,
    cost: {
      resources: {
        [Resource.ROTTEN_WOOD]: 40,
        [Resource.IRON_SCRAPS]: 35,
        [IslandResource.FROST_CRYSTALS]: 20,
      },
      currencies: {
        [Currency.DARK_COINS]: 300,
      },
    },
    buildTimeMinutes: 15,
    maxLevel: 4,
    gridSize: { width: 3, height: 3 },
    effect: {
      convertsResource: {
        input: {
          [IslandResource.FROST_CRYSTALS]: 5,
          [Resource.IRON_SCRAPS]: 10,
        },
        output: {
          // Output would be ice weapons/armor (not implemented)
        },
        timeMinutes: 25,
      },
    },
    prerequisites: {
      playerLevel: 15,
      islandUnlocked: IslandType.HAUNTED_MOUNTAINS,
    },
  },

  [IslandBuildingType.FROST_VAULT]: {
    type: IslandBuildingType.FROST_VAULT,
    name: 'Frost Vault',
    description: 'Frozen storage vault with expanded capacity. Preserves items indefinitely.',
    sourceIsland: IslandType.HAUNTED_MOUNTAINS,
    cost: {
      resources: {
        [Resource.BONES]: 50,
        [Resource.IRON_SCRAPS]: 40,
        [IslandResource.ICE_BONES]: 30,
      },
      currencies: {
        [Currency.DARK_COINS]: 400,
      },
    },
    buildTimeMinutes: 20,
    maxLevel: 5,
    gridSize: { width: 4, height: 4 },
    effect: {
      storageCapacityBonus: 50, // +50 storage slots per level
    },
    prerequisites: {
      playerLevel: 12,
      buildings: [{ type: BuildingType.CRYPT, level: 2 }],
      islandUnlocked: IslandType.HAUNTED_MOUNTAINS,
    },
  },

  [IslandBuildingType.HIBERNATION_CHAMBER]: {
    type: IslandBuildingType.HIBERNATION_CHAMBER,
    name: 'Hibernation Chamber',
    description: 'Freezes zombies in suspended animation. Reduces decay rate to absolute zero.',
    sourceIsland: IslandType.HAUNTED_MOUNTAINS,
    cost: {
      resources: {
        [Resource.ROTTEN_WOOD]: 70,
        [Resource.IRON_SCRAPS]: 50,
        [IslandResource.FROST_CRYSTALS]: 30,
        [IslandResource.ICE_BONES]: 20,
      },
      currencies: {
        [Currency.DARK_COINS]: 500,
      },
    },
    buildTimeMinutes: 25,
    maxLevel: 3,
    gridSize: { width: 4, height: 3 },
    effect: {
      decayReduction: 100, // 100% reduction = no decay
      preventDecay: true,
    },
    prerequisites: {
      playerLevel: 18,
      buildings: [{ type: BuildingType.CRYPT, level: 3 }],
      islandUnlocked: IslandType.HAUNTED_MOUNTAINS,
    },
  },

  // ========== VOLCANIC CRYPTS (NECROPOLIS) ==========
  [IslandBuildingType.MAGMA_FURNACE]: {
    type: IslandBuildingType.MAGMA_FURNACE,
    name: 'Magma Furnace',
    description: 'Superheated furnace powered by Magma Cores. Smelts resources 3x faster.',
    sourceIsland: IslandType.NECROPOLIS,
    cost: {
      resources: {
        [IslandResource.LAVA_STONE]: 80,
        [Resource.IRON_SCRAPS]: 60,
        [IslandResource.MAGMA_CORES]: 20,
      },
      currencies: {
        [Currency.DARK_COINS]: 600,
      },
    },
    buildTimeMinutes: 30,
    maxLevel: 5,
    gridSize: { width: 4, height: 4 },
    effect: {
      convertsResource: {
        input: {
          [Resource.BONES]: 10,
        },
        output: {
          [Resource.BONE_MEAL]: 8, // Better conversion ratio
        },
        timeMinutes: 10, // 3x faster than normal
      },
    },
    prerequisites: {
      playerLevel: 20,
      buildings: [{ type: BuildingType.BONE_MILL, level: 2 }],
      islandUnlocked: IslandType.NECROPOLIS,
    },
  },

  [IslandBuildingType.OBSIDIAN_SPIRE]: {
    type: IslandBuildingType.OBSIDIAN_SPIRE,
    name: 'Obsidian Spire',
    description: 'Towering defensive structure made of obsidian. Extreme damage to raiders.',
    sourceIsland: IslandType.NECROPOLIS,
    cost: {
      resources: {
        [IslandResource.LAVA_STONE]: 100,
        [IslandResource.OBSIDIAN_SHARDS]: 40,
        [Resource.IRON_SCRAPS]: 50,
      },
      currencies: {
        [Currency.DARK_COINS]: 800,
      },
    },
    buildTimeMinutes: 35,
    maxLevel: 5,
    gridSize: { width: 3, height: 5 },
    effect: {
      defenseBonus: 50, // +50 defense per level
    },
    prerequisites: {
      playerLevel: 22,
      buildings: [{ type: BuildingType.GUARD_TOWER, level: 3 }],
      islandUnlocked: IslandType.NECROPOLIS,
    },
  },

  [IslandBuildingType.LAVA_PUMP]: {
    type: IslandBuildingType.LAVA_PUMP,
    name: 'Lava Pump',
    description: 'Extracts molten lava from deep underground. Generates Magma Cores passively.',
    sourceIsland: IslandType.NECROPOLIS,
    cost: {
      resources: {
        [IslandResource.LAVA_STONE]: 60,
        [Resource.IRON_SCRAPS]: 80,
        [IslandResource.MAGMA_CORES]: 10,
      },
      currencies: {
        [Currency.DARK_COINS]: 500,
      },
    },
    buildTimeMinutes: 25,
    maxLevel: 4,
    gridSize: { width: 3, height: 3 },
    effect: {
      producesResource: IslandResource.MAGMA_CORES,
      productionRate: 1, // 1 Magma Core per hour
      capacity: 15,
      passiveGeneration: true,
    },
    prerequisites: {
      playerLevel: 20,
      islandUnlocked: IslandType.NECROPOLIS,
    },
  },
};

/**
 * Get buildings available on a specific island
 *
 * @param islandType - The island to query
 * @returns Array of IslandBuildingType IDs available on that island
 */
export function getIslandBuildings(islandType: IslandType): IslandBuildingType[] {
  return Object.values(ISLAND_BUILDING_CONFIG)
    .filter((config) => config.sourceIsland === islandType)
    .map((config) => config.type);
}

/**
 * Get all island buildings
 *
 * @returns Array of all IslandBuildingType IDs
 */
export function getAllIslandBuildings(): IslandBuildingType[] {
  return Object.values(IslandBuildingType);
}

/**
 * Get building config by type
 *
 * @param buildingType - Building type ID
 * @returns Building configuration or undefined
 */
export function getBuildingConfig(buildingType: IslandBuildingType): IslandBuildingConfig | undefined {
  return ISLAND_BUILDING_CONFIG[buildingType];
}

/**
 * Check if a building is available on a specific island
 *
 * @param buildingType - Building type to check
 * @param islandType - Island to check
 * @returns True if building is available on that island
 */
export function isBuildingAvailableOnIsland(
  buildingType: IslandBuildingType,
  islandType: IslandType
): boolean {
  const config = ISLAND_BUILDING_CONFIG[buildingType];
  return config?.sourceIsland === islandType;
}

/**
 * Island Building Totals
 *
 * Summary of buildings per island for documentation.
 */
export const ISLAND_BUILDING_TOTALS = {
  [IslandType.GRAVEYARD_FARM]: 0, // Uses base buildings only
  [IslandType.BLOOD_SWAMP]: 3, // Toxic Refinery, Swamp Gas Collector, Mutation Chamber
  [IslandType.CURSED_FOREST]: 3, // Dark Altar, Soul Siphon, Shadow Forge
  [IslandType.HAUNTED_MOUNTAINS]: 3, // Ice Forge, Frost Vault, Hibernation Chamber
  [IslandType.NECROPOLIS]: 3, // Magma Furnace, Obsidian Spire, Lava Pump
} as const;

/**
 * Total new island-specific buildings: 12
 */
export const TOTAL_ISLAND_BUILDINGS = Object.values(IslandBuildingType).length;

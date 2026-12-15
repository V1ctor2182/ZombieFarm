/**
 * Island-Specific Resources Configuration
 *
 * Defines unique resources available on each island biome.
 * Per FINALIZATION_PLAN.md Phase 2 specifications.
 */

import { IslandType } from '../../types/island';

/**
 * Island Resource Type
 *
 * Extended resource types specific to different islands/biomes.
 * These are in addition to the base resources from Resource enum.
 */
export enum IslandResource {
  // ========== GRAVEYARD FARM (Base Resources) ==========
  // Uses standard resources: ROTTEN_WOOD, BONES, BLOOD_WATER, CORPSE_DUST, SOUL_FRAGMENTS

  // ========== BLOOD SWAMP ==========
  TOXIC_SLUDGE = 'toxicSludge', // Crafting material for poison weapons
  SWAMP_GAS = 'swampGas', // Fuel for buildings
  CORRUPTED_ESSENCE = 'corruptedEssence', // Mutation catalyst

  // ========== CURSED FOREST ==========
  CURSED_LOGS = 'cursedLogs', // Building material
  SOUL_SHARDS = 'soulShards', // Currency for dark magic
  SHADOW_ESSENCE = 'shadowEssence', // Stealth zombie trait material

  // ========== FROZEN WASTES ==========
  FROST_CRYSTALS = 'frostCrystals', // Ice weapon material
  ICE_BONES = 'iceBones', // Cold-resistant zombie parts
  FROZEN_HEARTS = 'frozenHearts', // Rare drop, can revive zombie

  // ========== VOLCANIC CRYPTS ==========
  LAVA_STONE = 'lavaStone', // Fire building material
  MAGMA_CORES = 'magmaCores', // Energy source
  OBSIDIAN_SHARDS = 'obsidianShards', // Legendary weapon material

  // ========== NECROPOLIS (Endgame) ==========
  NECRO_ESSENCE = 'necroEssence', // Endgame currency
  ANCIENT_RELICS = 'ancientRelics', // Unique items
}

/**
 * Island Resource Configuration
 *
 * Metadata for island-specific resources.
 */
export interface IslandResourceConfig {
  /** Resource key */
  readonly id: IslandResource;

  /** Display name */
  readonly name: string;

  /** Description */
  readonly description: string;

  /** Stack size */
  readonly stackSize: number;

  /** Icon path (relative to assets) */
  readonly icon: string;

  /** Island where this resource is found */
  readonly sourceIsland: IslandType;

  /** Rarity tier */
  readonly rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

/**
 * Island Resource Definitions
 *
 * Complete resource configurations for all island-specific resources.
 */
export const ISLAND_RESOURCE_CONFIG: Record<IslandResource, IslandResourceConfig> = {
  // ========== BLOOD SWAMP ==========
  [IslandResource.TOXIC_SLUDGE]: {
    id: IslandResource.TOXIC_SLUDGE,
    name: 'Toxic Sludge',
    description: 'Viscous toxic waste from the Blood Swamp. Used for poison weapons and toxic zombie mutations.',
    stackSize: 200,
    icon: 'toxic_sludge.png',
    sourceIsland: IslandType.BLOOD_SWAMP,
    rarity: 'uncommon',
  },

  [IslandResource.SWAMP_GAS]: {
    id: IslandResource.SWAMP_GAS,
    name: 'Swamp Gas',
    description: 'Flammable gas collected from swamp vents. Fuel for specialized buildings.',
    stackSize: 500,
    icon: 'swamp_gas.png',
    sourceIsland: IslandType.BLOOD_SWAMP,
    rarity: 'common',
  },

  [IslandResource.CORRUPTED_ESSENCE]: {
    id: IslandResource.CORRUPTED_ESSENCE,
    name: 'Corrupted Essence',
    description: 'Dark magical essence that increases mutation chances. Handle with extreme care.',
    stackSize: 50,
    icon: 'corrupted_essence.png',
    sourceIsland: IslandType.BLOOD_SWAMP,
    rarity: 'rare',
  },

  // ========== CURSED FOREST ==========
  [IslandResource.CURSED_LOGS]: {
    id: IslandResource.CURSED_LOGS,
    name: 'Cursed Logs',
    description: 'Wood from cursed trees, imbued with dark magic. Superior building material.',
    stackSize: 999,
    icon: 'cursed_logs.png',
    sourceIsland: IslandType.CURSED_FOREST,
    rarity: 'uncommon',
  },

  [IslandResource.SOUL_SHARDS]: {
    id: IslandResource.SOUL_SHARDS,
    name: 'Soul Shards',
    description: 'Crystallized fragments of lost souls. Currency for dark magic rituals.',
    stackSize: 100,
    icon: 'soul_shards.png',
    sourceIsland: IslandType.CURSED_FOREST,
    rarity: 'rare',
  },

  [IslandResource.SHADOW_ESSENCE]: {
    id: IslandResource.SHADOW_ESSENCE,
    name: 'Shadow Essence',
    description: 'Pure darkness given form. Grants stealth traits to zombies.',
    stackSize: 50,
    icon: 'shadow_essence.png',
    sourceIsland: IslandType.CURSED_FOREST,
    rarity: 'epic',
  },

  // ========== FROZEN WASTES ==========
  [IslandResource.FROST_CRYSTALS]: {
    id: IslandResource.FROST_CRYSTALS,
    name: 'Frost Crystals',
    description: 'Eternal ice crystals that never melt. Used for ice-based weapons and armor.',
    stackSize: 200,
    icon: 'frost_crystals.png',
    sourceIsland: IslandType.HAUNTED_MOUNTAINS,
    rarity: 'uncommon',
  },

  [IslandResource.ICE_BONES]: {
    id: IslandResource.ICE_BONES,
    name: 'Ice Bones',
    description: 'Frozen skeletal remains. Perfect for cold-resistant zombie augmentation.',
    stackSize: 300,
    icon: 'ice_bones.png',
    sourceIsland: IslandType.HAUNTED_MOUNTAINS,
    rarity: 'common',
  },

  [IslandResource.FROZEN_HEARTS]: {
    id: IslandResource.FROZEN_HEARTS,
    name: 'Frozen Hearts',
    description: 'Extremely rare. A frozen heart can revive a lost zombie or grant frost immunity.',
    stackSize: 10,
    icon: 'frozen_hearts.png',
    sourceIsland: IslandType.HAUNTED_MOUNTAINS,
    rarity: 'legendary',
  },

  // ========== VOLCANIC CRYPTS ==========
  [IslandResource.LAVA_STONE]: {
    id: IslandResource.LAVA_STONE,
    name: 'Lava Stone',
    description: 'Solidified lava rock. Incredibly durable building material resistant to fire.',
    stackSize: 999,
    icon: 'lava_stone.png',
    sourceIsland: IslandType.NECROPOLIS,
    rarity: 'uncommon',
  },

  [IslandResource.MAGMA_CORES]: {
    id: IslandResource.MAGMA_CORES,
    name: 'Magma Cores',
    description: 'Superheated volcanic cores. Powerful energy source for advanced buildings.',
    stackSize: 100,
    icon: 'magma_cores.png',
    sourceIsland: IslandType.NECROPOLIS,
    rarity: 'rare',
  },

  [IslandResource.OBSIDIAN_SHARDS]: {
    id: IslandResource.OBSIDIAN_SHARDS,
    name: 'Obsidian Shards',
    description: 'Razor-sharp volcanic glass. Used for legendary weapons with devastating critical hits.',
    stackSize: 50,
    icon: 'obsidian_shards.png',
    sourceIsland: IslandType.NECROPOLIS,
    rarity: 'epic',
  },

  // ========== NECROPOLIS (Endgame) ==========
  [IslandResource.NECRO_ESSENCE]: {
    id: IslandResource.NECRO_ESSENCE,
    name: 'Necro Essence',
    description: 'Pure necromantic energy. The ultimate currency for endgame upgrades.',
    stackSize: 50,
    icon: 'necro_essence.png',
    sourceIsland: IslandType.NECROPOLIS,
    rarity: 'legendary',
  },

  [IslandResource.ANCIENT_RELICS]: {
    id: IslandResource.ANCIENT_RELICS,
    name: 'Ancient Relics',
    description: 'Powerful artifacts from the Age of Necromancy. Grant unique abilities.',
    stackSize: 20,
    icon: 'ancient_relics.png',
    sourceIsland: IslandType.NECROPOLIS,
    rarity: 'legendary',
  },
};

/**
 * Get resources available on a specific island
 *
 * @param islandType - The island to query
 * @returns Array of IslandResource IDs available on that island
 */
export function getIslandResources(islandType: IslandType): IslandResource[] {
  return Object.values(ISLAND_RESOURCE_CONFIG)
    .filter((config) => config.sourceIsland === islandType)
    .map((config) => config.id);
}

/**
 * Get all resources from all islands
 *
 * @returns Array of all IslandResource IDs
 */
export function getAllIslandResources(): IslandResource[] {
  return Object.values(IslandResource);
}

/**
 * Get resource config by ID
 *
 * @param resource - Resource ID
 * @returns Resource configuration or undefined
 */
export function getResourceConfig(resource: IslandResource): IslandResourceConfig | undefined {
  return ISLAND_RESOURCE_CONFIG[resource];
}

/**
 * Check if a resource is available on a specific island
 *
 * @param resource - Resource to check
 * @param islandType - Island to check
 * @returns True if resource is available on that island
 */
export function isResourceAvailableOnIsland(
  resource: IslandResource,
  islandType: IslandType
): boolean {
  const config = ISLAND_RESOURCE_CONFIG[resource];
  return config?.sourceIsland === islandType;
}

/**
 * Island Resource Totals
 *
 * Summary of resources per island for documentation.
 */
export const ISLAND_RESOURCE_TOTALS = {
  [IslandType.GRAVEYARD_FARM]: 0, // Uses base resources only
  [IslandType.BLOOD_SWAMP]: 3, // Toxic Sludge, Swamp Gas, Corrupted Essence
  [IslandType.CURSED_FOREST]: 3, // Cursed Logs, Soul Shards, Shadow Essence
  [IslandType.HAUNTED_MOUNTAINS]: 3, // Frost Crystals, Ice Bones, Frozen Hearts
  [IslandType.NECROPOLIS]: 5, // Lava Stone, Magma Cores, Obsidian Shards, Necro Essence, Ancient Relics
} as const;

/**
 * Total new island-specific resources: 14
 */
export const TOTAL_ISLAND_RESOURCES = Object.values(IslandResource).length;

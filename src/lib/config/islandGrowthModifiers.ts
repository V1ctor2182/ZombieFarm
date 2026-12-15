/**
 * Island Growth Modifiers Configuration
 *
 * Defines biome-specific effects on zombie growth, mutations, and farming.
 * Per FINALIZATION_PLAN.md Phase 2 specifications.
 */

import { IslandType } from '../../types/island';
import { ZombieType } from '../../types/farm';

/**
 * Island Growth Modifier Configuration
 *
 * Defines how each island affects zombie growth mechanics.
 */
export interface IslandGrowthModifier {
  /** Island type */
  readonly island: IslandType;

  /** Growth speed multiplier (1.0 = normal, 1.2 = 20% faster, 0.9 = 10% slower) */
  readonly growthSpeedMultiplier: number;

  /** Water efficiency modifier (affects how watering impacts growth) */
  readonly waterEfficiencyBonus: number;

  /** Base mutation chance increase (percentage points) */
  readonly mutationChanceBonus: number;

  /** Time-of-day specific modifiers */
  readonly timeModifiers?: {
    readonly night?: number; // Multiplier during night (8pm-6am)
    readonly day?: number; // Multiplier during day (6am-8pm)
  };

  /** Zombie type bonuses (certain types grow better on certain islands) */
  readonly zombieTypeBonuses?: Readonly<Partial<Record<ZombieType, number>>>;

  /** Common zombie types for this island */
  readonly commonZombieTypes?: ReadonlyArray<ZombieType>;

  /** Special traits granted by this island */
  readonly specialTraits?: ReadonlyArray<string>;
}

/**
 * Island Growth Modifier Configurations
 *
 * Complete growth modifier specifications for all islands.
 */
export const ISLAND_GROWTH_MODIFIERS: Record<IslandType, IslandGrowthModifier> = {
  // ========== GRAVEYARD FARM (Starter Island) ==========
  [IslandType.GRAVEYARD_FARM]: {
    island: IslandType.GRAVEYARD_FARM,
    growthSpeedMultiplier: 1.0, // Standard growth
    waterEfficiencyBonus: 0, // No bonus
    mutationChanceBonus: 0, // Base mutation rate
    commonZombieTypes: [ZombieType.SHAMBLER, ZombieType.RUNNER],
    specialTraits: [],
  },

  // ========== BLOOD SWAMP ==========
  [IslandType.BLOOD_SWAMP]: {
    island: IslandType.BLOOD_SWAMP,
    growthSpeedMultiplier: 1.0, // Normal growth speed
    waterEfficiencyBonus: 0.2, // +20% water efficiency
    mutationChanceBonus: 5, // +5% mutation chance
    zombieTypeBonuses: {
      [ZombieType.SPITTER]: 1.15, // Toxic zombies grow 15% faster
      [ZombieType.GHOUL]: 1.1, // Ghouls thrive in swamps
    },
    commonZombieTypes: [ZombieType.SPITTER, ZombieType.GHOUL, ZombieType.SHAMBLER],
    specialTraits: ['toxic_affinity', 'swamp_adaptation'],
  },

  // ========== CURSED FOREST ==========
  [IslandType.CURSED_FOREST]: {
    island: IslandType.CURSED_FOREST,
    growthSpeedMultiplier: 1.0, // Normal during day
    waterEfficiencyBonus: 0,
    mutationChanceBonus: 10, // +10% dark mutations
    timeModifiers: {
      night: 1.15, // +15% growth speed at night (8pm-6am)
      day: 1.0, // Normal during day
    },
    zombieTypeBonuses: {
      [ZombieType.LICH]: 1.2, // Dark casters thrive here
      [ZombieType.NECROMANCER_ZOMBIE]: 1.15,
    },
    commonZombieTypes: [ZombieType.LICH, ZombieType.GHOUL, ZombieType.BRUTE],
    specialTraits: ['dark_affinity', 'shadow_walker', 'night_vision'],
  },

  // ========== HAUNTED MOUNTAINS (Frozen Wastes) ==========
  [IslandType.HAUNTED_MOUNTAINS]: {
    island: IslandType.HAUNTED_MOUNTAINS,
    growthSpeedMultiplier: 0.9, // -10% growth speed (cold climate)
    waterEfficiencyBonus: 0,
    mutationChanceBonus: 0,
    zombieTypeBonuses: {
      [ZombieType.ABOMINATION]: 1.1, // Hardy zombies adapt better
      [ZombieType.BRUTE]: 1.05,
    },
    commonZombieTypes: [ZombieType.ABOMINATION, ZombieType.BRUTE, ZombieType.BONE_KNIGHT],
    specialTraits: ['ice_resistance', 'cold_adaptation', 'frost_bite'],
  },

  // ========== NECROPOLIS (Volcanic Crypts) ==========
  [IslandType.NECROPOLIS]: {
    island: IslandType.NECROPOLIS,
    growthSpeedMultiplier: 1.3, // +30% growth speed (volcanic heat)
    waterEfficiencyBonus: 0,
    mutationChanceBonus: 15, // +15% mutation chance
    zombieTypeBonuses: {
      [ZombieType.EXPLOSIVE_ZOMBIE]: 1.25, // Fire-based zombies thrive
      [ZombieType.LICH]: 1.15, // Powerful necromancy
      [ZombieType.NECROMANCER_ZOMBIE]: 1.2,
    },
    commonZombieTypes: [
      ZombieType.EXPLOSIVE_ZOMBIE,
      ZombieType.LICH,
      ZombieType.NECROMANCER_ZOMBIE,
      ZombieType.ABOMINATION,
    ],
    specialTraits: ['fire_affinity', 'heat_resistance', 'volcanic_fury'],
  },
};

/**
 * Get growth modifier for a specific island
 *
 * @param islandType - Island to query
 * @returns Growth modifier configuration
 */
export function getIslandGrowthModifier(islandType: IslandType): IslandGrowthModifier {
  return ISLAND_GROWTH_MODIFIERS[islandType];
}

/**
 * Calculate effective growth speed for a zombie on an island
 *
 * Accounts for:
 * - Base island growth speed
 * - Zombie type bonuses
 * - Time-of-day modifiers
 *
 * @param islandType - Current island
 * @param zombieType - Type of zombie being grown
 * @param isNightTime - Whether it's currently night (optional)
 * @returns Final growth speed multiplier
 */
export function calculateGrowthSpeed(
  islandType: IslandType,
  zombieType: ZombieType,
  isNightTime?: boolean
): number {
  const modifier = ISLAND_GROWTH_MODIFIERS[islandType];
  let finalMultiplier = modifier.growthSpeedMultiplier;

  // Apply zombie type bonus
  if (modifier.zombieTypeBonuses && modifier.zombieTypeBonuses[zombieType]) {
    finalMultiplier *= modifier.zombieTypeBonuses[zombieType]!;
  }

  // Apply time-of-day modifier if applicable
  if (modifier.timeModifiers && isNightTime !== undefined) {
    const timeMultiplier = isNightTime ? modifier.timeModifiers.night : modifier.timeModifiers.day;
    if (timeMultiplier !== undefined) {
      finalMultiplier *= timeMultiplier;
    }
  }

  return finalMultiplier;
}

/**
 * Calculate effective water efficiency for an island
 *
 * @param islandType - Current island
 * @returns Water efficiency multiplier (1.0 + bonus)
 */
export function calculateWaterEfficiency(islandType: IslandType): number {
  const modifier = ISLAND_GROWTH_MODIFIERS[islandType];
  return 1.0 + modifier.waterEfficiencyBonus;
}

/**
 * Calculate total mutation chance for an island
 *
 * @param islandType - Current island
 * @param baseMutationChance - Base mutation chance (e.g., 3% = 3)
 * @returns Final mutation chance percentage
 */
export function calculateMutationChance(islandType: IslandType, baseMutationChance: number): number {
  const modifier = ISLAND_GROWTH_MODIFIERS[islandType];
  return baseMutationChance + modifier.mutationChanceBonus;
}

/**
 * Check if a zombie type is common on an island
 *
 * @param islandType - Island to check
 * @param zombieType - Zombie type to check
 * @returns True if this zombie type is common on the island
 */
export function isZombieTypeCommon(islandType: IslandType, zombieType: ZombieType): boolean {
  const modifier = ISLAND_GROWTH_MODIFIERS[islandType];
  return modifier.commonZombieTypes?.includes(zombieType) ?? false;
}

/**
 * Get special traits available on an island
 *
 * @param islandType - Island to query
 * @returns Array of special trait names
 */
export function getIslandTraits(islandType: IslandType): ReadonlyArray<string> {
  const modifier = ISLAND_GROWTH_MODIFIERS[islandType];
  return modifier.specialTraits ?? [];
}

/**
 * Island Plot Counts
 *
 * Number of plots available on each island.
 * Per FINALIZATION_PLAN.md specifications.
 */
export const ISLAND_PLOT_COUNTS: Record<IslandType, number> = {
  [IslandType.GRAVEYARD_FARM]: 10, // Starter island
  [IslandType.BLOOD_SWAMP]: 15, // +50% capacity
  [IslandType.CURSED_FOREST]: 18,
  [IslandType.HAUNTED_MOUNTAINS]: 20,
  [IslandType.NECROPOLIS]: 25, // Endgame
};

/**
 * Get plot count for an island
 *
 * @param islandType - Island to query
 * @returns Number of plots available
 */
export function getIslandPlotCount(islandType: IslandType): number {
  return ISLAND_PLOT_COUNTS[islandType];
}

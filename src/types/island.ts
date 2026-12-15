/**
 * Island Type Definitions
 *
 * Defines types for the multi-island world system.
 * Islands are unlockable biomes that expand the player's farm and zombie-raising capabilities.
 */

import type { Position } from './global';
import type { ZombieType } from './farm';
import type { Resource } from './resources';

/**
 * Island Type
 *
 * Each island represents a distinct biome/region with unique zombies and resources.
 */
export enum IslandType {
  GRAVEYARD_FARM = 'graveyard_farm',
  BLOOD_SWAMP = 'blood_swamp',
  CURSED_FOREST = 'cursed_forest',
  FROZEN_WASTES = 'frozen_wastes',
  VOLCANIC_CRYPTS = 'volcanic_crypts',
  NECROPOLIS = 'necropolis',
}

/**
 * Island State
 *
 * Current state of a single island.
 */
export interface IslandState {
  /** Island type/ID */
  readonly id: IslandType;

  /** Is this island unlocked? */
  readonly unlocked: boolean;

  /** Has the player visited this island? */
  readonly discovered: boolean;

  /** Number of times visited */
  readonly visitCount: number;

  /** Total zombies raised on this island */
  readonly zombiesRaised: number;

  /** Discovered locations/secrets on this island */
  readonly discoveries: ReadonlyArray<string>;

  /** When was this island unlocked (timestamp) */
  readonly unlockedAt: number | null;

  /** Last visit timestamp */
  readonly lastVisit: number | null;
}

/**
 * Island Theme Configuration
 *
 * Visual and audio theme settings for an island.
 */
export interface IslandThemeConfig {
  /** Background color for Phaser scene */
  readonly backgroundColor: string;

  /** Fog/overlay color */
  readonly fogColor: string;

  /** Ambient sound key */
  readonly ambientSound: string;

  /** Music track key */
  readonly musicTrack: string;

  /** Phaser tileset key */
  readonly tileset: string;
}

/**
 * Island Environmental Effects
 *
 * Gameplay modifiers and bonuses specific to each island.
 */
export interface IslandEnvironmentalEffects {
  /** Growth speed modifier (1.0 = normal, 1.2 = +20%, 0.9 = -10%) */
  readonly growthSpeedModifier: number;

  /** Growth speed modifier during night (overrides base if set) */
  readonly nightGrowthSpeedModifier?: number;

  /** Growth speed modifier during day (overrides base if set) */
  readonly dayGrowthSpeedModifier?: number;

  /** Decay rate modifier (1.0 = normal, 0.8 = -20% decay) */
  readonly decayRateModifier: number;

  /** Water efficiency bonus (1.2 = +20% efficiency, less water needed) */
  readonly waterEfficiency: number;

  /** Fertilizer efficiency bonus */
  readonly fertilizerEfficiency: number;

  /** Preferred weather types for this biome */
  readonly weatherBias: ReadonlyArray<string>;

  /** Special resource bonuses (resource: multiplier) */
  readonly resourceBonuses?: Readonly<Record<string, number>>;

  /** Happiness modifier for zombies on this island */
  readonly happinessModifier: number;
}

/**
 * Island Configuration
 *
 * Static configuration defining island properties and unlock requirements.
 */
export interface IslandConfig {
  /** Island type/ID */
  readonly id: IslandType;

  /** Display name */
  readonly name: string;

  /** Description text */
  readonly description: string;

  /** Theme/biome (for visual styling) */
  readonly theme: IslandTheme;

  /** Theme configuration (colors, sounds, tilesets) */
  readonly themeConfig: IslandThemeConfig;

  /** Environmental effects and gameplay modifiers */
  readonly effects: IslandEnvironmentalEffects;

  /** Unlock requirements (null = always unlocked) */
  readonly unlockRequirements: IslandUnlockRequirements | null;

  /** Cost to unlock the island */
  readonly unlockCost: IslandCost | null;

  /** Cost to travel to the island (once unlocked) */
  readonly travelCost: IslandCost | null;

  /** Zombie types available on this island */
  readonly availableZombieTypes: ReadonlyArray<ZombieType>;

  /** Resource types available on this island */
  readonly availableResources: ReadonlyArray<Resource>;

  /** Number of plots available */
  readonly plotCount: number;

  /** Raid difficulty (if applicable) */
  readonly raidDifficulty: 'easy' | 'medium' | 'hard' | 'extreme' | null;

  /** Position on world map */
  readonly mapPosition: Position;

  /** Lore/story text */
  readonly lore?: string;
}

/**
 * Island Theme
 *
 * Visual theme/biome of the island.
 */
export enum IslandTheme {
  GRAVEYARD = 'graveyard',
  SWAMP = 'swamp',
  FOREST = 'forest',
  FROZEN = 'frozen',
  VOLCANIC = 'volcanic',
  NECROPOLIS = 'necropolis',
}

/**
 * Island Unlock Requirements
 *
 * Prerequisites to unlock an island.
 */
export interface IslandUnlockRequirements {
  /** Total zombies raised across all islands */
  readonly zombiesRaised?: number;

  /** Total raids completed */
  readonly raidsCompleted?: number;

  /** Minimum player level */
  readonly playerLevel?: number;

  /** Required buildings (must have built at least one) */
  readonly buildings?: ReadonlyArray<string>;

  /** Required zombie types (must have raised at least one) */
  readonly zombieTypes?: ReadonlyArray<ZombieType>;

  /** Required unlocked islands */
  readonly unlockedIslands?: ReadonlyArray<IslandType>;
}

/**
 * Island Cost
 *
 * Resource cost to unlock or travel to an island.
 */
export interface IslandCost {
  /** Dark Coins cost */
  readonly darkCoins?: number;

  /** Soul Essence cost */
  readonly soulEssence?: number;
}

/**
 * World State (Island Context)
 *
 * Overall state of the multi-island world.
 */
export interface IslandWorldState {
  /** All island states */
  readonly islands: Record<IslandType, IslandState>;

  /** Currently active island */
  readonly currentIsland: IslandType;

  /** List of unlocked islands */
  readonly unlockedIslands: ReadonlyArray<IslandType>;

  /** Total islands discovered */
  readonly totalDiscovered: number;
}

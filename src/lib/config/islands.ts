/**
 * Island Configuration
 *
 * Static configuration for all islands in the game.
 * Defines unlock requirements, costs, available zombies, resources, and environmental effects.
 */

import { IslandType, IslandConfig, IslandTheme, IslandState } from '../../types/island';
import { ZombieType } from '../../types/farm';
import { Resource as Resource } from '../../types/resources';
import { Weather } from '../../types/global';

/**
 * Island Configuration Database
 *
 * Complete configuration for all 6 islands with environmental effects.
 */
export const ISLAND_CONFIG: Record<IslandType, IslandConfig> = {
  [IslandType.GRAVEYARD_FARM]: {
    id: IslandType.GRAVEYARD_FARM,
    name: 'Graveyard Farm',
    description:
      'Your humble beginnings. A small graveyard farm where you first learned the dark arts of necromancy.',
    theme: IslandTheme.GRAVEYARD,
    themeConfig: {
      backgroundColor: '#1a1a1a',
      fogColor: '#888888',
      ambientSound: 'wind_howl',
      musicTrack: 'graveyard_theme',
      tileset: 'graveyard_tiles',
    },
    effects: {
      growthSpeedModifier: 1.0, // Normal growth
      decayRateModifier: 1.0, // Normal decay
      waterEfficiency: 1.0, // Normal water usage
      fertilizerEfficiency: 1.0, // Normal fertilizer
      weatherBias: [Weather.CLEAR, Weather.FOG],
      happinessModifier: 1.0, // Neutral happiness
    },
    unlockRequirements: null, // Always unlocked
    unlockCost: null, // Free
    travelCost: null, // Free travel
    availableZombieTypes: [ZombieType.SHAMBLER, ZombieType.RUNNER],
    availableResources: [Resource.BONES, Resource.ROTTEN_WOOD, Resource.CORPSE_DUST],
    plotCount: 10,
    raidDifficulty: null,
    mapPosition: { x: 300, y: 400 },
    lore: 'The old graveyard where it all began. Simple tombstones and shallow graves, perfect for a novice necromancer.',
  },

  [IslandType.BLOOD_SWAMP]: {
    id: IslandType.BLOOD_SWAMP,
    name: 'Blood Swamp',
    description:
      'A putrid swamp where blood pools instead of water. Tank zombies and rare resources await. Water is plentiful here.',
    theme: IslandTheme.SWAMP,
    themeConfig: {
      backgroundColor: '#1a0a0a',
      fogColor: '#4d1a1a',
      ambientSound: 'swamp_ambient',
      musicTrack: 'swamp_theme',
      tileset: 'swamp_tiles',
    },
    effects: {
      growthSpeedModifier: 1.0, // Normal growth
      decayRateModifier: 0.9, // -10% decay (humid environment preserves zombies)
      waterEfficiency: 1.2, // +20% water efficiency (abundant blood water)
      fertilizerEfficiency: 1.1, // +10% fertilizer efficiency (rich soil)
      weatherBias: [Weather.BLOOD_RAIN, Weather.FOG],
      resourceBonuses: {
        [Resource.BLOOD_WATER]: 1.5, // 50% more blood water
        [Resource.ROTTEN_MEAT]: 1.3, // 30% more rotten meat
      },
      happinessModifier: 0.95, // -5% happiness (unpleasant environment)
    },
    unlockRequirements: {
      zombiesRaised: 5,
    },
    unlockCost: {
      darkCoins: 100,
    },
    travelCost: {
      darkCoins: 50,
    },
    availableZombieTypes: [
      ZombieType.SHAMBLER,
      ZombieType.RUNNER,
      ZombieType.BRUTE,
      ZombieType.GHOUL,
      ZombieType.SPITTER,
    ],
    availableResources: [
      Resource.BONES,
      Resource.CORPSE_DUST,
      Resource.BLOOD_WATER,
      Resource.ROTTEN_MEAT,
      Resource.TAR,
    ],
    plotCount: 15,
    raidDifficulty: 'easy',
    mapPosition: { x: 500, y: 500 },
    lore: 'A fetid swamp where the stench of decay is overwhelming. Blood bubbles up from underground springs, perfect for raising the toughest zombies.',
  },

  [IslandType.CURSED_FOREST]: {
    id: IslandType.CURSED_FOREST,
    name: 'Cursed Forest',
    description:
      'A dark woodland cursed by ancient magic. Twisted trees hide rare zombie types. Grows faster at night under cursed moonlight.',
    theme: IslandTheme.FOREST,
    themeConfig: {
      backgroundColor: '#0d1a0d',
      fogColor: '#2a4d2a',
      ambientSound: 'forest_ambient',
      musicTrack: 'forest_theme',
      tileset: 'forest_tiles',
    },
    effects: {
      growthSpeedModifier: 1.05, // +5% base growth
      nightGrowthSpeedModifier: 1.15, // +15% growth at night (cursed moonlight)
      dayGrowthSpeedModifier: 1.0, // Normal growth during day
      decayRateModifier: 1.05, // +5% decay (hostile environment)
      waterEfficiency: 0.95, // -5% water efficiency (trees absorb water)
      fertilizerEfficiency: 1.15, // +15% fertilizer efficiency (rich forest soil)
      weatherBias: [Weather.FOG, Weather.CLEAR],
      resourceBonuses: {
        [Resource.ROTTEN_WOOD]: 1.5, // 50% more rotten wood
        [Resource.GRAVE_DIRT]: 1.3, // 30% more grave dirt
      },
      happinessModifier: 1.0, // Neutral
    },
    unlockRequirements: {
      zombiesRaised: 8,
      playerLevel: 5,
    },
    unlockCost: {
      darkCoins: 300,
    },
    travelCost: {
      darkCoins: 75,
    },
    availableZombieTypes: [
      ZombieType.SHAMBLER,
      ZombieType.RUNNER,
      ZombieType.BRUTE,
      ZombieType.SPITTER,
      ZombieType.SHADOW,
    ],
    availableResources: [
      Resource.BONES,
      Resource.ROTTEN_WOOD,
      Resource.CORPSE_DUST,
      Resource.GRAVE_DIRT,
      Resource.SOUL_FRAGMENTS,
    ],
    plotCount: 18,
    raidDifficulty: 'medium',
    mapPosition: { x: 600, y: 300 },
    lore: 'Once a sacred grove, now corrupted by dark energies. The trees themselves seem to whisper secrets of death, and zombies raised here grow stronger under the cursed moon.',
  },

  [IslandType.FROZEN_WASTES]: {
    id: IslandType.FROZEN_WASTES,
    name: 'Frozen Wastes',
    description:
      'An icy tundra where eternal winter reigns. Slow growth but ice zombies are incredibly durable.',
    theme: IslandTheme.FROZEN,
    themeConfig: {
      backgroundColor: '#0a0a1a',
      fogColor: '#a0c8e0',
      ambientSound: 'ice_wind',
      musicTrack: 'frozen_theme',
      tileset: 'frozen_tiles',
    },
    effects: {
      growthSpeedModifier: 0.9, // -10% growth (cold slows growth)
      decayRateModifier: 0.7, // -30% decay (cold preserves zombies excellently)
      waterEfficiency: 0.9, // -10% water efficiency (ice/snow water less effective)
      fertilizerEfficiency: 0.85, // -15% fertilizer (frozen soil)
      weatherBias: [Weather.BLOOD_SNOW, Weather.CLEAR],
      resourceBonuses: {
        [Resource.BONES]: 1.2, // 20% more bones (preserved corpses)
        [Resource.ICE_ESSENCE]: 2.0, // 100% more ice essence (exclusive)
      },
      happinessModifier: 0.9, // -10% happiness (cold is unpleasant)
    },
    unlockRequirements: {
      zombiesRaised: 15,
      playerLevel: 10,
    },
    unlockCost: {
      darkCoins: 800,
    },
    travelCost: {
      darkCoins: 150,
    },
    availableZombieTypes: [
      ZombieType.SHAMBLER,
      ZombieType.RUNNER,
      ZombieType.BRUTE,
      ZombieType.GHOUL,
      ZombieType.FROST_WALKER, // Ice zombie
      ZombieType.ABOMINATION,
    ],
    availableResources: [
      Resource.BONES,
      Resource.CORPSE_DUST,
      Resource.ICE_ESSENCE,
      Resource.IRON_SCRAPS,
      Resource.SOUL_FRAGMENTS,
    ],
    plotCount: 20,
    raidDifficulty: 'hard',
    mapPosition: { x: 450, y: 150 },
    lore: 'An eternal winter grips this frozen wasteland. The cold preserves corpses perfectly, and zombies raised here are remarkably durable. Ice zombies are native to these lands.',
  },

  [IslandType.VOLCANIC_CRYPTS]: {
    id: IslandType.VOLCANIC_CRYPTS,
    name: 'Volcanic Crypts',
    description:
      'Ancient crypts built into volcanic mountains. Extreme heat accelerates growth. Fire zombies are born from the flames.',
    theme: IslandTheme.VOLCANIC,
    themeConfig: {
      backgroundColor: '#1a0a00',
      fogColor: '#ff4d00',
      ambientSound: 'volcano_ambient',
      musicTrack: 'volcanic_theme',
      tileset: 'volcanic_tiles',
    },
    effects: {
      growthSpeedModifier: 1.3, // +30% growth (extreme heat accelerates)
      decayRateModifier: 1.3, // +30% decay (heat accelerates decay)
      waterEfficiency: 0.8, // -20% water efficiency (evaporation)
      fertilizerEfficiency: 1.2, // +20% fertilizer (volcanic soil)
      weatherBias: [Weather.CLEAR, Weather.BLOOD_RAIN],
      resourceBonuses: {
        [Resource.FIRE_ESSENCE]: 2.0, // 100% more fire essence (exclusive)
        [Resource.OBSIDIAN]: 1.8, // 80% more obsidian
        [Resource.SOUL_FRAGMENTS]: 1.3, // 30% more soul fragments
      },
      happinessModifier: 0.85, // -15% happiness (extreme heat is harsh)
    },
    unlockRequirements: {
      zombiesRaised: 20,
      playerLevel: 15,
    },
    unlockCost: {
      darkCoins: 1500,
    },
    travelCost: {
      darkCoins: 200,
    },
    availableZombieTypes: [
      ZombieType.SHAMBLER,
      ZombieType.RUNNER,
      ZombieType.BRUTE,
      ZombieType.GHOUL,
      ZombieType.INFERNAL, // Fire zombie
      ZombieType.ABOMINATION,
      ZombieType.LICH,
    ],
    availableResources: [
      Resource.BONES,
      Resource.CORPSE_DUST,
      Resource.FIRE_ESSENCE,
      Resource.OBSIDIAN,
      Resource.SOUL_FRAGMENTS,
      Resource.TAR,
    ],
    plotCount: 25,
    raidDifficulty: 'hard',
    mapPosition: { x: 750, y: 250 },
    lore: 'Ancient crypts built into the heart of active volcanoes. The extreme heat accelerates zombie growth dramatically, but also increases decay. Fire zombies are born from the volcanic flames.',
  },

  [IslandType.NECROPOLIS]: {
    id: IslandType.NECROPOLIS,
    name: 'Necropolis',
    description:
      'The legendary city of the dead. All zombie types and the toughest raids await the master necromancer. All bonuses combined.',
    theme: IslandTheme.NECROPOLIS,
    themeConfig: {
      backgroundColor: '#0a0a0a',
      fogColor: '#1a1a2a',
      ambientSound: 'necropolis_ambient',
      musicTrack: 'necropolis_theme',
      tileset: 'necropolis_tiles',
    },
    effects: {
      growthSpeedModifier: 1.15, // +15% growth (optimized necromancy)
      decayRateModifier: 0.85, // -15% decay (master preservation)
      waterEfficiency: 1.15, // +15% water efficiency
      fertilizerEfficiency: 1.2, // +20% fertilizer efficiency
      weatherBias: [Weather.CLEAR, Weather.FOG, Weather.BLOOD_RAIN],
      resourceBonuses: {
        [Resource.SOUL_FRAGMENTS]: 2.0, // 100% more soul fragments
        [Resource.DARK_ESSENCE]: 2.5, // 150% more dark essence (exclusive)
      },
      happinessModifier: 1.1, // +10% happiness (zombies feel at home)
    },
    unlockRequirements: {
      raidsCompleted: 10,
      zombiesRaised: 50,
      playerLevel: 25,
    },
    unlockCost: {
      darkCoins: 5000,
    },
    travelCost: {
      darkCoins: 500,
    },
    availableZombieTypes: Object.values(ZombieType), // All zombie types
    availableResources: Object.values(Resource), // All resource types
    plotCount: 50,
    raidDifficulty: 'extreme',
    mapPosition: { x: 900, y: 400 },
    lore: 'A vast city entirely populated by the undead. Here, the most powerful necromancers conduct their darkest experiments. All the benefits of necromancy are maximized in this ultimate sanctuary.',
  },
};

/**
 * Create initial island state
 *
 * Generates default island state with Graveyard Farm unlocked.
 */
export function createInitialIslandStates(): Record<IslandType, IslandState> {
  const islands: Partial<Record<IslandType, IslandState>> = {};

  for (const islandType of Object.values(IslandType)) {
    const isGraveyardFarm = islandType === IslandType.GRAVEYARD_FARM;

    islands[islandType] = {
      id: islandType,
      unlocked: isGraveyardFarm,
      discovered: isGraveyardFarm,
      visitCount: isGraveyardFarm ? 1 : 0,
      zombiesRaised: 0,
      discoveries: [],
      unlockedAt: isGraveyardFarm ? Date.now() : null,
      lastVisit: isGraveyardFarm ? Date.now() : null,
    };
  }

  return islands as Record<IslandType, IslandState>;
}

/**
 * Get island unlock order
 *
 * Returns islands in recommended unlock order.
 */
export function getIslandUnlockOrder(): IslandType[] {
  return [
    IslandType.GRAVEYARD_FARM,
    IslandType.BLOOD_SWAMP,
    IslandType.CURSED_FOREST,
    IslandType.FROZEN_WASTES,
    IslandType.VOLCANIC_CRYPTS,
    IslandType.NECROPOLIS,
  ];
}

/**
 * Get island by theme
 */
export function getIslandByTheme(theme: IslandTheme): IslandConfig | undefined {
  return Object.values(ISLAND_CONFIG).find((config) => config.theme === theme);
}

/**
 * Get all unlocked island configs
 */
export function getUnlockedIslandConfigs(unlockedIslands: readonly IslandType[]): IslandConfig[] {
  return unlockedIslands.map((id) => ISLAND_CONFIG[id]);
}

/**
 * Get environmental effects for current island
 *
 * Helper to get the active environmental effects based on current island.
 */
export function getCurrentIslandEffects(currentIsland: IslandType) {
  return ISLAND_CONFIG[currentIsland].effects;
}

/**
 * Calculate effective growth speed
 *
 * Takes into account island effects and time of day.
 */
export function calculateEffectiveGrowthSpeed(
  currentIsland: IslandType,
  isDaytime: boolean
): number {
  const effects = ISLAND_CONFIG[currentIsland].effects;

  // Check for time-specific modifiers
  if (!isDaytime && effects.nightGrowthSpeedModifier !== undefined) {
    return effects.nightGrowthSpeedModifier;
  }
  if (isDaytime && effects.dayGrowthSpeedModifier !== undefined) {
    return effects.dayGrowthSpeedModifier;
  }

  // Return base modifier
  return effects.growthSpeedModifier;
}

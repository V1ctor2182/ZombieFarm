/**
 * Weather System Service
 *
 * Implements weather mechanics per DOMAIN-FARM.md:
 * - 5 weather types: Clear, Blood Rain, Bright Sunlight, Fog, Bone Storm
 * - Weather effects on growth, happiness, decay, mutations
 * - Smooth 2-minute weather transitions
 * - RNG-based weather generation with probabilities
 * - Weather state persistence
 *
 * Integration points:
 * - growth.ts: Apply weather modifiers to growth speed
 * - happiness.ts: Apply weather effects to happiness
 * - decay.ts: Apply weather effects to decay rate (Bright Sunlight)
 * - planting.ts: Block actions during Bone Storm
 * - offlineProgress.ts: Apply weather during offline time
 */

import { SeededRandom } from '../../../lib/utils/math';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/**
 * Weather Type Enum
 *
 * The five weather types in the game.
 */
export enum WeatherType {
  CLEAR = 'clear',
  BLOOD_RAIN = 'blood_rain',
  BRIGHT_SUNLIGHT = 'bright_sunlight',
  FOG = 'fog',
  BONE_STORM = 'bone_storm',
}

/**
 * Weather State
 *
 * Complete state of the weather system.
 */
export interface WeatherState {
  /** Current weather type */
  currentWeather: WeatherType;

  /** Time remaining in current weather (ms) */
  durationRemaining: number;

  /** Next weather type (forecast) */
  nextWeather: WeatherType;

  /** Whether currently transitioning */
  isTransitioning: boolean;

  /** Transition progress (0-100%) */
  transitionProgress: number;

  /** Last update timestamp */
  lastUpdateTime: number;
}

/**
 * Weather Effects
 *
 * Gameplay effects of current weather.
 */
export interface WeatherEffects {
  /** Growth speed multiplier (1.0 = normal) */
  growthSpeedMultiplier: number;

  /** Auto-waters all plots (Blood Rain) */
  autoWatersPlots: boolean;

  /** Prevents farming actions (Bone Storm) */
  preventsFarmingActions: boolean;

  /** Mutation chance bonus (%) */
  mutationChanceBonus: number;

  /** Decay rate modifier (%) */
  decayRateModifier: number;

  /** Happiness modifier (%) */
  happinessModifier: number;

  /** Zombies seek shelter (Bone Storm) */
  zombiesSeekShelter: boolean;
}

// ============================================================================
// WEATHER CONSTANTS
// ============================================================================

/** Transition duration (2 minutes) */
const TRANSITION_DURATION_MS = 2 * 60 * 1000;

/** Weather duration ranges (min-max in ms) */
const WEATHER_DURATIONS: Record<WeatherType, { min: number; max: number }> = {
  [WeatherType.CLEAR]: {
    min: 20 * 60 * 1000, // 20 minutes
    max: 40 * 60 * 1000, // 40 minutes
  },
  [WeatherType.BLOOD_RAIN]: {
    min: 10 * 60 * 1000, // 10 minutes
    max: 20 * 60 * 1000, // 20 minutes
  },
  [WeatherType.BRIGHT_SUNLIGHT]: {
    min: 15 * 60 * 1000, // 15 minutes
    max: 30 * 60 * 1000, // 30 minutes
  },
  [WeatherType.FOG]: {
    min: 20 * 60 * 1000, // 20 minutes
    max: 40 * 60 * 1000, // 40 minutes
  },
  [WeatherType.BONE_STORM]: {
    min: 5 * 60 * 1000, // 5 minutes (rare and short)
    max: 10 * 60 * 1000, // 10 minutes
  },
};

/** Weather probabilities (must sum to 100) */
const WEATHER_PROBABILITIES: Record<WeatherType, number> = {
  [WeatherType.CLEAR]: 40, // 40%
  [WeatherType.BLOOD_RAIN]: 20, // 20%
  [WeatherType.BRIGHT_SUNLIGHT]: 15, // 15%
  [WeatherType.FOG]: 15, // 15%
  [WeatherType.BONE_STORM]: 10, // 10% (rare)
};

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * Initialize Weather State
 *
 * Creates initial weather state (starts with Clear).
 *
 * @returns Initial weather state
 */
export function initializeWeatherState(): WeatherState {
  const duration = generateWeatherDuration(WeatherType.CLEAR);

  return {
    currentWeather: WeatherType.CLEAR,
    durationRemaining: duration,
    nextWeather: generateNextWeather(),
    isTransitioning: false,
    transitionProgress: 0,
    lastUpdateTime: Date.now(),
  };
}

// ============================================================================
// WEATHER PROGRESSION
// ============================================================================

/**
 * Update Weather State
 *
 * Advances weather by delta and handles transitions.
 *
 * @param weatherState - Current weather state
 * @param deltaMs - Time elapsed in milliseconds
 * @returns Updated weather state
 */
export function updateWeather(
  weatherState: WeatherState,
  deltaMs: number,
): WeatherState {
  // No change if zero time
  if (deltaMs === 0) {
    return weatherState;
  }

  // If transitioning, update transition progress
  if (weatherState.isTransitioning) {
    const newProgress =
      weatherState.transitionProgress + (deltaMs / TRANSITION_DURATION_MS) * 100;

    // Transition complete
    if (newProgress >= 100) {
      return {
        currentWeather: weatherState.nextWeather,
        durationRemaining: generateWeatherDuration(weatherState.nextWeather),
        nextWeather: generateNextWeather(),
        isTransitioning: false,
        transitionProgress: 0,
        lastUpdateTime: Date.now(),
      };
    }

    // Still transitioning
    return {
      ...weatherState,
      transitionProgress: Math.min(newProgress, 100),
      lastUpdateTime: Date.now(),
    };
  }

  // Normal weather progression
  const newDuration = weatherState.durationRemaining - deltaMs;

  // Duration expired, start transition
  if (newDuration <= 0) {
    return {
      ...weatherState,
      durationRemaining: 0,
      isTransitioning: true,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };
  }

  // Continue current weather
  return {
    ...weatherState,
    durationRemaining: newDuration,
    lastUpdateTime: Date.now(),
  };
}

// ============================================================================
// WEATHER GENERATION
// ============================================================================

/**
 * Generate Next Weather
 *
 * Uses weighted RNG to select next weather type based on probabilities.
 *
 * @returns Next weather type
 */
export function generateNextWeather(): WeatherType {
  const roll = Math.random() * 100;
  let cumulative = 0;

  for (const [weatherType, probability] of Object.entries(WEATHER_PROBABILITIES)) {
    cumulative += probability;
    if (roll < cumulative) {
      return weatherType as WeatherType;
    }
  }

  // Fallback to Clear (should never reach here)
  return WeatherType.CLEAR;
}

/**
 * Generate Weather Duration
 *
 * Generates random duration within weather type's range.
 *
 * @param weatherType - Weather type
 * @returns Duration in milliseconds
 */
function generateWeatherDuration(weatherType: WeatherType): number {
  const { min, max } = WEATHER_DURATIONS[weatherType];
  return min + Math.random() * (max - min);
}

// ============================================================================
// WEATHER GETTERS
// ============================================================================

/**
 * Get Current Weather
 *
 * Returns the current weather type.
 *
 * @param weatherState - Weather state
 * @returns Current weather type
 */
export function getCurrentWeather(weatherState: WeatherState): WeatherType {
  return weatherState.currentWeather;
}

/**
 * Get Weather Effects
 *
 * Returns gameplay effects of current weather.
 *
 * @param weatherState - Weather state
 * @returns Weather effects
 */
export function getWeatherEffects(weatherState: WeatherState): WeatherEffects {
  const weather = weatherState.currentWeather;

  switch (weather) {
    case WeatherType.CLEAR:
      return {
        growthSpeedMultiplier: 1.0,
        autoWatersPlots: false,
        preventsFarmingActions: false,
        mutationChanceBonus: 0,
        decayRateModifier: 0,
        happinessModifier: 0,
        zombiesSeekShelter: false,
      };

    case WeatherType.BLOOD_RAIN:
      return {
        growthSpeedMultiplier: 1.25, // +25% faster growth
        autoWatersPlots: true,
        preventsFarmingActions: false,
        mutationChanceBonus: 0,
        decayRateModifier: 0,
        happinessModifier: 5, // +5% happiness
        zombiesSeekShelter: false,
      };

    case WeatherType.BRIGHT_SUNLIGHT:
      return {
        growthSpeedMultiplier: 0.9, // -10% slower growth
        autoWatersPlots: false,
        preventsFarmingActions: false,
        mutationChanceBonus: 0,
        decayRateModifier: 0.5, // +0.5% decay rate
        happinessModifier: -5, // -5% happiness
        zombiesSeekShelter: false,
      };

    case WeatherType.FOG:
      return {
        growthSpeedMultiplier: 1.0, // Normal
        autoWatersPlots: false,
        preventsFarmingActions: false,
        mutationChanceBonus: 5, // +5% mutation chance
        decayRateModifier: 0,
        happinessModifier: 0,
        zombiesSeekShelter: false,
      };

    case WeatherType.BONE_STORM:
      return {
        growthSpeedMultiplier: 1.0, // Normal (can't farm anyway)
        autoWatersPlots: false,
        preventsFarmingActions: true, // Blocks planting/watering/harvesting
        mutationChanceBonus: 0,
        decayRateModifier: 0,
        happinessModifier: -10, // -10% happiness (frightened)
        zombiesSeekShelter: true,
      };

    default:
      return {
        growthSpeedMultiplier: 1.0,
        autoWatersPlots: false,
        preventsFarmingActions: false,
        mutationChanceBonus: 0,
        decayRateModifier: 0,
        happinessModifier: 0,
        zombiesSeekShelter: false,
      };
  }
}

// ============================================================================
// WEATHER MODIFIERS
// ============================================================================

/**
 * Apply Weather to Growth Time
 *
 * Applies weather modifier to base growth time.
 *
 * @param baseGrowthTimeMs - Base growth time
 * @param weatherState - Current weather state
 * @returns Modified growth time
 */
export function applyWeatherToGrowth(
  baseGrowthTimeMs: number,
  weatherState: WeatherState,
): number {
  const effects = getWeatherEffects(weatherState);
  return baseGrowthTimeMs / effects.growthSpeedMultiplier;
}

/**
 * Apply Weather to Happiness
 *
 * Applies weather modifier to base happiness.
 *
 * @param baseHappiness - Base happiness (0-100)
 * @param weatherState - Current weather state
 * @returns Modified happiness
 */
export function applyWeatherToHappiness(
  baseHappiness: number,
  weatherState: WeatherState,
): number {
  const effects = getWeatherEffects(weatherState);

  if (effects.happinessModifier === 0) {
    return baseHappiness;
  }

  // Apply absolute modifier (not percentage)
  // +5 means add 5 points, -10 means subtract 10 points
  const modified = baseHappiness + effects.happinessModifier;

  // Clamp to 0-100
  return Math.max(0, Math.min(100, Math.round(modified)));
}

/**
 * Apply Weather to Decay Rate
 *
 * Applies weather modifier to decay rate.
 *
 * @param baseDecayRate - Base decay rate (%)
 * @param weatherState - Current weather state
 * @returns Modified decay rate
 */
export function applyWeatherToDecayRate(
  baseDecayRate: number,
  weatherState: WeatherState,
): number {
  const effects = getWeatherEffects(weatherState);
  return baseDecayRate + effects.decayRateModifier;
}

/**
 * Get Mutation Chance Bonus
 *
 * Returns mutation chance bonus from weather.
 *
 * @param weatherState - Weather state
 * @returns Mutation chance bonus (%)
 */
export function getMutationChanceBonus(weatherState: WeatherState): number {
  const effects = getWeatherEffects(weatherState);
  return effects.mutationChanceBonus;
}

// ============================================================================
// WEATHER FORECAST
// ============================================================================

/**
 * Get Weather Forecast
 *
 * Returns array of next N weather events.
 * Uses deterministic RNG based on current state for consistency.
 *
 * @param weatherState - Current weather state
 * @param count - Number of future weather events
 * @returns Array of future weather types
 */
export function getWeatherForecast(
  weatherState: WeatherState,
  count: number,
): WeatherType[] {
  const forecast: WeatherType[] = [];

  // Start with next weather
  forecast.push(weatherState.nextWeather);

  // Generate additional forecasts using seeded RNG for determinism
  // Use lastUpdateTime as seed for consistency
  const rng = new SeededRandom(weatherState.lastUpdateTime);

  for (let i = 1; i < count; i++) {
    // Simple deterministic generation based on seed
    const roll = rng.next() * 100;
    let cumulative = 0;

    let nextWeather = WeatherType.CLEAR;
    for (const [weatherType, probability] of Object.entries(WEATHER_PROBABILITIES)) {
      cumulative += probability;
      if (roll < cumulative) {
        nextWeather = weatherType as WeatherType;
        break;
      }
    }

    forecast.push(nextWeather);
  }

  return forecast;
}

// ============================================================================
// INTEGRATION HELPERS
// ============================================================================

/**
 * Can Perform Farming Action
 *
 * Checks if farming actions are allowed in current weather.
 *
 * @param weatherState - Weather state
 * @returns True if farming allowed
 */
export function canPerformFarmingAction(weatherState: WeatherState): boolean {
  const effects = getWeatherEffects(weatherState);
  return !effects.preventsFarmingActions;
}

/**
 * Should Auto-Water Plots
 *
 * Checks if weather auto-waters plots (Blood Rain).
 *
 * @param weatherState - Weather state
 * @returns True if auto-watering active
 */
export function shouldAutoWaterPlots(weatherState: WeatherState): boolean {
  const effects = getWeatherEffects(weatherState);
  return effects.autoWatersPlots;
}

/**
 * Should Zombies Seek Shelter
 *
 * Checks if zombies should seek shelter (Bone Storm).
 *
 * @param weatherState - Weather state
 * @returns True if zombies should seek shelter
 */
export function shouldZombiesSeekShelter(weatherState: WeatherState): boolean {
  const effects = getWeatherEffects(weatherState);
  return effects.zombiesSeekShelter;
}

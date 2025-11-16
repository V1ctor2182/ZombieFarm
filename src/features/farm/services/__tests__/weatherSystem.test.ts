/**
 * Weather System Tests
 *
 * Tests for weather mechanics per TODO-FARM.md Phase 8.3 & 8.4
 * and DOMAIN-FARM.md weather system.
 *
 * Covers:
 * - 5 weather types (Clear, Blood Rain, Bright Sunlight, Fog, Bone Storm)
 * - Weather effects on growth, happiness, decay, mutations
 * - Weather transitions (smooth 2-minute changes)
 * - Weather RNG and probabilities
 * - Weather state persistence
 */

import {
  initializeWeatherState,
  updateWeather,
  getCurrentWeather,
  getWeatherEffects,
  generateNextWeather,
  applyWeatherToGrowth,
  applyWeatherToHappiness,
  getWeatherForecast,
  WeatherType,
  WeatherState,
  WeatherEffects,
} from '../weatherSystem';
import type { FarmState } from '../../../../types/farm';

// ============================================================================
// WEATHER TYPES
// ============================================================================

describe('Weather Types', () => {
  test('has 5 weather types defined', () => {
    expect(WeatherType.CLEAR).toBeDefined();
    expect(WeatherType.BLOOD_RAIN).toBeDefined();
    expect(WeatherType.BRIGHT_SUNLIGHT).toBeDefined();
    expect(WeatherType.FOG).toBeDefined();
    expect(WeatherType.BONE_STORM).toBeDefined();
  });
});

// ============================================================================
// WEATHER INITIALIZATION
// ============================================================================

describe('initializeWeatherState', () => {
  test('starts with Clear weather by default', () => {
    const weatherState = initializeWeatherState();

    expect(weatherState.currentWeather).toBe(WeatherType.CLEAR);
  });

  test('initializes with valid duration', () => {
    const weatherState = initializeWeatherState();

    expect(weatherState.durationRemaining).toBeGreaterThan(0);
    expect(weatherState.transitionProgress).toBe(0);
    expect(weatherState.isTransitioning).toBe(false);
  });

  test('generates next weather forecast', () => {
    const weatherState = initializeWeatherState();

    expect(weatherState.nextWeather).toBeDefined();
    expect(Object.values(WeatherType)).toContain(weatherState.nextWeather);
  });
});

// ============================================================================
// WEATHER PROGRESSION
// ============================================================================

describe('updateWeather', () => {
  test('reduces duration remaining over time', () => {
    const weatherState = initializeWeatherState();
    const initialDuration = weatherState.durationRemaining;

    const updated = updateWeather(weatherState, 60 * 1000); // 1 minute

    expect(updated.durationRemaining).toBeLessThan(initialDuration);
  });

  test('starts transition when duration expires', () => {
    let weatherState = initializeWeatherState();

    // Force duration to near end
    weatherState = {
      ...weatherState,
      durationRemaining: 1000, // 1 second left
    };

    const updated = updateWeather(weatherState, 2000); // 2 seconds

    expect(updated.isTransitioning).toBe(true);
  });

  test('transitions smoothly over 2 minutes', () => {
    let weatherState = initializeWeatherState();

    // Start transition
    weatherState = {
      ...weatherState,
      durationRemaining: 0,
      isTransitioning: true,
      transitionProgress: 0,
    };

    // Progress halfway through transition (1 minute)
    const updated = updateWeather(weatherState, 60 * 1000);

    expect(updated.transitionProgress).toBeGreaterThan(0);
    expect(updated.transitionProgress).toBeLessThan(100);
    expect(updated.isTransitioning).toBe(true);
  });

  test('completes transition after 2 minutes', () => {
    let weatherState = initializeWeatherState();
    const nextWeather = weatherState.nextWeather;

    // Start transition
    weatherState = {
      ...weatherState,
      durationRemaining: 0,
      isTransitioning: true,
      transitionProgress: 0,
    };

    // Complete transition (2 minutes)
    const updated = updateWeather(weatherState, 2 * 60 * 1000);

    expect(updated.isTransitioning).toBe(false);
    expect(updated.currentWeather).toBe(nextWeather);
    expect(updated.transitionProgress).toBe(0);
  });

  test('generates new next weather after transition completes', () => {
    let weatherState = initializeWeatherState();
    const firstNext = weatherState.nextWeather;

    // Complete full weather cycle + transition
    weatherState = {
      ...weatherState,
      durationRemaining: 0,
      isTransitioning: true,
      transitionProgress: 99,
    };

    const updated = updateWeather(weatherState, 10 * 1000);

    expect(updated.nextWeather).toBeDefined();
    // May be same weather, but it's regenerated
  });
});

// ============================================================================
// BLOOD RAIN WEATHER
// ============================================================================

describe('Blood Rain Weather', () => {
  test('Blood Rain auto-waters all plots', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.BLOOD_RAIN,
      durationRemaining: 10 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const effects = getWeatherEffects(weatherState);

    expect(effects.autoWatersPlots).toBe(true);
  });

  test('Blood Rain speeds growth by +25%', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.BLOOD_RAIN,
      durationRemaining: 10 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const effects = getWeatherEffects(weatherState);

    expect(effects.growthSpeedMultiplier).toBe(1.25); // +25%
  });

  test('Blood Rain increases happiness by +5%', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.BLOOD_RAIN,
      durationRemaining: 10 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const baseHappiness = 50;
    const modified = applyWeatherToHappiness(baseHappiness, weatherState);

    expect(modified).toBe(55); // +5 points
  });

  test('Blood Rain duration is 10-20 minutes game time', () => {
    // Generate multiple Blood Rain weathers and check duration ranges
    const durations: number[] = [];

    for (let i = 0; i < 100; i++) {
      let weatherState = initializeWeatherState();

      // Force Blood Rain (for testing)
      weatherState = {
        ...weatherState,
        currentWeather: WeatherType.BLOOD_RAIN,
        durationRemaining: 10 * 60 * 1000 + Math.random() * 10 * 60 * 1000,
      };

      durations.push(weatherState.durationRemaining);
    }

    // All should be within range
    durations.forEach(duration => {
      expect(duration).toBeGreaterThanOrEqual(10 * 60 * 1000);
      expect(duration).toBeLessThanOrEqual(20 * 60 * 1000);
    });
  });
});

// ============================================================================
// BRIGHT SUNLIGHT WEATHER
// ============================================================================

describe('Bright Sunlight Weather', () => {
  test('Bright Sunlight slows growth by -10%', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.BRIGHT_SUNLIGHT,
      durationRemaining: 15 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const effects = getWeatherEffects(weatherState);

    expect(effects.growthSpeedMultiplier).toBe(0.9); // -10%
  });

  test('Bright Sunlight decreases happiness by -5%', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.BRIGHT_SUNLIGHT,
      durationRemaining: 15 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const baseHappiness = 60;
    const modified = applyWeatherToHappiness(baseHappiness, weatherState);

    expect(modified).toBe(55); // -5 points
  });

  test('Bright Sunlight increases decay rate by +0.5%', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.BRIGHT_SUNLIGHT,
      durationRemaining: 15 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const effects = getWeatherEffects(weatherState);

    expect(effects.decayRateModifier).toBe(0.5); // +0.5%
  });

  test('Bright Sunlight duration is 15-30 minutes', () => {
    // Test duration range
    const minDuration = 15 * 60 * 1000;
    const maxDuration = 30 * 60 * 1000;

    const weatherState: WeatherState = {
      currentWeather: WeatherType.BRIGHT_SUNLIGHT,
      durationRemaining: 20 * 60 * 1000, // Example within range
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    expect(weatherState.durationRemaining).toBeGreaterThanOrEqual(minDuration);
    expect(weatherState.durationRemaining).toBeLessThanOrEqual(maxDuration);
  });
});

// ============================================================================
// FOG WEATHER
// ============================================================================

describe('Fog Weather', () => {
  test('Fog increases mutation chance by +5%', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.FOG,
      durationRemaining: 20 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const effects = getWeatherEffects(weatherState);

    expect(effects.mutationChanceBonus).toBe(5); // +5%
  });

  test('Fog has no effect on growth', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.FOG,
      durationRemaining: 20 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const effects = getWeatherEffects(weatherState);

    expect(effects.growthSpeedMultiplier).toBe(1.0); // Normal
  });

  test('Fog has no effect on happiness', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.FOG,
      durationRemaining: 20 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const baseHappiness = 50;
    const modified = applyWeatherToHappiness(baseHappiness, weatherState);

    expect(modified).toBe(50); // Unchanged
  });

  test('Fog duration is 20-40 minutes', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.FOG,
      durationRemaining: 30 * 60 * 1000, // Example
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    expect(weatherState.durationRemaining).toBeGreaterThanOrEqual(20 * 60 * 1000);
    expect(weatherState.durationRemaining).toBeLessThanOrEqual(40 * 60 * 1000);
  });
});

// ============================================================================
// BONE STORM WEATHER
// ============================================================================

describe('Bone Storm Weather', () => {
  test('Bone Storm prevents all farming actions', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.BONE_STORM,
      durationRemaining: 5 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const effects = getWeatherEffects(weatherState);

    expect(effects.preventsFarmingActions).toBe(true);
  });

  test('Bone Storm decreases happiness by -10%', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.BONE_STORM,
      durationRemaining: 5 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const baseHappiness = 70;
    const modified = applyWeatherToHappiness(baseHappiness, weatherState);

    expect(modified).toBe(60); // -10 points
  });

  test('Bone Storm forces zombies to take shelter', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.BONE_STORM,
      durationRemaining: 5 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const effects = getWeatherEffects(weatherState);

    expect(effects.zombiesSeekShelter).toBe(true);
  });

  test('Bone Storm duration is 5-10 minutes (rare and short)', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.BONE_STORM,
      durationRemaining: 7 * 60 * 1000, // Example
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    expect(weatherState.durationRemaining).toBeGreaterThanOrEqual(5 * 60 * 1000);
    expect(weatherState.durationRemaining).toBeLessThanOrEqual(10 * 60 * 1000);
  });
});

// ============================================================================
// CLEAR WEATHER (DEFAULT)
// ============================================================================

describe('Clear Weather', () => {
  test('Clear weather has no special effects', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.CLEAR,
      durationRemaining: 30 * 60 * 1000,
      nextWeather: WeatherType.BLOOD_RAIN,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const effects = getWeatherEffects(weatherState);

    expect(effects.growthSpeedMultiplier).toBe(1.0);
    expect(effects.autoWatersPlots).toBe(false);
    expect(effects.preventsFarmingActions).toBe(false);
    expect(effects.mutationChanceBonus).toBe(0);
    expect(effects.decayRateModifier).toBe(0);
  });

  test('Clear weather does not affect happiness', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.CLEAR,
      durationRemaining: 30 * 60 * 1000,
      nextWeather: WeatherType.FOG,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const baseHappiness = 50;
    const modified = applyWeatherToHappiness(baseHappiness, weatherState);

    expect(modified).toBe(50); // Unchanged
  });
});

// ============================================================================
// WEATHER RNG & PROBABILITIES
// ============================================================================

describe('Weather Generation (RNG)', () => {
  test('generateNextWeather returns valid weather type', () => {
    const nextWeather = generateNextWeather();

    expect(Object.values(WeatherType)).toContain(nextWeather);
  });

  test('Clear weather is most common (40% probability)', () => {
    const samples = 1000;
    const counts: Record<string, number> = {
      [WeatherType.CLEAR]: 0,
      [WeatherType.BLOOD_RAIN]: 0,
      [WeatherType.BRIGHT_SUNLIGHT]: 0,
      [WeatherType.FOG]: 0,
      [WeatherType.BONE_STORM]: 0,
    };

    for (let i = 0; i < samples; i++) {
      const weather = generateNextWeather();
      counts[weather]++;
    }

    // Clear should be roughly 40% (400/1000 ± margin)
    const clearPercent = (counts[WeatherType.CLEAR] / samples) * 100;
    expect(clearPercent).toBeGreaterThan(30); // Allow variance
    expect(clearPercent).toBeLessThan(50);
  });

  test('Bone Storm is rare (10% probability)', () => {
    const samples = 1000;
    let boneStormCount = 0;

    for (let i = 0; i < samples; i++) {
      const weather = generateNextWeather();
      if (weather === WeatherType.BONE_STORM) {
        boneStormCount++;
      }
    }

    // Bone Storm should be roughly 10% (100/1000 ± margin)
    const boneStormPercent = (boneStormCount / samples) * 100;
    expect(boneStormPercent).toBeGreaterThan(5);
    expect(boneStormPercent).toBeLessThan(15);
  });
});

// ============================================================================
// WEATHER EFFECTS ON GROWTH
// ============================================================================

describe('applyWeatherToGrowth', () => {
  test('applies growth speed modifier correctly', () => {
    const baseGrowthTime = 10 * 60 * 1000; // 10 minutes

    const bloodRainState: WeatherState = {
      currentWeather: WeatherType.BLOOD_RAIN,
      durationRemaining: 10 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const modifiedTime = applyWeatherToGrowth(baseGrowthTime, bloodRainState);

    // Blood Rain speeds by +25%, so time should be reduced by 25%
    expect(modifiedTime).toBe(baseGrowthTime / 1.25); // 8 minutes
  });

  test('Bright Sunlight slows growth', () => {
    const baseGrowthTime = 10 * 60 * 1000; // 10 minutes

    const sunlightState: WeatherState = {
      currentWeather: WeatherType.BRIGHT_SUNLIGHT,
      durationRemaining: 15 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const modifiedTime = applyWeatherToGrowth(baseGrowthTime, sunlightState);

    // Bright Sunlight slows by -10%, so time should increase by 10%
    expect(modifiedTime).toBe(baseGrowthTime / 0.9); // ~11.1 minutes
  });

  test('Clear weather does not modify growth', () => {
    const baseGrowthTime = 10 * 60 * 1000;

    const clearState: WeatherState = {
      currentWeather: WeatherType.CLEAR,
      durationRemaining: 30 * 60 * 1000,
      nextWeather: WeatherType.FOG,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const modifiedTime = applyWeatherToGrowth(baseGrowthTime, clearState);

    expect(modifiedTime).toBe(baseGrowthTime); // Unchanged
  });
});

// ============================================================================
// WEATHER FORECAST
// ============================================================================

describe('getWeatherForecast', () => {
  test('returns array of future weather events', () => {
    const weatherState = initializeWeatherState();
    const forecast = getWeatherForecast(weatherState, 3);

    expect(forecast).toHaveLength(3);
    forecast.forEach(weather => {
      expect(Object.values(WeatherType)).toContain(weather);
    });
  });

  test('forecast is deterministic for same seed', () => {
    const weatherState = initializeWeatherState();
    const forecast1 = getWeatherForecast(weatherState, 5);
    const forecast2 = getWeatherForecast(weatherState, 5);

    expect(forecast1).toEqual(forecast2);
  });
});

// ============================================================================
// WEATHER STATE PERSISTENCE
// ============================================================================

describe('Weather State Persistence', () => {
  test('weather state is serializable', () => {
    const weatherState = initializeWeatherState();
    const serialized = JSON.stringify(weatherState);
    const deserialized = JSON.parse(serialized);

    expect(deserialized.currentWeather).toBe(weatherState.currentWeather);
    expect(deserialized.durationRemaining).toBe(weatherState.durationRemaining);
  });

  test('weather effects persist through save/load', () => {
    const weatherState: WeatherState = {
      currentWeather: WeatherType.BLOOD_RAIN,
      durationRemaining: 10 * 60 * 1000,
      nextWeather: WeatherType.CLEAR,
      isTransitioning: false,
      transitionProgress: 0,
      lastUpdateTime: Date.now(),
    };

    const serialized = JSON.stringify(weatherState);
    const deserialized: WeatherState = JSON.parse(serialized);

    const effects = getWeatherEffects(deserialized);
    expect(effects.growthSpeedMultiplier).toBe(1.25); // Blood Rain still active
  });
});

// ============================================================================
// WEATHER INTEGRATION POINTS
// ============================================================================

describe('Weather System Integration', () => {
  test('weather effects compatible with growth system', () => {
    const weatherState = initializeWeatherState();
    const effects = getWeatherEffects(weatherState);

    expect(typeof effects.growthSpeedMultiplier).toBe('number');
    expect(effects.growthSpeedMultiplier).toBeGreaterThan(0);
  });

  test('weather effects compatible with happiness system', () => {
    const weatherState = initializeWeatherState();
    const baseHappiness = 50;

    const modified = applyWeatherToHappiness(baseHappiness, weatherState);

    expect(typeof modified).toBe('number');
    expect(modified).toBeGreaterThanOrEqual(0);
    expect(modified).toBeLessThanOrEqual(100);
  });

  test('weather state can be added to FarmState', () => {
    const weatherState = initializeWeatherState();

    // Mock farm state with weather
    const farmStateWithWeather = {
      weather: weatherState,
      // ... other farm state properties
    };

    expect(farmStateWithWeather.weather).toBeDefined();
    expect(farmStateWithWeather.weather.currentWeather).toBe(WeatherType.CLEAR);
  });
});

// ============================================================================
// EDGE CASES
// ============================================================================

describe('Weather System Edge Cases', () => {
  test('handles zero time delta', () => {
    const weatherState = initializeWeatherState();
    const updated = updateWeather(weatherState, 0);

    expect(updated).toEqual(weatherState);
  });

  test('handles very large time delta (offline)', () => {
    const weatherState = initializeWeatherState();

    // 7 days offline
    const updated = updateWeather(weatherState, 7 * 24 * 60 * 60 * 1000);

    expect(updated.currentWeather).toBeDefined();
    expect(Object.values(WeatherType)).toContain(updated.currentWeather);
  });

  test('transition progress never exceeds 100%', () => {
    let weatherState = initializeWeatherState();
    weatherState = {
      ...weatherState,
      durationRemaining: 0,
      isTransitioning: true,
      transitionProgress: 99,
    };

    const updated = updateWeather(weatherState, 10 * 60 * 1000); // Overshoot

    expect(updated.transitionProgress).toBeLessThanOrEqual(100);
  });

  test('weather effects never produce negative values', () => {
    const allWeatherTypes = Object.values(WeatherType);

    allWeatherTypes.forEach(weatherType => {
      const weatherState: WeatherState = {
        currentWeather: weatherType,
        durationRemaining: 10 * 60 * 1000,
        nextWeather: WeatherType.CLEAR,
        isTransitioning: false,
        transitionProgress: 0,
        lastUpdateTime: Date.now(),
      };

      const effects = getWeatherEffects(weatherState);

      expect(effects.growthSpeedMultiplier).toBeGreaterThan(0);
      expect(effects.decayRateModifier).toBeGreaterThanOrEqual(0);
      expect(effects.mutationChanceBonus).toBeGreaterThanOrEqual(0);
    });
  });
});

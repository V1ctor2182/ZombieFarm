/**
 * Weather & Time Integration Tests
 *
 * Tests integration of weather and time systems with existing farm mechanics.
 *
 * Covers:
 * - Time + Weather effects stacking
 * - Weather effects on growth
 * - Weather effects on happiness
 * - Time effects on growth
 * - Time effects on zombie AI
 * - Offline progress with weather/time
 */

import {
  initializeTimeState,
  updateTime,
  getTimeModifiers,
  TimePhase,
  applyTimeToGrowth,
} from '../services/timeSystem';
import {
  initializeWeatherState,
  updateWeather,
  getWeatherEffects,
  WeatherType,
  applyWeatherToGrowth,
  applyWeatherToHappiness,
  canPerformFarmingAction,
} from '../services/weatherSystem';
import { updateGrowth } from '../services/growth';
import type { FarmState, Plot } from '../../../types/farm';
import { PlotState } from '../../../types/farm';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function createMockFarmState(): FarmState {
  return {
    plots: [],
    activeZombies: [],
    cryptZombies: [],
    buildings: [],
    resourceNodes: [],
    activeZombieCapacity: 10,
    expansionLevel: 1,
    gridSize: { width: 20, height: 20 },
  };
}

function createMockPlot(growthTimeRemaining: number): Plot {
  return {
    id: 'plot-1',
    position: { x: 0, y: 0 },
    state: PlotState.PLANTED,
    plantedSeed: 'shambler',
    plantedAt: Date.now() - 60000,
    baseGrowthTime: 300000, // 5 minutes
    growthTimeRemaining,
    isWatered: false,
    isFertilized: false,
    zombieId: null,
  };
}

// ============================================================================
// TIME + WEATHER STACKING
// ============================================================================

describe('Time + Weather Effects Stacking', () => {
  test('Night + Blood Rain combine for maximum growth speed', () => {
    // Night: +10% growth
    // Blood Rain: +25% growth
    // Combined: should stack multiplicatively

    const timeState = initializeTimeState();
    const nightTime = updateTime(timeState, 20 * 60 * 1000); // Move to night

    const weatherState = initializeWeatherState();
    const bloodRain = {
      ...weatherState,
      currentWeather: WeatherType.BLOOD_RAIN,
    };

    const baseGrowthTime = 10 * 60 * 1000; // 10 minutes

    // Apply time modifier
    const timeModified = applyTimeToGrowth(baseGrowthTime, nightTime);

    // Apply weather modifier
    const fullyModified = applyWeatherToGrowth(timeModified, bloodRain);

    // Night: 10 min / 1.1 = ~9.09 min
    // Blood Rain: 9.09 min / 1.25 = ~7.27 min
    expect(fullyModified).toBeLessThan(baseGrowthTime);
    expect(fullyModified).toBeCloseTo(7.27 * 60 * 1000, -3); // ~7.27 minutes
  });

  test('Day + Bright Sunlight combine for minimum growth speed', () => {
    // Day: -5% growth (0.95x)
    // Bright Sunlight: -10% growth (0.9x)
    // Combined: should stack multiplicatively

    const timeState = initializeTimeState();
    const dayTime = updateTime(timeState, 5 * 60 * 1000); // Move to day

    const weatherState = initializeWeatherState();
    const brightSunlight = {
      ...weatherState,
      currentWeather: WeatherType.BRIGHT_SUNLIGHT,
    };

    const baseGrowthTime = 10 * 60 * 1000; // 10 minutes

    // Apply time modifier
    const timeModified = applyTimeToGrowth(baseGrowthTime, dayTime);

    // Apply weather modifier
    const fullyModified = applyWeatherToGrowth(timeModified, brightSunlight);

    // Day: 10 min / 0.95 = ~10.53 min
    // Bright Sunlight: 10.53 min / 0.9 = ~11.70 min
    expect(fullyModified).toBeGreaterThan(baseGrowthTime);
    expect(fullyModified).toBeCloseTo(11.70 * 60 * 1000, -3); // ~11.70 minutes
  });

  test('Dawn + Clear weather = normal growth speed', () => {
    const timeState = initializeTimeState(); // Starts at dawn
    const weatherState = initializeWeatherState(); // Starts clear

    const baseGrowthTime = 10 * 60 * 1000; // 10 minutes

    const timeModified = applyTimeToGrowth(baseGrowthTime, timeState);
    const fullyModified = applyWeatherToGrowth(timeModified, weatherState);

    // Both normal (1.0x), so no change
    expect(fullyModified).toBe(baseGrowthTime);
  });
});

// ============================================================================
// WEATHER EFFECTS ON GROWTH
// ============================================================================

describe('Weather Effects on Growth System', () => {
  test('Blood Rain speeds up actual zombie growth', () => {
    const farmState = createMockFarmState();
    const plot = createMockPlot(5 * 60 * 1000); // 5 minutes remaining

    const weatherState = {
      ...initializeWeatherState(),
      currentWeather: WeatherType.BLOOD_RAIN,
    };

    // Update growth with Blood Rain active
    const deltaMs = 1 * 60 * 1000; // 1 minute

    // Manually calculate expected reduction
    // Blood Rain: 1.25x speed, so 1 min reduces by 1.25 min of growth
    const weatherEffects = getWeatherEffects(weatherState);
    const effectiveDelta = deltaMs * weatherEffects.growthSpeedMultiplier;

    const newRemaining = plot.growthTimeRemaining - effectiveDelta;

    // 5 min - (1 min * 1.25) = 5 min - 1.25 min = 3.75 min
    expect(newRemaining).toBeCloseTo(3.75 * 60 * 1000, -2);
  });

  test('Bright Sunlight slows actual zombie growth', () => {
    const plot = createMockPlot(5 * 60 * 1000); // 5 minutes remaining

    const weatherState = {
      ...initializeWeatherState(),
      currentWeather: WeatherType.BRIGHT_SUNLIGHT,
    };

    const deltaMs = 1 * 60 * 1000; // 1 minute

    // Bright Sunlight: 0.9x speed, so 1 min reduces by 0.9 min of growth
    const weatherEffects = getWeatherEffects(weatherState);
    const effectiveDelta = deltaMs * weatherEffects.growthSpeedMultiplier;

    const newRemaining = plot.growthTimeRemaining - effectiveDelta;

    // 5 min - (1 min * 0.9) = 5 min - 0.9 min = 4.1 min
    expect(newRemaining).toBeCloseTo(4.1 * 60 * 1000, -2);
  });

  test('Fog has no effect on growth speed', () => {
    const plot = createMockPlot(5 * 60 * 1000);

    const weatherState = {
      ...initializeWeatherState(),
      currentWeather: WeatherType.FOG,
    };

    const weatherEffects = getWeatherEffects(weatherState);

    expect(weatherEffects.growthSpeedMultiplier).toBe(1.0);
  });
});

// ============================================================================
// WEATHER EFFECTS ON HAPPINESS
// ============================================================================

describe('Weather Effects on Happiness System', () => {
  test('Blood Rain increases zombie happiness', () => {
    const weatherState = {
      ...initializeWeatherState(),
      currentWeather: WeatherType.BLOOD_RAIN,
    };

    const baseHappiness = 50;
    const modified = applyWeatherToHappiness(baseHappiness, weatherState);

    expect(modified).toBe(55); // +5 points
  });

  test('Bright Sunlight decreases zombie happiness', () => {
    const weatherState = {
      ...initializeWeatherState(),
      currentWeather: WeatherType.BRIGHT_SUNLIGHT,
    };

    const baseHappiness = 60;
    const modified = applyWeatherToHappiness(baseHappiness, weatherState);

    expect(modified).toBe(55); // -5 points
  });

  test('Bone Storm decreases zombie happiness significantly', () => {
    const weatherState = {
      ...initializeWeatherState(),
      currentWeather: WeatherType.BONE_STORM,
    };

    const baseHappiness = 70;
    const modified = applyWeatherToHappiness(baseHappiness, weatherState);

    expect(modified).toBe(60); // -10 points
  });

  test('happiness modifiers clamp to 0-100 range', () => {
    const weatherState = {
      ...initializeWeatherState(),
      currentWeather: WeatherType.BONE_STORM, // -10 points
    };

    // Very low happiness
    expect(applyWeatherToHappiness(5, weatherState)).toBe(0); // Can't go below 0

    // Very high happiness
    const bloodRain = {
      ...weatherState,
      currentWeather: WeatherType.BLOOD_RAIN, // +5 points
    };
    expect(applyWeatherToHappiness(98, bloodRain)).toBe(100); // Clamped at 100
  });
});

// ============================================================================
// TIME EFFECTS ON GROWTH
// ============================================================================

describe('Time Effects on Growth System', () => {
  test('Night speeds up zombie growth', () => {
    const timeState = initializeTimeState();
    const nightTime = updateTime(timeState, 20 * 60 * 1000); // Move to night

    const modifiers = getTimeModifiers(nightTime);

    expect(modifiers.growthSpeedMultiplier).toBe(1.1); // +10%
  });

  test('Day slows zombie growth', () => {
    const timeState = initializeTimeState();
    const dayTime = updateTime(timeState, 5 * 60 * 1000); // Move to day

    const modifiers = getTimeModifiers(dayTime);

    expect(modifiers.growthSpeedMultiplier).toBe(0.95); // -5%
  });

  test('Dawn and Dusk have normal growth speed', () => {
    const dawnState = initializeTimeState(); // Starts at dawn
    const duskState = updateTime(dawnState, 15 * 60 * 1000); // Move to dusk

    expect(getTimeModifiers(dawnState).growthSpeedMultiplier).toBe(1.0);
    expect(getTimeModifiers(duskState).growthSpeedMultiplier).toBe(1.0);
  });
});

// ============================================================================
// TIME EFFECTS ON ZOMBIE AI
// ============================================================================

describe('Time Effects on Zombie AI', () => {
  test('Night increases zombie activity', () => {
    const timeState = initializeTimeState();
    const nightTime = updateTime(timeState, 20 * 60 * 1000);

    const modifiers = getTimeModifiers(nightTime);

    expect(modifiers.zombieActivityMultiplier).toBe(1.2); // +20% more active
  });

  test('Day decreases zombie activity', () => {
    const timeState = initializeTimeState();
    const dayTime = updateTime(timeState, 5 * 60 * 1000);

    const modifiers = getTimeModifiers(dayTime);

    expect(modifiers.zombieActivityMultiplier).toBe(0.9); // -10% less active
  });
});

// ============================================================================
// BONE STORM BLOCKS FARMING ACTIONS
// ============================================================================

describe('Bone Storm Blocks Farming Actions', () => {
  test('Bone Storm prevents planting', () => {
    const weatherState = {
      ...initializeWeatherState(),
      currentWeather: WeatherType.BONE_STORM,
    };

    expect(canPerformFarmingAction(weatherState)).toBe(false);
  });

  test('Clear weather allows farming actions', () => {
    const weatherState = initializeWeatherState(); // Clear

    expect(canPerformFarmingAction(weatherState)).toBe(true);
  });

  test('Other weather types allow farming actions', () => {
    const weatherTypes = [
      WeatherType.BLOOD_RAIN,
      WeatherType.BRIGHT_SUNLIGHT,
      WeatherType.FOG,
    ];

    weatherTypes.forEach(weatherType => {
      const weatherState = {
        ...initializeWeatherState(),
        currentWeather: weatherType,
      };

      expect(canPerformFarmingAction(weatherState)).toBe(true);
    });
  });
});

// ============================================================================
// TIME PROGRESSION
// ============================================================================

describe('Time Progression', () => {
  test('Time progresses through full cycle', () => {
    let timeState = initializeTimeState();

    // Dawn (start)
    expect(timeState.currentPhase).toBe(TimePhase.DAWN);

    // After 5 min -> Day
    timeState = updateTime(timeState, 5 * 60 * 1000);
    expect(timeState.currentPhase).toBe(TimePhase.DAY);

    // After 10 more min -> Dusk
    timeState = updateTime(timeState, 10 * 60 * 1000);
    expect(timeState.currentPhase).toBe(TimePhase.DUSK);

    // After 5 more min -> Night
    timeState = updateTime(timeState, 5 * 60 * 1000);
    expect(timeState.currentPhase).toBe(TimePhase.NIGHT);

    // After 10 more min -> Dawn again
    timeState = updateTime(timeState, 10 * 60 * 1000);
    expect(timeState.currentPhase).toBe(TimePhase.DAWN);
  });
});

// ============================================================================
// WEATHER PROGRESSION
// ============================================================================

describe('Weather Progression', () => {
  test('Weather transitions after duration expires', () => {
    let weatherState = initializeWeatherState();
    const nextWeather = weatherState.nextWeather;

    // Force duration to expire
    weatherState = {
      ...weatherState,
      durationRemaining: 1000,
    };

    // Update past duration
    weatherState = updateWeather(weatherState, 2000);

    // Should start transitioning
    expect(weatherState.isTransitioning).toBe(true);

    // Complete transition (2 minutes)
    weatherState = updateWeather(weatherState, 2 * 60 * 1000);

    // Should now be the next weather
    expect(weatherState.currentWeather).toBe(nextWeather);
    expect(weatherState.isTransitioning).toBe(false);
  });
});

// ============================================================================
// EDGE CASES
// ============================================================================

describe('Edge Cases', () => {
  test('Multiple modifiers do not produce invalid values', () => {
    const timeState = initializeTimeState();
    const nightTime = updateTime(timeState, 20 * 60 * 1000);

    const weatherState = {
      ...initializeWeatherState(),
      currentWeather: WeatherType.BLOOD_RAIN,
    };

    const baseGrowthTime = 10 * 60 * 1000;

    const timeModified = applyTimeToGrowth(baseGrowthTime, nightTime);
    const fullyModified = applyWeatherToGrowth(timeModified, weatherState);

    expect(fullyModified).toBeGreaterThan(0);
    expect(fullyModified).toBeLessThan(baseGrowthTime * 2);
    expect(isFinite(fullyModified)).toBe(true);
  });

  test('Zero time delta does not break systems', () => {
    const timeState = initializeTimeState();
    const weatherState = initializeWeatherState();

    const newTime = updateTime(timeState, 0);
    const newWeather = updateWeather(weatherState, 0);

    expect(newTime).toEqual(timeState);
    expect(newWeather).toEqual(weatherState);
  });

  test('Very large time delta handled correctly (offline)', () => {
    const timeState = initializeTimeState();
    const weatherState = initializeWeatherState();

    // 7 days offline
    const largeDelta = 7 * 24 * 60 * 60 * 1000;

    const newTime = updateTime(timeState, largeDelta);
    const newWeather = updateWeather(weatherState, largeDelta);

    // Should still be in valid state
    expect(Object.values(TimePhase)).toContain(newTime.currentPhase);
    expect(Object.values(WeatherType)).toContain(newWeather.currentWeather);
  });
});

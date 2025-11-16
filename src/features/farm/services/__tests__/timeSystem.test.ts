/**
 * Time System Tests
 *
 * Tests for day/night cycle implementation per TODO-FARM.md Phase 8.1 & 8.2
 * and DOMAIN-FARM.md time mechanics.
 *
 * Covers:
 * - Full cycle timing (30 min real-time: 20 day, 10 night)
 * - Time progression and phase transitions
 * - Time-based modifiers (growth speed changes)
 * - Offline time calculation
 * - Time-of-day state tracking
 */

import {
  getCurrentTimeOfDay,
  getTimeProgress,
  calculateElapsedGameTime,
  updateTime,
  initializeTimeState,
  getTimeModifiers,
  TimePhase,
  TimeState,
  TimeModifiers,
} from '../timeSystem';

// ============================================================================
// TIME CONSTANTS
// ============================================================================

describe('Time System Constants', () => {
  test('full cycle is 30 minutes real-time', () => {
    const FULL_CYCLE_MS = 30 * 60 * 1000; // 30 minutes
    const DAY_PHASE_MS = 20 * 60 * 1000; // 20 minutes
    const NIGHT_PHASE_MS = 10 * 60 * 1000; // 10 minutes

    expect(DAY_PHASE_MS + NIGHT_PHASE_MS).toBe(FULL_CYCLE_MS);
  });

  test('day phase is 20 minutes (dawn + day + dusk)', () => {
    // Dawn: 5 min, Day: 10 min, Dusk: 5 min = 20 min total
    const DAWN_MS = 5 * 60 * 1000;
    const DAY_MS = 10 * 60 * 1000;
    const DUSK_MS = 5 * 60 * 1000;

    expect(DAWN_MS + DAY_MS + DUSK_MS).toBe(20 * 60 * 1000);
  });

  test('night phase is 10 minutes', () => {
    const NIGHT_MS = 10 * 60 * 1000;
    expect(NIGHT_MS).toBe(10 * 60 * 1000);
  });
});

// ============================================================================
// TIME INITIALIZATION
// ============================================================================

describe('initializeTimeState', () => {
  test('initializes at dawn (start of day)', () => {
    const timeState = initializeTimeState();

    expect(timeState.currentPhase).toBe(TimePhase.DAWN);
    expect(timeState.phaseProgress).toBe(0);
    expect(timeState.cycleProgress).toBe(0);
    expect(timeState.lastUpdateTime).toBeGreaterThan(0);
  });

  test('returns valid TimeState structure', () => {
    const timeState = initializeTimeState();

    expect(timeState).toHaveProperty('currentPhase');
    expect(timeState).toHaveProperty('phaseProgress');
    expect(timeState).toHaveProperty('cycleProgress');
    expect(timeState).toHaveProperty('lastUpdateTime');
    expect(timeState).toHaveProperty('skyColor');
    expect(timeState).toHaveProperty('ambientLightLevel');
  });
});

// ============================================================================
// TIME PROGRESSION
// ============================================================================

describe('updateTime', () => {
  test('progresses time by delta', () => {
    const timeState = initializeTimeState();
    const deltaMs = 1 * 60 * 1000; // 1 minute

    const updated = updateTime(timeState, deltaMs);

    expect(updated.phaseProgress).toBeGreaterThan(0);
    expect(updated.cycleProgress).toBeGreaterThan(0);
  });

  test('transitions from dawn to day after 5 minutes', () => {
    const timeState = initializeTimeState();
    const deltaMs = 5 * 60 * 1000; // 5 minutes (end of dawn)

    const updated = updateTime(timeState, deltaMs);

    expect(updated.currentPhase).toBe(TimePhase.DAY);
  });

  test('transitions through full day cycle (dawn -> day -> dusk)', () => {
    let timeState = initializeTimeState();

    // Dawn (5 min)
    expect(timeState.currentPhase).toBe(TimePhase.DAWN);

    // After 5 min -> Day
    timeState = updateTime(timeState, 5 * 60 * 1000);
    expect(timeState.currentPhase).toBe(TimePhase.DAY);

    // After 10 more min -> Dusk
    timeState = updateTime(timeState, 10 * 60 * 1000);
    expect(timeState.currentPhase).toBe(TimePhase.DUSK);
  });

  test('transitions from dusk to night after 20 minutes total', () => {
    let timeState = initializeTimeState();

    // Complete full day phase (20 min)
    timeState = updateTime(timeState, 20 * 60 * 1000);

    expect(timeState.currentPhase).toBe(TimePhase.NIGHT);
  });

  test('completes full cycle and returns to dawn after 30 minutes', () => {
    let timeState = initializeTimeState();

    // Full cycle (30 min)
    timeState = updateTime(timeState, 30 * 60 * 1000);

    expect(timeState.currentPhase).toBe(TimePhase.DAWN);
    expect(timeState.cycleProgress).toBe(0); // Reset to start
  });

  test('handles multiple full cycles correctly', () => {
    let timeState = initializeTimeState();

    // 2.5 cycles (75 minutes)
    timeState = updateTime(timeState, 75 * 60 * 1000);

    // Should be halfway through 3rd cycle
    // 75 min = 2 full cycles (60 min) + 15 min into 3rd
    // 15 min from dawn = dawn (5) + day (10) = in dusk phase
    expect(timeState.currentPhase).toBe(TimePhase.DUSK);
  });

  test('handles zero delta time (no change)', () => {
    const timeState = initializeTimeState();
    const updated = updateTime(timeState, 0);

    expect(updated).toEqual(timeState);
  });

  test('handles small time increments correctly', () => {
    let timeState = initializeTimeState();

    // Simulate 60 seconds one-by-one
    for (let i = 0; i < 60; i++) {
      timeState = updateTime(timeState, 1000); // 1 second
    }

    // After 60 seconds, should still be in dawn (dawn is 5 min)
    expect(timeState.currentPhase).toBe(TimePhase.DAWN);
    expect(timeState.phaseProgress).toBeGreaterThan(0);
    expect(timeState.phaseProgress).toBeLessThan(100);
  });

  test('updates lastUpdateTime to current timestamp', () => {
    const timeState = initializeTimeState();
    const before = timeState.lastUpdateTime;

    // Wait a bit and update
    const updated = updateTime(timeState, 1000);

    expect(updated.lastUpdateTime).toBeGreaterThanOrEqual(before);
  });
});

// ============================================================================
// TIME GETTERS
// ============================================================================

describe('getCurrentTimeOfDay', () => {
  test('returns correct phase for dawn', () => {
    const timeState = initializeTimeState();
    expect(getCurrentTimeOfDay(timeState)).toBe(TimePhase.DAWN);
  });

  test('returns correct phase for day', () => {
    let timeState = initializeTimeState();
    timeState = updateTime(timeState, 5 * 60 * 1000); // Move to day
    expect(getCurrentTimeOfDay(timeState)).toBe(TimePhase.DAY);
  });

  test('returns correct phase for dusk', () => {
    let timeState = initializeTimeState();
    timeState = updateTime(timeState, 15 * 60 * 1000); // Move to dusk
    expect(getCurrentTimeOfDay(timeState)).toBe(TimePhase.DUSK);
  });

  test('returns correct phase for night', () => {
    let timeState = initializeTimeState();
    timeState = updateTime(timeState, 20 * 60 * 1000); // Move to night
    expect(getCurrentTimeOfDay(timeState)).toBe(TimePhase.NIGHT);
  });
});

describe('getTimeProgress', () => {
  test('returns 0% at start of phase', () => {
    const timeState = initializeTimeState();
    expect(getTimeProgress(timeState)).toBe(0);
  });

  test('returns progress percentage through current phase', () => {
    let timeState = initializeTimeState();
    // Dawn is 5 min, progress halfway (2.5 min)
    timeState = updateTime(timeState, 2.5 * 60 * 1000);

    const progress = getTimeProgress(timeState);
    expect(progress).toBeGreaterThan(40); // ~50% of dawn
    expect(progress).toBeLessThan(60);
  });

  test('returns ~100% at end of phase (before transition)', () => {
    let timeState = initializeTimeState();
    // Almost end of dawn (4.99 min)
    timeState = updateTime(timeState, 4.99 * 60 * 1000);

    const progress = getTimeProgress(timeState);
    expect(progress).toBeGreaterThan(95);
    expect(progress).toBeLessThanOrEqual(100);
  });
});

// ============================================================================
// TIME MODIFIERS
// ============================================================================

describe('getTimeModifiers', () => {
  test('night speeds growth by +10%', () => {
    let timeState = initializeTimeState();
    timeState = updateTime(timeState, 20 * 60 * 1000); // Move to night

    const modifiers = getTimeModifiers(timeState);

    expect(modifiers.growthSpeedMultiplier).toBe(1.1); // +10%
  });

  test('day slows growth by -5%', () => {
    let timeState = initializeTimeState();
    timeState = updateTime(timeState, 5 * 60 * 1000); // Move to day

    const modifiers = getTimeModifiers(timeState);

    expect(modifiers.growthSpeedMultiplier).toBe(0.95); // -5%
  });

  test('dawn has normal growth speed', () => {
    const timeState = initializeTimeState(); // Starts at dawn

    const modifiers = getTimeModifiers(timeState);

    expect(modifiers.growthSpeedMultiplier).toBe(1.0); // Normal
  });

  test('dusk has normal growth speed', () => {
    let timeState = initializeTimeState();
    timeState = updateTime(timeState, 15 * 60 * 1000); // Move to dusk

    const modifiers = getTimeModifiers(timeState);

    expect(modifiers.growthSpeedMultiplier).toBe(1.0); // Normal
  });

  test('night increases zombie activity', () => {
    let timeState = initializeTimeState();
    timeState = updateTime(timeState, 20 * 60 * 1000); // Move to night

    const modifiers = getTimeModifiers(timeState);

    expect(modifiers.zombieActivityMultiplier).toBe(1.2); // +20% more active
  });

  test('day decreases zombie activity', () => {
    let timeState = initializeTimeState();
    timeState = updateTime(timeState, 5 * 60 * 1000); // Move to day

    const modifiers = getTimeModifiers(timeState);

    expect(modifiers.zombieActivityMultiplier).toBe(0.9); // -10% less active (lazy)
  });
});

// ============================================================================
// VISUAL STATE TRACKING
// ============================================================================

describe('Visual State (for Phaser integration)', () => {
  test('dawn has sunrise colors', () => {
    const timeState = initializeTimeState();

    expect(timeState.skyColor).toMatch(/#[0-9A-Fa-f]{6}/); // Valid hex color
    expect(timeState.ambientLightLevel).toBeGreaterThan(30);
    expect(timeState.ambientLightLevel).toBeLessThan(70);
  });

  test('day has bright colors', () => {
    let timeState = initializeTimeState();
    timeState = updateTime(timeState, 5 * 60 * 1000); // Move to day

    expect(timeState.ambientLightLevel).toBeGreaterThanOrEqual(80);
  });

  test('dusk has sunset colors', () => {
    let timeState = initializeTimeState();
    timeState = updateTime(timeState, 15 * 60 * 1000); // Move to dusk

    expect(timeState.ambientLightLevel).toBeGreaterThan(30);
    expect(timeState.ambientLightLevel).toBeLessThan(70);
  });

  test('night has dark colors', () => {
    let timeState = initializeTimeState();
    timeState = updateTime(timeState, 20 * 60 * 1000); // Move to night

    expect(timeState.ambientLightLevel).toBeLessThan(40);
  });

  test('sky color changes during transitions', () => {
    let timeState = initializeTimeState();
    const dawnColor = timeState.skyColor;

    timeState = updateTime(timeState, 5 * 60 * 1000); // Move to day
    const dayColor = timeState.skyColor;

    expect(dawnColor).not.toBe(dayColor);
  });
});

// ============================================================================
// OFFLINE TIME CALCULATION
// ============================================================================

describe('calculateElapsedGameTime', () => {
  test('converts real-time to game-time correctly', () => {
    const realTimeMs = 30 * 60 * 1000; // 30 min real
    const gameTime = calculateElapsedGameTime(realTimeMs);

    // 30 min real = 1 full day/night cycle in game
    expect(gameTime).toBe(realTimeMs);
  });

  test('handles offline time progression', () => {
    const realTimeMs = 1 * 60 * 60 * 1000; // 1 hour offline

    const gameTime = calculateElapsedGameTime(realTimeMs);

    // 1 hour = 2 full cycles (60 min)
    expect(gameTime).toBe(realTimeMs);
  });

  test('handles zero time', () => {
    const gameTime = calculateElapsedGameTime(0);
    expect(gameTime).toBe(0);
  });

  test('handles very large time values', () => {
    const realTimeMs = 7 * 24 * 60 * 60 * 1000; // 7 days
    const gameTime = calculateElapsedGameTime(realTimeMs);

    expect(gameTime).toBeGreaterThan(0);
    expect(gameTime).toBe(realTimeMs);
  });
});

// ============================================================================
// INTEGRATION WITH EXISTING SYSTEMS
// ============================================================================

describe('Time System Integration Points', () => {
  test('provides modifiers compatible with growth system', () => {
    const timeState = initializeTimeState();
    const modifiers = getTimeModifiers(timeState);

    expect(typeof modifiers.growthSpeedMultiplier).toBe('number');
    expect(modifiers.growthSpeedMultiplier).toBeGreaterThan(0);
    expect(modifiers.growthSpeedMultiplier).toBeLessThanOrEqual(2.0);
  });

  test('provides modifiers compatible with zombie AI', () => {
    const timeState = initializeTimeState();
    const modifiers = getTimeModifiers(timeState);

    expect(typeof modifiers.zombieActivityMultiplier).toBe('number');
    expect(modifiers.zombieActivityMultiplier).toBeGreaterThan(0);
  });

  test('time state is serializable for save/load', () => {
    const timeState = initializeTimeState();
    const serialized = JSON.stringify(timeState);
    const deserialized = JSON.parse(serialized);

    expect(deserialized.currentPhase).toBe(timeState.currentPhase);
    expect(deserialized.phaseProgress).toBe(timeState.phaseProgress);
  });
});

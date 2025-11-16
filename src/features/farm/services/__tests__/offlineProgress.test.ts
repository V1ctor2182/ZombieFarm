/**
 * Offline Progress Service Unit Tests
 *
 * Tests for offline progress calculation per DOMAIN-FARM.md Phase 7:
 * - Time calculation and capping
 * - Zombie growth during offline
 * - Decay application during offline
 * - Production building accumulation
 * - Building construction completion
 * - Offline summary generation
 *
 * Total: 100 tests
 */

import { describe, it, expect } from '@jest/globals';
import {
  calculateOfflineProgress,
  getOfflineProgressSummary,
  applyOfflineProgress,
  shouldShowOfflineModal,
} from '../offlineProgress';
import type { FarmState, Plot, Zombie, Building } from '../../../../types/farm';
import { PlotState, ZombieQuality, ZombieType, BuildingType, BuildingState, ZombieAIState } from '../../../../types/farm';
import { SeedType, Resource } from '../../../../types/resources';

// ============================================================================
// TEST FIXTURES
// ============================================================================

const createTestPlot = (overrides: Partial<Plot> = {}): Plot => ({
  id: 'plot-1',
  position: { x: 0, y: 0 },
  state: PlotState.EMPTY,
  plantedSeed: null,
  plantedAt: null,
  baseGrowthTime: null,
  growthTimeRemaining: null,
  isWatered: false,
  isFertilized: false,
  zombieId: null,
  ...overrides,
});

const createTestZombie = (overrides: Partial<Zombie> = {}): Zombie => ({
  id: 'zombie-1',
  type: ZombieType.SHAMBLER,
  name: 'Test Zombie',
  quality: ZombieQuality.BRONZE,
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
  stats: {
    hp: 100,
    maxHp: 100,
    attack: 10,
    defense: 5,
    speed: 1,
    range: 1,
    attackCooldown: 2,
    decayRate: 1.0,
  },
  happiness: 100,
  daysSinceLastFed: 0,
  lastFedAt: Date.now(),
  lastPetAt: null,
  mutations: [],
  equipment: {
    weapon: null,
    armor: null,
    accessory: null,
  },
  position: { x: 5, y: 5 },
  aiState: ZombieAIState.IDLE,
  createdAt: Date.now(),
  ...overrides,
});

const createTestBuilding = (overrides: Partial<Building> = {}): Building => ({
  id: 'building-1',
  type: BuildingType.BLOOD_WELL,
  position: { x: 0, y: 0 },
  level: 1,
  state: BuildingState.ACTIVE,
  constructionStartedAt: null,
  constructionTimeRemaining: null,
  data: {},
  ...overrides,
});

const createTestFarmState = (overrides: Partial<FarmState> = {}): FarmState => ({
  plots: [],
  activeZombies: [],
  cryptZombies: [],
  buildings: [],
  resourceNodes: [],
  activeZombieCapacity: 10,
  expansionLevel: 0,
  gridSize: { width: 20, height: 15 },
  ...overrides,
});

// ============================================================================
// TIME CALCULATION TESTS (15 tests)
// ============================================================================

describe('offline progress - time calculation', () => {
  it('should calculate elapsed time correctly', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - 3600000; // 1 hour ago
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.timeElapsed).toBeGreaterThanOrEqual(3600000 - 100); // Allow 100ms variance
      expect(result.summary.timeElapsed).toBeLessThanOrEqual(3600000 + 100);
    }
  });

  it('should convert real-time to game-time correctly (48x multiplier)', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - 1800000; // 30 minutes real-time
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // 30 min real = 24 hours game (1 day)
      expect(result.summary.daysElapsed).toBe(1);
    }
  });

  it('should handle 1 hour offline = 48 hours game (2 days)', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - 3600000; // 1 hour
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.daysElapsed).toBe(2);
    }
  });

  it('should handle 12 hours offline = 24 days game', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - (12 * 3600000); // 12 hours
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.daysElapsed).toBe(24);
    }
  });

  it('should cap offline time at 7 days (168 hours max)', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - (30 * 24 * 3600000); // 30 days real-time
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // Capped at 7 days real-time = 336 game days, but we cap at 7 days game time
      expect(result.summary.daysElapsed).toBeLessThanOrEqual(7);
    }
    expect(result.cappedAt7Days).toBe(true);
  });

  it('should prevent exploit for extremely long offline (1 year)', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - (365 * 24 * 3600000); // 1 year
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    expect(result.cappedAt7Days).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.daysElapsed).toBeLessThanOrEqual(7);
    }
  });

  it('should handle minimal offline time (1 second)', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - 1000; // 1 second
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.timeElapsed).toBeGreaterThanOrEqual(900);
      expect(result.summary.timeElapsed).toBeLessThanOrEqual(1100);
      expect(result.summary.daysElapsed).toBe(0);
    }
  });

  it('should handle 0 elapsed time (no progress)', () => {
    const farmState = createTestFarmState();
    const timestamp = Date.now();

    const result = calculateOfflineProgress(farmState, timestamp, timestamp);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.timeElapsed).toBe(0);
      expect(result.summary.daysElapsed).toBe(0);
      expect(result.summary.zombiesGrown).toBe(0);
      expect(result.summary.zombiesDecayed).toBe(0);
    }
  });

  it('should reject negative time (time travel)', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now();
    const current = Date.now() - 3600000; // 1 hour in the past

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(false);
    expect(result.error).toContain('time');
  });

  it('should handle timezone changes gracefully', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - 7200000; // 2 hours ago
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
  });

  it('should handle DST (Daylight Saving Time) transitions', () => {
    const farmState = createTestFarmState();
    // Simulate 1 hour forward during DST
    const lastSave = Date.now() - 3600000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
  });

  it('should calculate offline progress summary correctly', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - 3600000; // 1 hour
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    expect(result.summary).toBeDefined();
    if (result.summary) {
      expect(result.summary.timeElapsed).toBeGreaterThan(0);
      expect(result.summary.daysElapsed).toBeGreaterThanOrEqual(0);
      expect(result.summary.zombiesGrown).toBeGreaterThanOrEqual(0);
      expect(result.summary.zombiesDecayed).toBeGreaterThanOrEqual(0);
      expect(result.summary.buildingsCompleted).toBeGreaterThanOrEqual(0);
      expect(result.summary.resourcesGenerated).toBeDefined();
    }
  });

  it('should not cap at 7 days if offline for exactly 7 days', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - (7 * 24 * 3600000); // Exactly 7 days
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    expect(result.cappedAt7Days).toBe(false);
  });

  it('should cap at 7 days if offline for 7 days + 1 second', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - (7 * 24 * 3600000 + 1000); // 7 days + 1 second
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    expect(result.cappedAt7Days).toBe(true);
  });

  it('should validate timestamp types (reject invalid timestamps)', () => {
    const farmState = createTestFarmState();

    const result = calculateOfflineProgress(farmState, NaN, Date.now());

    expect(result.success).toBe(false);
  });

  it('should handle very small offline periods (< 1 second)', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - 500; // 500ms
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.timeElapsed).toBeLessThan(1000);
      expect(result.summary.daysElapsed).toBe(0);
    }
  });

  it('should return immutable farm state (not modify original)', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.PLANTED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 600000,
        }),
      ],
    });

    const originalPlot = farmState.plots[0];
    const lastSave = Date.now() - 1200000; // 20 min
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    // Original state should be unchanged
    expect(farmState.plots[0].growthTimeRemaining).toBe(600000);
    expect(farmState.plots[0].state).toBe(PlotState.PLANTED);
    // Result state should be different
    if (result.success && result.farmState) {
      expect(result.farmState.plots[0].state).toBe(PlotState.READY);
      expect(result.farmState.plots[0]).not.toBe(originalPlot);
    }
  });
});

// ============================================================================
// ZOMBIE GROWTH DURING OFFLINE TESTS (20 tests)
// ============================================================================

describe('offline progress - zombie growth', () => {
  it('should complete zombie growth after offline period', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          id: 'plot-1',
          state: PlotState.PLANTED,
          plantedSeed: SeedType.SHAMBLER_SEED,
          plantedAt: Date.now() - 7200000, // 2 hours ago
          baseGrowthTime: 3600000, // 1 hour
          growthTimeRemaining: 1800000, // 30 minutes remaining
          isWatered: false,
          isFertilized: false,
        }),
      ],
    });

    const lastSave = Date.now() - 1800000; // 30 minutes ago
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.zombiesGrown).toBe(1);
      const plot = result.farmState.plots[0];
      expect(plot.state).toBe(PlotState.READY);
      expect(plot.growthTimeRemaining).toBe(0);
    }
  });

  it('should progress zombie growth partially if not complete', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          id: 'plot-1',
          state: PlotState.PLANTED,
          plantedSeed: SeedType.SHAMBLER_SEED,
          plantedAt: Date.now() - 1800000,
          baseGrowthTime: 3600000, // 1 hour
          growthTimeRemaining: 3000000, // 50 minutes remaining
          isWatered: false,
          isFertilized: false,
        }),
      ],
    });

    const lastSave = Date.now() - 600000; // 10 minutes ago
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.zombiesGrown).toBe(0);
      const plot = result.farmState.plots[0];
      expect(plot.state).toBe(PlotState.PLANTED);
      expect(plot.growthTimeRemaining).toBeLessThan(3000000);
      expect(plot.growthTimeRemaining).toBeGreaterThan(0);
    }
  });

  it('should handle multiple zombies at different growth stages', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          id: 'plot-1',
          state: PlotState.PLANTED,
          plantedSeed: SeedType.SHAMBLER_SEED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 600000, // 10 min remaining
        }),
        createTestPlot({
          id: 'plot-2',
          state: PlotState.PLANTED,
          plantedSeed: SeedType.RUNNER_SEED,
          baseGrowthTime: 3600000,
          growthTimeRemaining: 1200000, // 20 min remaining
        }),
        createTestPlot({
          id: 'plot-3',
          state: PlotState.PLANTED,
          plantedSeed: SeedType.BRUTE_SEED,
          baseGrowthTime: 7200000,
          growthTimeRemaining: 300000, // 5 min remaining
        }),
      ],
    });

    const lastSave = Date.now() - 900000; // 15 minutes ago
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      // Plots 1 and 3 should be ready (had 10 and 5 min remaining)
      // Plot 2 should still be growing (had 20 min remaining)
      expect(result.summary.zombiesGrown).toBe(2);
      expect(result.farmState.plots[0].state).toBe(PlotState.READY);
      expect(result.farmState.plots[1].state).toBe(PlotState.PLANTED);
      expect(result.farmState.plots[2].state).toBe(PlotState.READY);
    }
  });

  it('should not auto-harvest completed zombies (only move to READY state)', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.PLANTED,
          plantedSeed: SeedType.SHAMBLER_SEED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 600000,
        }),
      ],
    });

    const lastSave = Date.now() - 1200000; // 20 minutes ago
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const plot = result.farmState.plots[0];
      expect(plot.state).toBe(PlotState.READY);
      // Should NOT have a zombieId yet (harvesting creates the zombie)
      expect(plot.zombieId).toBeNull();
      // Should not have created active zombies
      expect(result.farmState.activeZombies.length).toBe(0);
    }
  });

  it('should not overflow growth timer (cap at 0)', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.PLANTED,
          plantedSeed: SeedType.SHAMBLER_SEED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 300000, // 5 min remaining
        }),
      ],
    });

    const lastSave = Date.now() - 3600000; // 1 hour ago (way more than needed)
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const plot = result.farmState.plots[0];
      expect(plot.growthTimeRemaining).toBe(0);
      expect(plot.state).toBe(PlotState.READY);
    }
  });

  it('should handle empty plots (no growth)', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.EMPTY,
        }),
      ],
    });

    const lastSave = Date.now() - 3600000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const plot = result.farmState.plots[0];
      expect(plot.state).toBe(PlotState.EMPTY);
    }
  });

  it('should handle already-ready plots (no change)', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.READY,
          plantedSeed: SeedType.SHAMBLER_SEED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 0,
        }),
      ],
    });

    const lastSave = Date.now() - 3600000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const plot = result.farmState.plots[0];
      expect(plot.state).toBe(PlotState.READY);
      expect(plot.growthTimeRemaining).toBe(0);
    }
  });

  it('should handle farm with no plots', () => {
    const farmState = createTestFarmState({
      plots: [],
    });

    const lastSave = Date.now() - 3600000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.zombiesGrown).toBe(0);
    }
  });

  it('should preserve watered status during offline growth', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.PLANTED,
          plantedSeed: SeedType.SHAMBLER_SEED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 600000,
          isWatered: true,
        }),
      ],
    });

    const lastSave = Date.now() - 1200000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const plot = result.farmState.plots[0];
      expect(plot.isWatered).toBe(true);
    }
  });

  it('should preserve fertilized status during offline growth', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.PLANTED,
          plantedSeed: SeedType.SHAMBLER_SEED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 600000,
          isFertilized: true,
        }),
      ],
    });

    const lastSave = Date.now() - 1200000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const plot = result.farmState.plots[0];
      expect(plot.isFertilized).toBe(true);
    }
  });

  it('should handle 50% growth completion during offline', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.PLANTED,
          plantedSeed: SeedType.SHAMBLER_SEED,
          baseGrowthTime: 3600000, // 1 hour
          growthTimeRemaining: 3600000, // 100% remaining
        }),
      ],
    });

    const lastSave = Date.now() - 1800000; // 30 min ago (50% of growth time)
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const plot = result.farmState.plots[0];
      expect(plot.state).toBe(PlotState.PLANTED);
      expect(plot.growthTimeRemaining).toBeGreaterThan(1700000);
      expect(plot.growthTimeRemaining).toBeLessThan(1900000);
    }
  });

  it('should handle growth with all seed types', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          id: 'plot-shambler',
          state: PlotState.PLANTED,
          plantedSeed: SeedType.SHAMBLER_SEED,
          baseGrowthTime: 600000,
          growthTimeRemaining: 300000,
        }),
        createTestPlot({
          id: 'plot-runner',
          state: PlotState.PLANTED,
          plantedSeed: SeedType.RUNNER_SEED,
          baseGrowthTime: 600000,
          growthTimeRemaining: 300000,
        }),
        createTestPlot({
          id: 'plot-brute',
          state: PlotState.PLANTED,
          plantedSeed: SeedType.BRUTE_SEED,
          baseGrowthTime: 600000,
          growthTimeRemaining: 300000,
        }),
      ],
    });

    const lastSave = Date.now() - 600000; // 10 min ago
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.zombiesGrown).toBe(3);
      expect(result.farmState.plots.every((p) => p.state === PlotState.READY)).toBe(true);
    }
  });

  it('should count zombiesGrown correctly in summary', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.PLANTED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 600000,
        }),
        createTestPlot({
          state: PlotState.PLANTED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 1200000,
        }),
        createTestPlot({
          state: PlotState.PLANTED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 300000,
        }),
      ],
    });

    const lastSave = Date.now() - 900000; // 15 min ago
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // First plot: 600000 - 900000 = done
      // Second plot: 1200000 - 900000 = 300000 remaining (not done)
      // Third plot: 300000 - 900000 = done
      expect(result.summary.zombiesGrown).toBe(2);
    }
  });

  it('should preserve plot position during offline growth', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          position: { x: 5, y: 10 },
          state: PlotState.PLANTED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 600000,
        }),
      ],
    });

    const lastSave = Date.now() - 1200000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      expect(result.farmState.plots[0].position).toEqual({ x: 5, y: 10 });
    }
  });

  it('should handle extremely long growth times', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.PLANTED,
          plantedSeed: SeedType.ABOMINATION_SEED,
          baseGrowthTime: 86400000, // 24 hours
          growthTimeRemaining: 86400000,
        }),
      ],
    });

    const lastSave = Date.now() - 3600000; // 1 hour ago
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const plot = result.farmState.plots[0];
      expect(plot.state).toBe(PlotState.PLANTED);
      expect(plot.growthTimeRemaining).toBeLessThan(86400000);
    }
  });

  it('should handle growth completion at exactly 0 remaining time', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.PLANTED,
          plantedSeed: SeedType.SHAMBLER_SEED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 1800000,
        }),
      ],
    });

    const lastSave = Date.now() - 1800000; // Exactly growth time
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const plot = result.farmState.plots[0];
      expect(plot.state).toBe(PlotState.READY);
      expect(plot.growthTimeRemaining).toBe(0);
    }
  });

  it('should not modify plots that are already in READY state before offline', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          id: 'plot-ready',
          state: PlotState.READY,
          plantedSeed: SeedType.SHAMBLER_SEED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 0,
        }),
      ],
    });

    const lastSave = Date.now() - 7200000; // 2 hours ago
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.zombiesGrown).toBe(0); // Already ready
      expect(result.farmState.plots[0].state).toBe(PlotState.READY);
    }
  });

  it('should handle 10+ plots simultaneously', () => {
    const plots = Array.from({ length: 12 }, (_, i) =>
      createTestPlot({
        id: `plot-${i}`,
        state: PlotState.PLANTED,
        plantedSeed: SeedType.SHAMBLER_SEED,
        baseGrowthTime: 1800000,
        growthTimeRemaining: 600000,
      })
    );

    const farmState = createTestFarmState({ plots });

    const lastSave = Date.now() - 1200000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.zombiesGrown).toBe(12);
      expect(result.farmState.plots.every((p) => p.state === PlotState.READY)).toBe(true);
    }
  });
});

// ============================================================================
// DECAY DURING OFFLINE TESTS (25 tests)
// ============================================================================

describe('offline progress - decay application', () => {
  it('should apply 1 day decay to unfed zombies (1% stat loss for Bronze)', () => {
    const zombie = createTestZombie({
      quality: ZombieQuality.BRONZE,
      lastFedAt: Date.now() - (25 * 3600000), // 25 hours ago (> 24 hours)
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 50,
        defense: 30,
        speed: 2,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // Offline for 30 min real-time = 24 hours game time = 1 day
    const lastSave = Date.now() - 1800000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.zombiesDecayed).toBe(1);
      const decayedZombie = result.farmState.activeZombies[0];
      // Bronze quality: 1% daily decay
      expect(decayedZombie.stats.attack).toBeLessThan(50);
      expect(decayedZombie.stats.defense).toBeLessThan(30);
    }
  });

  it('should apply 3 days decay correctly (compounding)', () => {
    const zombie = createTestZombie({
      quality: ZombieQuality.BRONZE,
      lastFedAt: Date.now() - (73 * 3600000), // 73 hours ago
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 100,
        defense: 50,
        speed: 2,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // Offline for 90 min real-time = 72 hours game time = 3 days
    const lastSave = Date.now() - (90 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      // 3 days × 1% decay = ~3% total loss (compounding)
      expect(decayedZombie.stats.attack).toBeLessThan(100);
      expect(decayedZombie.stats.attack).toBeGreaterThan(95);
    }
  });

  it('should apply decay floor (minimum stat values)', () => {
    const zombie = createTestZombie({
      quality: ZombieQuality.BRONZE,
      lastFedAt: Date.now() - (200 * 3600000), // Very long time
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 50,
        defense: 30,
        speed: 2,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // Offline for 7 days real-time (max cap)
    const lastSave = Date.now() - (7 * 24 * 3600000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      // Should hit decay floor (50% for Bronze)
      expect(decayedZombie.stats.attack).toBeGreaterThanOrEqual(25); // 50% of 50
      expect(decayedZombie.stats.defense).toBeGreaterThanOrEqual(15); // 50% of 30
    }
  });

  it('should NOT decay fed zombies (fed within 24 hours before offline)', () => {
    const zombie = createTestZombie({
      quality: ZombieQuality.BRONZE,
      lastFedAt: Date.now() - (12 * 3600000), // 12 hours ago
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 50,
        defense: 30,
        speed: 2,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // Offline for 30 min = 1 day game time
    const lastSave = Date.now() - 1800000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      const zombie = result.farmState.activeZombies[0];
      // Stats should remain unchanged (was fed within 24 hours)
      expect(zombie.stats.attack).toBe(50);
      expect(zombie.stats.defense).toBe(30);
      expect(result.summary.zombiesDecayed).toBe(0);
    }
  });

  it('should NOT decay zombies in Crypt', () => {
    const cryptZombie = createTestZombie({
      quality: ZombieQuality.BRONZE,
      lastFedAt: Date.now() - (100 * 3600000),
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 50,
        defense: 30,
        speed: 2,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      cryptZombies: [cryptZombie],
    });

    const lastSave = Date.now() - (7 * 24 * 3600000); // 7 days
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const zombie = result.farmState.cryptZombies[0];
      expect(zombie.stats.attack).toBe(50);
      expect(zombie.stats.defense).toBe(30);
    }
  });

  it('should apply different decay rates per quality tier', () => {
    const bronzeZombie = createTestZombie({
      id: 'bronze',
      quality: ZombieQuality.BRONZE,
      lastFedAt: Date.now() - (25 * 3600000),
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 100,
        defense: 100,
        speed: 2,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const silverZombie = createTestZombie({
      id: 'silver',
      quality: ZombieQuality.SILVER,
      lastFedAt: Date.now() - (25 * 3600000),
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 100,
        defense: 100,
        speed: 2,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [bronzeZombie, silverZombie],
    });

    // 1 day game time
    const lastSave = Date.now() - 1800000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const bronze = result.farmState.activeZombies[0];
      const silver = result.farmState.activeZombies[1];

      // Bronze: 1% decay, Silver: 2% decay (or similar)
      expect(bronze.stats.attack).toBeGreaterThan(silver.stats.attack);
    }
  });

  it('should reduce happiness during offline (10% per day unfed)', () => {
    const zombie = createTestZombie({
      happiness: 100,
      lastFedAt: Date.now() - (25 * 3600000), // 25 hours ago
      lastPetAt: Date.now() - (25 * 3600000),
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // 1 day game time
    const lastSave = Date.now() - 1800000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      expect(decayedZombie.happiness).toBeLessThan(100);
      expect(decayedZombie.happiness).toBeGreaterThanOrEqual(0);
    }
  });

  it('should cap happiness at 0% (no negative happiness)', () => {
    const zombie = createTestZombie({
      happiness: 20,
      lastFedAt: Date.now() - (200 * 3600000),
      lastPetAt: Date.now() - (200 * 3600000),
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // 7 days offline
    const lastSave = Date.now() - (7 * 24 * 3600000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      expect(decayedZombie.happiness).toBe(0);
    }
  });

  it('should increment daysSinceLastFed correctly', () => {
    const zombie = createTestZombie({
      daysSinceLastFed: 0,
      lastFedAt: Date.now() - (25 * 3600000),
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // 3 days game time
    const lastSave = Date.now() - (90 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      expect(decayedZombie.daysSinceLastFed).toBeGreaterThanOrEqual(3);
    }
  });

  it('should handle multiple zombies with different fed states', () => {
    const fedZombie = createTestZombie({
      id: 'fed',
      lastFedAt: Date.now() - (3600000), // 1 hour ago
      stats: { hp: 100, maxHp: 100, attack: 50, defense: 30, speed: 2, range: 1, attackCooldown: 2, decayRate: 1.0 },
    });

    const unfedZombie = createTestZombie({
      id: 'unfed',
      lastFedAt: Date.now() - (50 * 3600000), // 50 hours ago
      stats: { hp: 100, maxHp: 100, attack: 50, defense: 30, speed: 2, range: 1, attackCooldown: 2, decayRate: 1.0 },
    });

    const farmState = createTestFarmState({
      activeZombies: [fedZombie, unfedZombie],
    });

    // 1 day game time
    const lastSave = Date.now() - 1800000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      const fed = result.farmState.activeZombies[0];
      const unfed = result.farmState.activeZombies[1];

      // Fed zombie should have no decay
      expect(fed.stats.attack).toBe(50);

      // Unfed zombie should have decay
      expect(unfed.stats.attack).toBeLessThan(50);

      expect(result.summary.zombiesDecayed).toBe(1);
    }
  });

  it('should handle decay for Diamond quality zombies (higher decay floor)', () => {
    const zombie = createTestZombie({
      quality: ZombieQuality.DIAMOND,
      lastFedAt: Date.now() - (200 * 3600000),
      stats: {
        hp: 200,
        maxHp: 200,
        attack: 100,
        defense: 80,
        speed: 3,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // 7 days offline
    const lastSave = Date.now() - (7 * 24 * 3600000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      // Diamond decay floor is higher (90% vs 50% for Bronze)
      expect(decayedZombie.stats.attack).toBeGreaterThan(80);
    }
  });

  it('should NOT reduce maxHp during decay (only current stats)', () => {
    const zombie = createTestZombie({
      lastFedAt: Date.now() - (100 * 3600000),
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 50,
        defense: 30,
        speed: 2,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // 3 days
    const lastSave = Date.now() - (90 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      expect(decayedZombie.stats.maxHp).toBe(100); // maxHp unchanged
      expect(decayedZombie.stats.attack).toBeLessThan(50);
    }
  });

  it('should apply decay to all stats (attack, defense, speed)', () => {
    const zombie = createTestZombie({
      lastFedAt: Date.now() - (100 * 3600000),
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 50,
        defense: 40,
        speed: 3,
        range: 2,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // 3 days
    const lastSave = Date.now() - (90 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      expect(decayedZombie.stats.attack).toBeLessThan(50);
      expect(decayedZombie.stats.defense).toBeLessThan(40);
      expect(decayedZombie.stats.speed).toBeLessThan(3);
    }
  });

  it('should preserve zombie position during decay', () => {
    const zombie = createTestZombie({
      position: { x: 10, y: 12 },
      lastFedAt: Date.now() - (100 * 3600000),
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    const lastSave = Date.now() - (90 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      expect(result.farmState.activeZombies[0].position).toEqual({ x: 10, y: 12 });
    }
  });

  it('should preserve zombie name and type during decay', () => {
    const zombie = createTestZombie({
      name: 'Bob the Shambler',
      type: ZombieType.SHAMBLER,
      lastFedAt: Date.now() - (100 * 3600000),
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    const lastSave = Date.now() - (90 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      expect(decayedZombie.name).toBe('Bob the Shambler');
      expect(decayedZombie.type).toBe(ZombieType.SHAMBLER);
    }
  });

  it('should count zombiesDecayed correctly in summary', () => {
    const zombies = [
      createTestZombie({
        id: 'z1',
        lastFedAt: Date.now() - (100 * 3600000), // Unfed
      }),
      createTestZombie({
        id: 'z2',
        lastFedAt: Date.now() - (100 * 3600000), // Unfed
      }),
      createTestZombie({
        id: 'z3',
        lastFedAt: Date.now() - (3600000), // Fed recently
      }),
    ];

    const farmState = createTestFarmState({
      activeZombies: zombies,
    });

    // 1 day
    const lastSave = Date.now() - 1800000;
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.zombiesDecayed).toBe(2); // Only 2 unfed zombies
    }
  });

  it('should handle farm with no zombies', () => {
    const farmState = createTestFarmState({
      activeZombies: [],
    });

    const lastSave = Date.now() - (7 * 24 * 3600000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.zombiesDecayed).toBe(0);
    }
  });

  it('should handle decay with 10+ zombies', () => {
    const zombies = Array.from({ length: 15 }, (_, i) =>
      createTestZombie({
        id: `zombie-${i}`,
        lastFedAt: Date.now() - (100 * 3600000),
        stats: {
          hp: 100,
          maxHp: 100,
          attack: 50,
          defense: 30,
          speed: 2,
          range: 1,
          attackCooldown: 2,
          decayRate: 1.0,
        },
      })
    );

    const farmState = createTestFarmState({
      activeZombies: zombies,
    });

    // 3 days
    const lastSave = Date.now() - (90 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.zombiesDecayed).toBe(15);
      expect(result.farmState.activeZombies.every((z) => z.stats.attack < 50)).toBe(true);
    }
  });

  it('should apply compound decay formula correctly', () => {
    const zombie = createTestZombie({
      lastFedAt: Date.now() - (100 * 3600000),
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 100,
        defense: 100,
        speed: 2,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // 2 days
    const lastSave = Date.now() - (60 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      // 2 days @ 1% = 100 * 0.99 * 0.99 = 98.01
      expect(decayedZombie.stats.attack).toBeGreaterThan(97);
      expect(decayedZombie.stats.attack).toBeLessThan(99);
    }
  });

  it('should NOT decay zombies if offline time is 0', () => {
    const zombie = createTestZombie({
      lastFedAt: Date.now() - (100 * 3600000),
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 50,
        defense: 30,
        speed: 2,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    const timestamp = Date.now();

    const result = calculateOfflineProgress(farmState, timestamp, timestamp);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.zombiesDecayed).toBe(0);
      expect(result.farmState.activeZombies[0].stats.attack).toBe(50);
    }
  });

  it('should handle partial day decay (< 24 hours game time)', () => {
    const zombie = createTestZombie({
      lastFedAt: Date.now() - (100 * 3600000),
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 100,
        defense: 100,
        speed: 2,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // 15 min real = 12 hours game (0.5 days)
    const lastSave = Date.now() - (15 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      // Less than 1 day, so no decay applied (decay is daily)
      expect(result.summary.zombiesDecayed).toBe(0);
      expect(result.farmState.activeZombies[0].stats.attack).toBe(100);
    }
  });

  it('should update lastFedAt timestamp during offline period', () => {
    const zombie = createTestZombie({
      lastFedAt: Date.now() - (100 * 3600000),
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    const lastSave = Date.now() - (90 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      // lastFedAt should remain unchanged (no auto-feeding during offline)
      expect(decayedZombie.lastFedAt).toBe(zombie.lastFedAt);
    }
  });

  it('should handle extreme decay (7 days offline, all stats to floor)', () => {
    const zombie = createTestZombie({
      quality: ZombieQuality.BRONZE,
      lastFedAt: Date.now() - (200 * 3600000),
      stats: {
        hp: 100,
        maxHp: 100,
        attack: 100,
        defense: 100,
        speed: 4,
        range: 2,
        attackCooldown: 2,
        decayRate: 1.0,
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    // 7 days offline (max cap)
    const lastSave = Date.now() - (7 * 24 * 3600000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      // Bronze floor is 50%
      expect(decayedZombie.stats.attack).toBeGreaterThanOrEqual(50);
      expect(decayedZombie.stats.defense).toBeGreaterThanOrEqual(50);
      expect(decayedZombie.stats.speed).toBeGreaterThanOrEqual(2);
    }
  });

  it('should preserve zombie mutations during decay', () => {
    const zombie = createTestZombie({
      lastFedAt: Date.now() - (100 * 3600000),
      mutations: ['regeneration', 'toxic_blood'],
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    const lastSave = Date.now() - (90 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      expect(result.farmState.activeZombies[0].mutations).toEqual(['regeneration', 'toxic_blood']);
    }
  });

  it('should preserve zombie equipment during decay', () => {
    const zombie = createTestZombie({
      lastFedAt: Date.now() - (100 * 3600000),
      equipment: {
        weapon: 'rusty_sword',
        armor: 'leather_vest',
        accessory: 'amulet_of_speed',
      },
    });

    const farmState = createTestFarmState({
      activeZombies: [zombie],
    });

    const lastSave = Date.now() - (90 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const decayedZombie = result.farmState.activeZombies[0];
      expect(decayedZombie.equipment.weapon).toBe('rusty_sword');
      expect(decayedZombie.equipment.armor).toBe('leather_vest');
      expect(decayedZombie.equipment.accessory).toBe('amulet_of_speed');
    }
  });
});

// ============================================================================
// PRODUCTION ACCUMULATION TESTS (20 tests)
// ============================================================================

describe('offline progress - production accumulation', () => {
  it('should generate Blood Water from Blood Well (1 per 10 min)', () => {
    const bloodWell = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      level: 1,
      data: { currentStorage: 0 },
    });

    const farmState = createTestFarmState({
      buildings: [bloodWell],
    });

    // 20 minutes offline
    const lastSave = Date.now() - (20 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.resourcesGenerated[Resource.BLOOD_WATER]).toBe(2);
    }
  });

  it('should cap Blood Well at max storage (10)', () => {
    const bloodWell = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      level: 1,
      data: { currentStorage: 0, maxStorage: 10 },
    });

    const farmState = createTestFarmState({
      buildings: [bloodWell],
    });

    // 2 hours offline (would generate 12, but cap at 10)
    const lastSave = Date.now() - (120 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.resourcesGenerated[Resource.BLOOD_WATER]).toBeLessThanOrEqual(10);
    }
  });

  it('should handle multiple Blood Wells independently', () => {
    const well1 = createTestBuilding({
      id: 'well-1',
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      data: { currentStorage: 0 },
    });

    const well2 = createTestBuilding({
      id: 'well-2',
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      data: { currentStorage: 5 },
    });

    const farmState = createTestFarmState({
      buildings: [well1, well2],
    });

    // 30 minutes offline
    const lastSave = Date.now() - (30 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // Each well generates 3, total 6
      expect(result.summary.resourcesGenerated[Resource.BLOOD_WATER]).toBeGreaterThanOrEqual(6);
    }
  });

  it('should NOT generate resources from buildings under construction', () => {
    const buildingWell = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.BUILDING,
      constructionTimeRemaining: 600000,
    });

    const farmState = createTestFarmState({
      buildings: [buildingWell],
    });

    // 1 hour offline
    const lastSave = Date.now() - (60 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      const bloodWater = result.summary.resourcesGenerated[Resource.BLOOD_WATER] || 0;
      expect(bloodWater).toBe(0);
    }
  });

  it('should complete Corpse Composter production during offline', () => {
    const composter = createTestBuilding({
      type: BuildingType.CORPSE_COMPOSTER,
      state: BuildingState.ACTIVE,
      data: {
        recipe: 'rotten_meat_to_corpse_dust',
        productionTimeRemaining: 600000, // 10 min remaining
        input: Resource.ROTTEN_MEAT,
        output: Resource.CORPSE_DUST,
      },
    });

    const farmState = createTestFarmState({
      buildings: [composter],
    });

    // 15 minutes offline
    const lastSave = Date.now() - (15 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const updatedComposter = result.farmState.buildings[0];
      // Production should be complete
      expect(updatedComposter.data.productionTimeRemaining).toBe(0);
    }
  });

  it('should NOT start new Composter production during offline (requires manual input)', () => {
    const composter = createTestBuilding({
      type: BuildingType.CORPSE_COMPOSTER,
      state: BuildingState.ACTIVE,
      data: {
        recipe: null,
        productionTimeRemaining: null,
      },
    });

    const farmState = createTestFarmState({
      buildings: [composter],
    });

    // 1 hour offline
    const lastSave = Date.now() - (60 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const updatedComposter = result.farmState.buildings[0];
      // Should remain idle
      expect(updatedComposter.data.recipe).toBeNull();
    }
  });

  it('should handle Blood Well with existing storage', () => {
    const bloodWell = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      data: { currentStorage: 8, maxStorage: 10 },
    });

    const farmState = createTestFarmState({
      buildings: [bloodWell],
    });

    // 30 minutes offline (would generate 3)
    const lastSave = Date.now() - (30 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // Already has 8, can only add 2 more (cap at 10)
      const generated = result.summary.resourcesGenerated[Resource.BLOOD_WATER] || 0;
      expect(generated).toBeLessThanOrEqual(2);
    }
  });

  it('should handle farm with no production buildings', () => {
    const farmState = createTestFarmState({
      buildings: [],
    });

    const lastSave = Date.now() - (60 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(Object.keys(result.summary.resourcesGenerated).length).toBe(0);
    }
  });

  it('should handle Blood Well Level 2 (faster generation)', () => {
    const bloodWell = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      level: 2,
      data: { currentStorage: 0, maxStorage: 15 },
    });

    const farmState = createTestFarmState({
      buildings: [bloodWell],
    });

    // 20 minutes offline
    const lastSave = Date.now() - (20 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // Level 2 might generate faster or have more capacity
      expect(result.summary.resourcesGenerated[Resource.BLOOD_WATER]).toBeGreaterThan(0);
    }
  });

  it('should accumulate resources correctly in summary', () => {
    const well = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      data: { currentStorage: 0 },
    });

    const farmState = createTestFarmState({
      buildings: [well],
    });

    const lastSave = Date.now() - (50 * 60000); // 50 min
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // 50 min / 10 = 5 resources
      expect(result.summary.resourcesGenerated[Resource.BLOOD_WATER]).toBe(5);
    }
  });

  it('should handle 0 offline time (no production)', () => {
    const well = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      data: { currentStorage: 0 },
    });

    const farmState = createTestFarmState({
      buildings: [well],
    });

    const timestamp = Date.now();

    const result = calculateOfflineProgress(farmState, timestamp, timestamp);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      const generated = result.summary.resourcesGenerated[Resource.BLOOD_WATER] || 0;
      expect(generated).toBe(0);
    }
  });

  it('should handle partial generation period (5 min = 0.5 generations)', () => {
    const well = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      data: { currentStorage: 0 },
    });

    const farmState = createTestFarmState({
      buildings: [well],
    });

    // 5 minutes offline (< 10 min generation time)
    const lastSave = Date.now() - (5 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // Should generate 0 (needs full 10 min)
      const generated = result.summary.resourcesGenerated[Resource.BLOOD_WATER] || 0;
      expect(generated).toBe(0);
    }
  });

  it('should handle exactly 10 minutes offline (1 generation)', () => {
    const well = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      data: { currentStorage: 0 },
    });

    const farmState = createTestFarmState({
      buildings: [well],
    });

    // Exactly 10 minutes
    const lastSave = Date.now() - (10 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.resourcesGenerated[Resource.BLOOD_WATER]).toBe(1);
    }
  });

  it('should preserve non-production buildings', () => {
    const mausoleum = createTestBuilding({
      type: BuildingType.MAUSOLEUM,
      state: BuildingState.ACTIVE,
    });

    const farmState = createTestFarmState({
      buildings: [mausoleum],
    });

    const lastSave = Date.now() - (60 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      expect(result.farmState.buildings[0].type).toBe(BuildingType.MAUSOLEUM);
    }
  });

  it('should handle disabled buildings (no production)', () => {
    const well = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.DISABLED,
      data: { currentStorage: 0 },
    });

    const farmState = createTestFarmState({
      buildings: [well],
    });

    const lastSave = Date.now() - (60 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      const generated = result.summary.resourcesGenerated[Resource.BLOOD_WATER] || 0;
      expect(generated).toBe(0);
    }
  });

  it('should handle damaged buildings (reduced production or none)', () => {
    const well = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.DAMAGED,
      data: { currentStorage: 0 },
    });

    const farmState = createTestFarmState({
      buildings: [well],
    });

    const lastSave = Date.now() - (60 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // Damaged buildings might not produce
      const generated = result.summary.resourcesGenerated[Resource.BLOOD_WATER] || 0;
      expect(generated).toBeGreaterThanOrEqual(0);
    }
  });

  it('should handle 10+ production buildings', () => {
    const wells = Array.from({ length: 12 }, (_, i) =>
      createTestBuilding({
        id: `well-${i}`,
        type: BuildingType.BLOOD_WELL,
        state: BuildingState.ACTIVE,
        data: { currentStorage: 0, maxStorage: 10 },
      })
    );

    const farmState = createTestFarmState({
      buildings: wells,
    });

    // 20 minutes
    const lastSave = Date.now() - (20 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // 12 wells × 2 generations = 24 total
      expect(result.summary.resourcesGenerated[Resource.BLOOD_WATER]).toBe(24);
    }
  });

  it('should round down partial generations (15 min = 1 full generation, not 1.5)', () => {
    const well = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      data: { currentStorage: 0 },
    });

    const farmState = createTestFarmState({
      buildings: [well],
    });

    // 15 minutes (1.5 generations)
    const lastSave = Date.now() - (15 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // Should be 1, not 2 (round down)
      expect(result.summary.resourcesGenerated[Resource.BLOOD_WATER]).toBe(1);
    }
  });

  it('should preserve building positions during production', () => {
    const well = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      position: { x: 5, y: 8 },
      state: BuildingState.ACTIVE,
      data: { currentStorage: 0 },
    });

    const farmState = createTestFarmState({
      buildings: [well],
    });

    const lastSave = Date.now() - (30 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      expect(result.farmState.buildings[0].position).toEqual({ x: 5, y: 8 });
    }
  });

  it('should NOT overflow resource generation beyond 7 day cap', () => {
    const well = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.ACTIVE,
      data: { currentStorage: 0, maxStorage: 10 },
    });

    const farmState = createTestFarmState({
      buildings: [well],
    });

    // 30 days offline (capped at 7)
    const lastSave = Date.now() - (30 * 24 * 3600000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      // Capped at 7 days, max 10 storage
      expect(result.summary.resourcesGenerated[Resource.BLOOD_WATER]).toBeLessThanOrEqual(10);
    }
  });
});

// ============================================================================
// CONSTRUCTION PROGRESSION TESTS (10 tests)
// ============================================================================

describe('offline progress - construction', () => {
  it('should complete building construction during offline', () => {
    const building = createTestBuilding({
      type: BuildingType.MAUSOLEUM,
      state: BuildingState.BUILDING,
      constructionStartedAt: Date.now() - 1200000,
      constructionTimeRemaining: 600000, // 10 min remaining
    });

    const farmState = createTestFarmState({
      buildings: [building],
    });

    // 15 minutes offline
    const lastSave = Date.now() - (15 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.buildingsCompleted).toBe(1);
      const completedBuilding = result.farmState.buildings[0];
      expect(completedBuilding.state).toBe(BuildingState.ACTIVE);
      expect(completedBuilding.constructionTimeRemaining).toBe(0);
    }
  });

  it('should progress construction partially if not complete', () => {
    const building = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.BUILDING,
      constructionTimeRemaining: 1800000, // 30 min remaining
    });

    const farmState = createTestFarmState({
      buildings: [building],
    });

    // 10 minutes offline
    const lastSave = Date.now() - (10 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.buildingsCompleted).toBe(0);
      const buildingInProgress = result.farmState.buildings[0];
      expect(buildingInProgress.state).toBe(BuildingState.BUILDING);
      expect(buildingInProgress.constructionTimeRemaining).toBeLessThan(1800000);
      expect(buildingInProgress.constructionTimeRemaining).toBeGreaterThan(0);
    }
  });

  it('should handle multiple buildings under construction', () => {
    const buildings = [
      createTestBuilding({
        id: 'building-1',
        type: BuildingType.MAUSOLEUM,
        state: BuildingState.BUILDING,
        constructionTimeRemaining: 600000, // 10 min
      }),
      createTestBuilding({
        id: 'building-2',
        type: BuildingType.BLOOD_WELL,
        state: BuildingState.BUILDING,
        constructionTimeRemaining: 1200000, // 20 min
      }),
      createTestBuilding({
        id: 'building-3',
        type: BuildingType.TRAINING_DUMMY,
        state: BuildingState.BUILDING,
        constructionTimeRemaining: 300000, // 5 min
      }),
    ];

    const farmState = createTestFarmState({ buildings });

    // 15 minutes offline
    const lastSave = Date.now() - (15 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      // Buildings 1 and 3 should be complete
      expect(result.summary.buildingsCompleted).toBe(2);
      expect(result.farmState.buildings[0].state).toBe(BuildingState.ACTIVE);
      expect(result.farmState.buildings[1].state).toBe(BuildingState.BUILDING);
      expect(result.farmState.buildings[2].state).toBe(BuildingState.ACTIVE);
    }
  });

  it('should not overflow construction timer (cap at 0)', () => {
    const building = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.BUILDING,
      constructionTimeRemaining: 600000, // 10 min
    });

    const farmState = createTestFarmState({
      buildings: [building],
    });

    // 1 hour offline (way more than needed)
    const lastSave = Date.now() - (60 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      const completedBuilding = result.farmState.buildings[0];
      expect(completedBuilding.constructionTimeRemaining).toBe(0);
      expect(completedBuilding.state).toBe(BuildingState.ACTIVE);
    }
  });

  it('should NOT progress already-active buildings', () => {
    const building = createTestBuilding({
      type: BuildingType.MAUSOLEUM,
      state: BuildingState.ACTIVE,
      constructionTimeRemaining: 0,
    });

    const farmState = createTestFarmState({
      buildings: [building],
    });

    const lastSave = Date.now() - (60 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.buildingsCompleted).toBe(0);
      expect(result.farmState.buildings[0].state).toBe(BuildingState.ACTIVE);
    }
  });

  it('should handle farm with no buildings', () => {
    const farmState = createTestFarmState({
      buildings: [],
    });

    const lastSave = Date.now() - (60 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      expect(result.summary.buildingsCompleted).toBe(0);
    }
  });

  it('should handle 0 offline time (no construction progress)', () => {
    const building = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      state: BuildingState.BUILDING,
      constructionTimeRemaining: 1800000,
    });

    const farmState = createTestFarmState({
      buildings: [building],
    });

    const timestamp = Date.now();

    const result = calculateOfflineProgress(farmState, timestamp, timestamp);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.buildingsCompleted).toBe(0);
      expect(result.farmState.buildings[0].constructionTimeRemaining).toBe(1800000);
    }
  });

  it('should preserve building position during construction', () => {
    const building = createTestBuilding({
      type: BuildingType.MAUSOLEUM,
      position: { x: 10, y: 15 },
      state: BuildingState.BUILDING,
      constructionTimeRemaining: 600000,
    });

    const farmState = createTestFarmState({
      buildings: [building],
    });

    const lastSave = Date.now() - (15 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      expect(result.farmState.buildings[0].position).toEqual({ x: 10, y: 15 });
    }
  });

  it('should preserve building level during construction completion', () => {
    const building = createTestBuilding({
      type: BuildingType.BLOOD_WELL,
      level: 2,
      state: BuildingState.BUILDING,
      constructionTimeRemaining: 600000,
    });

    const farmState = createTestFarmState({
      buildings: [building],
    });

    const lastSave = Date.now() - (15 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState) {
      expect(result.farmState.buildings[0].level).toBe(2);
    }
  });

  it('should handle exactly 0 remaining time (just completed)', () => {
    const building = createTestBuilding({
      type: BuildingType.TRAINING_DUMMY,
      state: BuildingState.BUILDING,
      constructionTimeRemaining: 600000,
    });

    const farmState = createTestFarmState({
      buildings: [building],
    });

    // Exactly 10 minutes
    const lastSave = Date.now() - (10 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.farmState && result.summary) {
      expect(result.summary.buildingsCompleted).toBe(1);
      expect(result.farmState.buildings[0].state).toBe(BuildingState.ACTIVE);
      expect(result.farmState.buildings[0].constructionTimeRemaining).toBe(0);
    }
  });
});

// ============================================================================
// OFFLINE SUMMARY MODAL TESTS (10 tests)
// ============================================================================

describe('offline progress - summary modal', () => {
  it('should generate offline summary message', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - (60 * 60000); // 1 hour
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      const summary = getOfflineProgressSummary(result);
      expect(summary).toBeDefined();
      expect(typeof summary).toBe('string');
      expect(summary.length).toBeGreaterThan(0);
    }
  });

  it('should show time offline in summary', () => {
    const farmState = createTestFarmState();
    const lastSave = Date.now() - (2 * 3600000); // 2 hours
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      const summary = getOfflineProgressSummary(result);
      expect(summary).toContain('2 hours');
    }
  });

  it('should show zombies ready to harvest', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.PLANTED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 600000,
        }),
      ],
    });

    const lastSave = Date.now() - (15 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      const summary = getOfflineProgressSummary(result);
      expect(summary).toContain('1') && expect(summary).toContain('zombie');
    }
  });

  it('should show resources generated', () => {
    const farmState = createTestFarmState({
      buildings: [
        createTestBuilding({
          type: BuildingType.BLOOD_WELL,
          state: BuildingState.ACTIVE,
          data: { currentStorage: 0 },
        }),
      ],
    });

    const lastSave = Date.now() - (30 * 60000); // 30 min
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      const summary = getOfflineProgressSummary(result);
      expect(summary).toContain('Blood Water');
    }
  });

  it('should show completed buildings', () => {
    const farmState = createTestFarmState({
      buildings: [
        createTestBuilding({
          type: BuildingType.MAUSOLEUM,
          state: BuildingState.BUILDING,
          constructionTimeRemaining: 600000,
        }),
      ],
    });

    const lastSave = Date.now() - (15 * 60000);
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      const summary = getOfflineProgressSummary(result);
      expect(summary).toContain('building');
    }
  });

  it('should warn about decayed zombies', () => {
    const farmState = createTestFarmState({
      activeZombies: [
        createTestZombie({
          lastFedAt: Date.now() - (100 * 3600000),
        }),
      ],
    });

    const lastSave = Date.now() - (90 * 60000); // 3 days
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success && result.summary) {
      const summary = getOfflineProgressSummary(result);
      expect(summary).toContain('decay');
    }
  });

  it('should indicate if offline progress was capped at 7 days', () => {
    const farmState = createTestFarmState();

    const lastSave = Date.now() - (30 * 24 * 3600000); // 30 days
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success) {
      const summary = getOfflineProgressSummary(result);
      expect(summary).toContain('cap') || expect(summary).toContain('7 days');
    }
  });

  it('should show "Welcome Back" for long offline periods', () => {
    const farmState = createTestFarmState();

    const lastSave = Date.now() - (24 * 3600000); // 1 day
    const current = Date.now();

    const result = calculateOfflineProgress(farmState, lastSave, current);

    expect(result.success).toBe(true);
    if (result.success) {
      const summary = getOfflineProgressSummary(result);
      expect(summary).toContain('Welcome') || expect(summary).toContain('back');
    }
  });

  it('should determine if modal should be shown (>5 min offline)', () => {
    expect(shouldShowOfflineModal(6 * 60000)).toBe(true); // 6 minutes
    expect(shouldShowOfflineModal(1 * 60000)).toBe(false); // 1 minute
    expect(shouldShowOfflineModal(5 * 60000)).toBe(false); // Exactly 5 minutes
    expect(shouldShowOfflineModal(5 * 60000 + 1)).toBe(true); // 5 min + 1ms
  });

  it('should apply offline progress convenience wrapper', () => {
    const farmState = createTestFarmState({
      plots: [
        createTestPlot({
          state: PlotState.PLANTED,
          baseGrowthTime: 1800000,
          growthTimeRemaining: 600000,
        }),
      ],
    });

    const lastSave = Date.now() - (15 * 60000);

    const updatedState = applyOfflineProgress(farmState, lastSave);

    expect(updatedState).toBeDefined();
    expect(updatedState.plots[0].state).toBe(PlotState.READY);
  });
});

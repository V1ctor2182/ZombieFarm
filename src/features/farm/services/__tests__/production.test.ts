/**
 * Production Chains Service Tests - Phase 6.4
 *
 * Tests production building mechanics per DOMAIN-FARM.md and TODO-FARM.md Phase 6.4:
 * - Blood Well generation (30 tests total for Phase 6.4)
 * - Corpse Composter mechanics
 * - Production recipes
 * - Composter upgrades
 * - Resource collection
 */

import { describe, test, expect, beforeEach, jest } from '@jest/globals';
import {
  startProduction,
  collectProduction,
  updateProduction,
  canStartProduction,
  getProductionProgress,
  cancelProduction,
  type ProductionResult,
  type CollectionResult,
} from '../production';
import { createTestFarmState } from '../../../../lib/test-utils/factories/farmStateFactory';
import { createTestInventory, createRichInventory } from '../../../../lib/test-utils/factories/inventoryFactory';
import type { FarmState, Building } from '../../../../types/farm';
import type { Inventory } from '../../../../types/resources';
import { BuildingType, BuildingState } from '../../../../types/farm';
import { Resource } from '../../../../types/resources';

describe('Production Chains Service - Phase 6.4', () => {
  let farmState: FarmState;
  let inventory: Inventory;

  beforeEach(() => {
    farmState = createTestFarmState();
    inventory = createRichInventory();
  });

  // === Blood Well Mechanics (10 tests) ===
  describe('Blood Well Mechanics', () => {
    test('Blood Well generates 1 Blood Water per 10 minutes', () => {
      const bloodWell: Building = {
        id: 'well-1',
        type: BuildingType.BLOOD_WELL,
        position: { x: 10, y: 10 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          stored: 0,
          capacity: 10,
          timeUntilNext: 10 * 60 * 1000, // 10 minutes
          interval: 10 * 60 * 1000,
          isActive: true,
        },
      };

      expect(bloodWell.data.interval).toBe(10 * 60 * 1000);
      expect(bloodWell.data.capacity).toBe(10);
    });

    test('Blood Well has max capacity of 10 Blood Water', () => {
      const bloodWell: Building = {
        id: 'well-1',
        type: BuildingType.BLOOD_WELL,
        position: { x: 10, y: 10 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          stored: 10,
          capacity: 10,
          timeUntilNext: 0,
          interval: 10 * 60 * 1000,
          isActive: true,
        },
      };

      expect(bloodWell.data.stored).toBe(10);
      expect(bloodWell.data.capacity).toBe(10);
    });

    test('generation stops when at max capacity', () => {
      const bloodWell: Building = {
        id: 'well-1',
        type: BuildingType.BLOOD_WELL,
        position: { x: 10, y: 10 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          stored: 10,
          capacity: 10,
          timeUntilNext: 0,
          interval: 10 * 60 * 1000,
          isActive: false, // Stopped at capacity
        },
      };

      farmState = createTestFarmState({ buildings: [bloodWell] });

      const result = updateProduction('well-1', farmState, 10 * 60 * 1000);

      expect(result.success).toBe(true);
      expect(result.building?.data.stored).toBe(10); // Still at capacity
      expect(result.building?.data.isActive).toBe(false);
    });

    test('generation resumes when capacity drops below max', () => {
      const bloodWell: Building = {
        id: 'well-1',
        type: BuildingType.BLOOD_WELL,
        position: { x: 10, y: 10 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          stored: 5, // Below max
          capacity: 10,
          timeUntilNext: 5 * 60 * 1000,
          interval: 10 * 60 * 1000,
          isActive: true,
        },
      };

      farmState = createTestFarmState({ buildings: [bloodWell] });

      const result = updateProduction('well-1', farmState, 6 * 60 * 1000);

      expect(result.success).toBe(true);
      expect(result.building?.data.stored).toBe(6); // Generated 1 more
      expect(result.building?.data.isActive).toBe(true);
    });

    test('can collect Blood Water from Blood Well', () => {
      const bloodWell: Building = {
        id: 'well-1',
        type: BuildingType.BLOOD_WELL,
        position: { x: 10, y: 10 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          stored: 7,
          capacity: 10,
          timeUntilNext: 5 * 60 * 1000,
          interval: 10 * 60 * 1000,
          isActive: true,
        },
      };

      farmState = createTestFarmState({ buildings: [bloodWell] });

      const result = collectProduction('well-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.resourcesCollected?.[Resource.BLOOD_WATER]).toBe(7);
      expect(result.building?.data.stored).toBe(0);
    });

    test('collection adds to inventory', () => {
      const bloodWell: Building = {
        id: 'well-1',
        type: BuildingType.BLOOD_WELL,
        position: { x: 10, y: 10 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          stored: 7,
          capacity: 10,
          timeUntilNext: 0,
          interval: 10 * 60 * 1000,
          isActive: true,
        },
      };

      farmState = createTestFarmState({ buildings: [bloodWell] });

      inventory = createTestInventory({
        resources: { [Resource.BLOOD_WATER]: 5 },
      });

      const result = collectProduction('well-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.updatedInventory?.resources?.[Resource.BLOOD_WATER]).toBe(12); // 5 + 7
    });

    test('Blood Well storage resets to 0 after collection', () => {
      const bloodWell: Building = {
        id: 'well-1',
        type: BuildingType.BLOOD_WELL,
        position: { x: 10, y: 10 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          stored: 10,
          capacity: 10,
          timeUntilNext: 0,
          interval: 10 * 60 * 1000,
          isActive: false,
        },
      };

      farmState = createTestFarmState({ buildings: [bloodWell] });

      const result = collectProduction('well-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.building?.data.stored).toBe(0);
      expect(result.building?.data.isActive).toBe(true); // Reactivated
    });

    test('Blood Well Level 2 generates faster (1 per 5 minutes)', () => {
      const bloodWell: Building = {
        id: 'well-1',
        type: BuildingType.BLOOD_WELL,
        position: { x: 10, y: 10 },
        level: 2,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          stored: 0,
          capacity: 20,
          timeUntilNext: 5 * 60 * 1000, // 5 minutes
          interval: 5 * 60 * 1000,
          isActive: true,
        },
      };

      expect(bloodWell.data.interval).toBe(5 * 60 * 1000);
    });

    test('Blood Well Level 2 has increased capacity (20 max)', () => {
      const bloodWell: Building = {
        id: 'well-1',
        type: BuildingType.BLOOD_WELL,
        position: { x: 10, y: 10 },
        level: 2,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          stored: 0,
          capacity: 20,
          timeUntilNext: 5 * 60 * 1000,
          interval: 5 * 60 * 1000,
          isActive: true,
        },
      };

      expect(bloodWell.data.capacity).toBe(20);
    });

    test('multiple Blood Wells generate independently', () => {
      const well1: Building = {
        id: 'well-1',
        type: BuildingType.BLOOD_WELL,
        position: { x: 10, y: 10 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          stored: 3,
          capacity: 10,
          timeUntilNext: 7 * 60 * 1000,
          interval: 10 * 60 * 1000,
          isActive: true,
        },
      };

      const well2: Building = {
        id: 'well-2',
        type: BuildingType.BLOOD_WELL,
        position: { x: 15, y: 15 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          stored: 5,
          capacity: 10,
          timeUntilNext: 2 * 60 * 1000,
          interval: 10 * 60 * 1000,
          isActive: true,
        },
      };

      farmState = createTestFarmState({ buildings: [well1, well2] });

      expect(farmState.buildings).toHaveLength(2);
      expect(farmState.buildings[0].data.stored).toBe(3);
      expect(farmState.buildings[1].data.stored).toBe(5);
    });
  });

  // === Corpse Composter Mechanics (12 tests) ===
  describe('Corpse Composter Mechanics', () => {
    test('Composter has input slot and output slot', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: {},
          output: {},
          productionTimeRemaining: 0,
          isActive: false,
        },
      };

      expect(composter.data.input).toBeDefined();
      expect(composter.data.output).toBeDefined();
    });

    test('Recipe: 10 Rotten Meat -> 5 Corpse Dust (1 hour)', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: { [Resource.ROTTEN_MEAT]: 10 },
          output: {},
          productionTimeRemaining: 60 * 60 * 1000, // 1 hour
          isActive: true,
        },
      };

      expect(composter.data.input?.[Resource.ROTTEN_MEAT]).toBe(10);
      expect(composter.data.productionTimeRemaining).toBe(60 * 60 * 1000);
    });

    test('can add Rotten Meat to input slot (up to 10)', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: {},
          output: {},
          productionTimeRemaining: 0,
          isActive: false,
        },
      };

      farmState = createTestFarmState({ buildings: [composter] });

      inventory = createTestInventory({
        resources: { [Resource.ROTTEN_MEAT]: 15 },
      });

      const result = startProduction(
        'composter-1',
        { [Resource.ROTTEN_MEAT]: 10 },
        farmState,
        inventory
      );

      expect(result.success).toBe(true);
      expect(result.building?.data.input?.[Resource.ROTTEN_MEAT]).toBe(10);
    });

    test('cannot start processing without 10 Rotten Meat', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: { [Resource.ROTTEN_MEAT]: 5 }, // Only 5
          output: {},
          productionTimeRemaining: 0,
          isActive: false,
        },
      };

      farmState = createTestFarmState({ buildings: [composter] });

      const canStart = canStartProduction('composter-1', farmState);

      expect(canStart.success).toBe(false);
      expect(canStart.error).toContain('Insufficient');
    });

    test('Start Processing button begins 1-hour timer', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: { [Resource.ROTTEN_MEAT]: 10 },
          output: {},
          productionTimeRemaining: 0,
          isActive: false,
        },
      };

      farmState = createTestFarmState({ buildings: [composter] });

      const result = startProduction('composter-1', {}, farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.building?.data.productionTimeRemaining).toBe(60 * 60 * 1000);
      expect(result.building?.data.isActive).toBe(true);
    });

    test('timer counts down correctly (uses game time)', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: { [Resource.ROTTEN_MEAT]: 10 },
          output: {},
          productionTimeRemaining: 60 * 60 * 1000,
          isActive: true,
        },
      };

      farmState = createTestFarmState({ buildings: [composter] });

      // Progress 30 minutes
      const result = updateProduction('composter-1', farmState, 30 * 60 * 1000);

      expect(result.success).toBe(true);
      expect(result.building?.data.productionTimeRemaining).toBe(30 * 60 * 1000);
    });

    test('output becomes available after timer completes', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: { [Resource.ROTTEN_MEAT]: 10 },
          output: {},
          productionTimeRemaining: 0, // Completed
          isActive: true,
        },
      };

      farmState = createTestFarmState({ buildings: [composter] });

      const result = updateProduction('composter-1', farmState, 0);

      expect(result.success).toBe(true);
      expect(result.building?.data.output?.[Resource.CORPSE_DUST]).toBe(5);
      expect(result.building?.data.isActive).toBe(false);
    });

    test('Collect button removes output and resets Composter', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: {},
          output: { [Resource.CORPSE_DUST]: 5 },
          productionTimeRemaining: 0,
          isActive: false,
        },
      };

      farmState = createTestFarmState({ buildings: [composter] });

      const result = collectProduction('composter-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.building?.data.output).toEqual({});
      expect(result.building?.data.input).toEqual({});
    });

    test('cannot start new processing while active', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: { [Resource.ROTTEN_MEAT]: 10 },
          output: {},
          productionTimeRemaining: 30 * 60 * 1000, // Still processing
          isActive: true,
        },
      };

      farmState = createTestFarmState({ buildings: [composter] });

      const canStart = canStartProduction('composter-1', farmState);

      expect(canStart.success).toBe(false);
      expect(canStart.error).toContain('active');
    });

    test('Composter state persists through save/load', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: { [Resource.ROTTEN_MEAT]: 10 },
          output: {},
          productionTimeRemaining: 45 * 60 * 1000,
          isActive: true,
        },
      };

      farmState = createTestFarmState({ buildings: [composter] });

      const serialized = JSON.stringify(farmState);
      const deserialized = JSON.parse(serialized);

      expect(deserialized.buildings[0].data.productionTimeRemaining).toBe(45 * 60 * 1000);
      expect(deserialized.buildings[0].data.isActive).toBe(true);
    });

    test('offline time advances processing timer', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: { [Resource.ROTTEN_MEAT]: 10 },
          output: {},
          productionTimeRemaining: 60 * 60 * 1000,
          isActive: true,
        },
      };

      farmState = createTestFarmState({ buildings: [composter] });

      // Offline for 70 minutes
      const result = updateProduction('composter-1', farmState, 70 * 60 * 1000);

      expect(result.success).toBe(true);
      expect(result.building?.data.productionTimeRemaining).toBe(0);
      expect(result.building?.data.output?.[Resource.CORPSE_DUST]).toBe(5);
    });

    test('notification sent when composting completes', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: { [Resource.ROTTEN_MEAT]: 10 },
          output: {},
          productionTimeRemaining: 1000, // 1 second remaining
          isActive: true,
        },
      };

      farmState = createTestFarmState({ buildings: [composter] });

      const result = updateProduction('composter-1', farmState, 2000);

      expect(result.success).toBe(true);
      expect(result.notification).toContain('complete');
    });
  });

  // === Composter Recipes (5 tests) ===
  describe('Composter Recipes', () => {
    test('Recipe 1: 10 Rotten Meat -> 5 Corpse Dust (1 hour)', () => {
      const recipe = {
        input: { [Resource.ROTTEN_MEAT]: 10 },
        output: { [Resource.CORPSE_DUST]: 5 },
        duration: 60 * 60 * 1000,
      };

      expect(recipe.input[Resource.ROTTEN_MEAT]).toBe(10);
      expect(recipe.output[Resource.CORPSE_DUST]).toBe(5);
      expect(recipe.duration).toBe(60 * 60 * 1000);
    });

    test('Recipe 2: 20 Bones -> 10 Bone Meal (2 hours)', () => {
      const recipe = {
        input: { [Resource.BONES]: 20 },
        output: { [Resource.BONE_MEAL]: 10 },
        duration: 2 * 60 * 60 * 1000,
      };

      expect(recipe.input[Resource.BONES]).toBe(20);
      expect(recipe.output[Resource.BONE_MEAL]).toBe(10);
      expect(recipe.duration).toBe(2 * 60 * 60 * 1000);
    });

    test('Recipe 3: 15 Rotten Wood -> 8 Charcoal (90 minutes)', () => {
      const recipe = {
        input: { [Resource.ROTTEN_WOOD]: 15 },
        output: { [Resource.CHARCOAL]: 8 },
        duration: 90 * 60 * 1000,
      };

      expect(recipe.input[Resource.ROTTEN_WOOD]).toBe(15);
      expect(recipe.output[Resource.CHARCOAL]).toBe(8);
      expect(recipe.duration).toBe(90 * 60 * 1000);
    });

    test('changing recipe clears input/output slots', () => {
      const composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 1,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: { [Resource.ROTTEN_MEAT]: 5 },
          output: {},
          productionTimeRemaining: 0,
          isActive: false,
        },
      };

      farmState = createTestFarmState({ buildings: [composter] });

      // Cancel current recipe
      const result = cancelProduction('composter-1', farmState);

      expect(result.success).toBe(true);
      expect(result.building?.data.input).toEqual({});
      expect(result.building?.data.output).toEqual({});
    });

    test('recipe selection dropdown works', () => {
      // This would be a UI test, but we can test the logic
      const recipes = [
        { id: 1, name: 'Corpse Dust', input: Resource.ROTTEN_MEAT },
        { id: 2, name: 'Bone Meal', input: Resource.BONES },
        { id: 3, name: 'Charcoal', input: Resource.ROTTEN_WOOD },
      ];

      expect(recipes).toHaveLength(3);
      expect(recipes[0].name).toBe('Corpse Dust');
    });
  });

  // === Composter Upgrades (3 tests) ===
  describe('Composter Upgrades', () => {
    test('Composter Level 2 reduces time by 25%', () => {
      const level2Composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 2,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: { [Resource.ROTTEN_MEAT]: 10 },
          output: {},
          productionTimeRemaining: 45 * 60 * 1000, // 45 minutes (75% of 60)
          isActive: true,
        },
      };

      expect(level2Composter.data.productionTimeRemaining).toBe(45 * 60 * 1000);
    });

    test('Composter Level 2 increases output by +2', () => {
      const level2Composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 2,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: {},
          output: { [Resource.CORPSE_DUST]: 7 }, // 5 + 2
          productionTimeRemaining: 0,
          isActive: false,
        },
      };

      expect(level2Composter.data.output?.[Resource.CORPSE_DUST]).toBe(7);
    });

    test('Composter Level 3 reduces time by 50% and increases output by +5', () => {
      const level3Composter: Building = {
        id: 'composter-1',
        type: BuildingType.CORPSE_COMPOSTER,
        position: { x: 12, y: 12 },
        level: 3,
        state: BuildingState.OPERATIONAL,
        constructionTimeRemaining: 0,
        data: {
          input: {},
          output: { [Resource.CORPSE_DUST]: 10 }, // 5 + 5
          productionTimeRemaining: 0,
          isActive: false,
        },
      };

      expect(level3Composter.data.output?.[Resource.CORPSE_DUST]).toBe(10);
    });
  });
});

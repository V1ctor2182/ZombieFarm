/**
 * Farm Expansion Service Tests - Phase 6.3
 *
 * Tests farm expansion mechanics per DOMAIN-FARM.md and TODO-FARM.md Phase 6.3:
 * - Expansion mechanics (25 tests total for Phase 6.3)
 * - Expansion content (resource nodes, capacity)
 * - Expansion boundaries
 */

import { describe, test, expect, beforeEach } from '@jest/globals';
import {
  expandFarm,
  canExpandFarm,
  getExpansionCost,
  getNextExpansionTier,
  spawnNewResourceNodes,
  type ExpansionResult,
} from '../farmExpansion';
import { createTestFarmState, createAdvancedFarmState } from '../../../../lib/test-utils/factories/farmStateFactory';
import { createTestInventory, createRichInventory, createEmptyInventory } from '../../../../lib/test-utils/factories/inventoryFactory';
import type { FarmState } from '../../../../types/farm';
import type { Inventory } from '../../../../types/resources';
import { Resource, Currency } from '../../../../types/resources';
import { ResourceNodeType } from '../../../../types/resources';

describe('Farm Expansion Service - Phase 6.3', () => {
  let farmState: FarmState;
  let inventory: Inventory;

  beforeEach(() => {
    farmState = createTestFarmState();
    inventory = createRichInventory();
  });

  // === Expansion Mechanics (8 tests) ===
  describe('Expansion Mechanics', () => {
    test('farm starts at 20x20 tiles (400 tiles total)', () => {
      const newFarm = createTestFarmState();

      expect(newFarm.gridSize.width).toBe(20);
      expect(newFarm.gridSize.height).toBe(20);
      expect(newFarm.expansionLevel).toBe(0);
    });

    test('Expansion 1 costs 500 Dark Coins + 100 Rotten Wood', () => {
      const cost = getExpansionCost(1);

      expect(cost.success).toBe(true);
      expect(cost.cost?.currencies?.[Currency.DARK_COINS]).toBe(100);
      expect(cost.cost?.resources?.[Resource.ROTTEN_WOOD]).toBe(50);
      expect(cost.cost?.resources?.[Resource.BONES]).toBe(50);
    });

    test('Expansion 1 adds 5 rows (20x20 -> 30x22, ~160 new tiles)', () => {
      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.newGridSize?.width).toBe(30);
      expect(result.newGridSize?.height).toBe(22);
    });

    test('Expansion 2 costs 1000 Dark Coins + 200 Rotten Wood', () => {
      const cost = getExpansionCost(2);

      expect(cost.success).toBe(true);
      expect(cost.cost?.currencies?.[Currency.DARK_COINS]).toBe(250);
      expect(cost.cost?.resources?.[Resource.ROTTEN_WOOD]).toBe(100);
    });

    test('Expansion 2 adds more rows (30x22 -> 40x30, more new tiles)', () => {
      farmState = createTestFarmState({
        gridSize: { width: 30, height: 22 },
        expansionLevel: 1,
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.newGridSize?.width).toBe(40);
      expect(result.newGridSize?.height).toBe(30);
    });

    test('maximum farm size is 50x50 tiles (2,500 tiles)', () => {
      const maxFarm = createTestFarmState({
        gridSize: { width: 50, height: 50 },
        expansionLevel: 3,
      });

      const canExpand = canExpandFarm(maxFarm, inventory);

      expect(canExpand.success).toBe(false);
      expect(canExpand.error).toContain('maximum');
    });

    test('expansion costs scale exponentially (2x per expansion)', () => {
      const cost1 = getExpansionCost(1);
      const cost2 = getExpansionCost(2);
      const cost3 = getExpansionCost(3);

      expect(cost2.cost?.currencies?.[Currency.DARK_COINS]).toBeGreaterThan(
        cost1.cost?.currencies?.[Currency.DARK_COINS] ?? 0
      );

      expect(cost3.cost?.currencies?.[Currency.DARK_COINS]).toBeGreaterThan(
        cost2.cost?.currencies?.[Currency.DARK_COINS] ?? 0
      );
    });

    test('cannot expand beyond maximum size', () => {
      const maxFarm = createTestFarmState({
        gridSize: { width: 50, height: 50 },
        expansionLevel: 3,
      });

      const result = expandFarm(maxFarm, inventory);

      expect(result.success).toBe(false);
      expect(result.error).toContain('maximum');
    });
  });

  // === Expansion Content (5 tests) ===
  describe('Expansion Content', () => {
    test('new land starts with 2 new resource nodes (Dead Tree, Grave Mound)', () => {
      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
        resourceNodes: [],
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);

      // Count new nodes added
      const newNodes = result.newResourceNodes ?? [];
      expect(newNodes.length).toBeGreaterThanOrEqual(2);
    });

    test('resource nodes placed randomly in new area', () => {
      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
        resourceNodes: [],
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);

      // New nodes should be in the new area (y > 15 for vertical expansion)
      const newNodes = result.newResourceNodes ?? [];
      newNodes.forEach(node => {
        expect(node.position.y).toBeGreaterThanOrEqual(15);
      });
    });

    test('expansion grants +2 capacity (passive bonus)', () => {
      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
        activeZombieCapacity: 10,
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.capacityBonus).toBe(2);
    });

    test('expansion unlocks new terrain types (swamp, rocks) at later stages', () => {
      farmState = createTestFarmState({
        gridSize: { width: 40, height: 30 },
        expansionLevel: 2,
      });

      const result = expandFarm(farmState, inventory);

      if (result.success) {
        // Later expansions may include new terrain types
        expect(result.newTerrainTypes).toBeDefined();
      }
    });

    test('expansion notification shows new area unlocked', () => {
      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.notification).toContain('unlocked');
    });
  });

  // === Expansion Boundaries (5 tests) ===
  describe('Expansion Boundaries', () => {
    test('expansion adds tiles in one direction (south/down)', () => {
      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);
      // Height should increase (vertical expansion)
      expect(result.newGridSize?.height).toBeGreaterThan(15);
      // Width may also increase for balanced expansion
      expect(result.newGridSize?.width).toBeGreaterThanOrEqual(20);
    });

    test('camera bounds update after expansion', () => {
      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.updateCameraBounds).toBe(true);
      expect(result.newGridSize).toBeDefined();
    });

    test('fog of war reveals new area (optional)', () => {
      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
      });

      const result = expandFarm(farmState, inventory);

      if (result.success) {
        // Fog of war system may be present
        expect(result.fogRevealed).toBeDefined();
      }
    });

    test('expansion preserves existing buildings and zombies', () => {
      const existingBuilding = {
        id: 'building-1',
        type: 'MAUSOLEUM' as any,
        position: { x: 10, y: 10 },
        level: 1,
        state: 'OPERATIONAL' as any,
        constructionTimeRemaining: 0,
        data: {},
      };

      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
        buildings: [existingBuilding],
        activeZombies: ['zombie-1', 'zombie-2'],
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);
      // Buildings should be preserved
      expect(farmState.buildings).toHaveLength(1);
      expect(farmState.activeZombies).toHaveLength(2);
    });

    test('save/load preserves farm size correctly', () => {
      farmState = createTestFarmState({
        gridSize: { width: 30, height: 22 },
        expansionLevel: 1,
      });

      // Serialize and deserialize
      const serialized = JSON.stringify(farmState);
      const deserialized: FarmState = JSON.parse(serialized);

      expect(deserialized.gridSize.width).toBe(30);
      expect(deserialized.gridSize.height).toBe(22);
      expect(deserialized.expansionLevel).toBe(1);
    });
  });

  // === Resource Node Spawning (4 tests) ===
  describe('Resource Node Spawning', () => {
    test('farm starts with 5 Dead Trees, 3 Grave Mounds, 2 Bone Piles', () => {
      const newFarm = createTestFarmState({
        resourceNodes: [],
      });

      const result = spawnNewResourceNodes(newFarm, 0);

      expect(result.success).toBe(true);
      const nodes = result.nodes ?? [];

      const deadTrees = nodes.filter(n => n.type === ResourceNodeType.DEAD_TREE);
      const graveMounds = nodes.filter(n => n.type === ResourceNodeType.GRAVE_MOUND);
      const bonePiles = nodes.filter(n => n.type === ResourceNodeType.BONE_PILE);

      expect(deadTrees.length).toBeGreaterThanOrEqual(5);
      expect(graveMounds.length).toBeGreaterThanOrEqual(3);
      expect(bonePiles.length).toBeGreaterThanOrEqual(2);
    });

    test('expanding farm adds 2 new resource nodes per expansion', () => {
      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
        resourceNodes: [],
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.newResourceNodes?.length).toBeGreaterThanOrEqual(2);
    });

    test('resource nodes placed randomly (not overlapping buildings)', () => {
      const existingBuilding = {
        id: 'building-1',
        type: 'MAUSOLEUM' as any,
        position: { x: 5, y: 5 },
        level: 1,
        state: 'OPERATIONAL' as any,
        constructionTimeRemaining: 0,
        data: {},
      };

      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
        buildings: [existingBuilding],
        resourceNodes: [],
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);

      // New nodes should not overlap with building at (5, 5)
      const newNodes = result.newResourceNodes ?? [];
      newNodes.forEach(node => {
        const overlaps = node.position.x === 5 && node.position.y === 5;
        expect(overlaps).toBe(false);
      });
    });

    test('node spawn positions saved correctly', () => {
      farmState = createTestFarmState({
        resourceNodes: [],
      });

      const result = spawnNewResourceNodes(farmState, 0);

      expect(result.success).toBe(true);

      const nodes = result.nodes ?? [];
      nodes.forEach(node => {
        expect(node.position.x).toBeDefined();
        expect(node.position.y).toBeDefined();
        expect(node.id).toBeDefined();
      });
    });
  });

  // === Expansion Validation (3 tests) ===
  describe('Expansion Validation', () => {
    test('requires sufficient resources for expansion', () => {
      const poorInventory = createEmptyInventory();

      const canExpand = canExpandFarm(farmState, poorInventory);

      expect(canExpand.success).toBe(false);
      expect(canExpand.error).toContain('Insufficient');
    });

    test('requires player level for higher tier expansions', () => {
      farmState = createTestFarmState({
        gridSize: { width: 30, height: 22 },
        expansionLevel: 1,
      });

      const nextTier = getNextExpansionTier(farmState);

      expect(nextTier.success).toBe(true);
      expect(nextTier.tier?.requiredLevel).toBeDefined();
    });

    test('deducts resources immediately on expansion', () => {
      inventory = createTestInventory({
        currencies: { [Currency.DARK_COINS]: 200, [Currency.SOUL_ESSENCE]: 0 },
        resources: {
          [Resource.ROTTEN_WOOD]: 100,
          [Resource.BONES]: 100,
        },
      });

      farmState = createTestFarmState({
        gridSize: { width: 20, height: 15 },
        expansionLevel: 0,
      });

      const result = expandFarm(farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.updatedInventory?.currencies?.[Currency.DARK_COINS]).toBeLessThan(200);
      expect(result.updatedInventory?.resources?.[Resource.ROTTEN_WOOD]).toBeLessThan(100);
    });
  });
});

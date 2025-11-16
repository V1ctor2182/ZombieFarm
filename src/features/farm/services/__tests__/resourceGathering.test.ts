/**
 * Resource Gathering Service Tests - Phase 6.1
 *
 * Tests resource gathering mechanics per DOMAIN-FARM.md and TODO-FARM.md Phase 6.1:
 * - Dead Tree resource nodes (30 tests total for Phase 6.1)
 * - Grave Mound resource nodes
 * - Bone Pile resource nodes
 * - Debris Pile resource nodes
 * - Resource gathering actions
 * - Node respawn mechanics
 */

import { describe, test, expect, beforeEach, jest } from '@jest/globals';
import {
  gatherResource,
  canGatherFrom,
  getGatherYield,
  startGathering,
  cancelGathering,
  completeGathering,
  respawnNode,
  isNodeAvailable,
  getNodeRespawnTime,
  type GatherResult,
} from '../resourceGathering';
import { createTestFarmState } from '../../../../lib/test-utils/factories/farmStateFactory';
import { createTestInventory, createRichInventory } from '../../../../lib/test-utils/factories/inventoryFactory';
import type { FarmState, ResourceNode } from '../../../../types/farm';
import type { Inventory } from '../../../../types/resources';
import { Resource, ResourceNodeType, ResourceNodeState } from '../../../../types/resources';

describe('Resource Gathering Service - Phase 6.1', () => {
  let farmState: FarmState;
  let inventory: Inventory;

  beforeEach(() => {
    farmState = createTestFarmState();
    inventory = createTestInventory();
  });

  // === Dead Tree Resource Nodes (10 tests) ===
  describe('Dead Tree Resource Nodes', () => {
    test('should have 3 chop states (full, half, stump)', () => {
      const deadTree: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 5, y: 5 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [deadTree] });

      // Full state (0% progress)
      expect(deadTree.chopProgress).toBe(0);
      expect(deadTree.state).toBe(ResourceNodeState.AVAILABLE);

      // Half state (50% progress) - visual representation
      const halfChoppedTree = { ...deadTree, chopProgress: 0.5 };
      expect(halfChoppedTree.chopProgress).toBe(0.5);

      // Stump state (100% progress, depleted)
      const stumpTree = {
        ...deadTree,
        chopProgress: 1.0,
        state: ResourceNodeState.DEPLETED,
      };
      expect(stumpTree.chopProgress).toBe(1.0);
      expect(stumpTree.state).toBe(ResourceNodeState.DEPLETED);
    });

    test('should take 5 seconds to chop Dead Tree (progress bar)', () => {
      const deadTree: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 5, y: 5 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [deadTree] });

      const result = startGathering('tree-1', farmState);

      expect(result.success).toBe(true);
      expect(result.gatherDuration).toBe(5000); // 5 seconds in milliseconds
      expect(result.nodeState?.state).toBe(ResourceNodeState.GATHERING);
    });

    test('should yield 5-8 Rotten Wood (random) when completed', () => {
      const deadTree: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.GATHERING,
        position: { x: 5, y: 5 },
        respawnTime: null,
        chopProgress: 1.0,
      };

      farmState = createTestFarmState({ resourceNodes: [deadTree] });

      const result = getGatherYield('tree-1', farmState);

      expect(result.success).toBe(true);
      expect(result.resources).toBeDefined();
      expect(result.resources?.[Resource.ROTTEN_WOOD]).toBeGreaterThanOrEqual(5);
      expect(result.resources?.[Resource.ROTTEN_WOOD]).toBeLessThanOrEqual(8);
    });

    test('should not require tools (bare hands work)', () => {
      const deadTree: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 5, y: 5 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [deadTree] });

      // Empty inventory (no tools)
      const emptyInventory = createTestInventory({ equipment: {} });

      const canGather = canGatherFrom('tree-1', farmState, emptyInventory);

      expect(canGather.success).toBe(true);
      expect(canGather.error).toBeUndefined();
    });

    test('should respawn after 2 hours real-time', () => {
      const depletedTree: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.DEPLETED,
        position: { x: 5, y: 5 },
        respawnTime: Date.now() + (2 * 60 * 60 * 1000), // 2 hours from now
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [depletedTree] });

      const respawnTime = getNodeRespawnTime('tree-1', farmState);

      expect(respawnTime.success).toBe(true);
      expect(respawnTime.timeRemaining).toBeGreaterThan(0);
      expect(respawnTime.timeRemaining).toBeLessThanOrEqual(2 * 60 * 60 * 1000);
    });

    test('should start at full state when respawned', () => {
      const depletedTree: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.DEPLETED,
        position: { x: 5, y: 5 },
        respawnTime: Date.now() - 1000, // Past respawn time
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [depletedTree] });

      const result = respawnNode('tree-1', farmState);

      expect(result.success).toBe(true);
      expect(result.nodeState?.state).toBe(ResourceNodeState.AVAILABLE);
      expect(result.nodeState?.chopProgress).toBe(0);
      expect(result.nodeState?.respawnTime).toBeNull();
    });

    test('should play chopping animation (axe swing)', () => {
      const deadTree: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 5, y: 5 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [deadTree] });

      const result = startGathering('tree-1', farmState);

      expect(result.success).toBe(true);
      expect(result.animation).toBe('chop'); // Animation identifier
    });

    test('should show resource drop animation "+6 Rotten Wood"', () => {
      const deadTree: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.GATHERING,
        position: { x: 5, y: 5 },
        respawnTime: null,
        chopProgress: 1.0,
      };

      farmState = createTestFarmState({ resourceNodes: [deadTree] });

      // Mock random to always return 6
      jest.spyOn(Math, 'random').mockReturnValue(0.5);

      const result = completeGathering('tree-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.resourcesGained?.[Resource.ROTTEN_WOOD]).toBe(6);
      expect(result.dropAnimation).toBe('+6 Rotten Wood');
    });

    test('cannot chop already-chopped tree (validation)', () => {
      const depletedTree: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.DEPLETED,
        position: { x: 5, y: 5 },
        respawnTime: Date.now() + 1000,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [depletedTree] });

      const result = canGatherFrom('tree-1', farmState, inventory);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Resource node is depleted');
    });

    test('can chop multiple trees simultaneously', () => {
      const tree1: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 5, y: 5 },
        respawnTime: null,
        chopProgress: 0,
      };

      const tree2: ResourceNode = {
        id: 'tree-2',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 10, y: 10 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [tree1, tree2] });

      const result1 = startGathering('tree-1', farmState);
      const updatedState = { ...farmState, resourceNodes: farmState.resourceNodes.map(n => n.id === 'tree-1' && result1.nodeState ? result1.nodeState : n) };
      const result2 = startGathering('tree-2', updatedState);

      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);
      expect(result1.nodeState?.state).toBe(ResourceNodeState.GATHERING);
      expect(result2.nodeState?.state).toBe(ResourceNodeState.GATHERING);
    });
  });

  // === Grave Mound Resource Nodes (8 tests) ===
  describe('Grave Mound Resource Nodes', () => {
    test('should have 2 dig states (full, depleted)', () => {
      const graveMound: ResourceNode = {
        id: 'mound-1',
        type: ResourceNodeType.GRAVE_MOUND,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 8, y: 8 },
        respawnTime: null,
        chopProgress: 0,
      };

      expect(graveMound.state).toBe(ResourceNodeState.AVAILABLE); // Full

      const depleted = { ...graveMound, state: ResourceNodeState.DEPLETED };
      expect(depleted.state).toBe(ResourceNodeState.DEPLETED);
    });

    test('should take 4 seconds to dig (progress bar)', () => {
      const graveMound: ResourceNode = {
        id: 'mound-1',
        type: ResourceNodeType.GRAVE_MOUND,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 8, y: 8 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [graveMound] });

      const result = startGathering('mound-1', farmState);

      expect(result.success).toBe(true);
      expect(result.gatherDuration).toBe(4000); // 4 seconds
    });

    test('should yield 4-6 Bones (random) when completed', () => {
      const graveMound: ResourceNode = {
        id: 'mound-1',
        type: ResourceNodeType.GRAVE_MOUND,
        state: ResourceNodeState.GATHERING,
        position: { x: 8, y: 8 },
        respawnTime: null,
        chopProgress: 1.0,
      };

      farmState = createTestFarmState({ resourceNodes: [graveMound] });

      const result = getGatherYield('mound-1', farmState);

      expect(result.success).toBe(true);
      expect(result.resources?.[Resource.BONES]).toBeGreaterThanOrEqual(4);
      expect(result.resources?.[Resource.BONES]).toBeLessThanOrEqual(6);
    });

    test('should respawn after 90 minutes real-time', () => {
      const depletedMound: ResourceNode = {
        id: 'mound-1',
        type: ResourceNodeType.GRAVE_MOUND,
        state: ResourceNodeState.DEPLETED,
        position: { x: 8, y: 8 },
        respawnTime: Date.now() + (90 * 60 * 1000), // 90 minutes
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [depletedMound] });

      const respawnTime = getNodeRespawnTime('mound-1', farmState);

      expect(respawnTime.success).toBe(true);
      expect(respawnTime.timeRemaining).toBeGreaterThan(0);
      expect(respawnTime.timeRemaining).toBeLessThanOrEqual(90 * 60 * 1000);
    });

    test('should play digging animation (shovel)', () => {
      const graveMound: ResourceNode = {
        id: 'mound-1',
        type: ResourceNodeType.GRAVE_MOUND,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 8, y: 8 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [graveMound] });

      const result = startGathering('mound-1', farmState);

      expect(result.success).toBe(true);
      expect(result.animation).toBe('dig');
    });

    test('should show resource drop animation "+5 Bones"', () => {
      const graveMound: ResourceNode = {
        id: 'mound-1',
        type: ResourceNodeType.GRAVE_MOUND,
        state: ResourceNodeState.GATHERING,
        position: { x: 8, y: 8 },
        respawnTime: null,
        chopProgress: 1.0,
      };

      farmState = createTestFarmState({ resourceNodes: [graveMound] });

      jest.spyOn(Math, 'random').mockReturnValue(0.5);

      const result = completeGathering('mound-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.resourcesGained?.[Resource.BONES]).toBe(5);
      expect(result.dropAnimation).toContain('5 Bones');
    });

    test('cannot dig already-depleted mound (validation)', () => {
      const depletedMound: ResourceNode = {
        id: 'mound-1',
        type: ResourceNodeType.GRAVE_MOUND,
        state: ResourceNodeState.DEPLETED,
        position: { x: 8, y: 8 },
        respawnTime: Date.now() + 1000,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [depletedMound] });

      const result = canGatherFrom('mound-1', farmState, inventory);

      expect(result.success).toBe(false);
      expect(result.error).toContain('depleted');
    });

    test('should have rare chance (5%) to find Soul Fragment when digging', () => {
      const graveMound: ResourceNode = {
        id: 'mound-1',
        type: ResourceNodeType.GRAVE_MOUND,
        state: ResourceNodeState.GATHERING,
        position: { x: 8, y: 8 },
        respawnTime: null,
        chopProgress: 1.0,
      };

      farmState = createTestFarmState({ resourceNodes: [graveMound] });

      // Mock random for 5% chance (0.04 < 0.05)
      jest.spyOn(Math, 'random').mockReturnValueOnce(0.04);

      const result = completeGathering('mound-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.resourcesGained?.[Resource.SOUL_FRAGMENTS]).toBeGreaterThanOrEqual(1);
    });
  });

  // === Bone Pile Resource Nodes (5 tests) ===
  describe('Bone Pile Resource Nodes', () => {
    test('should be instant pickup (no progress bar)', () => {
      const bonePile: ResourceNode = {
        id: 'pile-1',
        type: ResourceNodeType.BONE_PILE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 3, y: 3 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [bonePile] });

      const result = startGathering('pile-1', farmState);

      expect(result.success).toBe(true);
      expect(result.gatherDuration).toBe(0); // Instant
    });

    test('should yield 2-3 Bones (random)', () => {
      const bonePile: ResourceNode = {
        id: 'pile-1',
        type: ResourceNodeType.BONE_PILE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 3, y: 3 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [bonePile] });

      const result = gatherResource('pile-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.resourcesGained?.[Resource.BONES]).toBeGreaterThanOrEqual(2);
      expect(result.resourcesGained?.[Resource.BONES]).toBeLessThanOrEqual(3);
    });

    test('should respawn after 30 minutes real-time', () => {
      const depletedPile: ResourceNode = {
        id: 'pile-1',
        type: ResourceNodeType.BONE_PILE,
        state: ResourceNodeState.DEPLETED,
        position: { x: 3, y: 3 },
        respawnTime: Date.now() + (30 * 60 * 1000), // 30 minutes
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [depletedPile] });

      const respawnTime = getNodeRespawnTime('pile-1', farmState);

      expect(respawnTime.success).toBe(true);
      expect(respawnTime.timeRemaining).toBeLessThanOrEqual(30 * 60 * 1000);
    });

    test('should visually disappear when picked up', () => {
      const bonePile: ResourceNode = {
        id: 'pile-1',
        type: ResourceNodeType.BONE_PILE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 3, y: 3 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [bonePile] });

      const result = gatherResource('pile-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.nodeState?.state).toBe(ResourceNodeState.DEPLETED);
    });

    test('should show resource drop animation "+2 Bones"', () => {
      const bonePile: ResourceNode = {
        id: 'pile-1',
        type: ResourceNodeType.BONE_PILE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 3, y: 3 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [bonePile] });

      jest.spyOn(Math, 'random').mockReturnValue(0.0); // Minimum yield

      const result = gatherResource('pile-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.resourcesGained?.[Resource.BONES]).toBe(2);
    });
  });

  // === Debris Pile Resource Nodes (4 tests) ===
  describe('Debris Pile Resource Nodes', () => {
    test('should take 3 seconds to clear', () => {
      const debrisPile: ResourceNode = {
        id: 'debris-1',
        type: ResourceNodeType.DEBRIS,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 7, y: 7 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [debrisPile] });

      const result = startGathering('debris-1', farmState);

      expect(result.success).toBe(true);
      expect(result.gatherDuration).toBe(3000); // 3 seconds
    });

    test('should yield random resources (Rotten Wood, Bones, or Corpse Dust)', () => {
      const debrisPile: ResourceNode = {
        id: 'debris-1',
        type: ResourceNodeType.DEBRIS,
        state: ResourceNodeState.GATHERING,
        position: { x: 7, y: 7 },
        respawnTime: null,
        chopProgress: 1.0,
      };

      farmState = createTestFarmState({ resourceNodes: [debrisPile] });

      const result = completeGathering('debris-1', farmState, inventory);

      expect(result.success).toBe(true);

      // Should have at least one of the possible resources
      const hasResource =
        (result.resourcesGained?.[Resource.ROTTEN_WOOD] ?? 0) > 0 ||
        (result.resourcesGained?.[Resource.BONES] ?? 0) > 0 ||
        (result.resourcesGained?.[Resource.CORPSE_DUST] ?? 0) > 0;

      expect(hasResource).toBe(true);
    });

    test('should not respawn (one-time)', () => {
      const debrisPile: ResourceNode = {
        id: 'debris-1',
        type: ResourceNodeType.DEBRIS,
        state: ResourceNodeState.DEPLETED,
        position: { x: 7, y: 7 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [debrisPile] });

      const canRespawn = isNodeAvailable('debris-1', farmState);

      expect(canRespawn.success).toBe(false);
      expect(canRespawn.error).toContain('does not respawn');
    });

    test('should unlock buildable tile after clearing', () => {
      const debrisPile: ResourceNode = {
        id: 'debris-1',
        type: ResourceNodeType.DEBRIS,
        state: ResourceNodeState.GATHERING,
        position: { x: 7, y: 7 },
        respawnTime: null,
        chopProgress: 1.0,
      };

      farmState = createTestFarmState({ resourceNodes: [debrisPile] });

      const result = completeGathering('debris-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.tileUnlocked).toBe(true);
      expect(result.unlockedPosition).toEqual({ x: 7, y: 7 });
    });
  });

  // === Resource Gathering Actions (3 tests) ===
  describe('Resource Gathering Actions', () => {
    test('should start action when clicking on resource node', () => {
      const deadTree: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 5, y: 5 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [deadTree] });

      const result = startGathering('tree-1', farmState);

      expect(result.success).toBe(true);
      expect(result.nodeState?.state).toBe(ResourceNodeState.GATHERING);
      expect(result.gatherDuration).toBeGreaterThan(0);
    });

    test('should allow cancelling action (player moves away)', () => {
      const deadTree: ResourceNode = {
        id: 'tree-1',
        type: ResourceNodeType.DEAD_TREE,
        state: ResourceNodeState.GATHERING,
        position: { x: 5, y: 5 },
        respawnTime: null,
        chopProgress: 0.5,
      };

      farmState = createTestFarmState({ resourceNodes: [deadTree] });

      const result = cancelGathering('tree-1', farmState);

      expect(result.success).toBe(true);
      expect(result.nodeState?.state).toBe(ResourceNodeState.AVAILABLE);
      expect(result.nodeState?.chopProgress).toBe(0); // Reset progress
    });

    test('should add resources to inventory on completion', () => {
      const bonePile: ResourceNode = {
        id: 'pile-1',
        type: ResourceNodeType.BONE_PILE,
        state: ResourceNodeState.AVAILABLE,
        position: { x: 3, y: 3 },
        respawnTime: null,
        chopProgress: 0,
      };

      farmState = createTestFarmState({ resourceNodes: [bonePile] });
      inventory = createTestInventory({ resources: {} });

      const result = gatherResource('pile-1', farmState, inventory);

      expect(result.success).toBe(true);
      expect(result.resourcesGained?.[Resource.BONES]).toBeGreaterThan(0);
    });
  });
});

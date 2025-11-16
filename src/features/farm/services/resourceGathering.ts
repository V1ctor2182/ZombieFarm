/**
 * Resource Gathering System
 *
 * Handles gathering resources from resource nodes on the farm.
 * Per DOMAIN-FARM.md: Resource nodes yield materials like Rotten Wood, Bones, Blood Water.
 *
 * Node Types:
 * - Dead Tree: Yields Rotten Wood (5-10), 1-hour cooldown
 * - Grave Mound: Yields Bones (3-6), Grave Dirt (1-2), 2-hour cooldown
 * - Bone Pile: Yields Bones (5-8), 90-minute cooldown
 * - Blood Well: Produces Blood Water over time (1 per 5 min, max 10)
 * - Ruin: Yields Iron Scraps (2-5), Cloth (1-3), 3-hour cooldown
 * - Swamp Tar: Yields Tar (3-5), 2-hour cooldown
 */

import type { FarmState, ResourceNode } from '../../../types/farm';
import type { Inventory, Resource, ResourceNodeState, ResourceNodeType } from '../../../types/resources';
import { gameConfig } from '../../../lib/config/zombieFarmConfig';

/**
 * Result of gathering from a resource node
 */
export interface GatherResult {
  readonly success: boolean;
  readonly error?: string;
  readonly resourcesGained?: Readonly<Partial<Record<Resource, number>>>;
  readonly nodeState?: ResourceNode;
}

/**
 * Gathers resources from a resource node
 *
 * @param nodeId - ID of the resource node to gather from
 * @param farmState - Current farm state
 * @param inventory - Player's inventory
 * @returns Gather result with resources gained
 */
export function gatherResource(
  nodeId: string,
  farmState: Readonly<FarmState>,
  inventory: Readonly<Inventory>
): GatherResult {
  // Find the resource node
  const node = farmState.resourceNodes.find((n) => n.id === nodeId);
  if (!node) {
    return {
      success: false,
      error: 'Resource node not found',
    };
  }

  // Check if node is ready for gathering
  if (!canGatherFrom(nodeId, farmState)) {
    return {
      success: false,
      error: 'Resource node is not ready for gathering (depleted or on cooldown)',
    };
  }

  // Get node configuration
  const nodeConfig = gameConfig.RESOURCE_NODES[getNodeConfigKey(node.type)];
  if (!nodeConfig) {
    return {
      success: false,
      error: `Unknown resource node type: ${node.type}`,
    };
  }

  // Calculate yield
  const resourcesGained: Partial<Record<Resource, number>> = {};

  for (const [resource, yieldRange] of Object.entries(nodeConfig.yields)) {
    const amount = getRandomYield(yieldRange.min, yieldRange.max);
    resourcesGained[resource as Resource] = amount;
  }

  // Check inventory capacity
  const inventoryFull = checkInventoryCapacity(inventory, resourcesGained);
  if (inventoryFull) {
    return {
      success: false,
      error: 'Inventory is full. Cannot gather more resources.',
    };
  }

  // Update node state
  const updatedNode: ResourceNode = {
    ...node,
    remaining: Math.max(0, node.remaining - 1),
    state: node.remaining - 1 <= 0 ? 'depleted' : node.state,
    cooldownRemaining:
      node.remaining - 1 <= 0 ? (nodeConfig.cooldownMinutes || 0) * 60 * 1000 : 0,
  };

  return {
    success: true,
    resourcesGained,
    nodeState: updatedNode,
  };
}

/**
 * Get all resource nodes from the farm
 *
 * @param farmState - Current farm state
 * @returns Array of all resource nodes
 */
export function getResourceNodes(farmState: Readonly<FarmState>): readonly ResourceNode[] {
  return farmState.resourceNodes;
}

/**
 * Check if a resource node is ready for gathering
 *
 * @param nodeId - ID of the resource node
 * @param farmState - Current farm state
 * @returns True if the node can be gathered from
 */
export function canGatherFrom(nodeId: string, farmState: Readonly<FarmState>): boolean {
  const node = farmState.resourceNodes.find((n) => n.id === nodeId);
  if (!node) {
    return false;
  }

  // Node must be in READY state and have remaining capacity
  return node.state === 'ready' && node.remaining > 0 && node.cooldownRemaining === 0;
}

/**
 * Update resource nodes cooldowns over time
 *
 * @param deltaTime - Time elapsed in milliseconds
 * @param farmState - Current farm state
 * @returns Updated farm state with cooldowns decreased
 */
export function tickResourceNodes(
  deltaTime: number,
  farmState: Readonly<FarmState>
): Readonly<FarmState> {
  const updatedNodes = farmState.resourceNodes.map((node) => {
    if (node.cooldownRemaining > 0) {
      const newCooldown = Math.max(0, node.cooldownRemaining - deltaTime);

      // If cooldown just finished, reset node to ready state
      if (newCooldown === 0 && node.cooldownRemaining > 0) {
        return {
          ...node,
          cooldownRemaining: 0,
          state: 'ready' as ResourceNodeState,
          remaining: node.capacity, // Restore full capacity
        };
      }

      return {
        ...node,
        cooldownRemaining: newCooldown,
      };
    }

    return node;
  });

  return {
    ...farmState,
    resourceNodes: updatedNodes,
  };
}

/**
 * Get nodes ready for gathering
 *
 * @param farmState - Current farm state
 * @returns Array of nodes that can be gathered from
 */
export function getReadyNodes(farmState: Readonly<FarmState>): readonly ResourceNode[] {
  return farmState.resourceNodes.filter((node) => canGatherFrom(node.id, farmState));
}

/**
 * Get nodes by type
 *
 * @param farmState - Current farm state
 * @param type - Resource node type
 * @returns Array of nodes of the specified type
 */
export function getNodesByType(
  farmState: Readonly<FarmState>,
  type: ResourceNodeType
): readonly ResourceNode[] {
  return farmState.resourceNodes.filter((node) => node.type === type);
}

/**
 * Get remaining cooldown for a node (in milliseconds)
 *
 * @param nodeId - ID of the resource node
 * @param farmState - Current farm state
 * @returns Cooldown remaining in milliseconds, or 0 if node is ready
 */
export function getNodeCooldown(nodeId: string, farmState: Readonly<FarmState>): number {
  const node = farmState.resourceNodes.find((n) => n.id === nodeId);
  return node?.cooldownRemaining || 0;
}

/**
 * Create a new resource node
 *
 * @param type - Type of resource node
 * @param position - Position on farm grid
 * @param id - Optional custom ID
 * @returns New resource node
 */
export function createResourceNode(
  type: ResourceNodeType,
  position: { x: number; y: number },
  id?: string
): ResourceNode {
  const nodeConfig = gameConfig.RESOURCE_NODES[getNodeConfigKey(type)];

  return {
    id: id || `node_${type}_${Date.now()}_${Math.random()}`,
    type,
    position,
    state: 'ready',
    cooldownRemaining: 0,
    capacity: nodeConfig?.capacity || 1,
    remaining: nodeConfig?.capacity || 1,
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get configuration key for a resource node type
 */
function getNodeConfigKey(type: ResourceNodeType): string {
  const keyMap: Record<ResourceNodeType, string> = {
    deadTree: 'deadTree',
    graveMound: 'graveMound',
    bloodWell: 'bloodWell',
    ruin: 'ruin',
    bonePile: 'bonePile',
    swampTar: 'swampTar',
  };

  return keyMap[type] || type;
}

/**
 * Get random yield within a range
 */
function getRandomYield(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Check if inventory can fit the resources
 */
function checkInventoryCapacity(
  inventory: Readonly<Inventory>,
  resources: Readonly<Partial<Record<Resource, number>>>
): boolean {
  // For now, check against config stack sizes
  for (const [resource, amount] of Object.entries(resources)) {
    const currentAmount = inventory.resources[resource as Resource] || 0;
    const resourceConfig = gameConfig.RESOURCES[resource as Resource];

    if (resourceConfig && currentAmount + amount > resourceConfig.stackSize) {
      return true; // Inventory full for this resource
    }
  }

  return false; // Has space
}

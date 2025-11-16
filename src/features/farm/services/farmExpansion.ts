/**
 * Farm Expansion System
 *
 * Handles expanding the farm grid to unlock more buildable area.
 * Per DOMAIN-FARM.md: Each expansion increases farm size and unlocks new tiles.
 *
 * Expansion Tiers:
 * - Tier 1: 20x20 → 30x30 tiles (Level 5, 100 Dark Coins, 50 Wood, 50 Bones)
 * - Tier 2: 30x30 → 40x40 tiles (Level 10, 250 Dark Coins, 100 Wood, 100 Bones, 25 Blood Water)
 * - Tier 3: 40x40 → 50x50 tiles (Level 15, 500 Dark Coins, 200 Wood, 200 Bones, 50 Blood Water, 25 Corpse Dust)
 */

import type { FarmState } from '../../../types/farm';
import type { Inventory, ResourceCost } from '../../../types/resources';
import { Resource, Currency, ResourceNodeType } from '../../../types/resources';
import { gameConfig } from '../../../lib/config/zombieFarmConfig';

/**
 * Result of a farm expansion attempt
 */
export interface ExpansionResult {
  readonly success: boolean;
  readonly error?: string;
  readonly newGridSize?: { width: number; height: number };
  readonly updatedInventory?: Inventory;
  readonly capacityBonus?: number;
  readonly newResourceNodes?: readonly ResourceNode[];
  readonly notification?: string;
  readonly updateCameraBounds?: boolean;
  readonly newTerrainTypes?: string[];
  readonly fogRevealed?: boolean;
}

/**
 * Resource node that can be harvested
 */
export interface ResourceNode {
  readonly id: string;
  readonly type: string;
  readonly position: { readonly x: number; readonly y: number };
  readonly harvestsRemaining: number;
  readonly maxHarvests: number;
  readonly cooldownRemaining?: number;
}

/**
 * Expansion tier configuration
 */
interface ExpansionTier {
  readonly tier: number;
  readonly fromSize: { width: number; height: number };
  readonly toSize: { width: number; height: number };
  readonly cost: ResourceCost;
  readonly capacityBonus: number;
  readonly requiredLevel?: number;
}

/**
 * All expansion tiers
 */
const EXPANSION_TIERS: readonly ExpansionTier[] = [
  {
    tier: 1,
    fromSize: { width: 20, height: 15 },
    toSize: { width: 30, height: 22 },
    cost: {
      currencies: { [Currency.DARK_COINS]: 100 },
      resources: {
        [Resource.ROTTEN_WOOD]: 50,
        [Resource.BONES]: 50,
      },
    },
    capacityBonus: 2,
    requiredLevel: 5,
  },
  {
    tier: 2,
    fromSize: { width: 30, height: 22 },
    toSize: { width: 40, height: 30 },
    cost: {
      currencies: { [Currency.DARK_COINS]: 250 },
      resources: {
        [Resource.ROTTEN_WOOD]: 100,
        [Resource.BONES]: 100,
      },
    },
    capacityBonus: 2,
    requiredLevel: 10,
  },
  {
    tier: 3,
    fromSize: { width: 40, height: 30 },
    toSize: { width: 50, height: 50 },
    cost: {
      currencies: { [Currency.DARK_COINS]: 500 },
      resources: {
        [Resource.ROTTEN_WOOD]: 200,
        [Resource.BONES]: 200,
        [Resource.BLOOD_WATER]: 50,
        [Resource.CORPSE_DUST]: 25,
      },
    },
    capacityBonus: 2,
    requiredLevel: 15,
  },
  {
    tier: 4,
    fromSize: { width: 50, height: 50 },
    toSize: { width: 50, height: 50 }, // Max size
    cost: {
      currencies: { [Currency.DARK_COINS]: 1000 },
      resources: {
        [Resource.ROTTEN_WOOD]: 400,
        [Resource.BONES]: 400,
        [Resource.BLOOD_WATER]: 100,
        [Resource.CORPSE_DUST]: 50,
        [Resource.IRON_SCRAPS]: 100,
      },
    },
    capacityBonus: 2,
    requiredLevel: 20,
  },
];

/**
 * Expand the farm to the next tier
 *
 * @param farmState - Current farm state
 * @param inventory - Player's inventory
 * @returns Expansion result
 */
export function expandFarm(
  farmState: Readonly<FarmState>,
  inventory: Readonly<Inventory>
): ExpansionResult {
  const currentLevel = farmState.expansionLevel || 0;
  const nextTier = currentLevel + 1;

  // Get expansion configuration
  const expansionConfig = EXPANSION_TIERS[nextTier - 1];

  // Check if already at maximum
  if (nextTier > EXPANSION_TIERS.length || !expansionConfig) {
    return {
      success: false,
      error: 'Farm is already at maximum size',
    };
  }

  // Check if trying to expand from maximum size (toSize === fromSize)
  if (expansionConfig.toSize.width === expansionConfig.fromSize.width &&
      expansionConfig.toSize.height === expansionConfig.fromSize.height) {
    return {
      success: false,
      error: 'Farm is already at maximum size',
    };
  }

  // Check if player has required resources
  const canAfford = checkResourcesAvailable(expansionConfig.cost, inventory);
  if (!canAfford.success) {
    return {
      success: false,
      error: canAfford.error,
    };
  }

  // Deduct resources
  const updatedInventory = deductResources(expansionConfig.cost, inventory);

  // Spawn new resource nodes in the new area
  const oldGridSize = farmState.gridSize || expansionConfig.fromSize;
  const newNodes = generateResourceNodesInNewArea(
    farmState,
    oldGridSize,
    expansionConfig.toSize,
    2
  );

  return {
    success: true,
    newGridSize: expansionConfig.toSize,
    updatedInventory,
    capacityBonus: expansionConfig.capacityBonus,
    newResourceNodes: newNodes,
    notification: `New area unlocked! Farm expanded to ${expansionConfig.toSize.width}x${expansionConfig.toSize.height}`,
    updateCameraBounds: true,
    newTerrainTypes: nextTier >= 3 ? ['swamp', 'rocks'] : undefined,
    fogRevealed: true,
  };
}

/**
 * Get the cost for a specific expansion tier
 *
 * @param tier - Expansion tier (1-4)
 * @returns Cost information with success flag
 */
export function getExpansionCost(tier: number): { success: boolean; cost?: ResourceCost; error?: string } {
  if (tier < 1 || tier > EXPANSION_TIERS.length) {
    return {
      success: false,
      error: `Invalid tier: ${tier}`,
    };
  }

  const config = EXPANSION_TIERS[tier - 1];
  if (!config) {
    return {
      success: false,
      error: `Expansion tier ${tier} not found`,
    };
  }

  return {
    success: true,
    cost: config.cost,
  };
}

/**
 * Check if farm can be expanded
 *
 * @param farmState - Current farm state
 * @param inventory - Player's inventory
 * @returns Result with success flag and error message if applicable
 */
export function canExpandFarm(
  farmState: Readonly<FarmState>,
  inventory: Readonly<Inventory>
): { success: boolean; error?: string } {
  const currentLevel = farmState.expansionLevel || 0;
  const nextTier = currentLevel + 1;

  // Get expansion configuration
  const expansionConfig = EXPANSION_TIERS[nextTier - 1];

  // Check if already at maximum
  if (nextTier > EXPANSION_TIERS.length || !expansionConfig) {
    return {
      success: false,
      error: 'Farm is already at maximum size',
    };
  }

  // Check if trying to expand from maximum size (toSize === fromSize)
  if (expansionConfig.toSize.width === expansionConfig.fromSize.width &&
      expansionConfig.toSize.height === expansionConfig.fromSize.height) {
    return {
      success: false,
      error: 'Farm is already at maximum size',
    };
  }

  // Check resources
  const canAfford = checkResourcesAvailable(expansionConfig.cost, inventory);
  if (!canAfford.success) {
    return {
      success: false,
      error: canAfford.error,
    };
  }

  return { success: true };
}

/**
 * Get the next expansion tier for the farm
 *
 * @param farmState - Current farm state
 * @returns Next expansion tier information
 */
export function getNextExpansionTier(farmState: Readonly<FarmState>): { success: boolean; tier?: ExpansionTier; error?: string } {
  const nextTierNumber = (farmState.expansionLevel || 0) + 1;

  if (nextTierNumber > EXPANSION_TIERS.length) {
    return {
      success: false,
      error: 'Farm is already at maximum expansion',
    };
  }

  const tier = EXPANSION_TIERS[nextTierNumber - 1];
  if (!tier) {
    return {
      success: false,
      error: `Expansion tier ${nextTierNumber} not found`,
    };
  }

  return {
    success: true,
    tier,
  };
}

/**
 * Get all expansion tiers
 *
 * @returns Array of all expansion tier configurations
 */
export function getExpansionTiers(): readonly ExpansionTier[] {
  return EXPANSION_TIERS;
}

/**
 * Get expansion info for a specific tier
 *
 * @param tier - Expansion tier
 * @returns Expansion configuration, or null if invalid
 */
export function getExpansionInfo(tier: number): ExpansionTier | null {
  if (tier < 1 || tier > 4) {
    return null;
  }

  return EXPANSION_TIERS[tier - 1] || null;
}

/**
 * Calculate total capacity from all expansions
 *
 * @param expansionLevel - Current expansion level
 * @returns Total capacity bonus from expansions
 */
export function getTotalExpansionCapacity(expansionLevel: number): number {
  let totalCapacity = 0;

  for (let i = 0; i < expansionLevel && i < EXPANSION_TIERS.length; i++) {
    totalCapacity += EXPANSION_TIERS[i].capacityBonus;
  }

  return totalCapacity;
}

/**
 * Get farm size at a specific expansion level
 *
 * @param expansionLevel - Expansion level (0 = base, 1-4 = expanded)
 * @returns Grid size at that expansion level
 */
export function getFarmSizeAtLevel(expansionLevel: number): { width: number; height: number } {
  if (expansionLevel === 0) {
    return gameConfig.FARM.INITIAL_GRID_SIZE;
  }

  if (expansionLevel > 0 && expansionLevel <= EXPANSION_TIERS.length) {
    return EXPANSION_TIERS[expansionLevel - 1].toSize;
  }

  // Return max size if over limit
  return EXPANSION_TIERS[EXPANSION_TIERS.length - 1].toSize;
}

/**
 * Spawn new resource nodes on the farm
 *
 * @param farmState - Current farm state
 * @param expansionLevel - Expansion level (0 = initial farm)
 * @returns Result with spawned nodes
 */
export function spawnNewResourceNodes(
  farmState: Readonly<FarmState>,
  expansionLevel: number
): { success: boolean; nodes?: readonly ResourceNode[]; error?: string } {
  try {
    let nodeCount: number;

    if (expansionLevel === 0) {
      // Initial farm: 5 Dead Trees, 3 Grave Mounds, 2 Bone Piles
      nodeCount = 10;
    } else {
      // Expansions: 2 nodes per expansion
      nodeCount = 2;
    }

    const newGridSize = getFarmSizeAtLevel(expansionLevel);
    const nodes = generateResourceNodes(farmState, newGridSize, nodeCount, expansionLevel === 0);

    return {
      success: true,
      nodes,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to spawn resource nodes',
    };
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Generate resource nodes for the farm
 */
function generateResourceNodes(
  farmState: Readonly<FarmState>,
  gridSize: { width: number; height: number },
  count: number,
  isInitialFarm: boolean = false
): readonly ResourceNode[] {
  const nodes: ResourceNode[] = [];
  const occupiedPositions = new Set<string>();

  // Mark existing buildings as occupied
  for (const building of farmState.buildings || []) {
    occupiedPositions.add(`${building.position.x},${building.position.y}`);
  }

  // Mark existing resource nodes as occupied
  for (const node of farmState.resourceNodes || []) {
    occupiedPositions.add(`${node.position.x},${node.position.y}`);
  }

  // Determine node types to spawn
  let nodeTypes: ResourceNodeType[];
  if (isInitialFarm) {
    // Initial farm: 5 Dead Trees, 3 Grave Mounds, 2 Bone Piles
    nodeTypes = [
      ...Array(5).fill(ResourceNodeType.DEAD_TREE),
      ...Array(3).fill(ResourceNodeType.GRAVE_MOUND),
      ...Array(2).fill(ResourceNodeType.BONE_PILE),
    ];
  } else {
    // Expansion: random mix
    nodeTypes = [ResourceNodeType.DEAD_TREE, ResourceNodeType.GRAVE_MOUND];
  }

  // Generate nodes at random positions
  for (let i = 0; i < count && i < nodeTypes.length; i++) {
    const nodeType = nodeTypes[i];
    let attempts = 0;
    let position = { x: 0, y: 0 };

    // Find a valid position
    while (attempts < 100) {
      const x = Math.floor(Math.random() * gridSize.width);
      const y = Math.floor(Math.random() * gridSize.height);
      const posKey = `${x},${y}`;

      if (!occupiedPositions.has(posKey)) {
        position = { x, y };
        occupiedPositions.add(posKey);
        break;
      }

      attempts++;
    }

    nodes.push({
      id: `node_${nodeType}_${Date.now()}_${Math.random()}`,
      type: nodeType,
      position,
      harvestsRemaining: 3,
      maxHarvests: 3,
      cooldownRemaining: 0,
    });
  }

  return nodes;
}

/**
 * Generate resource nodes in the newly expanded area only
 */
function generateResourceNodesInNewArea(
  farmState: Readonly<FarmState>,
  oldGridSize: { width: number; height: number },
  newGridSize: { width: number; height: number },
  count: number
): readonly ResourceNode[] {
  const nodes: ResourceNode[] = [];
  const occupiedPositions = new Set<string>();

  // Mark existing buildings as occupied
  for (const building of farmState.buildings || []) {
    occupiedPositions.add(`${building.position.x},${building.position.y}`);
  }

  // Mark existing resource nodes as occupied
  for (const node of farmState.resourceNodes || []) {
    occupiedPositions.add(`${node.position.x},${node.position.y}`);
  }

  // Determine node types to spawn (random mix for expansions)
  const nodeTypes = [ResourceNodeType.DEAD_TREE, ResourceNodeType.GRAVE_MOUND];

  // Generate nodes at random positions in the NEW area only
  // New area is defined as tiles where y >= oldGridSize.height (southern expansion)
  for (let i = 0; i < count; i++) {
    const nodeType = nodeTypes[Math.floor(Math.random() * nodeTypes.length)];
    let attempts = 0;
    let position = { x: 0, y: oldGridSize.height }; // Start in new area

    // Find a valid position in the new area
    while (attempts < 100) {
      const x = Math.floor(Math.random() * newGridSize.width);
      const y = oldGridSize.height + Math.floor(Math.random() * (newGridSize.height - oldGridSize.height));
      const posKey = `${x},${y}`;

      if (!occupiedPositions.has(posKey)) {
        position = { x, y };
        occupiedPositions.add(posKey);
        break;
      }

      attempts++;
    }

    nodes.push({
      id: `node_${nodeType}_${Date.now()}_${Math.random()}`,
      type: nodeType,
      position,
      harvestsRemaining: 3,
      maxHarvests: 3,
      cooldownRemaining: 0,
    });
  }

  return nodes;
}

/**
 * Check if player has required resources
 */
function checkResourcesAvailable(
  cost: ResourceCost,
  inventory: Readonly<Inventory>
): { success: boolean; error?: string } {
  // Check resources
  if (cost.resources) {
    for (const [resource, amount] of Object.entries(cost.resources)) {
      const available = inventory.resources[resource as Resource] || 0;
      if (available < amount) {
        return {
          success: false,
          error: `Insufficient resources: need ${amount} ${resource}, have ${available}`,
        };
      }
    }
  }

  // Check currencies
  if (cost.currencies) {
    for (const [currency, amount] of Object.entries(cost.currencies)) {
      const available = inventory.currencies[currency as Currency] || 0;
      if (available < amount) {
        return {
          success: false,
          error: `Insufficient currency: need ${amount} ${currency}, have ${available}`,
        };
      }
    }
  }

  return { success: true };
}

/**
 * Deduct resources from inventory
 */
function deductResources(cost: ResourceCost, inventory: Readonly<Inventory>): Inventory {
  const updatedResources = { ...inventory.resources };
  const updatedCurrencies = { ...inventory.currencies };

  // Deduct resources
  if (cost.resources) {
    for (const [resource, amount] of Object.entries(cost.resources)) {
      const current = updatedResources[resource as Resource] || 0;
      updatedResources[resource as Resource] = Math.max(0, current - amount);
    }
  }

  // Deduct currencies
  if (cost.currencies) {
    for (const [currency, amount] of Object.entries(cost.currencies)) {
      const current = updatedCurrencies[currency as Currency] || 0;
      updatedCurrencies[currency as Currency] = Math.max(0, current - amount);
    }
  }

  return {
    ...inventory,
    resources: updatedResources,
    currencies: updatedCurrencies,
  };
}

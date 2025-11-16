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
import { Resource, Currency } from '../../../types/resources';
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
    capacityBonus: 10,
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
        [Resource.BLOOD_WATER]: 25,
      },
    },
    capacityBonus: 10,
    requiredLevel: 10,
  },
  {
    tier: 3,
    fromSize: { width: 40, height: 30 },
    toSize: { width: 50, height: 37 },
    cost: {
      currencies: { [Currency.DARK_COINS]: 500 },
      resources: {
        [Resource.ROTTEN_WOOD]: 200,
        [Resource.BONES]: 200,
        [Resource.BLOOD_WATER]: 50,
        [Resource.CORPSE_DUST]: 25,
      },
    },
    capacityBonus: 10,
    requiredLevel: 15,
  },
  {
    tier: 4,
    fromSize: { width: 50, height: 37 },
    toSize: { width: 60, height: 45 },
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
    capacityBonus: 15,
    requiredLevel: 20,
  },
];

/**
 * Expand the farm to the next tier
 *
 * @param tier - Expansion tier to unlock (1-4)
 * @param farmState - Current farm state
 * @param inventory - Player's inventory
 * @param playerLevel - Player's current level
 * @returns Expansion result
 */
export function expandFarm(
  tier: number,
  farmState: Readonly<FarmState>,
  inventory: Readonly<Inventory>,
  playerLevel: number
): ExpansionResult {
  // Validate tier
  if (tier < 1 || tier > 4) {
    return {
      success: false,
      error: `Invalid expansion tier: ${tier}. Must be between 1 and 4.`,
    };
  }

  // Get expansion configuration
  const expansionConfig = EXPANSION_TIERS[tier - 1];
  if (!expansionConfig) {
    return {
      success: false,
      error: `Expansion tier ${tier} not found`,
    };
  }

  // Check if farm is at the correct size for this expansion
  const currentSize = farmState.gridSize;
  if (
    currentSize.width !== expansionConfig.fromSize.width ||
    currentSize.height !== expansionConfig.fromSize.height
  ) {
    return {
      success: false,
      error: `Farm size mismatch. Expected ${expansionConfig.fromSize.width}x${expansionConfig.fromSize.height}, got ${currentSize.width}x${currentSize.height}`,
    };
  }

  // Check if already at this tier
  if (farmState.expansionLevel >= tier) {
    return {
      success: false,
      error: `Farm is already at expansion tier ${farmState.expansionLevel}`,
    };
  }

  // Check player level requirement
  if (expansionConfig.requiredLevel && playerLevel < expansionConfig.requiredLevel) {
    return {
      success: false,
      error: `Requires player level ${expansionConfig.requiredLevel}, current level: ${playerLevel}`,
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

  return {
    success: true,
    newGridSize: expansionConfig.toSize,
    updatedInventory,
    capacityBonus: expansionConfig.capacityBonus,
  };
}

/**
 * Get the cost for a specific expansion tier
 *
 * @param tier - Expansion tier (1-4)
 * @returns Resource cost for the expansion, or null if invalid tier
 */
export function getExpansionCost(tier: number): ResourceCost | null {
  if (tier < 1 || tier > 4) {
    return null;
  }

  const config = EXPANSION_TIERS[tier - 1];
  return config ? config.cost : null;
}

/**
 * Check if farm can be expanded to a specific tier
 *
 * @param tier - Expansion tier to check
 * @param farmState - Current farm state
 * @param inventory - Player's inventory
 * @param playerLevel - Player's current level
 * @returns True if expansion is possible
 */
export function canExpandFarm(
  tier: number,
  farmState: Readonly<FarmState>,
  inventory: Readonly<Inventory>,
  playerLevel: number
): boolean {
  const result = expandFarm(tier, farmState, inventory, playerLevel);
  return result.success;
}

/**
 * Get the next expansion tier for the farm
 *
 * @param farmState - Current farm state
 * @returns Next expansion tier, or null if at max
 */
export function getNextExpansionTier(farmState: Readonly<FarmState>): number | null {
  const nextTier = farmState.expansionLevel + 1;
  return nextTier <= 4 ? nextTier : null;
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

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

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

/**
 * Building Construction System
 *
 * Handles placing, upgrading, and demolishing buildings on the farm.
 * Per DOMAIN-FARM.md: Buildings provide various bonuses (capacity, production, stats).
 *
 * Building Types:
 * - Command Center: Main building, unlocks research
 * - Crypt: Stores inactive zombies (unlimited)
 * - Zombie Plot: Plot for growing zombies
 * - Blood Well: Produces Blood Water over time
 * - Corpse Composter: Converts resources
 * - Bone Mill: Processes bones to Bone Meal
 * - Mausoleum: Increases capacity +5
 * - Training Dummy: Zombies train for XP
 * - Stitching Station: Heals zombies
 * - Guard Tower: Defense bonus
 * - Decorations: Bonfire, Pumpkin Scarecrow, Gallows
 * - Defensive: Wooden Spikes, Stone Wall, Trap
 */

import type { FarmState, Building, BuildingType, BuildingState } from '../../../types/farm';
import type { Inventory, ResourceCost, Resource, Currency } from '../../../types/resources';
import { gameConfig } from '../../../lib/config/zombieFarmConfig';

/**
 * Result of a building placement attempt
 */
export interface PlacementResult {
  readonly success: boolean;
  readonly error?: string;
  readonly building?: Building;
  readonly updatedInventory?: Inventory;
}

/**
 * Result of a building upgrade attempt
 */
export interface UpgradeResult {
  readonly success: boolean;
  readonly error?: string;
  readonly building?: Building;
  readonly updatedInventory?: Inventory;
}

/**
 * Result of a building demolition
 */
export interface DemolishResult {
  readonly success: boolean;
  readonly error?: string;
  readonly refund?: ResourceCost;
  readonly buildingId: string;
}

/**
 * Place a building on the farm
 *
 * @param buildingType - Type of building to place
 * @param x - X coordinate on farm grid
 * @param y - Y coordinate on farm grid
 * @param farmState - Current farm state
 * @param inventory - Player's inventory
 * @returns Placement result
 */
export function placeBuilding(
  buildingType: BuildingType,
  x: number,
  y: number,
  farmState: Readonly<FarmState>,
  inventory: Readonly<Inventory>
): PlacementResult {
  // Get building configuration
  const buildingConfig = getBuildingConfig(buildingType);
  if (!buildingConfig) {
    return {
      success: false,
      error: `Unknown building type: ${buildingType}`,
    };
  }

  // Validate placement position
  const validPlacement = validatePlacement(x, y, buildingConfig.gridSize, farmState);
  if (!validPlacement.valid) {
    return {
      success: false,
      error: validPlacement.error,
    };
  }

  // Check if player has required resources
  const canAfford = checkResourcesAvailable(buildingConfig.cost, inventory);
  if (!canAfford.success) {
    return {
      success: false,
      error: canAfford.error,
    };
  }

  // Deduct resources
  const updatedInventory = deductResources(buildingConfig.cost, inventory);

  // Create building entity
  const building: Building = {
    id: `building_${buildingType}_${Date.now()}_${Math.random()}`,
    type: buildingType,
    position: { x, y },
    level: 1,
    state: buildingConfig.buildTimeMinutes > 0 ? 'building' : 'active',
    constructionStartedAt: Date.now(),
    constructionTimeRemaining: buildingConfig.buildTimeMinutes * 60 * 1000,
    data: {},
  };

  return {
    success: true,
    building,
    updatedInventory,
  };
}

/**
 * Upgrade a building to the next level
 *
 * @param buildingId - ID of building to upgrade
 * @param farmState - Current farm state
 * @param inventory - Player's inventory
 * @returns Upgrade result
 */
export function upgradeBuilding(
  buildingId: string,
  farmState: Readonly<FarmState>,
  inventory: Readonly<Inventory>
): UpgradeResult {
  // Find the building
  const building = farmState.buildings.find((b) => b.id === buildingId);
  if (!building) {
    return {
      success: false,
      error: 'Building not found',
    };
  }

  // Check if building is active (not under construction)
  if (building.state !== 'active') {
    return {
      success: false,
      error: 'Building must be active to upgrade',
    };
  }

  // Get building configuration
  const buildingConfig = getBuildingConfig(building.type);
  if (!buildingConfig) {
    return {
      success: false,
      error: 'Building configuration not found',
    };
  }

  // Check if building can be upgraded
  if (building.level >= buildingConfig.maxLevel) {
    return {
      success: false,
      error: `Building is already at max level (${buildingConfig.maxLevel})`,
    };
  }

  // Calculate upgrade cost (2x base cost per level)
  const upgradeCost = calculateUpgradeCost(buildingConfig.cost, building.level);

  // Check if player has required resources
  const canAfford = checkResourcesAvailable(upgradeCost, inventory);
  if (!canAfford.success) {
    return {
      success: false,
      error: canAfford.error,
    };
  }

  // Deduct resources
  const updatedInventory = deductResources(upgradeCost, inventory);

  // Upgrade building
  const upgradedBuilding: Building = {
    ...building,
    level: building.level + 1,
    state: 'building', // Re-enter construction state
    constructionStartedAt: Date.now(),
    constructionTimeRemaining: (buildingConfig.buildTimeMinutes * 60 * 1000) / 2, // Half time for upgrades
  };

  return {
    success: true,
    building: upgradedBuilding,
    updatedInventory,
  };
}

/**
 * Demolish a building and refund 50% of resources
 *
 * @param buildingId - ID of building to demolish
 * @param farmState - Current farm state
 * @returns Demolish result with refund
 */
export function demolishBuilding(
  buildingId: string,
  farmState: Readonly<FarmState>
): DemolishResult {
  // Find the building
  const building = farmState.buildings.find((b) => b.id === buildingId);
  if (!building) {
    return {
      success: false,
      error: 'Building not found',
      buildingId,
    };
  }

  // Get building configuration
  const buildingConfig = getBuildingConfig(building.type);
  if (!buildingConfig) {
    return {
      success: false,
      error: 'Building configuration not found',
      buildingId,
    };
  }

  // Calculate refund (50% of base cost + all upgrade costs)
  const refund = calculateDemolishRefund(buildingConfig.cost, building.level);

  return {
    success: true,
    refund,
    buildingId,
  };
}

/**
 * Complete construction of a building
 *
 * @param buildingId - ID of building to complete
 * @param farmState - Current farm state
 * @returns Updated building or error
 */
export function completeConstruction(
  buildingId: string,
  farmState: Readonly<FarmState>
): { success: boolean; building?: Building; error?: string } {
  const building = farmState.buildings.find((b) => b.id === buildingId);
  if (!building) {
    return { success: false, error: 'Building not found' };
  }

  if (building.state !== 'building') {
    return { success: false, error: 'Building is not under construction' };
  }

  if (building.constructionTimeRemaining && building.constructionTimeRemaining > 0) {
    return { success: false, error: 'Construction not yet complete' };
  }

  return {
    success: true,
    building: {
      ...building,
      state: 'active',
      constructionTimeRemaining: 0,
    },
  };
}

/**
 * Tick construction timers for all buildings
 *
 * @param deltaTime - Time elapsed in milliseconds
 * @param farmState - Current farm state
 * @returns Updated farm state
 */
export function tickConstruction(
  deltaTime: number,
  farmState: Readonly<FarmState>
): Readonly<FarmState> {
  const updatedBuildings = farmState.buildings.map((building) => {
    if (building.state === 'building' && building.constructionTimeRemaining) {
      const newTimeRemaining = Math.max(0, building.constructionTimeRemaining - deltaTime);

      // If construction just completed, mark as active
      if (newTimeRemaining === 0 && building.constructionTimeRemaining > 0) {
        return {
          ...building,
          state: 'active' as BuildingState,
          constructionTimeRemaining: 0,
        };
      }

      return {
        ...building,
        constructionTimeRemaining: newTimeRemaining,
      };
    }

    return building;
  });

  return {
    ...farmState,
    buildings: updatedBuildings,
  };
}

/**
 * Get buildings by type
 *
 * @param farmState - Current farm state
 * @param type - Building type
 * @returns Array of buildings of the specified type
 */
export function getBuildingsByType(
  farmState: Readonly<FarmState>,
  type: BuildingType
): readonly Building[] {
  return farmState.buildings.filter((b) => b.type === type);
}

/**
 * Get total capacity bonus from buildings
 *
 * @param farmState - Current farm state
 * @returns Total zombie capacity bonus
 */
export function getTotalCapacityBonus(farmState: Readonly<FarmState>): number {
  let totalBonus = 0;

  for (const building of farmState.buildings) {
    if (building.state !== 'active') continue;

    const config = getBuildingConfig(building.type);
    if (config?.effect?.zombieCapacityBonus) {
      totalBonus += config.effect.zombieCapacityBonus * building.level;
    }
  }

  return totalBonus;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get building configuration
 */
function getBuildingConfig(type: BuildingType): any {
  const configKey = getConfigKey(type);
  return gameConfig.BUILDINGS[configKey];
}

/**
 * Map BuildingType enum to config key
 */
function getConfigKey(type: BuildingType): string {
  const keyMap: Record<BuildingType, string> = {
    commandCenter: 'commandCenter',
    crypt: 'crypt',
    zombiePlot: 'zombiePlot',
    bloodWell: 'bloodWell',
    corpseComposter: 'corpseComposter',
    boneMill: 'boneMill',
    mausoleum: 'mausoleum',
    cryptExpansion: 'cryptExpansion',
    trainingDummy: 'trainingDummy',
    stitchingStation: 'stitchingStation',
    guardTower: 'guardTower',
    bonfire: 'bonfire',
    pumpkinScarecrow: 'pumpkinScarecrow',
    gallows: 'gallows',
    woodenSpikes: 'woodenSpikes',
    stoneWall: 'stoneWall',
    trap: 'trap',
  };

  return keyMap[type] || type;
}

/**
 * Validate building placement
 */
function validatePlacement(
  x: number,
  y: number,
  gridSize: { width: number; height: number },
  farmState: Readonly<FarmState>
): { valid: boolean; error?: string } {
  // Check if coordinates are within farm bounds
  if (x < 0 || y < 0 || x >= farmState.gridSize.width || y >= farmState.gridSize.height) {
    return { valid: false, error: 'Building position out of farm bounds' };
  }

  // Check if placement area would exceed farm bounds
  if (x + gridSize.width > farmState.gridSize.width || y + gridSize.height > farmState.gridSize.height) {
    return { valid: false, error: 'Building footprint exceeds farm bounds' };
  }

  // Check for overlap with existing buildings
  for (const building of farmState.buildings) {
    const config = getBuildingConfig(building.type);
    if (!config) continue;

    const bSize = config.gridSize;
    const overlaps = checkOverlap(
      { x, y, width: gridSize.width, height: gridSize.height },
      { x: building.position.x, y: building.position.y, width: bSize.width, height: bSize.height }
    );

    if (overlaps) {
      return { valid: false, error: 'Building overlaps with existing building' };
    }
  }

  // Check for overlap with plots
  for (const plot of farmState.plots) {
    if (
      plot.position.x >= x &&
      plot.position.x < x + gridSize.width &&
      plot.position.y >= y &&
      plot.position.y < y + gridSize.height
    ) {
      return { valid: false, error: 'Building overlaps with existing plot' };
    }
  }

  return { valid: true };
}

/**
 * Check if two rectangles overlap
 */
function checkOverlap(
  rect1: { x: number; y: number; width: number; height: number },
  rect2: { x: number; y: number; width: number; height: number }
): boolean {
  return !(
    rect1.x + rect1.width <= rect2.x ||
    rect2.x + rect2.width <= rect1.x ||
    rect1.y + rect1.height <= rect2.y ||
    rect2.y + rect2.height <= rect1.y
  );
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

/**
 * Calculate upgrade cost (scales with level)
 */
function calculateUpgradeCost(baseCost: ResourceCost, currentLevel: number): ResourceCost {
  const multiplier = Math.pow(2, currentLevel); // 2x per level

  const upgradeCost: ResourceCost = {};

  if (baseCost.resources) {
    upgradeCost.resources = {};
    for (const [resource, amount] of Object.entries(baseCost.resources)) {
      upgradeCost.resources[resource as Resource] = Math.floor(amount * multiplier);
    }
  }

  if (baseCost.currencies) {
    upgradeCost.currencies = {};
    for (const [currency, amount] of Object.entries(baseCost.currencies)) {
      upgradeCost.currencies[currency as Currency] = Math.floor(amount * multiplier);
    }
  }

  return upgradeCost;
}

/**
 * Calculate demolish refund (50% of total investment)
 */
function calculateDemolishRefund(baseCost: ResourceCost, currentLevel: number): ResourceCost {
  let totalCost: ResourceCost = { ...baseCost };

  // Sum up all upgrade costs up to current level
  for (let level = 1; level < currentLevel; level++) {
    const upgradeCost = calculateUpgradeCost(baseCost, level);

    if (upgradeCost.resources && totalCost.resources) {
      for (const [resource, amount] of Object.entries(upgradeCost.resources)) {
        totalCost.resources[resource as Resource] =
          (totalCost.resources[resource as Resource] || 0) + amount;
      }
    }

    if (upgradeCost.currencies && totalCost.currencies) {
      for (const [currency, amount] of Object.entries(upgradeCost.currencies)) {
        totalCost.currencies[currency as Currency] =
          (totalCost.currencies[currency as Currency] || 0) + amount;
      }
    }
  }

  // Return 50% of total cost
  const refund: ResourceCost = {};

  if (totalCost.resources) {
    refund.resources = {};
    for (const [resource, amount] of Object.entries(totalCost.resources)) {
      refund.resources[resource as Resource] = Math.floor(amount * 0.5);
    }
  }

  if (totalCost.currencies) {
    refund.currencies = {};
    for (const [currency, amount] of Object.entries(totalCost.currencies)) {
      refund.currencies[currency as Currency] = Math.floor(amount * 0.5);
    }
  }

  return refund;
}

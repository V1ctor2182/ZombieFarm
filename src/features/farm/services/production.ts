/**
 * Production Chains System
 *
 * Handles resource production and conversion in production buildings.
 * Per DOMAIN-FARM.md: Production buildings auto-produce over time.
 *
 * Production Buildings:
 * - Blood Well: Generates 1 Blood Water per 10 minutes (max 10 stored)
 * - Corpse Composter: Converts 5 Rotten Meat → 2 Corpse Dust (30 minutes)
 * - Bone Mill: Converts 5 Bones → 3 Bone Meal (20 minutes)
 */

import type { FarmState, Building, BuildingType } from '../../../types/farm';
import type { Inventory, ResourceCost } from '../../../types/resources';
import { Resource } from '../../../types/resources';
import { gameConfig } from '../../../lib/config/zombieFarmConfig';

/**
 * Production data stored in building.data
 */
export interface ProductionData {
  /** Current stored amount (for generators) */
  readonly stored: number;
  /** Max storage capacity */
  readonly capacity: number;
  /** Time until next production (milliseconds) */
  readonly timeUntilNext: number;
  /** Production interval (milliseconds) */
  readonly interval: number;
  /** Is production active? */
  readonly isActive: boolean;
  /** Input resources (for converters) */
  readonly input?: Readonly<Partial<Record<Resource, number>>>;
  /** Output resources (for converters) */
  readonly output?: Readonly<Partial<Record<Resource, number>>>;
  /** Production timer (for converters) */
  readonly productionTimeRemaining?: number;
}

/**
 * Result of starting production
 */
export interface ProductionResult {
  readonly success: boolean;
  readonly error?: string;
  readonly building?: Building;
  readonly updatedInventory?: Inventory;
}

/**
 * Result of collecting production
 */
export interface CollectionResult {
  readonly success: boolean;
  readonly error?: string;
  readonly resourcesCollected?: Readonly<Partial<Record<Resource, number>>>;
  readonly building?: Building;
}

/**
 * Recipe for resource conversion
 */
export interface Recipe {
  readonly id: string;
  readonly name: string;
  readonly input: Readonly<Partial<Record<Resource, number>>>;
  readonly output: Readonly<Partial<Record<Resource, number>>>;
  readonly timeMinutes: number;
}

/**
 * All available recipes
 */
export const RECIPES: readonly Recipe[] = [
  {
    id: 'corpse_dust',
    name: 'Rotten Meat → Corpse Dust',
    input: { [Resource.ROTTEN_MEAT]: 5 },
    output: { [Resource.CORPSE_DUST]: 2 },
    timeMinutes: 30,
  },
  {
    id: 'bone_meal',
    name: 'Bones → Bone Meal',
    input: { [Resource.BONES]: 5 },
    output: { [Resource.BONE_MEAL]: 3 },
    timeMinutes: 20,
  },
  {
    id: 'charcoal',
    name: 'Rotten Wood → Coal',
    input: { [Resource.ROTTEN_WOOD]: 15 },
    output: { [Resource.COAL]: 8 },
    timeMinutes: 90,
  },
];

/**
 * Start production in a building
 *
 * @param buildingId - ID of the building
 * @param farmState - Current farm state
 * @param inventory - Player's inventory (for converter buildings)
 * @param recipeId - Recipe ID (for converter buildings)
 * @returns Production result
 */
export function startProduction(
  buildingId: string,
  farmState: Readonly<FarmState>,
  inventory: Readonly<Inventory>,
  recipeId?: string
): ProductionResult {
  // Find the building
  const building = farmState.buildings.find((b) => b.id === buildingId);
  if (!building) {
    return {
      success: false,
      error: 'Building not found',
    };
  }

  // Check if building is active
  if (building.state !== 'active') {
    return {
      success: false,
      error: 'Building must be active to start production',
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

  // Handle different building types
  switch (building.type) {
    case 'bloodWell':
      return startGenerator(building, buildingConfig);

    case 'corpseComposter':
    case 'boneMill':
      return startConverter(building, buildingConfig, inventory, recipeId);

    default:
      return {
        success: false,
        error: `Building type ${building.type} does not support production`,
      };
  }
}

/**
 * Collect production output from a building
 *
 * @param buildingId - ID of the building
 * @param farmState - Current farm state
 * @returns Collection result
 */
export function collectProduction(
  buildingId: string,
  farmState: Readonly<FarmState>
): CollectionResult {
  // Find the building
  const building = farmState.buildings.find((b) => b.id === buildingId);
  if (!building) {
    return {
      success: false,
      error: 'Building not found',
    };
  }

  const productionData = building.data.production as ProductionData | undefined;
  if (!productionData) {
    return {
      success: false,
      error: 'Building has no production data',
    };
  }

  // Handle different building types
  switch (building.type) {
    case 'bloodWell':
      return collectGenerator(building, productionData);

    case 'corpseComposter':
    case 'boneMill':
      return collectConverter(building, productionData);

    default:
      return {
        success: false,
        error: `Building type ${building.type} does not support collection`,
      };
  }
}

/**
 * Tick production timers for all buildings
 *
 * @param deltaTime - Time elapsed in milliseconds
 * @param farmState - Current farm state
 * @returns Updated farm state
 */
export function tickProduction(
  deltaTime: number,
  farmState: Readonly<FarmState>
): Readonly<FarmState> {
  const updatedBuildings = farmState.buildings.map((building) => {
    const productionData = building.data.production as ProductionData | undefined;
    if (!productionData || !productionData.isActive) {
      return building;
    }

    switch (building.type) {
      case 'bloodWell':
        return tickGenerator(building, productionData, deltaTime);

      case 'corpseComposter':
      case 'boneMill':
        return tickConverter(building, productionData, deltaTime);

      default:
        return building;
    }
  });

  return {
    ...farmState,
    buildings: updatedBuildings,
  };
}

/**
 * Initialize production data for a building
 *
 * @param building - Building to initialize
 * @param buildingType - Type of building
 * @returns Building with initialized production data
 */
export function initializeProduction(building: Building, buildingType: BuildingType): Building {
  const config = getBuildingConfig(buildingType);
  if (!config?.effect) {
    return building;
  }

  let productionData: ProductionData | null = null;

  // Initialize based on building type
  if (buildingType === 'bloodWell') {
    productionData = {
      stored: 0,
      capacity: config.effect.capacity || 10,
      timeUntilNext: config.effect.productionRate ? 5 * 60 * 1000 : 0, // 5 minutes
      interval: 5 * 60 * 1000,
      isActive: true,
    };
  } else if (buildingType === 'corpseComposter' || buildingType === 'boneMill') {
    productionData = {
      stored: 0,
      capacity: 0,
      timeUntilNext: 0,
      interval: 0,
      isActive: false,
    };
  }

  if (productionData) {
    return {
      ...building,
      data: {
        ...building.data,
        production: productionData,
      },
    };
  }

  return building;
}

/**
 * Get production status for a building
 *
 * @param buildingId - ID of the building
 * @param farmState - Current farm state
 * @returns Production data, or null if not producing
 */
export function getProductionStatus(
  buildingId: string,
  farmState: Readonly<FarmState>
): ProductionData | null {
  const building = farmState.buildings.find((b) => b.id === buildingId);
  if (!building) {
    return null;
  }

  return (building.data.production as ProductionData) || null;
}

// ============================================================================
// HELPER FUNCTIONS - GENERATORS (Blood Well)
// ============================================================================

function startGenerator(building: Building, config: any): ProductionResult {
  const productionData: ProductionData = {
    stored: 0,
    capacity: config.effect.capacity || 10,
    timeUntilNext: 5 * 60 * 1000, // 5 minutes
    interval: 5 * 60 * 1000,
    isActive: true,
  };

  return {
    success: true,
    building: {
      ...building,
      data: {
        ...building.data,
        production: productionData,
      },
    },
  };
}

function collectGenerator(building: Building, productionData: ProductionData): CollectionResult {
  if (productionData.stored <= 0) {
    return {
      success: false,
      error: 'No resources to collect',
    };
  }

  const resourceType = getProducedResource(building.type);
  if (!resourceType) {
    return {
      success: false,
      error: 'Unknown resource type',
    };
  }

  const resourcesCollected = {
    [resourceType]: productionData.stored,
  };

  const updatedProductionData: ProductionData = {
    ...productionData,
    stored: 0,
  };

  return {
    success: true,
    resourcesCollected,
    building: {
      ...building,
      data: {
        ...building.data,
        production: updatedProductionData,
      },
    },
  };
}

function tickGenerator(building: Building, productionData: ProductionData, deltaTime: number): Building {
  // If at capacity, stop producing
  if (productionData.stored >= productionData.capacity) {
    return building;
  }

  const newTimeUntilNext = productionData.timeUntilNext - deltaTime;

  if (newTimeUntilNext <= 0) {
    // Produce resource
    const newStored = Math.min(productionData.stored + 1, productionData.capacity);
    const updatedProductionData: ProductionData = {
      ...productionData,
      stored: newStored,
      timeUntilNext: productionData.interval,
    };

    return {
      ...building,
      data: {
        ...building.data,
        production: updatedProductionData,
      },
    };
  }

  // Just update timer
  return {
    ...building,
    data: {
      ...building.data,
      production: {
        ...productionData,
        timeUntilNext: newTimeUntilNext,
      },
    },
  };
}

// ============================================================================
// HELPER FUNCTIONS - CONVERTERS (Composter, Bone Mill)
// ============================================================================

function startConverter(
  building: Building,
  config: any,
  inventory: Readonly<Inventory>,
  recipeId?: string
): ProductionResult {
  if (!recipeId) {
    return {
      success: false,
      error: 'Recipe ID required for converter buildings',
    };
  }

  // Find recipe
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe) {
    return {
      success: false,
      error: `Recipe ${recipeId} not found`,
    };
  }

  // Check if player has input resources
  const canAfford = checkResourcesAvailable({ resources: recipe.input }, inventory);
  if (!canAfford.success) {
    return {
      success: false,
      error: canAfford.error,
    };
  }

  // Deduct input resources
  const updatedInventory = deductResources({ resources: recipe.input }, inventory);

  // Start production
  const productionData: ProductionData = {
    stored: 0,
    capacity: 0,
    timeUntilNext: 0,
    interval: 0,
    isActive: true,
    input: recipe.input,
    output: recipe.output,
    productionTimeRemaining: recipe.timeMinutes * 60 * 1000,
  };

  return {
    success: true,
    building: {
      ...building,
      data: {
        ...building.data,
        production: productionData,
      },
    },
    updatedInventory,
  };
}

function collectConverter(building: Building, productionData: ProductionData): CollectionResult {
  // Check if production is complete
  if (
    !productionData.output ||
    productionData.productionTimeRemaining === undefined ||
    productionData.productionTimeRemaining > 0
  ) {
    return {
      success: false,
      error: 'Production not yet complete',
    };
  }

  const resourcesCollected = productionData.output;

  // Reset production data
  const updatedProductionData: ProductionData = {
    ...productionData,
    isActive: false,
    output: undefined,
    input: undefined,
    productionTimeRemaining: 0,
  };

  return {
    success: true,
    resourcesCollected,
    building: {
      ...building,
      data: {
        ...building.data,
        production: updatedProductionData,
      },
    },
  };
}

function tickConverter(building: Building, productionData: ProductionData, deltaTime: number): Building {
  if (productionData.productionTimeRemaining === undefined || productionData.productionTimeRemaining <= 0) {
    return building;
  }

  const newTimeRemaining = Math.max(0, productionData.productionTimeRemaining - deltaTime);

  return {
    ...building,
    data: {
      ...building.data,
      production: {
        ...productionData,
        productionTimeRemaining: newTimeRemaining,
      },
    },
  };
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function getBuildingConfig(type: BuildingType): any {
  const configKey = getConfigKey(type);
  return gameConfig.BUILDINGS[configKey];
}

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

function getProducedResource(buildingType: BuildingType): Resource | null {
  switch (buildingType) {
    case 'bloodWell':
      return Resource.BLOOD_WATER;
    default:
      return null;
  }
}

function checkResourcesAvailable(
  cost: ResourceCost,
  inventory: Readonly<Inventory>
): { success: boolean; error?: string } {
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

  return { success: true };
}

function deductResources(cost: ResourceCost, inventory: Readonly<Inventory>): Inventory {
  const updatedResources = { ...inventory.resources };

  if (cost.resources) {
    for (const [resource, amount] of Object.entries(cost.resources)) {
      const current = updatedResources[resource as Resource] || 0;
      updatedResources[resource as Resource] = Math.max(0, current - amount);
    }
  }

  return {
    ...inventory,
    resources: updatedResources,
  };
}

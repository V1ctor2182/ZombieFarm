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
  readonly updatedInventory?: Inventory;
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
    input: { [Resource.ROTTEN_MEAT]: 10 },
    output: { [Resource.CORPSE_DUST]: 5 },
    timeMinutes: 60,
  },
  {
    id: 'bone_meal',
    name: 'Bones → Bone Meal',
    input: { [Resource.BONES]: 20 },
    output: { [Resource.BONE_MEAL]: 10 },
    timeMinutes: 120,
  },
  {
    id: 'charcoal',
    name: 'Rotten Wood → Coal',
    input: { [Resource.ROTTEN_WOOD]: 15 },
    output: { [Resource.CHARCOAL]: 8 },
    timeMinutes: 90,
  },
];

/**
 * Start production in a building
 *
 * @param buildingId - ID of the building
 * @param inputResources - Input resources to add to building (for converter buildings)
 * @param farmState - Current farm state
 * @param inventory - Player's inventory (for converter buildings)
 * @returns Production result
 */
export function startProduction(
  buildingId: string,
  inputResources: Readonly<Partial<Record<Resource, number>>>,
  farmState: Readonly<FarmState>,
  inventory: Readonly<Inventory>
): ProductionResult {
  // Find the building
  const building = farmState.buildings?.find((b) => b.id === buildingId);
  if (!building) {
    return {
      success: false,
      error: 'Building not found',
    };
  }

  const productionData = (building.data.production || building.data) as ProductionData;

  // For converter buildings
  if (building.type === 'corpseComposter' || building.type === 'boneMill') {
    // If inputResources provided, add them to the building input slot
    if (inputResources && Object.keys(inputResources).length > 0) {
      // Check if player has the resources
      for (const [resource, amount] of Object.entries(inputResources)) {
        const available = inventory.resources[resource as Resource] || 0;
        if (available < amount) {
          return {
            success: false,
            error: `Insufficient ${resource}: need ${amount}, have ${available}`,
          };
        }
      }

      // Deduct from inventory and add to building input
      const updatedInventory = { ...inventory };
      const updatedResources = { ...inventory.resources };
      for (const [resource, amount] of Object.entries(inputResources)) {
        updatedResources[resource as Resource] = (updatedResources[resource as Resource] || 0) - amount;
      }
      updatedInventory.resources = updatedResources;

      const updatedProductionData: ProductionData = {
        ...productionData,
        input: inputResources,
      };

      return {
        success: true,
        building: {
          ...building,
          data: updatedProductionData as any,
        },
        updatedInventory,
      };
    }

    // If no inputResources provided, start the timer based on existing input
    if (!productionData.input || Object.keys(productionData.input).length === 0) {
      return {
        success: false,
        error: 'No input resources in building',
      };
    }

    // Find matching recipe
    const recipe = RECIPES.find((r) => {
      if (!productionData.input) return false;
      const inputKeys = Object.keys(productionData.input);
      const recipeKeys = Object.keys(r.input);
      if (inputKeys.length !== recipeKeys.length) return false;
      return inputKeys.every((key) => r.input[key as Resource] === productionData.input![key as Resource]);
    });

    if (!recipe) {
      return {
        success: false,
        error: 'No matching recipe found for input resources',
      };
    }

    // Start production timer
    const updatedProductionData: ProductionData = {
      ...productionData,
      productionTimeRemaining: recipe.timeMinutes * 60 * 1000,
      isActive: true,
    };

    return {
      success: true,
      building: {
        ...building,
        data: updatedProductionData as any,
      },
    };
  }

  // For generator buildings (Blood Well), just activate
  if (building.type === 'bloodWell') {
    const updatedProductionData: ProductionData = {
      ...productionData,
      isActive: true,
    };

    return {
      success: true,
      building: {
        ...building,
        data: updatedProductionData as any,
      },
    };
  }

  return {
    success: false,
    error: `Building type ${building.type} does not support production`,
  };
}

/**
 * Collect production output from a building
 *
 * @param buildingId - ID of the building
 * @param farmState - Current farm state
 * @param inventory - Player's inventory
 * @returns Collection result
 */
export function collectProduction(
  buildingId: string,
  farmState: Readonly<FarmState>,
  inventory: Readonly<Inventory>
): CollectionResult {
  // Find the building
  const building = farmState.buildings?.find((b) => b.id === buildingId);
  if (!building) {
    return {
      success: false,
      error: 'Building not found',
    };
  }

  // Production data is stored directly in building.data for these tests
  const productionData = (building.data.production || building.data) as ProductionData;
  if (!productionData) {
    return {
      success: false,
      error: 'Building has no production data',
    };
  }

  // Handle different building types
  switch (building.type) {
    case 'bloodWell':
      return collectGenerator(building, productionData, inventory);

    case 'corpseComposter':
    case 'boneMill':
      return collectConverter(building, productionData, inventory);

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

/**
 * Update production for a specific building (advance timer by deltaTime)
 *
 * @param buildingId - ID of the building
 * @param farmState - Current farm state
 * @param deltaTime - Time elapsed in milliseconds
 * @returns Production result with updated building
 */
export function updateProduction(
  buildingId: string,
  farmState: Readonly<FarmState>,
  deltaTime: number
): ProductionResult & { notification?: string } {
  const building = farmState.buildings?.find((b) => b.id === buildingId);
  if (!building) {
    return {
      success: false,
      error: 'Building not found',
    };
  }

  const productionData = (building.data.production || building.data) as ProductionData;
  if (!productionData) {
    return {
      success: false,
      error: 'Building has no production data',
    };
  }

  // Handle different building types
  switch (building.type) {
    case 'bloodWell':
      return updateGenerator(building, productionData, deltaTime);

    case 'corpseComposter':
    case 'boneMill':
      return updateConverter(building, productionData, deltaTime);

    default:
      return {
        success: false,
        error: `Building type ${building.type} does not support production updates`,
      };
  }
}

/**
 * Check if production can start for a building
 *
 * @param buildingId - ID of the building
 * @param farmState - Current farm state
 * @returns Result with success flag and error message if applicable
 */
export function canStartProduction(
  buildingId: string,
  farmState: Readonly<FarmState>
): { success: boolean; error?: string } {
  const building = farmState.buildings?.find((b) => b.id === buildingId);
  if (!building) {
    return {
      success: false,
      error: 'Building not found',
    };
  }

  const productionData = (building.data.production || building.data) as ProductionData;

  // Check if already active
  if (productionData.productionTimeRemaining && productionData.productionTimeRemaining > 0) {
    return {
      success: false,
      error: 'Production already active',
    };
  }

  // For converter buildings, check if has sufficient input matching a recipe
  if (building.type === 'corpseComposter' || building.type === 'boneMill') {
    if (!productionData.input || Object.keys(productionData.input).length === 0) {
      return {
        success: false,
        error: 'Insufficient resources in input slot',
      };
    }

    // Check if input matches any recipe
    const recipe = RECIPES.find((r) => {
      if (!productionData.input) return false;
      const inputKeys = Object.keys(productionData.input);
      const recipeKeys = Object.keys(r.input);
      if (inputKeys.length !== recipeKeys.length) return false;
      return inputKeys.every((key) => r.input[key as Resource] === productionData.input![key as Resource]);
    });

    if (!recipe) {
      return {
        success: false,
        error: 'Insufficient resources: input does not match any recipe',
      };
    }
  }

  return { success: true };
}

/**
 * Cancel active production in a building
 *
 * @param buildingId - ID of the building
 * @param farmState - Current farm state
 * @returns Production result with updated building
 */
export function cancelProduction(
  buildingId: string,
  farmState: Readonly<FarmState>
): ProductionResult {
  const building = farmState.buildings?.find((b) => b.id === buildingId);
  if (!building) {
    return {
      success: false,
      error: 'Building not found',
    };
  }

  const productionData = (building.data.production || building.data) as ProductionData;

  // Clear production data
  const updatedProductionData: ProductionData = {
    ...productionData,
    isActive: false,
    input: {},
    output: {},
    productionTimeRemaining: 0,
  };

  return {
    success: true,
    building: {
      ...building,
      data: updatedProductionData as any,
    },
  };
}

/**
 * Get production progress percentage for a building
 *
 * @param buildingId - ID of the building
 * @param farmState - Current farm state
 * @returns Result with progress percentage (0-100)
 */
export function getProductionProgress(
  buildingId: string,
  farmState: Readonly<FarmState>
): { success: boolean; progress?: number; error?: string } {
  const building = farmState.buildings?.find((b) => b.id === buildingId);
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

  // For generator buildings (Blood Well)
  if (building.type === 'bloodWell') {
    if (productionData.interval > 0) {
      const elapsed = productionData.interval - productionData.timeUntilNext;
      const progress = (elapsed / productionData.interval) * 100;
      return {
        success: true,
        progress: Math.min(100, Math.max(0, progress)),
      };
    }
    return { success: true, progress: 0 };
  }

  // For converter buildings (Composter, Bone Mill)
  if (building.type === 'corpseComposter' || building.type === 'boneMill') {
    // Find the recipe to get total time
    if (productionData.input) {
      // Try to match the input to a recipe
      const recipe = RECIPES.find((r) => {
        if (!productionData.input) return false;
        const inputKeys = Object.keys(productionData.input);
        const recipeKeys = Object.keys(r.input);
        if (inputKeys.length !== recipeKeys.length) return false;
        return inputKeys.every((key) => r.input[key as Resource] === productionData.input![key as Resource]);
      });

      if (recipe) {
        const totalTime = recipe.timeMinutes * 60 * 1000;
        const timeRemaining = productionData.productionTimeRemaining || 0;
        const elapsed = totalTime - timeRemaining;
        const progress = (elapsed / totalTime) * 100;
        return {
          success: true,
          progress: Math.min(100, Math.max(0, progress)),
        };
      }
    }
    return { success: true, progress: 0 };
  }

  return {
    success: false,
    error: 'Unknown building type',
  };
}

// ============================================================================
// HELPER FUNCTIONS - GENERATORS (Blood Well)
// ============================================================================

function updateGenerator(building: Building, productionData: ProductionData, deltaTime: number): ProductionResult & { notification?: string } {
  // If at capacity, don't produce more
  if (productionData.stored >= productionData.capacity) {
    return {
      success: true,
      building: {
        ...building,
        data: {
          ...productionData,
          isActive: false,
        } as any,
      },
    };
  }

  const newTimeUntilNext = productionData.timeUntilNext - deltaTime;

  if (newTimeUntilNext <= 0) {
    // Produce resource
    const newStored = Math.min(productionData.stored + 1, productionData.capacity);
    const updatedProductionData: ProductionData = {
      ...productionData,
      stored: newStored,
      timeUntilNext: productionData.interval,
      isActive: newStored < productionData.capacity,
    };

    return {
      success: true,
      building: {
        ...building,
        data: updatedProductionData as any,
      },
    };
  }

  // Just update timer
  return {
    success: true,
    building: {
      ...building,
      data: {
        ...productionData,
        timeUntilNext: newTimeUntilNext,
      } as any,
    },
  };
}

function updateConverter(building: Building, productionData: ProductionData, deltaTime: number): ProductionResult & { notification?: string } {
  // If already has output, nothing to do
  if (productionData.output && Object.keys(productionData.output).length > 0) {
    return {
      success: true,
      building,
    };
  }

  // If timer is already 0 and has input, produce output
  if (productionData.productionTimeRemaining === 0 && productionData.input && Object.keys(productionData.input).length > 0) {
    // Find matching recipe to determine output
    const recipe = RECIPES.find((r) => {
      if (!productionData.input) return false;
      const inputKeys = Object.keys(productionData.input);
      const recipeKeys = Object.keys(r.input);
      if (inputKeys.length !== recipeKeys.length) return false;
      return inputKeys.every((key) => r.input[key as Resource] === productionData.input![key as Resource]);
    });

    if (recipe) {
      const updatedProductionData: ProductionData = {
        ...productionData,
        productionTimeRemaining: 0,
        output: recipe.output,
        isActive: false,
      };

      return {
        success: true,
        building: {
          ...building,
          data: updatedProductionData as any,
        },
        notification: 'Production complete!',
      };
    }
  }

  // If no time remaining and no input, nothing to do
  if (productionData.productionTimeRemaining === undefined || productionData.productionTimeRemaining <= 0) {
    return {
      success: true,
      building,
    };
  }

  const newTimeRemaining = Math.max(0, productionData.productionTimeRemaining - deltaTime);

  // Check if production just completed
  if (newTimeRemaining === 0 && productionData.productionTimeRemaining > 0) {
    // Find matching recipe to determine output
    const recipe = RECIPES.find((r) => {
      if (!productionData.input) return false;
      const inputKeys = Object.keys(productionData.input);
      const recipeKeys = Object.keys(r.input);
      if (inputKeys.length !== recipeKeys.length) return false;
      return inputKeys.every((key) => r.input[key as Resource] === productionData.input![key as Resource]);
    });

    const output = recipe ? recipe.output : productionData.input;

    const updatedProductionData: ProductionData = {
      ...productionData,
      productionTimeRemaining: 0,
      output,
      isActive: false,
    };

    return {
      success: true,
      building: {
        ...building,
        data: updatedProductionData as any,
      },
      notification: 'Production complete!',
    };
  }

  // Just update timer
  return {
    success: true,
    building: {
      ...building,
      data: {
        ...productionData,
        productionTimeRemaining: newTimeRemaining,
      } as any,
    },
  };
}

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

function collectGenerator(building: Building, productionData: ProductionData, inventory: Readonly<Inventory>): CollectionResult {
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

  // Update inventory
  const updatedInventory: Inventory = {
    ...inventory,
    resources: {
      ...inventory.resources,
      [resourceType]: (inventory.resources[resourceType] || 0) + productionData.stored,
    },
  };

  const updatedProductionData: ProductionData = {
    ...productionData,
    stored: 0,
    isActive: true, // Reactivate production after collection
  };

  return {
    success: true,
    resourcesCollected,
    updatedInventory,
    building: {
      ...building,
      data: updatedProductionData as any,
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

function collectConverter(building: Building, productionData: ProductionData, inventory: Readonly<Inventory>): CollectionResult {
  // Check if production is complete
  if (
    !productionData.output ||
    Object.keys(productionData.output).length === 0 ||
    (productionData.productionTimeRemaining !== undefined && productionData.productionTimeRemaining > 0)
  ) {
    return {
      success: false,
      error: 'Production not yet complete',
    };
  }

  const resourcesCollected = productionData.output;

  // Update inventory with collected resources
  const updatedResources = { ...inventory.resources };
  for (const [resource, amount] of Object.entries(resourcesCollected)) {
    const current = updatedResources[resource as Resource] || 0;
    updatedResources[resource as Resource] = current + amount;
  }

  const updatedInventory: Inventory = {
    ...inventory,
    resources: updatedResources,
  };

  // Reset production data
  const updatedProductionData: ProductionData = {
    ...productionData,
    isActive: false,
    output: {},
    input: {},
    productionTimeRemaining: 0,
  };

  return {
    success: true,
    resourcesCollected,
    updatedInventory,
    building: {
      ...building,
      data: updatedProductionData as any,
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

/**
 * Plot Actions Module
 *
 * Provides plot interaction actions: watering, fertilizing, and harvesting.
 * These functions validate conditions and return events to dispatch.
 *
 * @module features/farm/lib/plotActions
 */

import type { GameState, PlotId } from '../../../types/global';
import { PlotState } from '../../../types/farm';
import { Resource } from '../../../types/resources';
import type { GameEvent } from '../../../types/events';

/**
 * Action Result
 *
 * Encapsulates the result of a plot action with success status and optional event.
 */
export interface PlotActionResult {
  /** Was the action successful? */
  success: boolean;

  /** Error message (if failed) */
  error?: string;

  /** Event to dispatch (if successful) */
  event?: GameEvent;

  /** Additional events to dispatch (e.g., notifications) */
  additionalEvents?: GameEvent[];
}

/**
 * Water Plot Action
 *
 * Attempts to water a plot. Requires:
 * - Plot exists and is in PLANTED state
 * - Player has Blood Water in inventory
 * - Plot is not already watered
 *
 * Effects:
 * - Sets plot.isWatered = true
 * - Reduces growth time by 25%
 * - Consumes 1 Blood Water from inventory
 *
 * @param state - Current game state
 * @param plotId - Plot ID to water
 * @returns Action result with event to dispatch
 */
export function waterPlot(state: GameState, plotId: PlotId): PlotActionResult {
  const farm = state.farm;
  const plot = farm.plots.find((p) => p.id === plotId);

  // Validation: Plot exists
  if (!plot) {
    return {
      success: false,
      error: `Plot ${plotId} not found`,
    };
  }

  // Validation: Plot is planted
  if (plot.state !== PlotState.PLANTED) {
    return {
      success: false,
      error: 'Plot must be in PLANTED state to water',
    };
  }

  // Validation: Plot not already watered
  if (plot.isWatered) {
    return {
      success: false,
      error: 'Plot is already watered',
    };
  }

  // Validation: Player has Blood Water
  const bloodWaterCount = state.inventory.resources[Resource.BLOOD_WATER] || 0;
  if (bloodWaterCount < 1) {
    return {
      success: false,
      error: 'Not enough Blood Water in inventory',
    };
  }

  // Success: Dispatch watering event
  return {
    success: true,
    event: {
      type: 'plot.watered',
      payload: {
        plotId,
        timestamp: Date.now(),
      },
    },
  };
}

/**
 * Fertilize Plot Action
 *
 * Attempts to fertilize a plot. Requires:
 * - Plot exists and is in PLANTED state
 * - Player has Corpse Dust in inventory
 * - Plot is not already fertilized
 *
 * Effects:
 * - Sets plot.isFertilized = true
 * - Reduces growth time by 50%
 * - Increases zombie quality chance
 * - Consumes 1 Corpse Dust from inventory
 *
 * @param state - Current game state
 * @param plotId - Plot ID to fertilize
 * @returns Action result with event to dispatch
 */
export function fertilizePlot(state: GameState, plotId: PlotId): PlotActionResult {
  const farm = state.farm;
  const plot = farm.plots.find((p) => p.id === plotId);

  // Validation: Plot exists
  if (!plot) {
    return {
      success: false,
      error: `Plot ${plotId} not found`,
    };
  }

  // Validation: Plot is planted
  if (plot.state !== PlotState.PLANTED) {
    return {
      success: false,
      error: 'Plot must be in PLANTED state to fertilize',
    };
  }

  // Validation: Plot not already fertilized
  if (plot.isFertilized) {
    return {
      success: false,
      error: 'Plot is already fertilized',
    };
  }

  // Validation: Player has Corpse Dust
  const corpseDustCount = state.inventory.resources[Resource.CORPSE_DUST] || 0;
  if (corpseDustCount < 1) {
    return {
      success: false,
      error: 'Not enough Corpse Dust in inventory',
    };
  }

  // Success: Dispatch fertilizing event
  return {
    success: true,
    event: {
      type: 'plot.fertilized',
      payload: {
        plotId,
        timestamp: Date.now(),
      },
    },
  };
}

/**
 * Harvest Plot Action
 *
 * Attempts to harvest a zombie from a plot. Requires:
 * - Plot exists and is in READY state
 * - Player has space for zombie (< capacity or unlimited crypt)
 *
 * Effects:
 * - Creates zombie entity
 * - Adds to activeZombies (or Crypt if at capacity)
 * - Resets plot to EMPTY state
 * - Increments player harvest stats
 *
 * @param state - Current game state
 * @param plotId - Plot ID to harvest
 * @returns Action result with event to dispatch
 */
export function harvestPlot(state: GameState, plotId: PlotId): PlotActionResult {
  const farm = state.farm;
  const plot = farm.plots.find((p) => p.id === plotId);

  // Validation: Plot exists
  if (!plot) {
    return {
      success: false,
      error: `Plot ${plotId} not found`,
    };
  }

  // Validation: Plot is ready
  if (plot.state !== PlotState.READY) {
    return {
      success: false,
      error: 'Plot must be in READY state to harvest',
    };
  }

  // Validation: Plot has a zombie to harvest
  if (!plot.plantedSeed) {
    return {
      success: false,
      error: 'Plot has no planted seed to harvest',
    };
  }

  // Check capacity (not a hard requirement, zombie goes to Crypt if farm full)
  const isAtCapacity = farm.activeZombies.length >= farm.activeZombieCapacity;
  const willGoToCrypt = isAtCapacity;

  // Generate zombie ID
  const zombieId = crypto.randomUUID();

  // Success: Dispatch harvesting event
  return {
    success: true,
    event: {
      type: 'zombie.harvested',
      payload: {
        plotId,
        zombieId,
        timestamp: Date.now(),
      },
    },
    additionalEvents: willGoToCrypt
      ? [
          {
            type: 'notification.shown',
            payload: {
              notificationType: 'info',
              message: 'Farm at capacity! Zombie sent to Crypt.',
              duration: 5000,
            },
          },
        ]
      : undefined,
  };
}

/**
 * Get plot action availability
 *
 * Returns which actions are available for a plot based on its current state.
 *
 * @param state - Current game state
 * @param plotId - Plot ID to check
 * @returns Object indicating which actions are available
 */
export function getPlotActions(
  state: GameState,
  plotId: PlotId
): {
  canPlant: boolean;
  canWater: boolean;
  canFertilize: boolean;
  canHarvest: boolean;
} {
  const farm = state.farm;
  const plot = farm.plots.find((p) => p.id === plotId);

  if (!plot) {
    return {
      canPlant: false,
      canWater: false,
      canFertilize: false,
      canHarvest: false,
    };
  }

  const hasBloodWater = (state.inventory.resources[Resource.BLOOD_WATER] || 0) > 0;
  const hasCorpseDust = (state.inventory.resources[Resource.CORPSE_DUST] || 0) > 0;

  return {
    canPlant: plot.state === PlotState.EMPTY,
    canWater: plot.state === PlotState.PLANTED && !plot.isWatered && hasBloodWater,
    canFertilize: plot.state === PlotState.PLANTED && !plot.isFertilized && hasCorpseDust,
    canHarvest: plot.state === PlotState.READY,
  };
}

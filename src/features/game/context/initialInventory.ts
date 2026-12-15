/**
 * Initial Inventory State Factory
 *
 * Creates the default inventory with:
 * - 100 Dark Coins (starting currency)
 * - 3 Shambler Seeds
 * - 1 Runner Seed
 * - Empty resources and items
 */

import type { Inventory } from '../../../types/resources';

/**
 * Create initial inventory
 */
export function createInitialInventory(): Inventory {
  return {
    currencies: {
      darkCoins: 100, // Starting currency
      soulEssence: 0,
    },
    resources: {},
    items: {},
    seeds: {
      shamblerSeed: 3, // Start with 3 basic seeds
      runnerSeed: 1,
    },
  };
}

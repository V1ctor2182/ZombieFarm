/**
 * World Actions
 *
 * XState actions for world/island state management:
 * - Island unlocking
 * - Island travel
 * - Island discovery
 */

import { assign } from 'xstate';
import type { GameState } from '../../../types/global';
import type { GameEvent } from '../../../types/events';
import { IslandType } from '../../../types/global';
import { ISLAND_CONFIG } from '../../../lib/config/islands';

/**
 * Unlock island
 * Marks island as unlocked, deducts unlock cost from inventory
 */
export const unlockIsland = assign({
  world: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'island.unlocked') return context.world;

    const island = event.payload.island as IslandType;
    const timestamp = event.payload.timestamp;

    return {
      ...context.world,
      islands: {
        ...context.world.islands,
        [island]: {
          ...context.world.islands[island],
          unlocked: true,
          unlockedAt: timestamp,
        },
      },
      unlockedIslands: [...context.world.unlockedIslands, island],
    };
  },
  inventory: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'island.unlocked') return context.inventory;

    const island = event.payload.island as IslandType;
    const config = ISLAND_CONFIG[island];

    // Deduct unlock cost
    if (!config.unlockCost) {
      return context.inventory;
    }

    const { darkCoins = 0, soulEssence = 0 } = config.unlockCost;

    return {
      ...context.inventory,
      currencies: {
        ...context.inventory.currencies,
        darkCoins: Math.max(0, context.inventory.currencies.darkCoins - darkCoins),
        soulEssence: Math.max(0, context.inventory.currencies.soulEssence - soulEssence),
      },
    };
  },
});

/**
 * Travel to island
 * Changes current island, marks discovered, deducts travel cost, increments visit count
 */
export const travelToIsland = assign({
  world: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'island.traveled') return context.world;

    const island = event.payload.island as IslandType;
    const timestamp = event.payload.timestamp;
    const islandState = context.world.islands[island];
    const wasDiscovered = islandState.discovered;

    return {
      ...context.world,
      currentIsland: island,
      islands: {
        ...context.world.islands,
        [island]: {
          ...islandState,
          discovered: true,
          visitCount: islandState.visitCount + 1,
          lastVisit: timestamp,
        },
      },
      discoveredIslands: wasDiscovered
        ? context.world.discoveredIslands
        : [...context.world.discoveredIslands, island],
      totalTravels: context.world.totalTravels + 1,
    };
  },
  inventory: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'island.traveled') return context.inventory;

    const island = event.payload.island as IslandType;
    const config = ISLAND_CONFIG[island];

    // Deduct travel cost
    if (!config.travelCost) {
      return context.inventory;
    }

    const { darkCoins = 0, soulEssence = 0 } = config.travelCost;

    return {
      ...context.inventory,
      currencies: {
        ...context.inventory.currencies,
        darkCoins: Math.max(0, context.inventory.currencies.darkCoins - darkCoins),
        soulEssence: Math.max(0, context.inventory.currencies.soulEssence - soulEssence),
      },
    };
  },
});

/**
 * Discover island
 * Marks island as discovered (without travel)
 */
export const discoverIsland = assign({
  world: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'island.discovered') return context.world;

    const island = event.payload.island as IslandType;
    const islandState = context.world.islands[island];

    return {
      ...context.world,
      islands: {
        ...context.world.islands,
        [island]: {
          ...islandState,
          discovered: true,
        },
      },
      discoveredIslands: islandState.discovered
        ? context.world.discoveredIslands
        : [...context.world.discoveredIslands, island],
    };
  },
});

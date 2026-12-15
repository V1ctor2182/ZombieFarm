/**
 * Farm Actions
 *
 * XState actions for farm state management:
 * - Planting seeds in plots
 * - Watering and fertilizing
 * - Zombie maturation and harvesting
 */

import { assign } from 'xstate';
import type { GameState } from '../../../types/global';
import type { GameEvent } from '../../../types/events';
import { PlotState, ZombieQuality, ZombieAIState } from '../../../types/farm';
import { gameConfig } from '../../../lib/config/zombieFarmConfig';

/**
 * Plant seed in plot
 * Consumes seed from inventory, updates plot state, closes modal
 */
export const plantSeed = assign({
  farm: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'seed.planted') return context.farm;

    const { plotId, seedType, timestamp } = event.payload;

    // Find the plot
    const plotIndex = context.farm.plots.findIndex(p => p.id === plotId);
    if (plotIndex === -1) return context.farm;

    const plot = context.farm.plots[plotIndex];

    // Get zombie config for this seed type
    const seedConfig = gameConfig.SEEDS[seedType];
    if (!seedConfig) return context.farm;

    const zombieConfig = gameConfig.ZOMBIES[seedConfig.zombieType];
    if (!zombieConfig) return context.farm;

    const growthTimeMs = zombieConfig.growthTimeMinutes * 60 * 1000;

    // Update plot with planted seed
    const updatedPlot = {
      ...plot,
      state: PlotState.PLANTED,
      plantedSeed: seedType,
      plantedAt: timestamp,
      baseGrowthTime: growthTimeMs,
      growthTimeRemaining: growthTimeMs,
    };

    // Update plots array
    const updatedPlots = [...context.farm.plots];
    updatedPlots[plotIndex] = updatedPlot;

    return {
      ...context.farm,
      plots: updatedPlots,
    };
  },
  inventory: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'seed.planted') return context.inventory;

    const { seedType } = event.payload;
    const currentCount = context.inventory.seeds[seedType] || 0;

    return {
      ...context.inventory,
      seeds: {
        ...context.inventory.seeds,
        [seedType]: Math.max(0, currentCount - 1),
      },
    };
  },
  ui: ({ context }: { context: GameState }) => ({
    ...context.ui,
    activeModal: null,
    selectedPlotId: null,
  }),
});

/**
 * Mark zombie as matured (ready to harvest)
 * Changes plot state to READY
 */
export const markZombieMature = assign({
  farm: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'zombie.matured') return context.farm;

    const { plotId } = event.payload;

    // Find the plot
    const plotIndex = context.farm.plots.findIndex(p => p.id === plotId);
    if (plotIndex === -1) return context.farm;

    const plot = context.farm.plots[plotIndex];
    if (plot.state !== PlotState.PLANTED) {
      return context.farm;
    }

    // Mark plot as READY
    const updatedPlot = {
      ...plot,
      state: PlotState.READY,
      growthTimeRemaining: 0,
    };

    const updatedPlots = [...context.farm.plots];
    updatedPlots[plotIndex] = updatedPlot;

    return {
      ...context.farm,
      plots: updatedPlots,
    };
  },
});

/**
 * Harvest zombie from plot
 * Creates new zombie, adds to active roster, clears plot, updates player stats
 */
export const harvestZombie = assign({
  farm: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'zombie.harvested') return context.farm;

    const { plotId, zombieId, timestamp } = event.payload;

    // Find the plot
    const plotIndex = context.farm.plots.findIndex(p => p.id === plotId);
    if (plotIndex === -1) return context.farm;

    const plot = context.farm.plots[plotIndex];
    if (!plot.plantedSeed) return context.farm;

    // Get zombie config
    const seedConfig = gameConfig.SEEDS[plot.plantedSeed];
    if (!seedConfig) return context.farm;

    const zombieConfig = gameConfig.ZOMBIES[seedConfig.zombieType];
    if (!zombieConfig) return context.farm;

    // Create new zombie
    const newZombie = {
      id: zombieId,
      type: seedConfig.zombieType,
      name: `${zombieConfig.name} ${context.farm.activeZombies.length + 1}`,
      quality: ZombieQuality.BRONZE,
      level: 1,
      xp: 0,
      xpToNextLevel: 100,
      stats: {
        hp: zombieConfig.baseStats.maxHp,
        maxHp: zombieConfig.baseStats.maxHp,
        attack: zombieConfig.baseStats.attack,
        defense: zombieConfig.baseStats.defense,
        speed: zombieConfig.baseStats.speed,
        range: zombieConfig.baseStats.range,
        attackCooldown: zombieConfig.baseStats.attackCooldown,
        decayRate: zombieConfig.baseStats.decayRate,
      },
      happiness: 100,
      daysSinceLastFed: 0,
      lastFedAt: timestamp,
      lastPetAt: null,
      mutations: [],
      equipment: {
        weapon: null,
        armor: null,
        accessory: null,
      },
      position: plot.position, // Spawn at plot position
      aiState: ZombieAIState.IDLE,
      createdAt: timestamp,
    };

    // Clear plot
    const updatedPlot = {
      ...plot,
      state: PlotState.EMPTY,
      plantedSeed: null,
      plantedAt: null,
      baseGrowthTime: null,
      growthTimeRemaining: null,
      isWatered: false,
      isFertilized: false,
      zombieId: null,
    };

    // Update arrays
    const updatedPlots = [...context.farm.plots];
    updatedPlots[plotIndex] = updatedPlot;

    return {
      ...context.farm,
      plots: updatedPlots,
      activeZombies: [...context.farm.activeZombies, newZombie],
    };
  },
  player: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'zombie.harvested') return context.player;

    return {
      ...context.player,
      stats: {
        ...context.player.stats,
        zombiesHarvested: context.player.stats.zombiesHarvested + 1,
        totalZombiesRaised: context.player.stats.totalZombiesRaised + 1,
      },
    };
  },
});

/**
 * Water plot
 * Reduces growth time by 25%, consumes Blood Water
 */
export const waterPlot = assign({
  farm: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'plot.watered') return context.farm;

    const { plotId } = event.payload;

    // Find the plot
    const plotIndex = context.farm.plots.findIndex(p => p.id === plotId);
    if (plotIndex === -1) return context.farm;

    const plot = context.farm.plots[plotIndex];

    // Update plot - mark as watered and reduce growth time by 25%
    const growthReduction = plot.growthTimeRemaining ? plot.growthTimeRemaining * 0.25 : 0;
    const updatedPlot = {
      ...plot,
      isWatered: true,
      growthTimeRemaining: plot.growthTimeRemaining
        ? Math.max(0, plot.growthTimeRemaining - growthReduction)
        : plot.growthTimeRemaining,
    };

    const updatedPlots = [...context.farm.plots];
    updatedPlots[plotIndex] = updatedPlot;

    return {
      ...context.farm,
      plots: updatedPlots,
    };
  },
  inventory: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'plot.watered') return context.inventory;

    // Consume 1 Blood Water
    const bloodWaterCount = context.inventory.resources.bloodWater || 0;

    return {
      ...context.inventory,
      resources: {
        ...context.inventory.resources,
        bloodWater: Math.max(0, bloodWaterCount - 1),
      },
    };
  },
});

/**
 * Fertilize plot
 * Reduces growth time by 50%, consumes Corpse Dust
 */
export const fertilizePlot = assign({
  farm: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'plot.fertilized') return context.farm;

    const { plotId } = event.payload;

    // Find the plot
    const plotIndex = context.farm.plots.findIndex(p => p.id === plotId);
    if (plotIndex === -1) return context.farm;

    const plot = context.farm.plots[plotIndex];

    // Update plot - mark as fertilized and reduce growth time by 50%
    const growthReduction = plot.growthTimeRemaining ? plot.growthTimeRemaining * 0.5 : 0;
    const updatedPlot = {
      ...plot,
      isFertilized: true,
      growthTimeRemaining: plot.growthTimeRemaining
        ? Math.max(0, plot.growthTimeRemaining - growthReduction)
        : plot.growthTimeRemaining,
    };

    const updatedPlots = [...context.farm.plots];
    updatedPlots[plotIndex] = updatedPlot;

    return {
      ...context.farm,
      plots: updatedPlots,
    };
  },
  inventory: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'plot.fertilized') return context.inventory;

    // Consume 1 Corpse Dust
    const corpseDustCount = context.inventory.resources.corpseDust || 0;

    return {
      ...context.inventory,
      resources: {
        ...context.inventory.resources,
        corpseDust: Math.max(0, corpseDustCount - 1),
      },
    };
  },
});

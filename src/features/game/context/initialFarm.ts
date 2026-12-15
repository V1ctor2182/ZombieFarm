/**
 * Initial Farm State Factory
 *
 * Creates the default farm state with:
 * - 5 starter plots in a grid pattern
 * - 2 starter zombies (Shambler, Runner)
 * - Empty buildings and resource nodes
 * - Initial zombie capacity
 */

import type { FarmState } from '../../../types/farm';
import { ZombieType, ZombieQuality, ZombieAIState, PlotState } from '../../../types/farm';
import { gameConfig } from '../../../lib/config/zombieFarmConfig';

/**
 * Create initial farm state
 */
export function createInitialFarm(): FarmState {

  // Create 5 starter plots in a grid pattern
  const plots = [
    {
      id: 'plot-0',
      position: { x: 4, y: 4 },
      state: PlotState.EMPTY,
      plantedSeed: null,
      plantedAt: null,
      baseGrowthTime: null,
      growthTimeRemaining: null,
      isWatered: false,
      isFertilized: false,
      zombieId: null,
    },
    {
      id: 'plot-1',
      position: { x: 6, y: 4 },
      state: PlotState.EMPTY,
      plantedSeed: null,
      plantedAt: null,
      baseGrowthTime: null,
      growthTimeRemaining: null,
      isWatered: false,
      isFertilized: false,
      zombieId: null,
    },
    {
      id: 'plot-2',
      position: { x: 8, y: 4 },
      state: PlotState.EMPTY,
      plantedSeed: null,
      plantedAt: null,
      baseGrowthTime: null,
      growthTimeRemaining: null,
      isWatered: false,
      isFertilized: false,
      zombieId: null,
    },
    {
      id: 'plot-3',
      position: { x: 4, y: 6 },
      state: PlotState.EMPTY,
      plantedSeed: null,
      plantedAt: null,
      baseGrowthTime: null,
      growthTimeRemaining: null,
      isWatered: false,
      isFertilized: false,
      zombieId: null,
    },
    {
      id: 'plot-4',
      position: { x: 6, y: 6 },
      state: PlotState.EMPTY,
      plantedSeed: null,
      plantedAt: null,
      baseGrowthTime: null,
      growthTimeRemaining: null,
      isWatered: false,
      isFertilized: false,
      zombieId: null,
    },
  ];

  // Create 2 starter zombies roaming the farm
  const zombie1Id = crypto.randomUUID();
  const zombie2Id = crypto.randomUUID();

  const activeZombies = [
    {
      id: zombie1Id,
      type: ZombieType.SHAMBLER,
      name: 'Shambler Sam',
      quality: ZombieQuality.BRONZE,
      level: 1,
      xp: 0,
      xpToNextLevel: 100,
      stats: {
        hp: 80,
        maxHp: 100,
        attack: 10,
        defense: 5,
        speed: 3,
        range: 1,
        attackCooldown: 2,
        decayRate: 1.0,
      },
      happiness: 75,
      daysSinceLastFed: 0,
      lastFedAt: Date.now(),
      lastPetAt: null,
      mutations: [],
      equipment: {
        weapon: null,
        armor: null,
        accessory: null,
      },
      position: { x: 10, y: 8 },
      aiState: ZombieAIState.WANDERING,
      createdAt: Date.now(),
    },
    {
      id: zombie2Id,
      type: ZombieType.RUNNER,
      name: 'Runner Rita',
      quality: ZombieQuality.BRONZE,
      level: 1,
      xp: 0,
      xpToNextLevel: 100,
      stats: {
        hp: 60,
        maxHp: 80,
        attack: 8,
        defense: 3,
        speed: 8,
        range: 1,
        attackCooldown: 1.5,
        decayRate: 1.0,
      },
      happiness: 80,
      daysSinceLastFed: 0,
      lastFedAt: Date.now(),
      lastPetAt: null,
      mutations: [],
      equipment: {
        weapon: null,
        armor: null,
        accessory: null,
      },
      position: { x: 14, y: 6 },
      aiState: ZombieAIState.WANDERING,
      createdAt: Date.now(),
    },
  ];

  return {
    plots,
    activeZombies,
    cryptZombies: [],
    buildings: [],
    resourceNodes: [],
    activeZombieCapacity: gameConfig.CAPACITY.INITIAL_ZOMBIE_CAP,
    expansionLevel: 0,
    gridSize: gameConfig.FARM.INITIAL_GRID_SIZE,
  };
}

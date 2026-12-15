/**
 * Initial Game Context Factory
 *
 * Main composition function that creates the complete
 * GameState by assembling all domain context factories.
 */

import type { GameState } from '../../../types/global';
import { GameMode } from '../../../types/global';
import { createInitialPlayer } from './initialPlayer';
import { createInitialTime } from './initialTime';
import { createInitialFarm } from './initialFarm';
import { createInitialInventory } from './initialInventory';
import { createInitialWorld } from './initialWorld';
import { createInitialUI } from './initialUI';
import { createInitialSettings } from './initialSettings';
import { createInitialMeta } from './initialMeta';

/**
 * Create initial game context
 */
export function createInitialContext(): GameState {
  return {
    mode: GameMode.LOADING,
    player: createInitialPlayer(),
    farm: createInitialFarm(),
    combat: null,
    inventory: createInitialInventory(),
    world: createInitialWorld(),
    ui: createInitialUI(),
    time: createInitialTime(),
    settings: createInitialSettings(),
    meta: createInitialMeta(),
  };
}

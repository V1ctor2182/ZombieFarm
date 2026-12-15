/**
 * Initial Player State Factory
 *
 * Creates the default player state with level 1 stats,
 * empty achievements/quests, and completed tutorial flags.
 */

import type { Player } from '../../../types/global';
import { gameConfig } from '../../../lib/config/zombieFarmConfig';

/**
 * Create initial player state
 */
export function createInitialPlayer(): Player {
  return {
    id: crypto.randomUUID(),
    name: 'Necromancer',
    level: 1,
    xp: 0,
    xpToNextLevel: gameConfig.PROGRESSION.PLAYER_XP_CURVE(1),
    achievements: [],
    completedQuests: [],
    activeQuests: [],
    unlockedTech: [],
    tutorialFlags: {
      hasStarted: true,
      completedPlanting: true,
      completedHarvesting: true,
      completedCombat: true,
      completedFull: true, // Skip tutorial for now
    },
    stats: {
      zombiesHarvested: 0,
      zombiesLost: 0,
      battlesWon: 0,
      battlesLost: 0,
      locationsConquered: 0,
      darkCoinsEarned: 0,
      resourcesGathered: {},
      highestZombieLevel: 0,
      totalPlayTime: 0,
      totalZombiesRaised: 0,
      raidsCompleted: 0,
    },
  };
}

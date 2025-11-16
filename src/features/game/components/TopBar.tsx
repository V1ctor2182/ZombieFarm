/**
 * TopBar Component
 *
 * Top header bar with resources, status indicators, and menu buttons.
 * Fixed height, always visible at top of screen.
 *
 * @module features/game/components
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */

import React from 'react';
import { ResourceCounter } from './hud/ResourceCounter';
import { StatusIndicator } from './hud/StatusIndicator';
import { useGameMode, useInventory, useTime } from '../GameProvider';
import { GameMode } from '@types/global';

/**
 * TopBar component - main header HUD.
 */
export const TopBar: React.FC = () => {
  const gameMode = useGameMode();
  const inventory = useInventory();
  const time = useTime();

  // Map game mode to display text
  const getModeLabel = (mode: GameMode): string => {
    switch (mode) {
      case GameMode.FARM:
        return 'Farm Mode';
      case GameMode.COMBAT:
        return 'Combat';
      case GameMode.WORLD:
        return 'World Map';
      case GameMode.TUTORIAL:
        return 'Tutorial';
      case GameMode.PAUSED:
        return 'Paused';
      default:
        return 'Loading';
    }
  };

  // Get day/night label
  const getDayNightLabel = (): string => {
    const dayNum = time.currentDay;
    const phase = time.dayPhase;
    return `Day ${dayNum} - ${phase}`;
  };

  return (
    <header className="hud-element h-16 px-6 flex items-center justify-between">
      {/* Left Section */}
      <div className="flex items-center space-x-4">
        <h1 className="text-lg font-bold text-bone-white">Zombie Farm</h1>
        <StatusIndicator label={getModeLabel(gameMode)} />
        <StatusIndicator
          label={getDayNightLabel()}
          icon={time.dayPhase === 'NIGHT' || time.dayPhase === 'DUSK' ? '🌙' : '☀️'}
        />
      </div>

      {/* Center Section - Resources */}
      <div className="flex items-center space-x-6">
        <ResourceCounter
          icon="💰"
          label="Dark Coins"
          value={inventory.currencies.darkCoins}
          variant="compact"
        />
        <ResourceCounter
          icon="👻"
          label="Soul Essence"
          value={inventory.currencies.soulEssence}
          variant="compact"
        />
      </div>

      {/* Right Section - Menu Buttons */}
      <div className="flex items-center space-x-4">
        <StatusIndicator label="Saved" icon="✓" color="health-green" />
        <button className="text-bone-white hover:text-decay-green" aria-label="Settings">
          ⚙️
        </button>
        <button className="text-bone-white hover:text-decay-green" aria-label="Menu">
          ☰
        </button>
      </div>
    </header>
  );
};

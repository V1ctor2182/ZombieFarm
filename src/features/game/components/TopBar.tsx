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

import React, { useState } from 'react';
import { ResourceCounter } from './hud/ResourceCounter';
import { StatusIndicator } from './hud/StatusIndicator';
import { SaveIndicator } from './SaveIndicator';
import { Label } from '@components/ui';
import { HudContainer } from '@components/ui/HudContainer';
import { SettingsModal } from './SettingsModal';
import { useGameMode, useInventory, useTime, useGameDispatch, useWorldState } from '../GameProvider';
import { GameMode } from '@types/global';
import { ISLAND_CONFIG } from '@/lib/config/islands';
import { IslandType } from '@/types/island';

/**
 * TopBar component - main header HUD.
 */
export const TopBar: React.FC = () => {
  const gameMode = useGameMode();
  const inventory = useInventory();
  const time = useTime();
  const worldState = useWorldState();
  const dispatch = useGameDispatch();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Manual save handler
  const handleManualSave = () => {
    dispatch({
      type: 'game.saved',
      payload: { timestamp: Date.now() },
    });
  };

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
    const dayNum = time.day;
    const phase = time.isDaytime ? 'Day' : 'Night';
    return `Day ${dayNum} - ${phase}`;
  };

  // Get current island info
  const getCurrentIslandInfo = () => {
    if (!worldState || !worldState.islands) {
      // Fallback to default island if world state not initialized
      const config = ISLAND_CONFIG[IslandType.GRAVEYARD_FARM];
      return {
        name: config.name,
        icon: getIslandIcon(IslandType.GRAVEYARD_FARM),
      };
    }

    const currentIsland = worldState.islands.currentIsland || IslandType.GRAVEYARD_FARM;
    const config = ISLAND_CONFIG[currentIsland];
    return {
      name: config.name,
      icon: getIslandIcon(currentIsland),
    };
  };

  // Get island icon emoji
  const getIslandIcon = (island: IslandType): string => {
    switch (island) {
      case IslandType.GRAVEYARD_FARM:
        return '🏚️';
      case IslandType.BLOOD_SWAMP:
        return '🌿';
      case IslandType.CURSED_FOREST:
        return '🌲';
      case IslandType.FROZEN_WASTES:
        return '🧊';
      case IslandType.VOLCANIC_CRYPTS:
        return '🌋';
      case IslandType.NECROPOLIS:
        return '🏛️';
      default:
        return '🏚️';
    }
  };

  const islandInfo = getCurrentIslandInfo();

  return (
    <>
    <HudContainer zIndex="z-20">
      <header className="hud-element h-16 px-6 flex items-center justify-between">
      {/* Left Section */}
      <div className="flex items-center space-x-4">
        <h1 className="text-lg font-bold text-bone-white">Zombie Farm</h1>
        <StatusIndicator label={getModeLabel(gameMode)} />
        <StatusIndicator label={islandInfo.name} icon={islandInfo.icon} />
        <StatusIndicator
          label={getDayNightLabel()}
          icon={time.isDaytime ? '☀️' : '🌙'}
        />
      </div>

      {/* Center Section - Resources */}
      <div className="flex items-center space-x-4">
        <Label type="warning" icon="💰">
          {inventory.currencies.darkCoins.toLocaleString()}
        </Label>
        <Label type="necro" icon="👻">
          {inventory.currencies.soulEssence.toLocaleString()}
        </Label>
      </div>

      {/* Right Section - Menu Buttons */}
      <div className="flex items-center space-x-4">
        <SaveIndicator />
        <button
          className="text-bone-white hover:text-decay-green text-sm"
          aria-label="Manual Save"
          onClick={handleManualSave}
          title="Save Game"
        >
          💾 Save
        </button>
        <button
          className="text-bone-white hover:text-decay-green"
          aria-label="Settings"
          onClick={() => setIsSettingsOpen(true)}
        >
          ⚙️
        </button>
        <button className="text-bone-white hover:text-decay-green" aria-label="Menu">
          ☰
        </button>
      </div>
    </header>
    </HudContainer>

    {/* Settings Modal */}
    <SettingsModal open={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
  </>
  );
};

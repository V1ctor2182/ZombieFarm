/**
 * BottomBar Component
 *
 * Bottom footer bar with context-aware information and action buttons.
 * Fixed height, always visible at bottom of screen.
 * Content changes based on current game mode (Farm/Combat/World).
 *
 * @module features/game/components
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */

import React from 'react';
import { ActionBar } from './hud/ActionBar';
import { ActionButton } from './hud/ActionButton';
import { useGameMode, useFarmState } from '../GameProvider';
import { GameMode } from '@types/global';

/**
 * BottomBar component - main footer HUD with context-aware actions.
 */
export const BottomBar: React.FC = () => {
  const gameMode = useGameMode();
  const farmState = useFarmState();

  // Count active zombies and plots
  const activeZombies = farmState.zombies.filter((z) => z.location === 'farm').length;
  const maxZombies = farmState.capacity.maxActiveZombies;
  const usedPlots = farmState.plots.filter((p) => p.state !== 'empty').length;
  const totalPlots = farmState.plots.length;

  // Render content based on game mode
  const renderContent = () => {
    switch (gameMode) {
      case GameMode.FARM:
        return (
          <>
            <div className="flex items-center space-x-6 text-bone-white text-sm">
              <span>
                Zombies: {activeZombies}/{maxZombies}
              </span>
              <span>
                Plots: {usedPlots}/{totalPlots}
              </span>
            </div>
            <ActionBar>
              <ActionButton icon="🌱" label="Plant" onClick={() => {}} shortcut="P" />
              <ActionButton icon="🍖" label="Feed" onClick={() => {}} shortcut="F" />
              <ActionButton icon="✂️" label="Harvest" onClick={() => {}} shortcut="H" />
              <ActionButton icon="⚰️" label="Crypt" onClick={() => {}} shortcut="C" />
            </ActionBar>
          </>
        );

      case GameMode.COMBAT:
        return (
          <>
            <div className="flex items-center space-x-6 text-bone-white text-sm">
              <span>Squad: 6</span>
              <span>Enemies: 12</span>
              <span>HP: 87%</span>
            </div>
            <ActionBar>
              <ActionButton icon="⚔️" label="Auto" onClick={() => {}} shortcut="A" />
              <ActionButton icon="🏃" label="Retreat" onClick={() => {}} shortcut="R" />
            </ActionBar>
          </>
        );

      case GameMode.WORLD:
        return (
          <>
            <div className="flex items-center space-x-6 text-bone-white text-sm">
              <span>Locations: 15</span>
              <span>Explored: 8/15</span>
            </div>
            <ActionBar>
              <ActionButton icon="⚔️" label="Raid" onClick={() => {}} shortcut="R" />
              <ActionButton icon="🔍" label="Scout" onClick={() => {}} shortcut="S" />
              <ActionButton icon="🏠" label="Return" onClick={() => {}} shortcut="Esc" />
            </ActionBar>
          </>
        );

      default:
        return <div className="text-bone-white text-sm">Loading...</div>;
    }
  };

  return (
    <div className="hud-element h-12 px-6 flex items-center justify-center space-x-8">
      {renderContent()}
    </div>
  );
};

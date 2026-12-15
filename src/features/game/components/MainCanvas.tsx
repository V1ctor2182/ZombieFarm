/**
 * MainCanvas Component
 *
 * Main game canvas container - renders Phaser game instance.
 * Handles character-controlled gameplay with WASD/arrow movement.
 *
 * @module features/game/components
 */

import React from 'react';
import { useGameMode } from '../GameProvider';
import { PhaserGame } from './PhaserGame';

/**
 * MainCanvas component - Phaser game container.
 */
export const MainCanvas: React.FC = () => {
  const gameMode = useGameMode();

  return (
    <div className="flex-1 w-full h-full bg-dark-bg relative overflow-hidden" aria-label="Game Canvas">
      <PhaserGame currentMode={gameMode} />
    </div>
  );
};

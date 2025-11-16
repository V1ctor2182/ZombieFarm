/**
 * MainCanvas Component
 *
 * Main game canvas container for Phaser integration.
 * Fills available space between TopBar and BottomBar.
 * Centers Phaser game canvas with preserved aspect ratio.
 *
 * @module features/game/components
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */

import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { useGameState } from '../GameProvider';

/**
 * MainCanvas component - Phaser game container.
 */
export const MainCanvas: React.FC = () => {
  const gameRef = useRef<Phaser.Game | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameState = useGameState();

  useEffect(() => {
    // Initialize Phaser game instance
    if (!gameRef.current && containerRef.current) {
      try {
        const config: Phaser.Types.Core.GameConfig = {
          type: Phaser.AUTO,
          width: 1920,
          height: 1080,
          parent: containerRef.current,
          backgroundColor: '#0f0f0f',
          physics: {
            default: 'arcade',
            arcade: {
              gravity: { x: 0, y: 0 },
              debug: false,
            },
          },
          render: {
            pixelArt: true,
            antialias: false,
            roundPixels: true,
          },
          scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
          },
          // Scenes will be added in later phases
          scene: [],
        };

        gameRef.current = new Phaser.Game(config);
      } catch (error) {
        // Phaser initialization can fail in test environments
        // Log error but don't crash the component
        console.error('Failed to initialize Phaser game:', error);
      }
    }

    // Cleanup on unmount
    return () => {
      if (gameRef.current) {
        try {
          gameRef.current.destroy(true);
          gameRef.current = null;
        } catch (error) {
          // Phaser destroy can fail in test environments
          console.debug('Failed to destroy Phaser game:', error);
          gameRef.current = null;
        }
      }
    };
  }, []);

  // Send state updates to Phaser scenes
  useEffect(() => {
    if (gameRef.current && gameRef.current.scene) {
      try {
        const activeScene = gameRef.current.scene.getScene('active');
        if (activeScene && activeScene.events) {
          activeScene.events.emit('state-update', gameState.context);
        }
      } catch (error) {
        // Scene may not be ready or available in test environment
        console.debug('Failed to send state update to Phaser scene:', error);
      }
    }
  }, [gameState]);

  return (
    <div
      ref={containerRef}
      className="flex-1 flex items-center justify-center p-4 bg-dark-bg"
      aria-label="Game Canvas"
    >
      <div data-phaser-container />
    </div>
  );
};

/**
 * PhaserGame Component
 *
 * Wrapper component for Phaser game instance.
 * Manages Phaser lifecycle, scene initialization, and React-Phaser integration.
 *
 * Adapted from Sunflowerland's Phaser.tsx for Zombie Farm.
 *
 * @module features/game/components
 */

import React, { useEffect, useRef, useState } from 'react';
import { Game, AUTO } from 'phaser';
// import VirtualJoystickPlugin from 'phaser3-rex-plugins/plugins/virtualjoystick-plugin.js'; // TODO: Add when needed
import { useGameContextExposed, useGameSelector } from '../GameProvider';
import { GameMode } from '@types/global';
import { PerformanceProfiler, MemoryLeakChecker, MobileOptimization } from '@lib/utils';

// Import scenes
import { Preloader } from '../scenes/Preloader';
import { FarmScene } from '../scenes/FarmScene';
import { WorldScene } from '@features/world/scenes/WorldScene';
// import { CombatScene } from '../scenes/CombatScene'; // TODO: Phase 4

interface PhaserGameProps {
  /** Current game mode - determines which scene to load */
  currentMode: GameMode;
}

/**
 * PhaserGame Component
 *
 * Initializes Phaser game instance and manages scene lifecycle.
 */
export const PhaserGame: React.FC<PhaserGameProps> = ({ currentMode }) => {
  const { actor } = useGameContextExposed();
  const farm = useGameSelector((state) => state.context.farm);
  const farmId = useGameSelector((state) => state.context.farmId);
  const gameState = useGameSelector((state) => state.context.state);
  const selectedItem = useGameSelector((state) => state.context.ui.selectedItem);

  const gameRef = useRef<Game | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  // Initialize Phaser game on mount
  useEffect(() => {
    if (!containerRef.current) return;

    // Log device info and get optimized config
    MobileOptimization.logDeviceInfo();
    const mobileConfig = MobileOptimization.getOptimizationConfig();

    const config: Phaser.Types.Core.GameConfig = {
      type: AUTO,
      fps: { target: mobileConfig.targetFPS, smoothStep: true },
      backgroundColor: '#1a1a1a', // Dark zombie theme
      parent: 'phaser-game-container',
      autoRound: true,
      pixelArt: true,
      // plugins: { // TODO: Add joystick when needed
      //   global: [
      //     {
      //       key: 'rexVirtualJoystick',
      //       plugin: VirtualJoystickPlugin,
      //       start: true,
      //     },
      //   ],
      // },
      width: window.innerWidth,
      height: window.innerHeight,
      physics: {
        default: 'arcade',
        arcade: {
          debug: false, // Set to true for debugging collisions
          gravity: { x: 0, y: 0 }, // Top-down game, no gravity
        },
      },
      scene: [
        Preloader,
        FarmScene,
        WorldScene, // Phase 2.5: World map for island travel
        // CombatScene, // TODO: Phase 4
      ],
      loader: {
        crossOrigin: 'anonymous',
      },
    };

    // Create Phaser game instance
    gameRef.current = new Game(config);

    // Start performance profiling
    PerformanceProfiler.startProfiling(gameRef.current);

    // Start memory leak monitoring
    MemoryLeakChecker.startMonitoring(10000); // Check every 10 seconds

    // Set up game registry (share data between Phaser and React)
    gameRef.current.registry.set('gameService', actor); // XState v5: actor is the service
    gameRef.current.registry.set('gameState', gameState);
    gameRef.current.registry.set('farmId', farmId);
    gameRef.current.registry.set('selectedItem', selectedItem);
    gameRef.current.registry.set('initialScene', 'FarmScene'); // Start with farm

    setLoaded(true);

    // Cleanup on unmount
    return () => {
      // Stop profiling and monitoring
      PerformanceProfiler.stopProfiling();
      MemoryLeakChecker.stopMonitoring();

      // Log final stats
      PerformanceProfiler.logStats();
      MemoryLeakChecker.logReport();

      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []); // Only run once on mount

  // Update game registry when game state changes
  useEffect(() => {
    if (!gameRef.current) return;
    gameRef.current.registry.set('gameState', gameState);
  }, [gameState]);

  // Update selected item in registry
  useEffect(() => {
    if (!gameRef.current) return;
    gameRef.current.registry.set('selectedItem', selectedItem);
  }, [selectedItem]);

  // Handle scene switching based on game mode
  useEffect(() => {
    if (!loaded || !gameRef.current) return;

    const getSceneKey = (mode: GameMode): string => {
      switch (mode) {
        case GameMode.FARM:
          return 'FarmScene';
        case GameMode.WORLD:
          return 'WorldScene';
        case GameMode.COMBAT:
          return 'CombatScene'; // TODO: Phase 4
        default:
          return 'FarmScene';
      }
    };

    const targetScene = getSceneKey(currentMode);
    const activeScene = gameRef.current.scene.getScenes(true)[0];

    // Switch scene if different from current
    if (activeScene && activeScene.scene.key !== targetScene) {
      // Check if target scene exists
      const sceneExists = gameRef.current.scene.getScene(targetScene);
      if (sceneExists) {
        activeScene.scene.start(targetScene);
      }
    }
  }, [currentMode, loaded]);

  return (
    <div
      id="phaser-game-container"
      ref={containerRef}
      className="w-full h-full"
      style={{ touchAction: 'none' }} // Prevent scroll on mobile
    />
  );
};

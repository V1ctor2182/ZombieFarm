/**
 * GameContainer Component
 *
 * Main game container component that structures the entire game UI.
 * Layout: TopBar (fixed) → MainCanvas (flex-grow) → BottomBar (fixed)
 * Also renders ModalLayer and NotificationStack portals.
 *
 * @module features/game/components
 */

import React from 'react';
import { TopBar } from './TopBar';
import { MainCanvas } from './MainCanvas';
import { BottomBar } from './BottomBar';
import { ModalLayer } from './ModalLayer';
import { NotificationStack } from './NotificationStack';
import { useAutosave } from '../hooks/useAutosave';

/**
 * GameContainer component - main game UI structure.
 */
export const GameContainer: React.FC = () => {
  // Enable autosave functionality
  useAutosave();

  return (
    <div className="h-screen w-screen bg-dark-bg flex flex-col overflow-hidden">
      <TopBar />
      <MainCanvas />
      <BottomBar />
      <ModalLayer />
      <NotificationStack />
    </div>
  );
};

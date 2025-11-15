/**
 * ActionBar Component
 *
 * Container for action buttons that changes based on game context.
 * Used in BottomBar to show Farm/Combat/World mode actions.
 *
 * @module features/game/components/hud
 */

import React from 'react';

export interface ActionBarProps {
  /** Child ActionButton components */
  children?: React.ReactNode;
}

/**
 * ActionBar component for displaying context-aware actions in the HUD.
 */
export const ActionBar: React.FC<ActionBarProps> = ({ children }) => {
  return (
    <div
      className="flex items-center justify-center space-x-4"
      role="toolbar"
      aria-label="Game actions"
    >
      {children}
    </div>
  );
};

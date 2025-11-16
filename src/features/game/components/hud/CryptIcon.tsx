/**
 * CryptIcon Component
 *
 * HUD component showing Crypt zombie count.
 * Clickable to open Crypt Management Modal.
 *
 * Per TODO-FARM.md Phase 5.2:
 * - Shows Crypt zombie count (e.g., "⚰️ 5")
 * - Clickable to open CryptManagementModal
 * - Located in HUD (BottomBar or TopBar)
 *
 * @module features/game/components/hud
 */

import React from 'react';

export interface CryptIconProps {
  /** Number of zombies in Crypt storage */
  cryptCount: number;
  /** Callback when icon is clicked */
  onClick: () => void;
}

/**
 * CryptIcon component for HUD
 */
export const CryptIcon: React.FC<CryptIconProps> = ({ cryptCount, onClick }) => {
  return (
    <button
      onClick={onClick}
      aria-label={`Crypt Storage: ${cryptCount} zombies`}
      className="flex items-center space-x-1 text-bone-white hover:bg-dark-hover px-2 py-1 rounded transition-colors"
    >
      <span className="text-lg">⚰️</span>
      <span className="font-bold">{cryptCount}</span>
    </button>
  );
};

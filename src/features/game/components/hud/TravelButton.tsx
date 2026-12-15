/**
 * TravelButton Component
 *
 * HUD button that opens the Travel Modal (Necro Portal).
 * Allows player to view islands and travel between unlocked biomes.
 *
 * Adapted from Sunflowerland's TravelButton pattern with zombie theme.
 *
 * Features:
 * - Icon button with ship/portal icon
 * - Opens TravelModal on click
 * - Shows notification badge if new islands available
 * - Accessible keyboard navigation
 *
 * @module features/game/components/hud
 */

import { useState } from 'react';
import { IconButton } from '@/components/ui/IconButton';

export interface TravelButtonProps {
  /** Callback when button is clicked to open travel modal */
  onClick: () => void;
  /** Show notification badge (e.g., new island unlocked) */
  hasNotification?: boolean;
  /** Disabled state */
  disabled?: boolean;
}

/**
 * TravelButton component
 *
 * Compact icon button for HUD that opens travel modal.
 */
export const TravelButton = ({
  onClick,
  hasNotification = false,
  disabled = false,
}: TravelButtonProps) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="relative">
      <IconButton
        icon={<span className="text-xl">🚢</span>}
        aria-label="Necro Portal - Travel Between Islands"
        onClick={onClick}
        disabled={disabled}
        variant="ghost"
        size="md"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="transition-all duration-200 hover:bg-zombie-toxic-900/30"
      />

      {/* Notification badge */}
      {hasNotification && !disabled && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-zombie-blood-500 rounded-full border-2 border-dark-bg animate-pulse" />
      )}

      {/* Tooltip on hover */}
      {isHovered && !disabled && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-dark-surface border border-dark-border rounded text-xs text-dark-text whitespace-nowrap pointer-events-none z-50">
          Necro Portal
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 border-4 border-transparent border-t-dark-border" />
        </div>
      )}
    </div>
  );
};

TravelButton.displayName = 'TravelButton';

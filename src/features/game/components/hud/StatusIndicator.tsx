/**
 * StatusIndicator Component
 *
 * Displays status information like day/night cycle, game mode, save status.
 * Supports optional pulse animation and custom colors.
 *
 * @module features/game/components/hud
 */

import React from 'react';

export interface StatusIndicatorProps {
  /** Display label for the status */
  label: string;
  /** Icon/emoji for visual context */
  icon?: string;
  /** Text color variant (Tailwind class name) */
  color?: string;
  /** Whether to apply pulse animation */
  pulse?: boolean;
}

/**
 * StatusIndicator component for displaying game status in the HUD.
 */
export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  label,
  icon,
  color = 'bone-white',
  pulse = false,
}) => {
  const colorClass = `text-${color}`;
  const animationClass = pulse ? 'animate-pulse' : '';

  return (
    <div className={`flex items-center space-x-2 text-sm ${colorClass} ${animationClass}`}>
      {icon && <span className="text-base">{icon}</span>}
      <span className="font-semibold">{label}</span>
    </div>
  );
};

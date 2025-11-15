/**
 * ResourceCounter Component
 *
 * Displays resource counts (Dark Coins, Soul Essence, etc.) in the HUD.
 * Supports three variants: compact, detailed, and large.
 *
 * @module features/game/components/hud
 */

import React from 'react';
import { formatNumber, formatLargeNumber } from '@lib/utils/format';

export interface ResourceCounterProps {
  /** Icon/emoji for the resource */
  icon: string;
  /** Display label (e.g., "Dark Coins") */
  label?: string;
  /** Numeric value of the resource */
  value: number;
  /** Tooltip text for additional context */
  tooltip?: string;
  /** Display variant */
  variant?: 'compact' | 'detailed' | 'large';
}

/**
 * ResourceCounter component for displaying resource counts in the HUD.
 */
export const ResourceCounter: React.FC<ResourceCounterProps> = ({
  icon,
  label,
  value,
  tooltip,
  variant = 'compact',
}) => {
  // Format value based on magnitude
  const formatValue = (val: number): string => {
    // Use compact format (K, M, B) for numbers >= 5000 in compact mode
    // Numbers < 5000 show with commas (e.g., "1,250")
    if (variant === 'compact' && Math.abs(val) >= 5000) {
      return formatLargeNumber(val, 1);
    }
    // For detailed/large or small compact numbers, use full format with commas
    return formatNumber(val, 0);
  };

  const formattedValue = formatValue(value);

  // Compact variant: icon + value only
  if (variant === 'compact') {
    return (
      <div className="flex items-center space-x-1 text-bone-white">
        <span className="text-lg">{icon}</span>
        <span className="font-bold">{formattedValue}</span>
      </div>
    );
  }

  // Detailed variant: icon + label + value + tooltip
  if (variant === 'detailed') {
    return (
      <div className="flex items-center space-x-2 text-bone-white">
        <span className="text-lg">{icon}</span>
        <div className="flex flex-col" title={tooltip}>
          <span className="text-xs text-gray-400">{label}</span>
          <span className="font-bold">{formattedValue}</span>
        </div>
      </div>
    );
  }

  // Large variant: full card with description
  return (
    <div className="hud-panel flex flex-col p-4 space-y-2">
      <div className="flex items-center space-x-3">
        <span className="text-3xl">{icon}</span>
        <div className="flex flex-col">
          <span className="text-sm text-gray-400">{label}</span>
          <span className="text-2xl font-bold text-bone-white">{formattedValue}</span>
        </div>
      </div>
      {tooltip && <p className="text-xs text-gray-400">{tooltip}</p>}
    </div>
  );
};

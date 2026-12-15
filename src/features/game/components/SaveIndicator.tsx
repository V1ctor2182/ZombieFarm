/**
 * SaveIndicator Component
 *
 * Shows current save status with visual feedback.
 * States: Saved (green), Saving... (yellow), Unsaved changes (red)
 *
 * @module features/game/components
 */

import React from 'react';
import { Label } from '@components/ui/Label';
import { useGameSelector } from '../GameProvider';

export interface SaveState {
  /** Timestamp of last save */
  lastSaved: number | null;
  /** Is currently saving? */
  saving: boolean;
  /** Are there unsaved changes? */
  unsavedChanges: boolean;
}

/**
 * SaveIndicator component
 */
export const SaveIndicator: React.FC = () => {
  const lastSaved = useGameSelector((state) => state.context.meta.lastSavedAt);

  // For now, we'll show "Saved" if we have a lastSaved timestamp
  // In the future, this should track unsaved changes
  const hasSaved = lastSaved > 0;

  // Format timestamp as relative time
  const getTimeSinceSave = (): string => {
    if (!hasSaved) return 'Never';

    const now = Date.now();
    const diff = now - lastSaved;
    const seconds = Math.floor(diff / 1000);

    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="flex items-center space-x-2">
      <Label type="success" icon="💾">
        Saved
      </Label>
      <span className="text-xs text-dark-textDim">{getTimeSinceSave()}</span>
    </div>
  );
};

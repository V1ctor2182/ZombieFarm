/**
 * ActionButton Component
 *
 * Button for game actions with icon, label, and optional keyboard shortcut.
 * Used in the ActionBar for context-aware actions.
 *
 * @module features/game/components/hud
 */

import React from 'react';

export interface ActionButtonProps {
  /** Icon/emoji for the action */
  icon: string;
  /** Display label for the action */
  label: string;
  /** Click handler */
  onClick: () => void;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Keyboard shortcut hint */
  shortcut?: string;
}

/**
 * ActionButton component for game actions in the HUD.
 */
export const ActionButton: React.FC<ActionButtonProps> = ({
  icon,
  label,
  onClick,
  disabled = false,
  shortcut,
}) => {
  const baseClasses =
    'flex items-center space-x-2 px-4 py-2 rounded bg-corpse-gray hover:bg-decay-green text-bone-white font-semibold transition-colors border-2 border-bone-white';
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';

  const title = shortcut ? `${label} [${shortcut}]` : label;

  const handleClick = () => {
    if (!disabled) {
      onClick();
    }
  };

  return (
    <button
      className={`${baseClasses} ${disabledClasses}`}
      onClick={handleClick}
      disabled={disabled}
      aria-disabled={disabled}
      aria-label={label}
      title={title}
    >
      <span className="text-lg">{icon}</span>
      <span>{label}</span>
      {shortcut && <span className="text-xs opacity-70">{shortcut}</span>}
    </button>
  );
};

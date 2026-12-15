/**
 * Label Component - Sunflowerland-style badge labels adapted for Zombie Farm
 *
 * Used for resource counters, stat displays, and badges throughout the UI.
 * Features pixel-art borders and zombie-themed color variants.
 *
 * Adapted from: Sunflowerland-ref/src/components/ui/Label.tsx
 */

import React from 'react';
import classnames from 'classnames';
import { SquareIcon } from './SquareIcon';

export type LabelType =
  | 'default'
  | 'success'
  | 'info'
  | 'danger'
  | 'warning'
  | 'necro' // Zombie-specific: purple for necromancy/soul
  | 'toxic'; // Zombie-specific: bright green for poison

interface LabelStyle {
  background: string;
  borderColor: string;
  textColor: string;
}

/**
 * Zombie Farm Label Styles - Dark theme color palette
 */
export const LABEL_STYLES: Record<LabelType, LabelStyle> = {
  default: {
    background: '#333333', // dark-border
    borderColor: '#242424', // dark-panel
    textColor: '#E5E5E5', // dark-text
  },
  success: {
    background: '#1F7F1F', // zombie-toxic darker
    borderColor: '#1F6F1F',
    textColor: '#FFFFFF',
  },
  danger: {
    background: '#3A0303', // zombie-blood-500
    borderColor: '#2A0202', // zombie-blood-600
    textColor: '#FFFFFF',
  },
  warning: {
    background: '#5A6A4D', // zombie-flesh
    borderColor: '#4A5A3D',
    textColor: '#FFFFFF',
  },
  info: {
    background: '#0EA5E9', // soul-500
    borderColor: '#0284C7', // soul-600
    textColor: '#FFFFFF',
  },
  necro: {
    background: '#5B21B6', // necro-500 purple
    borderColor: '#4C1D95', // necro-600
    textColor: '#FFFFFF',
  },
  toxic: {
    background: '#1FBF1F', // zombie-toxic-500
    borderColor: '#1FAF1F', // zombie-toxic-600
    textColor: '#000000',
  },
};

export interface LabelProps {
  /** Label content */
  children: React.ReactNode;
  /** Label type/color variant */
  type: LabelType;
  /** Optional className */
  className?: string;
  /** Custom style */
  style?: React.CSSProperties;
  /** Icon to display on left (path to image or emoji) */
  icon?: string;
  /** Icon width in game pixels */
  iconWidth?: number;
  /** Secondary icon on right */
  secondaryIcon?: string;
  /** Click handler (makes label clickable) */
  onClick?: () => void;
}

/**
 * Label component - Pixel-art badge for resources and stats
 *
 * @example
 * ```tsx
 * // Resource display
 * <Label type="warning" icon="💰">1000</Label>
 *
 * // Status indicator
 * <Label type="success" icon="✓">Saved</Label>
 *
 * // Necromantic stat
 * <Label type="necro" icon="✨">50 Soul Essence</Label>
 * ```
 */
export const Label: React.FC<LabelProps> = ({
  children,
  type,
  className,
  style,
  icon,
  iconWidth,
  secondaryIcon,
  onClick,
}) => {
  const labelStyle = LABEL_STYLES[type];

  return (
    <div
      onClick={onClick}
      className={classnames(
        'relative inline-flex items-center justify-center',
        'text-xs font-medium',
        'px-2 py-1',
        'border-2 rounded',
        'transition-all duration-100',
        {
          'cursor-pointer hover:brightness-110 active:scale-95': !!onClick,
        },
        className,
      )}
      style={{
        background: labelStyle.background,
        borderColor: labelStyle.borderColor,
        color: labelStyle.textColor,
        paddingLeft: icon ? '16px' : undefined,
        paddingRight: secondaryIcon ? '16px' : undefined,
        imageRendering: 'pixelated',
        ...style,
      }}
    >
      {/* Left icon */}
      {icon && (
        <SquareIcon
          icon={icon}
          width={iconWidth ?? 9}
          className="absolute top-1/2 -translate-y-1/2"
          style={{
            height: '24px',
            left: '-12px',
          }}
        />
      )}

      {/* Content */}
      <span className="whitespace-nowrap">{children}</span>

      {/* Right icon */}
      {secondaryIcon && (
        <SquareIcon
          icon={secondaryIcon}
          width={9}
          className="absolute top-1/2 -translate-y-1/2"
          style={{
            height: '24px',
            right: '-12px',
          }}
        />
      )}
    </div>
  );
};

Label.displayName = 'Label';

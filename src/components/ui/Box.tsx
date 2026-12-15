/**
 * Box Component - Item container with hover states
 * Adapted from: Sunflowerland-ref/src/components/ui/Box.tsx
 *
 * Used for inventory items, zombie seeds, resources, and loot displays.
 * Features pixel-art borders, count overlays, and hover indicators.
 */

import React, { useState } from 'react';
import classNames from 'classnames';
import { useLongPress } from '@lib/utils/hooks/useLongPress';
import { PIXEL_SCALE } from '@lib/constants';
import { SquareIcon } from './SquareIcon';
import { LabelType } from './Label';

const INNER_CANVAS_WIDTH = 13.7;

export interface BoxProps {
  /** Hide count badge */
  hideCount?: boolean;
  /** Main item image (path or emoji) */
  image?: string;
  /** Secondary overlay image */
  secondaryImage?: string;
  /** Is this box selected */
  isSelected?: boolean;
  /** Item count to display */
  count?: number;
  /** Label type for count badge */
  countLabelType?: LabelType;
  /** Click handler */
  onClick?: () => void;
  /** Disabled state */
  disabled?: boolean;
  /** Locked state (shows lock icon) */
  locked?: boolean;
  /** Enable long-press functionality */
  canBeLongPressed?: boolean;
  /** Show overlay (with optional icon) */
  showOverlay?: boolean;
  overlayIcon?: React.ReactNode;
  /** Custom className */
  className?: string;
  /** Icon className */
  iconClassName?: string;
}

/**
 * Box component - Item container for inventory/items
 *
 * @example
 * ```tsx
 * // Inventory item with count
 * <Box image={zombieSeedIcon} count={5} onClick={handleSelect} />
 *
 * // Locked item
 * <Box image={itemIcon} locked />
 *
 * // Selected item with hover
 * <Box image={itemIcon} isSelected onClick={handleClick} />
 * ```
 */
export const Box: React.FC<BoxProps> = ({
  hideCount = false,
  image,
  secondaryImage,
  isSelected,
  count,
  countLabelType = 'default',
  onClick,
  disabled,
  locked,
  canBeLongPressed,
  showOverlay = false,
  overlayIcon,
  className = '',
  iconClassName = '',
}) => {
  const [isHover, setIsHover] = useState(false);

  const canClick = !locked && !disabled && !!onClick;

  const longPressEvents = useLongPress(() => (canClick ? onClick?.() : undefined), count ?? 0, {
    delay: 500,
    interval: 20,
  });

  const clickEvents = canBeLongPressed
    ? longPressEvents
    : { onClick: canClick ? onClick : undefined };

  const showCountLabel = !locked && !hideCount && count && count > 0;

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
    >
      {/* Main box */}
      <div
        className={classNames('relative border-2 bg-dark-panel', {
          'bg-dark-surface cursor-not-allowed opacity-75': disabled,
          'cursor-pointer hover:brightness-110': canClick,
          'border-dark-border': !isSelected,
          'border-zombie-toxic-500': isSelected,
        })}
        {...clickEvents}
        style={{
          width: `${PIXEL_SCALE * (INNER_CANVAS_WIDTH + 4)}px`,
          height: `${PIXEL_SCALE * (INNER_CANVAS_WIDTH + 4)}px`,
          marginTop: `${PIXEL_SCALE * 3}px`,
          marginBottom: `${PIXEL_SCALE * 2}px`,
          marginLeft: `${PIXEL_SCALE * 2}px`,
          marginRight: `${PIXEL_SCALE * 3}px`,
          imageRendering: 'pixelated',
        }}
      >
        {/* Item image */}
        <div
          className={classNames('absolute flex justify-center items-center w-full h-full', {
            'opacity-75': locked,
          })}
        >
          {image && (
            <SquareIcon icon={image} width={INNER_CANVAS_WIDTH} className={iconClassName} />
          )}
          {secondaryImage && (
            <img
              src={secondaryImage}
              className="absolute right-0 bottom-0 w-1/2 h-1/2 object-contain"
              alt="secondary"
            />
          )}
        </div>

        {/* Locked icon */}
        {locked && (
          <div className="absolute top-0 right-0 bg-zombie-blood-500 rounded-full p-1 transform translate-x-1 -translate-y-1">
            <span className="text-xs">🔒</span>
          </div>
        )}

        {/* Count label */}
        {showCountLabel && (
          <div
            className="absolute bottom-0 right-0 transform translate-x-1 translate-y-1"
            style={{
              fontSize: '10px',
              background: countLabelType === 'default' ? '#333' : '#5B21B6',
              color: 'white',
              padding: '2px 4px',
              borderRadius: '4px',
              border: '1px solid #000',
              minWidth: '16px',
              textAlign: 'center',
            }}
          >
            {count}
          </div>
        )}

        {/* Overlay */}
        {showOverlay && (
          <div className="absolute flex justify-center w-full h-full pointer-events-none">
            <div className="absolute object-contain bg-black bg-opacity-50 w-full h-full" />
            {overlayIcon}
          </div>
        )}
      </div>

      {/* Hover/selection indicator corners */}
      {(isSelected || (isHover && canClick)) && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Top-left corner */}
          <div
            className="absolute w-2 h-2 border-l-2 border-t-2 border-zombie-toxic-500"
            style={{ top: `${PIXEL_SCALE * 3}px`, left: `${PIXEL_SCALE * 2}px` }}
          />
          {/* Top-right corner */}
          <div
            className="absolute w-2 h-2 border-r-2 border-t-2 border-zombie-toxic-500"
            style={{
              top: `${PIXEL_SCALE * 3}px`,
              right: `${PIXEL_SCALE * 3}px`,
            }}
          />
          {/* Bottom-left corner */}
          <div
            className="absolute w-2 h-2 border-l-2 border-b-2 border-zombie-toxic-500"
            style={{
              bottom: `${PIXEL_SCALE * 2}px`,
              left: `${PIXEL_SCALE * 2}px`,
            }}
          />
          {/* Bottom-right corner */}
          <div
            className="absolute w-2 h-2 border-r-2 border-b-2 border-zombie-toxic-500"
            style={{
              bottom: `${PIXEL_SCALE * 2}px`,
              right: `${PIXEL_SCALE * 3}px`,
            }}
          />
        </div>
      )}
    </div>
  );
};

Box.displayName = 'Box';

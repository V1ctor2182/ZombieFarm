/**
 * MapPlacement Component
 *
 * Positions elements on the farm grid using absolute positioning.
 * Adapted from Sunflowerland's MapPlacement pattern.
 *
 * @module features/farm/components
 */

import React from 'react';
import { PIXEL_SCALE } from '@lib/constants';

interface MapPlacementProps {
  /** Grid X coordinate */
  x: number;
  /** Grid Y coordinate */
  y: number;
  /** Width in tiles (default 1) */
  width?: number;
  /** Height in tiles (default 1) */
  height?: number;
  /** Child elements to position */
  children: React.ReactNode;
}

/**
 * MapPlacement Component
 *
 * Places children at a specific grid position with z-index based on Y coordinate.
 * Uses 16px base tile size scaled by PIXEL_SCALE.
 */
export const MapPlacement: React.FC<MapPlacementProps> = ({
  x,
  y,
  width = 1,
  height = 1,
  children,
}) => {
  const TILE_SIZE = 16; // Base tile size in pixels

  return (
    <div
      className="absolute"
      style={{
        left: `${x * TILE_SIZE * PIXEL_SCALE}px`,
        top: `${y * TILE_SIZE * PIXEL_SCALE}px`,
        width: `${width * TILE_SIZE * PIXEL_SCALE}px`,
        height: `${height * TILE_SIZE * PIXEL_SCALE}px`,
        zIndex: Math.floor(y), // Higher Y = higher z-index (items further down appear in front)
      }}
    >
      {children}
    </div>
  );
};

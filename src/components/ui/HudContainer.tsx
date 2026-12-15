/**
 * HUD Container Component
 *
 * Portals HUD components to body and applies safe area styling.
 * Prevents click-through to Phaser game canvas.
 *
 * Based on Sunflowerland HudContainer pattern.
 *
 * Features:
 * - Portal rendering to document.body
 * - Safe area padding (for mobile notches/cutouts)
 * - Click event stopPropagation (prevents Phaser interaction)
 * - Z-index layering support
 */

import React from 'react';
import { createPortal } from 'react-dom';

interface HudContainerProps {
  /** Z-index class (e.g., 'z-10', 'z-20'). Default: 'z-10' */
  zIndex?: string;
  /** Child components to render in the HUD */
  children: React.ReactNode;
}

/**
 * HudContainer Component
 *
 * Wraps HUD components and portals them to the document body.
 * This ensures HUD elements are always on top of the Phaser canvas
 * and properly handle safe areas on mobile devices.
 *
 * @example
 * ```tsx
 * function TopBar() {
 *   return (
 *     <HudContainer zIndex="z-20">
 *       <div className="flex justify-between p-4">
 *         <ResourceDisplay />
 *         <TimeDisplay />
 *       </div>
 *     </HudContainer>
 *   );
 * }
 * ```
 */
export function HudContainer({ children, zIndex = 'z-10' }: HudContainerProps): JSX.Element {
  return (
    <>
      {createPortal(
        <div
          data-html2canvas-ignore="true"
          id="hud-container"
          aria-label="Hud"
          className={`fixed inset-safe-area pointer-events-none ${zIndex}`}
        >
          {/* Prevent click through to Phaser */}
          <div
            onMouseDown={(e) => e.stopPropagation()}
            onMouseUp={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            className="pointer-events-auto"
          >
            {children}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

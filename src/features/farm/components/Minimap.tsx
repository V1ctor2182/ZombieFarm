/**
 * Minimap Component
 *
 * Implements Phase 11.2 - Minimap
 *
 * Displays a 150x150px overview of the entire farm:
 * - Shows plots, zombies, buildings
 * - Player position (white dot)
 * - Click to jump camera to location
 * - Toggle with M key
 *
 * Authority: META/LAYOUTS/LAYOUT-FARM.md Section "Camera View - Minimap"
 */

import React, { useRef, useEffect, useState } from 'react';
import type { FarmState } from '../../../types/farm';
import { PlotState } from '../../../types/farm';

// ============================================================================
// CONSTANTS
// ============================================================================

const MINIMAP_SIZE = 150; // pixels
const MINIMAP_OPACITY = 0.8;

/**
 * Color scheme for minimap
 */
const COLORS = {
  background: '#1a1a1a', // Dark background
  border: '#666666', // Gray border
  player: '#ffffff', // White dot
  plotEmpty: '#4a3520', // Brown
  plotGrowing: '#3366cc', // Blue
  plotReady: '#00cc00', // Green
  zombie: '#cc0000', // Red
  building: '#ffcc00', // Yellow
  resourceNode: '#888888', // Gray
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface MinimapProps {
  /** Current farm state */
  farmState: FarmState;

  /** Is minimap visible? */
  visible?: boolean;

  /** Player position on farm (grid coordinates) */
  playerPosition?: { x: number; y: number };

  /** Callback when minimap is clicked */
  onMinimapClick?: (gridX: number, gridY: number) => void;

  /** Callback to toggle visibility */
  onToggle?: () => void;
}

// ============================================================================
// MINIMAP COMPONENT
// ============================================================================

/**
 * Minimap Component
 *
 * Renders a canvas-based minimap showing farm overview.
 */
export function Minimap({
  farmState,
  visible = true,
  playerPosition,
  onMinimapClick,
  onToggle,
}: MinimapProps): JSX.Element | null {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  /**
   * Render minimap canvas
   */
  useEffect(() => {
    if (!visible) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, MINIMAP_SIZE, MINIMAP_SIZE);

    // Calculate scale factor
    const gridWidth = farmState.gridSize.width;
    const gridHeight = farmState.gridSize.height;
    const scaleX = MINIMAP_SIZE / gridWidth;
    const scaleY = MINIMAP_SIZE / gridHeight;

    // Draw plots
    farmState.plots.forEach((plot) => {
      const x = plot.position.x * scaleX;
      const y = plot.position.y * scaleY;

      let color = COLORS.plotEmpty;
      if (plot.state === PlotState.READY) {
        color = COLORS.plotReady;
      } else if (plot.state === PlotState.PLANTED) {
        color = COLORS.plotGrowing;
      }

      ctx.fillStyle = color;
      ctx.fillRect(x, y, scaleX, scaleY);
    });

    // Draw buildings
    farmState.buildings.forEach((building) => {
      const x = building.position.x * scaleX;
      const y = building.position.y * scaleY;
      const width = (building.size?.width ?? 1) * scaleX;
      const height = (building.size?.height ?? 1) * scaleY;

      ctx.fillStyle = COLORS.building;
      ctx.fillRect(x, y, width, height);
    });

    // Draw resource nodes
    farmState.resourceNodes.forEach((node) => {
      const x = node.position.x * scaleX;
      const y = node.position.y * scaleY;

      ctx.fillStyle = COLORS.resourceNode;
      ctx.fillRect(x, y, scaleX, scaleY);
    });

    // Draw zombies (red dots)
    farmState.activeZombies.forEach((zombie) => {
      if (!zombie.position) return;

      const x = zombie.position.x * scaleX + scaleX / 2;
      const y = zombie.position.y * scaleY + scaleY / 2;

      ctx.fillStyle = COLORS.zombie;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw player position (white dot)
    if (playerPosition) {
      const x = playerPosition.x * scaleX + scaleX / 2;
      const y = playerPosition.y * scaleY + scaleY / 2;

      ctx.fillStyle = COLORS.player;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();

      // Draw player outline
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw border
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, MINIMAP_SIZE, MINIMAP_SIZE);
  }, [farmState, visible, playerPosition]);

  /**
   * Handle canvas click
   */
  const handleClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onMinimapClick) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Convert minimap pixel to grid coordinates
    const gridWidth = farmState.gridSize.width;
    const gridHeight = farmState.gridSize.height;
    const gridX = Math.floor((x / MINIMAP_SIZE) * gridWidth);
    const gridY = Math.floor((y / MINIMAP_SIZE) * gridHeight);

    onMinimapClick(gridX, gridY);
  };

  /**
   * Handle keyboard shortcut (M key)
   */
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'm' && onToggle) {
        onToggle();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [onToggle]);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50"
      style={{ opacity: isHovered ? 1.0 : MINIMAP_OPACITY }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <canvas
        ref={canvasRef}
        width={MINIMAP_SIZE}
        height={MINIMAP_SIZE}
        onClick={handleClick}
        className="cursor-pointer border-2 border-gray-600 rounded shadow-lg"
        title="Click to jump to location (Press M to toggle)"
      />

      {/* Legend (shown on hover) */}
      {isHovered && (
        <div className="absolute top-0 right-full mr-2 bg-gray-900 border border-gray-700 rounded p-2 text-xs text-white shadow-lg">
          <div className="font-bold mb-1">Minimap Legend</div>
          <div className="flex items-center gap-2 mb-1">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: COLORS.player }}
            />
            <span>Player</span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: COLORS.zombie }}
            />
            <span>Zombies</span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3" style={{ backgroundColor: COLORS.plotReady }} />
            <span>Ready Plots</span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3" style={{ backgroundColor: COLORS.plotGrowing }} />
            <span>Growing Plots</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3" style={{ backgroundColor: COLORS.building }} />
            <span>Buildings</span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * MinimapContainer
 *
 * Wrapper component with state management for standalone use.
 */
export function MinimapContainer({
  farmState,
  playerPosition,
  onMinimapClick,
}: Omit<MinimapProps, 'visible' | 'onToggle'>): JSX.Element {
  const [visible, setVisible] = useState(true);

  return (
    <Minimap
      farmState={farmState}
      playerPosition={playerPosition}
      visible={visible}
      onMinimapClick={onMinimapClick}
      onToggle={() => setVisible(!visible)}
    />
  );
}

/**
 * ZombiePlot Component
 *
 * Interactive zombie plot component with click handling.
 * Adapted from Sunflowerland's Plot.tsx pattern.
 *
 * @module features/farm/components
 */

import React, { useState, useRef } from 'react';
import { PlotVisual } from './PlotVisual';
import { useGameDispatch, useGameSelector } from '@features/game/GameProvider';
import type { Plot } from '@types/farm';
import { PlotState } from '@types/farm';

interface ZombiePlotProps {
  /** Plot data */
  plot: Plot;
}

/**
 * ZombiePlot Component
 *
 * Handles plot interactions:
 * - Click empty plot -> Open plant modal
 * - Click ready plot -> Harvest zombie
 * - Hover shows growth info
 */
export const ZombiePlot: React.FC<ZombiePlotProps> = ({ plot }) => {
  const dispatch = useGameDispatch();
  const [touchCount, setTouchCount] = useState(0);
  const clickedAt = useRef<number>(0);

  // Select UI state to check if modal is open
  const selectedPlotId = useGameSelector((state) => state.context.ui.selectedPlotId);

  const onClick = () => {
    // Debounce clicks
    const now = Date.now();
    if (now - clickedAt.current < 100) return;
    clickedAt.current = now;

    if (plot.state === PlotState.READY) {
      // HARVEST - zombie emerges!
      console.log('Harvesting zombie from plot:', plot.id);
      const zombieId = crypto.randomUUID();
      dispatch({
        type: 'zombie.harvested',
        payload: { plotId: plot.id, zombieId, timestamp: now },
      });
      setTouchCount((prev) => prev + 1); // Trigger animation
    } else if (plot.state === PlotState.EMPTY) {
      // PLANT - open seed selection modal
      console.log('Opening plant modal for plot:', plot.id);
      dispatch({
        type: 'modal.opened',
        payload: { modalType: 'plant', data: { plotId: plot.id } },
      });
    } else {
      // GROWING - show info (future: water/fertilize options)
      console.log('Plot growing...', {
        progress: plot.growthTimeRemaining,
        watered: plot.isWatered,
        fertilized: plot.isFertilized,
      });
    }
  };

  const isSelected = selectedPlotId === plot.id;

  return (
    <div
      onClick={onClick}
      className={`
        w-full h-full cursor-pointer
        transition-transform hover:scale-110
        ${isSelected ? 'ring-2 ring-blue-500' : ''}
      `}
      title={`Plot ${plot.id} - ${plot.state}`}
    >
      <PlotVisual plot={plot} touchCount={touchCount} />
    </div>
  );
};

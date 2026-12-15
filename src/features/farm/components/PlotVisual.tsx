/**
 * PlotVisual Component
 *
 * Renders the visual state of a zombie plot (empty, growing, ready).
 * Adapted from Sunflowerland's FertilePlot pattern.
 *
 * @module features/farm/components
 */

import React, { useEffect, useState } from 'react';
import { PIXEL_SCALE } from '@lib/constants';
import type { Plot } from '@types/farm';
import { PlotState } from '@types/farm';

interface PlotVisualProps {
  /** Plot data */
  plot: Plot;
  /** Touch count for triggering animations */
  touchCount?: number;
}

type GrowthStage = 'empty' | 'seedling' | 'growing' | 'emerging' | 'ready';

/**
 * PlotVisual Component
 *
 * Displays visual representation of plot growth stages.
 * Uses colored placeholders until sprite assets are added.
 */
export const PlotVisual: React.FC<PlotVisualProps> = ({ plot, touchCount = 0 }) => {
  const [stage, setStage] = useState<GrowthStage>('empty');
  const [growthProgress, setGrowthProgress] = useState(0);

  useEffect(() => {
    if (plot.state === PlotState.EMPTY) {
      setStage('empty');
      setGrowthProgress(0);
      return;
    }

    if (plot.state === PlotState.READY) {
      setStage('ready');
      setGrowthProgress(100);
      return;
    }

    // Calculate growth progress
    if (plot.plantedAt && plot.baseGrowthTime) {
      const elapsed = Date.now() - plot.plantedAt;
      const progress = Math.min(100, (elapsed / plot.baseGrowthTime) * 100);
      setGrowthProgress(progress);

      // Determine visual stage
      if (progress >= 100) {
        setStage('ready');
      } else if (progress >= 75) {
        setStage('emerging');
      } else if (progress >= 25) {
        setStage('growing');
      } else {
        setStage('seedling');
      }
    }
  }, [plot, touchCount]);

  const TILE_SIZE = 16;
  const size = TILE_SIZE * PIXEL_SCALE;

  return (
    <div
      className="relative"
      style={{
        width: size,
        height: size,
      }}
    >
      {/* Base plot (dark soil) */}
      <div className="absolute inset-0 bg-gray-800 border border-gray-700 rounded" />

      {/* Growth stage visual */}
      {stage === 'empty' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-gray-600 text-xs">+</div>
        </div>
      )}

      {stage === 'seedling' && (
        <div className="absolute inset-2 bg-green-900 rounded-sm" />
      )}

      {stage === 'growing' && (
        <div className="absolute inset-1 bg-green-700 rounded" />
      )}

      {stage === 'emerging' && (
        <div className="absolute inset-0 bg-green-500 rounded animate-pulse" />
      )}

      {stage === 'ready' && (
        <div className="absolute inset-0 bg-red-600 rounded animate-bounce flex items-center justify-center">
          <div className="text-white text-xs font-bold">!</div>
        </div>
      )}

      {/* Progress bar if growing */}
      {plot.state === PlotState.PLANTED && growthProgress < 100 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-900">
          <div
            className="h-full bg-green-500 transition-all"
            style={{ width: `${growthProgress}%` }}
          />
        </div>
      )}

      {/* Watered indicator */}
      {plot.isWatered && (
        <div className="absolute top-0 right-0 w-2 h-2 bg-blue-400 rounded-full" />
      )}

      {/* Fertilized indicator */}
      {plot.isFertilized && (
        <div className="absolute top-0 left-0 w-2 h-2 bg-yellow-400 rounded-full" />
      )}
    </div>
  );
};

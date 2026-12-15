/**
 * FarmRenderer Component
 *
 * Main farm rendering component, adapted from Sunflowerland's Land.tsx.
 * Renders plots, active zombies, and buildings on a grid.
 *
 * @module features/farm/components
 */

import React, { useMemo, useEffect } from 'react';
import { useGameSelector, useGameDispatch } from '@features/game/GameProvider';
import { MapPlacement } from './MapPlacement';
import { ZombiePlot } from './ZombiePlot';
import { ActiveZombie } from './ActiveZombie';
import { PIXEL_SCALE } from '@lib/constants';
import { PlotState } from '@types/farm';

/**
 * FarmRenderer Component
 *
 * Renders the complete farm scene:
 * - Grid background
 * - Zombie plots
 * - Active zombies
 * - Buildings (future)
 * - Resource nodes (future)
 */
export const FarmRenderer: React.FC = () => {
  const dispatch = useGameDispatch();

  // Select farm state with memoization
  const plots = useGameSelector((state) => state.context.farm.plots);
  const activeZombies = useGameSelector((state) => state.context.farm.activeZombies);
  const gridSize = useGameSelector((state) => state.context.farm.gridSize);

  // Growth timer - check every second for mature zombies
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();

      plots.forEach((plot) => {
        if (plot.state === PlotState.PLANTED && plot.plantedAt && plot.baseGrowthTime) {
          const elapsed = now - plot.plantedAt;

          // If zombie is mature, dispatch event to mark plot as READY
          if (elapsed >= plot.baseGrowthTime) {
            const zombieId = crypto.randomUUID();
            dispatch({
              type: 'zombie.matured',
              payload: { plotId: plot.id, zombieId, timestamp: now },
            });
          }
        }
      });
    }, 1000); // Check every second

    return () => clearInterval(interval);
  }, [plots, dispatch]);

  // Memoize plot elements (only regenerate if plots change)
  const plotElements = useMemo(() => {
    return plots.map((plot) => (
      <MapPlacement key={plot.id} x={plot.position.x} y={plot.position.y} width={1} height={1}>
        <ZombiePlot plot={plot} />
      </MapPlacement>
    ));
  }, [plots]);

  // Memoize zombie elements
  const zombieElements = useMemo(() => {
    return activeZombies
      .filter((zombie) => zombie.position !== null)
      .map((zombie) => (
        <MapPlacement
          key={zombie.id}
          x={zombie.position!.x}
          y={zombie.position!.y}
          width={1}
          height={2}
        >
          <ActiveZombie zombie={zombie} onClick={() => console.log('Selected:', zombie.name)} />
        </MapPlacement>
      ));
  }, [activeZombies]);

  const TILE_SIZE = 16;
  const containerWidth = gridSize.width * TILE_SIZE * PIXEL_SCALE;
  const containerHeight = gridSize.height * TILE_SIZE * PIXEL_SCALE;

  return (
    <div className="relative w-full h-full overflow-auto bg-gray-900">
      {/* Farm container with grid */}
      <div
        className="relative mx-auto"
        style={{
          width: containerWidth,
          height: containerHeight,
          minWidth: containerWidth,
          minHeight: containerHeight,
        }}
      >
        {/* Grid background */}
        <div
          className="absolute inset-0 bg-gray-800"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: `${TILE_SIZE * PIXEL_SCALE}px ${TILE_SIZE * PIXEL_SCALE}px`,
          }}
        />

        {/* Render plots */}
        {plotElements}

        {/* Render active zombies */}
        {zombieElements}

        {/* Debug info */}
        <div className="absolute top-2 left-2 bg-black bg-opacity-75 text-white text-xs p-2 rounded">
          <div>Grid: {gridSize.width} x {gridSize.height}</div>
          <div>Plots: {plots.length}</div>
          <div>Zombies: {activeZombies.length}</div>
        </div>
      </div>
    </div>
  );
};

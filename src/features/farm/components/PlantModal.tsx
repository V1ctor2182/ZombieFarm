/**
 * PlantModal Component
 *
 * Modal for selecting and planting zombie seeds.
 * Adapted from Sunflowerland UI components with zombie theme.
 *
 * @module features/farm/components
 */

import React from 'react';
import { useGameDispatch, useGameSelector } from '@features/game/GameProvider';
import { Modal } from '@components/ui/Modal';
import { Panel } from '@components/ui/Panel';
import { Button } from '@components/ui/Button';
import { Box } from '@components/ui/Box';
import { Tabs, TabList, Tab, TabPanel } from '@components/ui/Tabs';

/**
 * PlantModal Component
 *
 * Shows available seeds categorized by rarity and allows planting on selected plot.
 * Uses adapted Sunflowerland components with zombie theme styling.
 */
export const PlantModal: React.FC = () => {
  const dispatch = useGameDispatch();
  const [selectedCategory, setSelectedCategory] = React.useState('basic');

  // Get modal state
  const activeModal = useGameSelector((state) => state.context.ui.activeModal);
  const seeds = useGameSelector((state) => state.context.inventory.seeds);

  // Get the selected plot ID from UI state
  const selectedPlotId = useGameSelector((state) => state.context.ui.selectedPlotId);

  // Check if plant modal is open
  const isOpen = activeModal === 'plant';

  const handleClose = () => {
    dispatch({
      type: 'modal.closed',
      payload: { modalType: 'plant' },
    });
  };

  const handlePlantSeed = (seedType: string) => {
    if (!selectedPlotId) {
      console.error('No plot selected for planting');
      return;
    }

    console.log('Planting seed:', seedType, 'in plot:', selectedPlotId);
    dispatch({
      type: 'seed.planted',
      payload: { plotId: selectedPlotId, seedType, timestamp: Date.now() },
    });
    // Close modal after planting
    handleClose();
  };

  // Categorize seeds by rarity (simple heuristic for now)
  const categorizeSeeds = () => {
    const categories = {
      basic: [] as Array<[string, number]>,
      rare: [] as Array<[string, number]>,
      legendary: [] as Array<[string, number]>,
    };

    Object.entries(seeds).forEach(([seedType, count]) => {
      // Simple categorization based on name (can be improved with seed config later)
      if (seedType.toLowerCase().includes('legendary')) {
        categories.legendary.push([seedType, count]);
      } else if (seedType.toLowerCase().includes('rare') || seedType.toLowerCase().includes('brute')) {
        categories.rare.push([seedType, count]);
      } else {
        categories.basic.push([seedType, count]);
      }
    });

    return categories;
  };

  const seedCategories = categorizeSeeds();

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title="Plant Zombie Seed"
      size="lg"
      closeOnBackdropClick={true}
    >
      <Panel noPadding className="bg-dark-surface">
        {/* Seed Category Tabs */}
        <Tabs value={selectedCategory} onChange={setSelectedCategory}>
          <TabList>
            <Tab value="basic">
              Basic Seeds ({seedCategories.basic.length})
            </Tab>
            <Tab value="rare">
              Rare Seeds ({seedCategories.rare.length})
            </Tab>
            <Tab value="legendary">
              Legendary ({seedCategories.legendary.length})
            </Tab>
          </TabList>

          {/* Basic Seeds */}
          <TabPanel value="basic">
            <div className="p-4">
              {seedCategories.basic.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {seedCategories.basic.map(([seedType, count]) => (
                    <Box
                      key={seedType}
                      image="🧟" // Placeholder emoji - replace with actual seed icon
                      count={count}
                      onClick={() => count > 0 && handlePlantSeed(seedType)}
                      disabled={count === 0}
                      className="relative"
                    />
                  ))}
                </div>
              ) : (
                <p className="text-dark-textDim text-center py-8">
                  No basic seeds available
                </p>
              )}
            </div>
          </TabPanel>

          {/* Rare Seeds */}
          <TabPanel value="rare">
            <div className="p-4">
              {seedCategories.rare.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {seedCategories.rare.map(([seedType, count]) => (
                    <Box
                      key={seedType}
                      image="🧟‍♂️" // Placeholder emoji
                      count={count}
                      countLabelType="info"
                      onClick={() => count > 0 && handlePlantSeed(seedType)}
                      disabled={count === 0}
                      className="relative"
                    />
                  ))}
                </div>
              ) : (
                <p className="text-dark-textDim text-center py-8">
                  No rare seeds available
                </p>
              )}
            </div>
          </TabPanel>

          {/* Legendary Seeds */}
          <TabPanel value="legendary">
            <div className="p-4">
              {seedCategories.legendary.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {seedCategories.legendary.map(([seedType, count]) => (
                    <Box
                      key={seedType}
                      image="💀" // Placeholder emoji
                      count={count}
                      countLabelType="warning"
                      onClick={() => count > 0 && handlePlantSeed(seedType)}
                      disabled={count === 0}
                      className="relative"
                    />
                  ))}
                </div>
              ) : (
                <p className="text-dark-textDim text-center py-8">
                  No legendary seeds available
                </p>
              )}
            </div>
          </TabPanel>
        </Tabs>

        {/* Footer with info and close button */}
        <div className="border-t border-dark-border p-4 bg-dark-panel">
          <p className="text-sm text-dark-textDim mb-3">
            Select a seed to plant in plot {selectedPlotId || 'N/A'}
          </p>
          <Button
            onClick={handleClose}
            variant="secondary"
            fullWidth
          >
            Cancel
          </Button>
        </div>
      </Panel>
    </Modal>
  );
};

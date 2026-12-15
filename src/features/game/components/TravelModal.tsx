/**
 * TravelModal Component
 *
 * Modal for traveling between islands (Necro Portal UI).
 * Shows island information, unlock requirements, and travel/unlock actions.
 *
 * Adapted from Sunflowerland's BoatModal.tsx with zombie theme.
 *
 * Features:
 * - Two-column layout (island list + details)
 * - Island info display (name, description, zombies, resources)
 * - Prerequisites and costs
 * - Travel/Unlock/Cancel actions
 * - Confirmation step for travel
 *
 * @module features/game/components
 */

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { IslandType } from '@/types/island';
import { ISLAND_CONFIG, getIslandUnlockOrder } from '@/lib/config/islands';
import { getIslandUnlockStatus, unlockIsland, travelToIsland } from '../lib/islandManager';
import type { GameState } from '@/types/global';

export interface TravelModalProps {
  /** Is modal open */
  open: boolean;
  /** Callback to close modal */
  onClose: () => void;
  /** Current game state */
  gameState: GameState;
  /** Game service for dispatching events */
  gameService: any;
  /** Initially selected island (optional) */
  initialIsland?: IslandType;
}

/**
 * TravelModal Component
 *
 * Necro Portal modal for island travel and unlocking.
 */
export const TravelModal = ({
  open,
  onClose,
  gameState,
  gameService,
  initialIsland,
}: TravelModalProps) => {
  const currentIsland = gameState.world?.islands?.currentIsland || IslandType.GRAVEYARD_FARM;
  const [selectedIsland, setSelectedIsland] = useState<IslandType>(initialIsland || currentIsland);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const selectedConfig = ISLAND_CONFIG[selectedIsland];
  const status = getIslandUnlockStatus(selectedIsland, gameState);
  const isCurrentIsland = selectedIsland === currentIsland;

  /**
   * Handle travel button click
   */
  const handleTravel = () => {
    if (!status.isUnlocked || isCurrentIsland) return;

    // Show confirmation step
    setShowConfirmation(true);
  };

  /**
   * Confirm travel
   */
  const handleConfirmTravel = () => {
    travelToIsland(selectedIsland, gameService);
    setShowConfirmation(false);
    onClose();
  };

  /**
   * Handle unlock button click
   */
  const handleUnlock = () => {
    if (!status.meetsRequirements || !status.canAffordUnlock) return;

    unlockIsland(selectedIsland, gameService);
    // Modal will stay open to show newly unlocked island
  };

  /**
   * Cancel confirmation
   */
  const handleCancelConfirmation = () => {
    setShowConfirmation(false);
  };

  /**
   * Get island visual state for list item
   */
  const getIslandListItemClass = (island: IslandType): string => {
    const isSelected = island === selectedIsland;
    const isCurrent = island === currentIsland;
    const islandStatus = getIslandUnlockStatus(island, gameState);

    const baseClass = 'px-4 py-3 cursor-pointer transition-colors border-b border-dark-border';

    if (isSelected) {
      return `${baseClass} bg-zombie-flesh-900/30 border-l-4 border-l-zombie-flesh-500`;
    }

    if (isCurrent) {
      return `${baseClass} bg-zombie-toxic-900/20 hover:bg-zombie-toxic-900/30`;
    }

    if (!islandStatus.isUnlocked) {
      return `${baseClass} bg-dark-surface/50 hover:bg-dark-surface/70 opacity-60`;
    }

    return `${baseClass} hover:bg-dark-hover`;
  };

  /**
   * Render island list item
   */
  const renderIslandListItem = (island: IslandType) => {
    const config = ISLAND_CONFIG[island];
    const islandStatus = getIslandUnlockStatus(island, gameState);
    const isCurrent = island === currentIsland;

    return (
      <div
        key={island}
        className={getIslandListItemClass(island)}
        onClick={() => setSelectedIsland(island)}
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-dark-text">{config.name}</h3>
              {isCurrent && (
                <span className="text-xs bg-zombie-toxic-500/30 text-zombie-toxic-300 px-2 py-0.5 rounded">
                  Current
                </span>
              )}
            </div>
            <p className="text-xs text-dark-textDim mt-1">
              {config.theme} • {config.plotCount} plots
            </p>
          </div>

          {/* Status icon */}
          <div className="text-xl">
            {!islandStatus.isUnlocked && '🔒'}
            {islandStatus.isUnlocked && !isCurrent && '✅'}
            {isCurrent && '📍'}
          </div>
        </div>
      </div>
    );
  };

  /**
   * Render island details panel
   */
  const renderIslandDetails = () => {
    if (showConfirmation) {
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-dark-text">Confirm Travel</h3>
          <p className="text-dark-text">
            Travel to{' '}
            <span className="font-semibold text-zombie-flesh-400">{selectedConfig.name}</span>?
          </p>
          {status.travelCost && (
            <p className="text-sm text-dark-textDim">
              Cost: <span className="text-zombie-flesh-400">{status.travelCost}</span>
            </p>
          )}
          <div className="flex gap-2">
            <Button
              variant="primary"
              fullWidth
              onClick={handleConfirmTravel}
              disabled={!status.canAffordTravel}
            >
              Confirm
            </Button>
            <Button variant="ghost" fullWidth onClick={handleCancelConfirmation}>
              Cancel
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {/* Island name and description */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-2xl font-bold text-dark-text">{selectedConfig.name}</h3>
            {isCurrentIsland && (
              <span className="text-sm bg-zombie-toxic-500/30 text-zombie-toxic-300 px-3 py-1 rounded">
                You are here
              </span>
            )}
          </div>
          <p className="text-dark-textDim">{selectedConfig.description}</p>
        </div>

        {/* Lore text */}
        {selectedConfig.lore && (
          <div className="p-3 bg-dark-surface/50 rounded border border-dark-border">
            <p className="text-sm text-dark-textDim italic">{selectedConfig.lore}</p>
          </div>
        )}

        {/* Island stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-dark-surface rounded">
            <p className="text-xs text-dark-textDim mb-1">Theme</p>
            <p className="text-sm font-medium text-dark-text capitalize">{selectedConfig.theme}</p>
          </div>
          <div className="p-3 bg-dark-surface rounded">
            <p className="text-xs text-dark-textDim mb-1">Plots</p>
            <p className="text-sm font-medium text-dark-text">{selectedConfig.plotCount}</p>
          </div>
          {selectedConfig.raidDifficulty && (
            <div className="p-3 bg-dark-surface rounded col-span-2">
              <p className="text-xs text-dark-textDim mb-1">Raid Difficulty</p>
              <p className="text-sm font-medium text-dark-text capitalize">
                {selectedConfig.raidDifficulty}
              </p>
            </div>
          )}
        </div>

        {/* Available zombies */}
        <div>
          <p className="text-sm font-semibold text-dark-text mb-2">Available Zombies</p>
          <div className="flex flex-wrap gap-2">
            {selectedConfig.availableZombieTypes.map((zombieType) => (
              <span
                key={zombieType}
                className="px-2 py-1 bg-zombie-flesh-900/30 text-zombie-flesh-300 text-xs rounded border border-zombie-flesh-700"
              >
                {zombieType}
              </span>
            ))}
          </div>
        </div>

        {/* Available resources */}
        <div>
          <p className="text-sm font-semibold text-dark-text mb-2">Available Resources</p>
          <div className="flex flex-wrap gap-2">
            {selectedConfig.availableResources.map((resource) => (
              <span
                key={resource}
                className="px-2 py-1 bg-zombie-bone-900/30 text-zombie-bone-300 text-xs rounded border border-zombie-bone-700"
              >
                {resource}
              </span>
            ))}
          </div>
        </div>

        {/* Prerequisites (if locked) */}
        {!status.isUnlocked && status.missingRequirements.length > 0 && (
          <div className="p-3 bg-zombie-blood-900/20 rounded border border-zombie-blood-700">
            <p className="text-sm font-semibold text-zombie-blood-300 mb-2">Requirements</p>
            <ul className="space-y-1">
              {status.missingRequirements.map((req, index) => (
                <li key={index} className="text-xs text-zombie-blood-200 flex items-center gap-2">
                  <span className="text-zombie-blood-500">❌</span>
                  {req}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Unlock cost (if locked but meets requirements) */}
        {!status.isUnlocked && status.meetsRequirements && status.unlockCost && (
          <div className="p-3 bg-zombie-toxic-900/20 rounded border border-zombie-toxic-700">
            <p className="text-sm font-semibold text-zombie-toxic-300 mb-1">Unlock Cost</p>
            <p className="text-xs text-zombie-toxic-200">{status.unlockCost}</p>
          </div>
        )}

        {/* Travel cost (if unlocked) */}
        {status.isUnlocked && !isCurrentIsland && status.travelCost && (
          <div className="p-3 bg-dark-surface rounded border border-dark-border">
            <p className="text-sm font-semibold text-dark-text mb-1">Travel Cost</p>
            <p className="text-xs text-dark-textDim">{status.travelCost}</p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-2 pt-2">
          {/* Travel button (if unlocked and not current) */}
          {status.isUnlocked && !isCurrentIsland && (
            <Button
              variant="primary"
              fullWidth
              onClick={handleTravel}
              disabled={!status.canAffordTravel}
            >
              {status.canAffordTravel ? 'Travel' : 'Cannot Afford Travel'}
            </Button>
          )}

          {/* Unlock button (if locked but can unlock) */}
          {!status.isUnlocked && status.meetsRequirements && (
            <Button
              variant="secondary"
              fullWidth
              onClick={handleUnlock}
              disabled={!status.canAffordUnlock}
            >
              {status.canAffordUnlock ? 'Unlock Island' : 'Cannot Afford Unlock'}
            </Button>
          )}

          {/* Current island message */}
          {isCurrentIsland && (
            <div className="w-full p-3 bg-zombie-toxic-900/20 rounded border border-zombie-toxic-700 text-center">
              <p className="text-sm text-zombie-toxic-300">You are currently on this island</p>
            </div>
          )}

          {/* Locked message */}
          {!status.isUnlocked && !status.meetsRequirements && (
            <div className="w-full p-3 bg-zombie-blood-900/20 rounded border border-zombie-blood-700 text-center">
              <p className="text-sm text-zombie-blood-300">Meet requirements to unlock</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Necro Portal"
      size="xl"
      closeOnBackdropClick={!showConfirmation}
    >
      <div className="grid grid-cols-3 gap-4 min-h-[500px]">
        {/* Left: Island list */}
        <div className="col-span-1 border-r border-dark-border">
          <h4 className="px-4 py-2 text-sm font-semibold text-dark-textDim border-b border-dark-border">
            Islands
          </h4>
          <div className="overflow-y-auto max-h-[450px]">
            {getIslandUnlockOrder().map(renderIslandListItem)}
          </div>
        </div>

        {/* Right: Island details */}
        <div className="col-span-2 p-4 overflow-y-auto max-h-[500px]">{renderIslandDetails()}</div>
      </div>

      {/* Footer with cancel button */}
      {!showConfirmation && (
        <div className="flex justify-end mt-4 pt-4 border-t border-dark-border">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
      )}
    </Modal>
  );
};

TravelModal.displayName = 'TravelModal';

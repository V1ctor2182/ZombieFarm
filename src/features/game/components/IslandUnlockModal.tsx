/**
 * IslandUnlockModal Component
 *
 * Modal shown when player is close to unlocking a new island.
 * Displays unlock requirements progress and unlock button when ready.
 *
 * Adapted from Sunflowerland unlock patterns with zombie theme.
 *
 * Features:
 * - Shows unlock requirements with progress
 * - ProgressBar for visual progress tracking
 * - Unlock cost display
 * - Benefits preview (new zombies, resources, buildings)
 * - Confirmation step for unlocking
 *
 * @module features/game/components
 */

import { Modal } from '@/components/ui/Modal';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Label } from '@/components/ui/Label';
import { IslandType } from '@/types/island';
import { ISLAND_CONFIG } from '@/lib/config/islands';
import { getIslandUnlockStatus, unlockIsland } from '../lib/islandManager';
import type { GameState } from '@/types/global';

export interface IslandUnlockModalProps {
  /** Is modal open */
  open: boolean;
  /** Callback to close modal */
  onClose: () => void;
  /** Island to show unlock progress for */
  island: IslandType;
  /** Current game state */
  gameState: GameState;
  /** Game service for dispatching events */
  gameService: any;
}

/**
 * IslandUnlockModal Component
 *
 * Shows unlock progress and requirements for a specific island.
 */
export const IslandUnlockModal = ({
  open,
  onClose,
  island,
  gameState,
  gameService,
}: IslandUnlockModalProps) => {
  const config = ISLAND_CONFIG[island];
  const status = getIslandUnlockStatus(island, gameState);

  // Don't render if already unlocked
  if (status.isUnlocked) {
    return null;
  }

  /**
   * Handle unlock button click
   */
  const handleUnlock = () => {
    if (!status.meetsRequirements || !status.canAffordUnlock) return;

    unlockIsland(island, gameService);
    onClose();
  };

  /**
   * Calculate requirement progress for visual feedback
   */
  const calculateRequirementProgress = (): { met: number; total: number } => {
    if (!config.unlockRequirements) {
      return { met: 0, total: 0 };
    }

    const requirements = config.unlockRequirements;
    let total = 0;
    let met = 0;

    if (requirements.zombiesRaised !== undefined) {
      total++;
      if (gameState.player.stats.totalZombiesRaised >= requirements.zombiesRaised) {
        met++;
      }
    }

    if (requirements.raidsCompleted !== undefined) {
      total++;
      if (gameState.player.stats.raidsWon >= requirements.raidsCompleted) {
        met++;
      }
    }

    if (requirements.playerLevel !== undefined) {
      total++;
      if (gameState.player.level >= requirements.playerLevel) {
        met++;
      }
    }

    if (requirements.buildings !== undefined && requirements.buildings.length > 0) {
      total += requirements.buildings.length;
      // TODO: Check if player has built required buildings
    }

    if (requirements.zombieTypes !== undefined && requirements.zombieTypes.length > 0) {
      total += requirements.zombieTypes.length;
      // TODO: Check if player has raised required zombie types
    }

    if (requirements.unlockedIslands !== undefined && requirements.unlockedIslands.length > 0) {
      total += requirements.unlockedIslands.length;
      const unlockedCount = requirements.unlockedIslands.filter((reqIsland) =>
        gameState.world.islands.unlockedIslands.includes(reqIsland)
      ).length;
      met += unlockedCount;
    }

    return { met, total };
  };

  const progress = calculateRequirementProgress();
  const progressPercentage = progress.total > 0 ? (progress.met / progress.total) * 100 : 0;

  /**
   * Render individual requirement with status
   */
  const renderRequirement = (requirement: string, isMet: boolean) => {
    return (
      <div key={requirement} className="flex items-center gap-2 p-2 rounded bg-dark-surface/50">
        <span className="text-lg">{isMet ? '✅' : '❌'}</span>
        <span className={`text-sm ${isMet ? 'text-zombie-toxic-300' : 'text-dark-textDim'}`}>
          {requirement}
        </span>
      </div>
    );
  };

  /**
   * Get detailed requirement status
   */
  const getDetailedRequirements = (): Array<{ text: string; met: boolean }> => {
    if (!config.unlockRequirements) {
      return [];
    }

    const requirements: Array<{ text: string; met: boolean }> = [];
    const req = config.unlockRequirements;

    if (req.zombiesRaised !== undefined) {
      const current = gameState.player.stats.totalZombiesRaised;
      const required = req.zombiesRaised;
      requirements.push({
        text: `Raise ${required} zombies (${current}/${required})`,
        met: current >= required,
      });
    }

    if (req.raidsCompleted !== undefined) {
      const current = gameState.player.stats.raidsWon;
      const required = req.raidsCompleted;
      requirements.push({
        text: `Complete ${required} raids (${current}/${required})`,
        met: current >= required,
      });
    }

    if (req.playerLevel !== undefined) {
      const current = gameState.player.level;
      const required = req.playerLevel;
      requirements.push({
        text: `Reach level ${required} (Level ${current})`,
        met: current >= required,
      });
    }

    if (req.buildings !== undefined && req.buildings.length > 0) {
      req.buildings.forEach((building) => {
        requirements.push({
          text: `Build: ${building}`,
          met: false, // TODO: Check building ownership
        });
      });
    }

    if (req.zombieTypes !== undefined && req.zombieTypes.length > 0) {
      req.zombieTypes.forEach((zombieType) => {
        requirements.push({
          text: `Raise zombie type: ${zombieType}`,
          met: false, // TODO: Check zombie type raised
        });
      });
    }

    if (req.unlockedIslands !== undefined && req.unlockedIslands.length > 0) {
      req.unlockedIslands.forEach((reqIsland) => {
        const islandName = ISLAND_CONFIG[reqIsland].name;
        const met = gameState.world.islands.unlockedIslands.includes(reqIsland);
        requirements.push({
          text: `Unlock: ${islandName}`,
          met,
        });
      });
    }

    return requirements;
  };

  const detailedRequirements = getDetailedRequirements();

  return (
    <Modal open={open} onClose={onClose} title={`Unlock ${config.name}`} size="lg">
      <div className="space-y-4">
        {/* Island preview */}
        <div className="p-4 bg-dark-surface rounded border border-dark-border">
          <h3 className="text-xl font-bold text-dark-text mb-2">{config.name}</h3>
          <p className="text-sm text-dark-textDim mb-3">{config.description}</p>

          {config.lore && (
            <p className="text-xs text-dark-textDim italic border-l-2 border-zombie-toxic-500 pl-3">
              {config.lore}
            </p>
          )}
        </div>

        {/* Overall progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-dark-text">Unlock Progress</h4>
            <Label type="info">
              {progress.met}/{progress.total}
            </Label>
          </div>
          <ProgressBar
            value={progressPercentage}
            max={100}
            variant={progressPercentage === 100 ? 'success' : 'primary'}
            showPercentage
          />
        </div>

        {/* Detailed requirements */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-dark-text">Requirements</h4>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {detailedRequirements.map((req) => renderRequirement(req.text, req.met))}
          </div>
        </div>

        {/* Unlock cost */}
        {status.unlockCost && (
          <div className="p-3 bg-zombie-toxic-900/20 rounded border border-zombie-toxic-700">
            <h4 className="text-sm font-semibold text-zombie-toxic-300 mb-1">Unlock Cost</h4>
            <p className="text-sm text-zombie-toxic-200">{status.unlockCost}</p>
            {!status.canAffordUnlock && (
              <p className="text-xs text-zombie-blood-300 mt-1">Insufficient resources</p>
            )}
          </div>
        )}

        {/* Island benefits */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-dark-text">What You'll Unlock</h4>

          {/* Available zombies */}
          <div className="p-3 bg-dark-surface rounded">
            <p className="text-xs text-dark-textDim mb-2">New Zombie Types</p>
            <div className="flex flex-wrap gap-1">
              {config.availableZombieTypes.slice(0, 5).map((zombieType) => (
                <Label key={zombieType} type="success">
                  {zombieType}
                </Label>
              ))}
              {config.availableZombieTypes.length > 5 && (
                <Label type="info">+{config.availableZombieTypes.length - 5} more</Label>
              )}
            </div>
          </div>

          {/* Available resources */}
          <div className="p-3 bg-dark-surface rounded">
            <p className="text-xs text-dark-textDim mb-2">New Resources</p>
            <div className="flex flex-wrap gap-1">
              {config.availableResources.slice(0, 5).map((resource) => (
                <Label key={resource} type="warning">
                  {resource}
                </Label>
              ))}
              {config.availableResources.length > 5 && (
                <Label type="info">+{config.availableResources.length - 5} more</Label>
              )}
            </div>
          </div>

          {/* Island stats */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 bg-dark-surface rounded text-center">
              <p className="text-xs text-dark-textDim">Plots</p>
              <p className="text-lg font-bold text-zombie-toxic-400">{config.plotCount}</p>
            </div>
            <div className="p-2 bg-dark-surface rounded text-center">
              <p className="text-xs text-dark-textDim">Difficulty</p>
              <p className="text-sm font-semibold text-zombie-blood-400 capitalize">
                {config.raidDifficulty || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 pt-4 border-t border-dark-border">
          {status.meetsRequirements ? (
            <>
              <Button
                variant="primary"
                fullWidth
                onClick={handleUnlock}
                disabled={!status.canAffordUnlock}
              >
                {status.canAffordUnlock ? 'Unlock Island' : 'Cannot Afford'}
              </Button>
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
            </>
          ) : (
            <>
              <div className="flex-1 p-3 bg-zombie-blood-900/20 rounded border border-zombie-blood-700 text-center">
                <p className="text-sm text-zombie-blood-300">
                  Complete {progress.total - progress.met} more requirement
                  {progress.total - progress.met !== 1 ? 's' : ''}
                </p>
              </div>
              <Button variant="ghost" onClick={onClose}>
                Close
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};

IslandUnlockModal.displayName = 'IslandUnlockModal';

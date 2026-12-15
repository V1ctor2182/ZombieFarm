/**
 * TargetSelectionUI Component
 *
 * Modal for selecting a raid target location.
 * Shows location details, enemy preview, rewards, and difficulty.
 *
 * Features:
 * - Two-column layout (location image + details)
 * - Enemy composition preview (scouted or hidden)
 * - Rewards preview
 * - Scout/Attack/Back actions
 * - Difficulty indicators (color-coded skulls)
 *
 * Adapted from TravelModal pattern with zombie theme.
 *
 * @module features/combat/components
 */

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';
import type { GameState } from '@/types/global';

/**
 * Raid Difficulty
 */
export enum RaidDifficulty {
  WEAK = 'weak',
  MEDIUM = 'medium',
  HARD = 'hard',
  EXTREME = 'extreme',
}

/**
 * Raid Location Data
 */
export interface RaidLocation {
  id: string;
  name: string;
  description: string;
  lore?: string;
  levelRange: { min: number; max: number };
  difficulty: RaidDifficulty;
  isScouted: boolean;
  enemies: Array<{ type: string; count: number; level: number }>;
  rewards: {
    darkCoins: { min: number; max: number };
    soulEssence: { min: number; max: number };
    loot: string[];
  };
  scoutCost?: number;
  image?: string;
}

export interface TargetSelectionUIProps {
  /** Is modal open */
  open: boolean;
  /** Callback to close modal */
  onClose: () => void;
  /** Current game state */
  gameState: GameState;
  /** Game service for dispatching events */
  gameService: any;
  /** Available raid locations */
  locations: RaidLocation[];
  /** Initially selected location (optional) */
  initialLocation?: string;
}

/**
 * Get difficulty color classes
 */
const getDifficultyColor = (difficulty: RaidDifficulty): string => {
  switch (difficulty) {
    case RaidDifficulty.WEAK:
      return 'text-zombie-toxic-500 border-zombie-toxic-700';
    case RaidDifficulty.MEDIUM:
      return 'text-yellow-500 border-yellow-700';
    case RaidDifficulty.HARD:
      return 'text-orange-500 border-orange-700';
    case RaidDifficulty.EXTREME:
      return 'text-zombie-blood-500 border-zombie-blood-700';
    default:
      return 'text-dark-text border-dark-border';
  }
};

/**
 * Get difficulty skull count
 */
const getDifficultySkulls = (difficulty: RaidDifficulty): string => {
  switch (difficulty) {
    case RaidDifficulty.WEAK:
      return '💀';
    case RaidDifficulty.MEDIUM:
      return '💀💀';
    case RaidDifficulty.HARD:
      return '💀💀💀';
    case RaidDifficulty.EXTREME:
      return '💀💀💀💀';
    default:
      return '💀';
  }
};

/**
 * TargetSelectionUI Component
 *
 * Raid target selection modal.
 */
export const TargetSelectionUI = ({
  open,
  onClose,
  gameState,
  gameService,
  locations,
  initialLocation,
}: TargetSelectionUIProps) => {
  const [selectedLocationId, setSelectedLocationId] = useState<string>(
    initialLocation || (locations[0]?.id ?? '')
  );

  const selectedLocation = locations.find((loc) => loc.id === selectedLocationId);
  const canAffordScout =
    selectedLocation && !selectedLocation.isScouted
      ? (gameState.inventory?.darkCoins ?? 0) >= (selectedLocation.scoutCost ?? 0)
      : true;

  /**
   * Handle Scout button click
   */
  const handleScout = () => {
    if (!selectedLocation || selectedLocation.isScouted || !canAffordScout) return;

    // Emit scout event
    gameService.send({
      type: 'combat.scoutLocation',
      payload: { locationId: selectedLocation.id },
    });
  };

  /**
   * Handle Attack button click
   */
  const handleAttack = () => {
    if (!selectedLocation) return;

    // Emit raid selected event (opens SquadSelectionUI)
    gameService.send({
      type: 'combat.raidSelected',
      payload: { locationId: selectedLocation.id, locationData: selectedLocation },
    });

    onClose();
  };

  /**
   * Render location list item
   */
  const renderLocationListItem = (location: RaidLocation) => {
    const isSelected = location.id === selectedLocationId;
    const difficultyColor = getDifficultyColor(location.difficulty);

    return (
      <div
        key={location.id}
        className={[
          'px-4 py-3 cursor-pointer transition-colors border-b border-dark-border',
          isSelected
            ? 'bg-zombie-flesh-900/30 border-l-4 border-l-zombie-flesh-500'
            : 'hover:bg-dark-hover',
        ].join(' ')}
        onClick={() => setSelectedLocationId(location.id)}
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-dark-text">{location.name}</h3>
              {!location.isScouted && (
                <span className="text-xs bg-zombie-blood-500/30 text-zombie-blood-300 px-2 py-0.5 rounded">
                  Uncharted
                </span>
              )}
            </div>
            <p className="text-xs text-dark-textDim mt-1">
              Level {location.levelRange.min}-{location.levelRange.max} •{' '}
              <span className={difficultyColor}>{location.difficulty.toUpperCase()}</span>
            </p>
          </div>

          {/* Difficulty skulls */}
          <div className="text-lg">{getDifficultySkulls(location.difficulty)}</div>
        </div>
      </div>
    );
  };

  /**
   * Render location details panel
   */
  const renderLocationDetails = () => {
    if (!selectedLocation) {
      return <p className="text-dark-textDim">No location selected</p>;
    }

    return (
      <div className="space-y-4">
        {/* Location image placeholder */}
        <div className="w-full h-48 bg-dark-surface rounded border-2 border-dark-border flex items-center justify-center">
          {selectedLocation.image ? (
            <img
              src={selectedLocation.image}
              alt={selectedLocation.name}
              className="w-full h-full object-cover rounded"
            />
          ) : (
            <div className="text-6xl">🏰</div>
          )}
        </div>

        {/* Name and description */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-2xl font-bold text-dark-text">{selectedLocation.name}</h3>
            <div className={`px-3 py-1 rounded border-2 ${getDifficultyColor(selectedLocation.difficulty)}`}>
              <span className="text-sm font-bold uppercase">{selectedLocation.difficulty}</span>
            </div>
          </div>
          <p className="text-dark-textDim">{selectedLocation.description}</p>
        </div>

        {/* Lore text */}
        {selectedLocation.lore && (
          <div className="p-3 bg-dark-surface/50 rounded border border-dark-border">
            <p className="text-sm text-dark-textDim italic">{selectedLocation.lore}</p>
          </div>
        )}

        {/* Level range */}
        <div className="p-3 bg-dark-surface rounded">
          <p className="text-xs text-dark-textDim mb-1">Recommended Level</p>
          <p className="text-sm font-medium text-dark-text">
            {selectedLocation.levelRange.min} - {selectedLocation.levelRange.max}
          </p>
        </div>

        {/* Enemy composition */}
        <div>
          <p className="text-sm font-semibold text-dark-text mb-2">Enemy Forces</p>
          {selectedLocation.isScouted ? (
            <div className="space-y-2">
              {selectedLocation.enemies.map((enemy, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 bg-dark-surface rounded border border-dark-border"
                >
                  <span className="text-sm text-dark-text">
                    {enemy.count}x {enemy.type}
                  </span>
                  <Label type="warning">Lvl {enemy.level}</Label>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-3 bg-zombie-blood-900/20 rounded border border-zombie-blood-700 text-center">
              <p className="text-sm text-zombie-blood-300">
                🔍 Scout this location to reveal enemy composition
              </p>
            </div>
          )}
        </div>

        {/* Rewards preview */}
        <div>
          <p className="text-sm font-semibold text-dark-text mb-2">Potential Rewards</p>
          <div className="space-y-2">
            {/* Dark Coins */}
            <div className="flex items-center justify-between p-2 bg-dark-surface rounded">
              <span className="text-sm text-dark-textDim">Dark Coins</span>
              <Label type="warning" icon="💰">
                {selectedLocation.rewards.darkCoins.min}-{selectedLocation.rewards.darkCoins.max}
              </Label>
            </div>

            {/* Soul Essence */}
            {selectedLocation.rewards.soulEssence.max > 0 && (
              <div className="flex items-center justify-between p-2 bg-dark-surface rounded">
                <span className="text-sm text-dark-textDim">Soul Essence</span>
                <Label type="necro" icon="✨">
                  {selectedLocation.rewards.soulEssence.min}-{selectedLocation.rewards.soulEssence.max}
                </Label>
              </div>
            )}

            {/* Loot items */}
            {selectedLocation.rewards.loot.length > 0 && (
              <div className="p-2 bg-dark-surface rounded">
                <p className="text-xs text-dark-textDim mb-1">Possible Loot</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedLocation.rewards.loot.map((item, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-zombie-bone-900/30 text-zombie-bone-300 text-xs rounded border border-zombie-bone-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Scout cost (if not scouted) */}
        {!selectedLocation.isScouted && selectedLocation.scoutCost && (
          <div className="p-3 bg-zombie-toxic-900/20 rounded border border-zombie-toxic-700">
            <p className="text-sm font-semibold text-zombie-toxic-300 mb-1">Scout Cost</p>
            <p className="text-xs text-zombie-toxic-200">
              💰 {selectedLocation.scoutCost} Dark Coins
            </p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-2 pt-2">
          {/* Scout button (if not scouted) */}
          {!selectedLocation.isScouted && (
            <Button
              variant="secondary"
              onClick={handleScout}
              disabled={!canAffordScout}
              iconLeft={<span>🔍</span>}
            >
              {canAffordScout ? 'Scout Location' : 'Cannot Afford Scout'}
            </Button>
          )}

          {/* Attack button */}
          <Button variant="danger" fullWidth onClick={handleAttack} iconLeft={<span>⚔️</span>}>
            Attack
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="Select Raid Target" size="xl">
      <div className="grid grid-cols-3 gap-4 min-h-[500px]">
        {/* Left: Location list */}
        <div className="col-span-1 border-r border-dark-border">
          <h4 className="px-4 py-2 text-sm font-semibold text-dark-textDim border-b border-dark-border">
            Available Targets
          </h4>
          <div className="overflow-y-auto max-h-[450px]">
            {locations.map(renderLocationListItem)}
          </div>
        </div>

        {/* Right: Location details */}
        <div className="col-span-2 p-4 overflow-y-auto max-h-[500px]">
          {renderLocationDetails()}
        </div>
      </div>

      {/* Footer with back button */}
      <div className="flex justify-end mt-4 pt-4 border-t border-dark-border">
        <Button variant="ghost" onClick={onClose}>
          Back
        </Button>
      </div>
    </Modal>
  );
};

TargetSelectionUI.displayName = 'TargetSelectionUI';

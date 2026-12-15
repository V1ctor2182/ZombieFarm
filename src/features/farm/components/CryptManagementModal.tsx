/**
 * CryptManagementModal Component
 *
 * Full-screen modal for managing zombies in Crypt storage.
 * Lists all stored zombies with deploy functionality.
 *
 * Per TODO-FARM.md Phase 5.4:
 * - Lists all zombies in Crypt storage
 * - Shows zombie details (name, type, level, stats, happiness)
 * - "Deploy to Farm" button for each zombie (if under capacity)
 * - "Details" button to view full zombie info
 *
 * @module features/farm/components
 */

import React from 'react';
import { Modal } from '@components/ui/Modal';
import { Button } from '@components/ui/Button';
import { ZombieStatBars } from '@components/ui';
import type { Zombie, ZombieId } from '@types/farm';

export interface CryptManagementModalProps {
  /** Is modal open? */
  open: boolean;
  /** Zombies in Crypt storage */
  cryptZombies: ReadonlyArray<Zombie>;
  /** Current active zombies count */
  activeZombiesCount: number;
  /** Maximum capacity */
  maxCapacity: number;
  /** Close modal callback */
  onClose: () => void;
  /** Deploy zombie callback */
  onDeploy: (zombieId: ZombieId) => void;
}

/**
 * CryptManagementModal component
 */
export const CryptManagementModal: React.FC<CryptManagementModalProps> = ({
  open,
  cryptZombies,
  activeZombiesCount,
  maxCapacity,
  onClose,
  onDeploy,
}) => {
  const remainingCapacity = maxCapacity - activeZombiesCount;
  const isAtCapacity = remainingCapacity <= 0;

  // Format quality tier for display
  const formatQuality = (quality: string): string => {
    return quality.charAt(0).toUpperCase() + quality.slice(1);
  };

  // Format zombie type for display
  const formatType = (type: string): string => {
    return type
      .split(/(?=[A-Z])/)
      .join(' ')
      .replace(/^\w/, (c) => c.toUpperCase());
  };

  return (
    <Modal open={open} onClose={onClose} title="Crypt Storage" size="lg">
      {/* Header Info */}
      <div className="flex justify-between items-center mb-4 p-4 bg-dark-surface rounded">
        <div>
          <p className="text-dark-text">
            <span className="font-bold">{cryptZombies.length}</span> zombies in Crypt
          </p>
        </div>
        <div>
          <p className="text-dark-text">
            <span className="font-bold">{remainingCapacity}</span> slots available
          </p>
          <p className="text-sm text-dark-textDim">
            ({activeZombiesCount}/{maxCapacity} active)
          </p>
        </div>
      </div>

      {/* Zombie List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {cryptZombies.length === 0 ? (
          <div className="text-center py-8 text-dark-textDim">
            <p>No zombies in Crypt storage</p>
          </div>
        ) : (
          cryptZombies.map((zombie) => (
            <div
              key={zombie.id}
              className="flex items-center justify-between p-4 bg-dark-surface rounded border border-dark-border hover:border-zombie-toxic-500 transition-colors"
            >
              {/* Zombie Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <div>
                    <h4 className="text-lg font-semibold text-dark-text">{zombie.name}</h4>
                    <p className="text-sm text-dark-textDim">
                      Level {zombie.level} {formatType(zombie.type)} • {formatQuality(zombie.quality)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-6 mt-2 items-center">
                  <div className="flex-1 max-w-xs">
                    <ZombieStatBars
                      hp={zombie.stats.hp}
                      maxHp={zombie.stats.maxHp}
                      happiness={zombie.happiness}
                      compact
                    />
                  </div>
                  <div className="flex gap-4 text-xs text-dark-textDim">
                    <span>ATK: {zombie.stats.attack}</span>
                    <span>DEF: {zombie.stats.defense}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onDeploy(zombie.id)}
                  disabled={isAtCapacity}
                >
                  Deploy
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-dark-border">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
};

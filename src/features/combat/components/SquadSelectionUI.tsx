/**
 * SquadSelectionUI Component
 *
 * Modal for selecting zombies to deploy in a raid.
 * Shows available zombies, allows squad formation, and provides deployment controls.
 *
 * Features:
 * - Tabs for zombie categories (Basic, Rare, Legendary)
 * - Available zombie list with stats
 * - Deployment slots with drag-to-reorder (or click to add/remove)
 * - Squad stats summary
 * - Auto-fill and clear squad actions
 * - Ready for battle confirmation
 *
 * Adapted from Sunflowerland's inventory/selection patterns with zombie theme.
 *
 * @module features/combat/components
 */

import { useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/Tabs';
import { Box } from '@/components/ui/Box';
import { Label } from '@/components/ui/Label';
import type { Zombie, ZombieQuality } from '@/types/farm';
import type { GameState } from '@/types/global';

export interface SquadSelectionUIProps {
  /** Is modal open */
  open: boolean;
  /** Callback to close modal */
  onClose: () => void;
  /** Current game state */
  gameState: GameState;
  /** Game service for dispatching events */
  gameService: any;
  /** Raid location data (from TargetSelectionUI) */
  raidLocation: {
    id: string;
    name: string;
    difficulty: string;
  };
  /** Maximum squad size */
  maxSquadSize?: number;
}

/**
 * Get zombie quality category
 */
const getZombieCategory = (quality: ZombieQuality): 'Basic' | 'Rare' | 'Legendary' => {
  if (quality === ZombieQuality.COMMON || quality === ZombieQuality.UNCOMMON) {
    return 'Basic';
  }
  if (quality === ZombieQuality.RARE || quality === ZombieQuality.EPIC) {
    return 'Rare';
  }
  return 'Legendary';
};

/**
 * Get zombie health status color
 */
const getHealthStatusColor = (hp: number, maxHp: number): string => {
  const percent = (hp / maxHp) * 100;
  if (percent >= 75) return 'text-zombie-toxic-500';
  if (percent >= 50) return 'text-yellow-500';
  if (percent >= 25) return 'text-orange-500';
  return 'text-zombie-blood-500';
};

/**
 * SquadSelectionUI Component
 *
 * Zombie squad selection and formation modal.
 */
export const SquadSelectionUI = ({
  open,
  onClose,
  gameState,
  gameService,
  raidLocation,
  maxSquadSize = 10,
}: SquadSelectionUIProps) => {
  const [activeTab, setActiveTab] = useState<'Basic' | 'Rare' | 'Legendary'>('Basic');
  const [selectedSquad, setSelectedSquad] = useState<Zombie[]>([]);

  // Get available zombies from game state
  const availableZombies = useMemo(() => {
    return gameState.farm?.activeZombies || [];
  }, [gameState.farm?.activeZombies]);

  // Filter zombies by category
  const zombiesByCategory = useMemo(() => {
    const categories: Record<'Basic' | 'Rare' | 'Legendary', Zombie[]> = {
      Basic: [],
      Rare: [],
      Legendary: [],
    };

    availableZombies.forEach((zombie) => {
      const category = getZombieCategory(zombie.quality);
      categories[category].push(zombie);
    });

    return categories;
  }, [availableZombies]);

  // Calculate squad stats
  const squadStats = useMemo(() => {
    if (selectedSquad.length === 0) {
      return {
        totalHp: 0,
        avgAttack: 0,
        avgDefense: 0,
        avgSpeed: 0,
      };
    }

    const totalHp = selectedSquad.reduce((sum, z) => sum + z.stats.hp, 0);
    const avgAttack = selectedSquad.reduce((sum, z) => sum + z.stats.attack, 0) / selectedSquad.length;
    const avgDefense = selectedSquad.reduce((sum, z) => sum + z.stats.defense, 0) / selectedSquad.length;
    const avgSpeed = selectedSquad.reduce((sum, z) => sum + z.stats.speed, 0) / selectedSquad.length;

    return {
      totalHp,
      avgAttack: Math.round(avgAttack),
      avgDefense: Math.round(avgDefense),
      avgSpeed: Math.round(avgSpeed * 10) / 10,
    };
  }, [selectedSquad]);

  /**
   * Add zombie to squad
   */
  const handleAddZombie = (zombie: Zombie) => {
    if (selectedSquad.length >= maxSquadSize) return;
    if (selectedSquad.find((z) => z.id === zombie.id)) return;

    setSelectedSquad([...selectedSquad, zombie]);
  };

  /**
   * Remove zombie from squad
   */
  const handleRemoveZombie = (zombieId: string) => {
    setSelectedSquad(selectedSquad.filter((z) => z.id !== zombieId));
  };

  /**
   * Auto-fill squad with best zombies
   */
  const handleAutoFill = () => {
    // Sort zombies by combat power (simple heuristic: attack + defense + hp/10)
    const sortedZombies = [...availableZombies].sort((a, b) => {
      const powerA = a.stats.attack + a.stats.defense + a.stats.hp / 10;
      const powerB = b.stats.attack + b.stats.defense + b.stats.hp / 10;
      return powerB - powerA;
    });

    // Take top N zombies
    setSelectedSquad(sortedZombies.slice(0, maxSquadSize));
  };

  /**
   * Clear squad
   */
  const handleClearSquad = () => {
    setSelectedSquad([]);
  };

  /**
   * Ready for battle
   */
  const handleReadyForBattle = () => {
    if (selectedSquad.length === 0) return;

    // Emit squad selected event
    gameService.send({
      type: 'combat.squadSelected',
      payload: {
        locationId: raidLocation.id,
        squad: selectedSquad.map((z) => z.id),
      },
    });

    // Switch to combat scene (handled by game service)
    gameService.send({
      type: 'combat.startBattle',
      payload: {
        locationId: raidLocation.id,
        squadIds: selectedSquad.map((z) => z.id),
      },
    });

    onClose();
  };

  /**
   * Render zombie card
   */
  const renderZombieCard = (zombie: Zombie, inSquad: boolean = false) => {
    const healthColor = getHealthStatusColor(zombie.stats.hp, zombie.stats.maxHp);
    const isInjured = zombie.stats.hp < zombie.stats.maxHp;

    return (
      <div
        key={zombie.id}
        className={[
          'p-3 bg-dark-surface rounded border-2 transition-all cursor-pointer',
          inSquad ? 'border-zombie-toxic-500' : 'border-dark-border hover:border-zombie-flesh-500',
        ].join(' ')}
        onClick={() => (inSquad ? handleRemoveZombie(zombie.id) : handleAddZombie(zombie))}
      >
        <div className="flex items-start gap-3">
          {/* Zombie icon (placeholder) */}
          <div className="w-12 h-12 bg-zombie-flesh-900/30 rounded border border-zombie-flesh-700 flex items-center justify-center text-2xl flex-shrink-0">
            🧟
          </div>

          {/* Zombie info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <h4 className="text-sm font-semibold text-dark-text truncate">{zombie.name}</h4>
              <Label type="warning">Lvl {zombie.level}</Label>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-1 text-xs">
              <div className="flex items-center gap-1">
                <span className={healthColor}>❤️</span>
                <span className="text-dark-textDim">
                  {zombie.stats.hp}/{zombie.stats.maxHp}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-zombie-blood-500">⚔️</span>
                <span className="text-dark-textDim">{zombie.stats.attack}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-zombie-bone-500">🛡️</span>
                <span className="text-dark-textDim">{zombie.stats.defense}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-zombie-toxic-500">⚡</span>
                <span className="text-dark-textDim">{zombie.stats.speed}</span>
              </div>
            </div>

            {/* Status indicators */}
            {isInjured && (
              <div className="mt-1">
                <span className="text-xs text-orange-400">⚠️ Injured</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  /**
   * Render deployment slots
   */
  const renderDeploymentSlots = () => {
    const slots = Array.from({ length: maxSquadSize }, (_, i) => {
      const zombie = selectedSquad[i];
      return (
        <div
          key={i}
          className={[
            'relative p-2 bg-dark-panel rounded border-2 transition-all min-h-[80px]',
            zombie ? 'border-zombie-toxic-500' : 'border-dark-border border-dashed',
          ].join(' ')}
        >
          {zombie ? (
            <div className="relative">
              <div className="absolute -top-1 -left-1 w-5 h-5 bg-zombie-flesh-500 rounded-full flex items-center justify-center text-xs font-bold text-white border-2 border-dark-bg">
                {i + 1}
              </div>
              {renderZombieCard(zombie, true)}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-dark-textDim text-xs">
              Slot {i + 1}
            </div>
          )}
        </div>
      );
    });

    return <div className="grid grid-cols-2 gap-2">{slots}</div>;
  };

  return (
    <Modal open={open} onClose={onClose} title={`Deploy Squad - ${raidLocation.name}`} size="xl">
      <div className="grid grid-cols-5 gap-4 min-h-[600px]">
        {/* Left Side: Available Zombies (3 columns) */}
        <div className="col-span-3 border-r border-dark-border pr-4">
          <h4 className="text-sm font-semibold text-dark-textDim mb-3">Available Zombies</h4>

          {/* Tabs for categories */}
          <Tabs value={activeTab} onChange={(val) => setActiveTab(val as typeof activeTab)}>
            <TabList>
              <Tab value="Basic">
                Basic ({zombiesByCategory.Basic.length})
              </Tab>
              <Tab value="Rare">
                Rare ({zombiesByCategory.Rare.length})
              </Tab>
              <Tab value="Legendary">
                Legendary ({zombiesByCategory.Legendary.length})
              </Tab>
            </TabList>

            {/* Tab panels */}
            <TabPanel value="Basic">
              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-2">
                {zombiesByCategory.Basic.length > 0 ? (
                  zombiesByCategory.Basic.map((zombie) => renderZombieCard(zombie))
                ) : (
                  <p className="text-sm text-dark-textDim text-center py-8">
                    No basic zombies available
                  </p>
                )}
              </div>
            </TabPanel>

            <TabPanel value="Rare">
              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-2">
                {zombiesByCategory.Rare.length > 0 ? (
                  zombiesByCategory.Rare.map((zombie) => renderZombieCard(zombie))
                ) : (
                  <p className="text-sm text-dark-textDim text-center py-8">
                    No rare zombies available
                  </p>
                )}
              </div>
            </TabPanel>

            <TabPanel value="Legendary">
              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-2">
                {zombiesByCategory.Legendary.length > 0 ? (
                  zombiesByCategory.Legendary.map((zombie) => renderZombieCard(zombie))
                ) : (
                  <p className="text-sm text-dark-textDim text-center py-8">
                    No legendary zombies available
                  </p>
                )}
              </div>
            </TabPanel>
          </Tabs>
        </div>

        {/* Right Side: Squad Formation (2 columns) */}
        <div className="col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-dark-textDim">
              Squad ({selectedSquad.length}/{maxSquadSize})
            </h4>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={handleAutoFill}>
                Auto-Fill
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleClearSquad}
                disabled={selectedSquad.length === 0}
              >
                Clear
              </Button>
            </div>
          </div>

          {/* Deployment slots */}
          <div className="mb-4 max-h-[380px] overflow-y-auto pr-2">
            {renderDeploymentSlots()}
          </div>

          {/* Squad stats summary */}
          {selectedSquad.length > 0 && (
            <div className="p-3 bg-dark-surface rounded border border-dark-border mb-4">
              <p className="text-xs font-semibold text-dark-text mb-2">Squad Stats</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-dark-textDim">Total HP:</span>
                  <span className="text-zombie-toxic-500 font-medium">{squadStats.totalHp}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-dark-textDim">Avg Attack:</span>
                  <span className="text-zombie-blood-500 font-medium">{squadStats.avgAttack}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-dark-textDim">Avg Defense:</span>
                  <span className="text-zombie-bone-500 font-medium">{squadStats.avgDefense}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-dark-textDim">Avg Speed:</span>
                  <span className="text-zombie-toxic-500 font-medium">{squadStats.avgSpeed}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer with action buttons */}
      <div className="flex justify-between mt-4 pt-4 border-t border-dark-border">
        <Button variant="ghost" onClick={onClose}>
          Back
        </Button>
        <Button
          variant="danger"
          onClick={handleReadyForBattle}
          disabled={selectedSquad.length === 0}
          iconLeft={<span>⚔️</span>}
        >
          Ready for Battle
        </Button>
      </div>
    </Modal>
  );
};

SquadSelectionUI.displayName = 'SquadSelectionUI';

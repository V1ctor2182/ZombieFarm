/**
 * Combat UI Integration Example
 *
 * Example file demonstrating how to integrate Combat UI components
 * with the game registry and state machine.
 *
 * This file is for reference only and shows the integration pattern.
 * Actual integration will be done by the Combat Agent in CombatScene.
 *
 * @module features/combat/components
 */

import { useState, useEffect } from 'react';
import { TargetSelectionUI, SquadSelectionUI, BattleHUD } from './index';
import { RAID_LOCATIONS } from '@/lib/config/raidLocations';
import type { GameState } from '@/types/global';
import type { RaidLocation } from './TargetSelectionUI';

/**
 * Example: Combat UI Container Component
 *
 * This component would be rendered by the Combat module to manage
 * the flow between target selection, squad selection, and battle HUD.
 */
export const CombatUIContainer = ({
  gameState,
  gameService,
  phaserGame,
}: {
  gameState: GameState;
  gameService: any;
  phaserGame: Phaser.Game;
}) => {
  // UI state
  const [showTargetSelection, setShowTargetSelection] = useState(false);
  const [showSquadSelection, setShowSquadSelection] = useState(false);
  const [selectedRaidLocation, setSelectedRaidLocation] = useState<RaidLocation | null>(null);

  // Battle state (would come from CombatScene in production)
  const [inBattle, setInBattle] = useState(false);
  const [battleState, setBattleState] = useState({
    isPaused: false,
    speed: 1 as 1 | 2,
    isRetreating: false,
    retreatCountdown: 10,
    currentWave: 1,
    totalWaves: 3,
    zombieCount: 8,
    enemyCount: 12,
  });

  /**
   * Listen for game registry events
   */
  useEffect(() => {
    if (!phaserGame) return;

    const registry = phaserGame.registry;

    // Open target selection when triggered
    const handleOpenRaidSelection = () => {
      setShowTargetSelection(true);
    };

    // Open squad selection when raid is selected
    const handleRaidSelected = (data: { locationId: string; locationData: RaidLocation }) => {
      setSelectedRaidLocation(data.locationData);
      setShowSquadSelection(true);
    };

    // Start battle when squad is selected
    const handleBattleStart = () => {
      setShowSquadSelection(false);
      setInBattle(true);

      // CombatScene would handle the actual battle logic
      // and update battleState via registry events
    };

    // Battle end
    const handleBattleEnd = () => {
      setInBattle(false);
      setSelectedRaidLocation(null);
    };

    // Register event listeners
    registry.events.on('combat.openRaidSelection', handleOpenRaidSelection);
    registry.events.on('combat.raidSelected', handleRaidSelected);
    registry.events.on('combat.startBattle', handleBattleStart);
    registry.events.on('combat.battleEnd', handleBattleEnd);

    // Cleanup
    return () => {
      registry.events.off('combat.openRaidSelection', handleOpenRaidSelection);
      registry.events.off('combat.raidSelected', handleRaidSelected);
      registry.events.off('combat.startBattle', handleBattleStart);
      registry.events.off('combat.battleEnd', handleBattleEnd);
    };
  }, [phaserGame]);

  /**
   * Battle HUD callbacks
   */
  const handlePause = () => {
    setBattleState((prev) => ({ ...prev, isPaused: true }));
    // Send pause event to CombatScene
    phaserGame?.registry.emit('combat.pause');
  };

  const handleResume = () => {
    setBattleState((prev) => ({ ...prev, isPaused: false }));
    // Send resume event to CombatScene
    phaserGame?.registry.emit('combat.resume');
  };

  const handleSpeedToggle = () => {
    setBattleState((prev) => ({
      ...prev,
      speed: (prev.speed === 1 ? 2 : 1) as 1 | 2,
    }));
    // Send speed change to CombatScene
    phaserGame?.registry.emit('combat.setSpeed', battleState.speed === 1 ? 2 : 1);
  };

  const handleRetreat = () => {
    setBattleState((prev) => ({
      ...prev,
      isRetreating: true,
      retreatCountdown: 10,
    }));
    // Send retreat event to CombatScene
    phaserGame?.registry.emit('combat.retreat');
  };

  const handleCancelRetreat = () => {
    setBattleState((prev) => ({ ...prev, isRetreating: false }));
    // Send cancel retreat to CombatScene
    phaserGame?.registry.emit('combat.cancelRetreat');
  };

  return (
    <>
      {/* Target Selection Modal */}
      <TargetSelectionUI
        open={showTargetSelection}
        onClose={() => setShowTargetSelection(false)}
        gameState={gameState}
        gameService={gameService}
        locations={RAID_LOCATIONS}
      />

      {/* Squad Selection Modal */}
      {selectedRaidLocation && (
        <SquadSelectionUI
          open={showSquadSelection}
          onClose={() => {
            setShowSquadSelection(false);
            setShowTargetSelection(true); // Go back to target selection
          }}
          gameState={gameState}
          gameService={gameService}
          raidLocation={{
            id: selectedRaidLocation.id,
            name: selectedRaidLocation.name,
            difficulty: selectedRaidLocation.difficulty,
          }}
          maxSquadSize={10}
        />
      )}

      {/* Battle HUD (only shown during battle) */}
      {inBattle && selectedRaidLocation && (
        <BattleHUD
          locationName={selectedRaidLocation.name}
          currentWave={battleState.currentWave}
          totalWaves={battleState.totalWaves}
          zombieCount={battleState.zombieCount}
          enemyCount={battleState.enemyCount}
          isPaused={battleState.isPaused}
          speed={battleState.speed}
          isRetreating={battleState.isRetreating}
          retreatCountdown={battleState.retreatCountdown}
          onPause={handlePause}
          onResume={handleResume}
          onSpeedToggle={handleSpeedToggle}
          onRetreat={handleRetreat}
          onCancelRetreat={handleCancelRetreat}
        />
      )}
    </>
  );
};

/**
 * Example: How to trigger target selection from anywhere in the game
 *
 * ```tsx
 * // From a button in the Farm UI:
 * <Button onClick={() => {
 *   phaserGame.registry.emit('combat.openRaidSelection');
 * }}>
 *   Start Raid
 * </Button>
 * ```
 */

/**
 * Example: How CombatScene would update battle state
 *
 * ```typescript
 * // Inside CombatScene.update():
 * this.registry.emit('combat.updateBattleState', {
 *   currentWave: this.currentWave,
 *   zombieCount: this.aliveZombies.length,
 *   enemyCount: this.aliveEnemies.length,
 * });
 * ```
 */

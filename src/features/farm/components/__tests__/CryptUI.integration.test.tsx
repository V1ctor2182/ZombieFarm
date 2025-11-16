/**
 * Crypt UI Integration Tests
 *
 * Tests for Farm Phase 5.2 & 5.4 - Crypt Storage UI Integration
 * Tests the integration between CryptIcon, CryptManagementModal, and game state.
 *
 * Authority: TODO-FARM.md Phase 5.2 & 5.4 (Integration tests - 5 tests)
 */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameProvider } from '@features/game/GameProvider';
import { BottomBar } from '@features/game/components/BottomBar';
import { CryptIcon } from '@features/game/components/hud/CryptIcon';
import { CryptManagementModal } from '@features/farm/components/CryptManagementModal';
import { ZombieType, ZombieQuality, ZombieAIState } from '@types/farm';
import type { Zombie } from '@types/farm';
import React from 'react';

// Mock zombie factory
const createMockZombie = (overrides: Partial<Zombie> = {}): Zombie => ({
  id: 'zombie-1',
  type: ZombieType.SHAMBLER,
  name: 'Shambler Bob',
  quality: ZombieQuality.BRONZE,
  level: 5,
  xp: 120,
  xpToNextLevel: 500,
  stats: {
    hp: 80,
    maxHp: 100,
    attack: 25,
    defense: 15,
    speed: 1.0,
    range: 1,
    attackCooldown: 2.0,
    decayRate: 1.0,
  },
  happiness: 75,
  daysSinceLastFed: 0,
  lastFedAt: Date.now(),
  lastPetAt: null,
  mutations: [],
  equipment: {
    weapon: null,
    armor: null,
    accessory: null,
  },
  position: null,
  aiState: ZombieAIState.IDLE,
  createdAt: Date.now(),
  ...overrides,
});

describe('Crypt UI Integration - Phase 5.2 & 5.4', () => {
  describe('CryptIcon to Modal Flow', () => {
    it('clicking CryptIcon opens CryptManagementModal', async () => {
      const user = userEvent.setup();
      const mockZombies = [createMockZombie({ id: 'z1', name: 'Test Zombie' })];

      function TestComponent() {
        const [open, setOpen] = React.useState(false);

        return (
          <div>
            <CryptIcon cryptCount={mockZombies.length} onClick={() => setOpen(true)} />
            <CryptManagementModal
              open={open}
              cryptZombies={mockZombies}
              activeZombiesCount={5}
              maxCapacity={10}
              onClose={() => setOpen(false)}
              onDeploy={() => {}}
            />
          </div>
        );
      }

      render(<TestComponent />);

      // Initially, modal should not be visible
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      // Click CryptIcon
      const cryptIcon = screen.getByRole('button', { name: /crypt storage/i });
      await user.click(cryptIcon);

      // Modal should now be open
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Test Zombie')).toBeInTheDocument();
    });

    it('displays correct zombie count from Crypt in CryptIcon', () => {
      const mockZombies = [
        createMockZombie({ id: 'z1' }),
        createMockZombie({ id: 'z2' }),
        createMockZombie({ id: 'z3' }),
      ];

      render(<CryptIcon cryptCount={mockZombies.length} onClick={() => {}} />);

      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('closing modal returns to previous state', async () => {
      const user = userEvent.setup();
      const mockZombies = [createMockZombie({ id: 'z1' })];

      function TestComponent() {
        const [open, setOpen] = React.useState(true);

        return (
          <div>
            <CryptManagementModal
              open={open}
              cryptZombies={mockZombies}
              activeZombiesCount={5}
              maxCapacity={10}
              onClose={() => setOpen(false)}
              onDeploy={() => {}}
            />
          </div>
        );
      }

      render(<TestComponent />);

      // Modal should be open initially
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      // Close the modal
      const closeButton = screen.getByRole('button', { name: /close modal/i });
      await user.click(closeButton);

      // Modal should be closed
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('Deploy from Crypt Flow', () => {
    it('deploying zombie calls onDeploy handler with zombie ID', async () => {
      const user = userEvent.setup();
      const handleDeploy = jest.fn();
      const mockZombie = createMockZombie({ id: 'z-deploy', name: 'Deploy Me' });

      render(
        <CryptManagementModal
          open={true}
          cryptZombies={[mockZombie]}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={handleDeploy}
        />
      );

      const deployButton = screen.getByRole('button', { name: /deploy/i });
      await user.click(deployButton);

      expect(handleDeploy).toHaveBeenCalledWith('z-deploy');
    });

    it('prevents deployment when at capacity', () => {
      const mockZombie = createMockZombie({ id: 'z1', name: 'Cannot Deploy' });

      render(
        <CryptManagementModal
          open={true}
          cryptZombies={[mockZombie]}
          activeZombiesCount={10}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const deployButton = screen.getByRole('button', { name: /deploy/i });
      expect(deployButton).toBeDisabled();
    });
  });
});

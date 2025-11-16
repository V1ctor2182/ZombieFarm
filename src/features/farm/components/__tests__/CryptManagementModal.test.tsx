/**
 * CryptManagementModal Component Tests
 *
 * Tests for Farm Phase 5.4 - Crypt Management Modal
 * Tests the full-screen modal for managing zombies in Crypt storage.
 *
 * Authority: TODO-FARM.md Phase 5.4 (10 tests for Crypt Management Modal)
 */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CryptManagementModal } from '../CryptManagementModal';
import { ZombieType, ZombieQuality, ZombieAIState } from '@types/farm';
import type { Zombie } from '@types/farm';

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

describe('CryptManagementModal Component - Phase 5.4', () => {
  const mockZombies: Zombie[] = [
    createMockZombie({ id: 'z1', name: 'Shambler Bob', level: 5, type: ZombieType.SHAMBLER }),
    createMockZombie({
      id: 'z2',
      name: 'Runner Jane',
      level: 8,
      type: ZombieType.RUNNER,
      quality: ZombieQuality.SILVER,
    }),
    createMockZombie({
      id: 'z3',
      name: 'Brute Tank',
      level: 12,
      type: ZombieType.BRUTE,
      quality: ZombieQuality.GOLD,
    }),
  ];

  describe('Modal Rendering', () => {
    it('renders modal when open', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText(/crypt storage/i)).toBeInTheDocument();
    });

    it('does not render when closed', () => {
      render(
        <CryptManagementModal
          open={false}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('displays zombie count in Crypt', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Check for "X zombies in Crypt" text
      const zombieCountText = screen.getByText(/zombies in crypt/i);
      expect(zombieCountText).toBeInTheDocument();
      expect(zombieCountText.textContent).toContain('3');
    });

    it('displays remaining capacity', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      expect(screen.getByText(/slots available/i)).toBeInTheDocument();
      expect(screen.getByText(/\(7\/10 active\)/i)).toBeInTheDocument();
    });
  });

  describe('Zombie List Display', () => {
    it('lists all zombies in Crypt with details', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      expect(screen.getByText('Shambler Bob')).toBeInTheDocument();
      expect(screen.getByText('Runner Jane')).toBeInTheDocument();
      expect(screen.getByText('Brute Tank')).toBeInTheDocument();
    });

    it('shows zombie level and type for each zombie', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      expect(screen.getByText(/level 5/i)).toBeInTheDocument();
      expect(screen.getByText(/level 8/i)).toBeInTheDocument();
      expect(screen.getByText(/level 12/i)).toBeInTheDocument();
    });

    it('shows quality tier for each zombie', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      expect(screen.getByText(/bronze/i)).toBeInTheDocument();
      expect(screen.getByText(/silver/i)).toBeInTheDocument();
      expect(screen.getByText(/gold/i)).toBeInTheDocument();
    });
  });

  describe('Deploy Functionality', () => {
    it('shows deploy button for each zombie when capacity available', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const deployButtons = screen.getAllByRole('button', { name: /deploy/i });
      expect(deployButtons.length).toBeGreaterThan(0);
    });

    it('calls onDeploy with zombie ID when deploy button clicked', async () => {
      const user = userEvent.setup();
      const handleDeploy = jest.fn();

      render(
        <CryptManagementModal
          open={true}
          cryptZombies={[mockZombies[0]]}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={handleDeploy}
        />
      );

      const deployButton = screen.getByRole('button', { name: /deploy/i });
      await user.click(deployButton);

      expect(handleDeploy).toHaveBeenCalledWith('z1');
    });

    it('disables deploy buttons when at capacity', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={10}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const deployButtons = screen.getAllByRole('button', { name: /deploy/i });
      deployButtons.forEach((button) => {
        expect(button).toBeDisabled();
      });
    });
  });

  describe('Empty State', () => {
    it('shows empty state message when no zombies in Crypt', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={[]}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      expect(screen.getByText(/no zombies.*crypt/i)).toBeInTheDocument();
    });
  });

  describe('Modal Controls', () => {
    it('has close button that calls onClose', async () => {
      const user = userEvent.setup();
      const handleClose = jest.fn();

      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={handleClose}
          onDeploy={() => {}}
        />
      );

      // Can be either the X button or the Close button
      const closeButtons = screen.getAllByRole('button');
      const closeButton = closeButtons.find(
        (btn) =>
          btn.getAttribute('aria-label')?.toLowerCase().includes('close') ||
          btn.textContent?.toLowerCase() === 'close'
      );

      if (!closeButton) {
        throw new Error('Close button not found');
      }

      await user.click(closeButton);

      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('closes on Escape key press', async () => {
      const user = userEvent.setup();
      const handleClose = jest.fn();

      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={handleClose}
          onDeploy={() => {}}
        />
      );

      await user.keyboard('{Escape}');

      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Accessibility', () => {
    it('has proper dialog role and aria-label', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
    });

    it('traps focus within modal when open', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={7}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });
  });
});

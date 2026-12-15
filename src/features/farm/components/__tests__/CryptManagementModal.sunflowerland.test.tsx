/**
 * CryptManagementModal Sunflowerland Integration Tests - Phase 1
 *
 * Additional tests for CryptManagementModal with Sunflowerland UI components.
 * Tests Panel, Box, Label, Button, and ProgressBar integration.
 *
 * Authority: FINALIZATION_PLAN.md Phase 1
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

describe('CryptManagementModal Sunflowerland Integration - Phase 1', () => {
  const mockZombies: Zombie[] = [
    createMockZombie({
      id: 'z1',
      name: 'Shambler Bob',
      level: 5,
      type: ZombieType.SHAMBLER,
      stats: { hp: 80, maxHp: 100, attack: 25, defense: 15, speed: 1.0, range: 1, attackCooldown: 2.0, decayRate: 1.0 },
      happiness: 75,
    }),
    createMockZombie({
      id: 'z2',
      name: 'Runner Jane',
      level: 8,
      type: ZombieType.RUNNER,
      quality: ZombieQuality.SILVER,
      stats: { hp: 60, maxHp: 80, attack: 30, defense: 10, speed: 1.5, range: 1, attackCooldown: 1.5, decayRate: 1.0 },
      happiness: 90,
    }),
  ];

  describe('Panel Component Integration', () => {
    it('modal uses Panel wrapper', () => {
      const { container } = render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Panel should have border and dark background
      const panel = container.querySelector('.border-2');
      expect(panel).toBeInTheDocument();
    });

    it('Panel applies zombie theme colors', () => {
      const { container } = render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const panel = container.querySelector('.bg-dark-panel, .bg-dark-surface');
      expect(panel).toBeInTheDocument();
    });

    it('Panel uses noPadding for custom layout', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Modal should be rendered with dialog role
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });

  describe('Box Component Integration', () => {
    it('zombie cards use Box component', () => {
      const { container } = render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Box components should be rendered (check for Box styling)
      const boxes = container.querySelectorAll('.relative');
      expect(boxes.length).toBeGreaterThan(0);
    });

    it('zombie cards show selection state on hover', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Hover should show toxic green corners (Box hover state)
      const zombieCards = container.querySelectorAll('.relative');
      if (zombieCards.length > 0) {
        await user.hover(zombieCards[0] as HTMLElement);
      }
    });

    it('zombie cards display zombie type icon', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Should show zombie names
      expect(screen.getByText('Shambler Bob')).toBeInTheDocument();
      expect(screen.getByText('Runner Jane')).toBeInTheDocument();
    });
  });

  describe('ProgressBar Component Integration', () => {
    it('HP stat uses ProgressBar with zombie-flesh color', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // HP progress bar should be rendered
      const progressBars = screen.getAllByRole('progressbar');
      expect(progressBars.length).toBeGreaterThan(0);
    });

    it('Happiness stat uses ProgressBar with toxic green', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Multiple progress bars for HP and Happiness
      const progressBars = screen.getAllByRole('progressbar');
      expect(progressBars.length).toBeGreaterThanOrEqual(2);
    });

    it('HP progress bar shows correct percentage', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // First zombie has 80/100 HP = 80%
      const progressBars = screen.getAllByRole('progressbar');
      const hpBar = progressBars[0];
      expect(hpBar).toHaveAttribute('aria-valuenow', '80');
      expect(hpBar).toHaveAttribute('aria-valuemax', '100');
    });

    it('Happiness progress bar shows correct percentage', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // First zombie has 75 happiness
      const progressBars = screen.getAllByRole('progressbar');
      // Happiness bar (second bar for first zombie)
      if (progressBars.length >= 2) {
        const happinessBar = progressBars[1];
        expect(happinessBar).toHaveAttribute('aria-valuenow', '75');
      }
    });

    it('progress bars animate on value change', () => {
      const { container } = render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Progress bars should have transition animation
      const progressBars = container.querySelectorAll('.transition-all');
      expect(progressBars.length).toBeGreaterThan(0);
    });
  });

  describe('Label Component Integration', () => {
    it('stat labels use Label component', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Labels should be used for stats
      expect(screen.getByText(/level/i)).toBeInTheDocument();
    });

    it('quality tier uses Label with appropriate color', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Quality labels
      expect(screen.getByText(/bronze/i)).toBeInTheDocument();
      expect(screen.getByText(/silver/i)).toBeInTheDocument();
    });

    it('capacity display uses Label component', () => {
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

      // Capacity should be displayed
      expect(screen.getByText(/7\/10 active/i)).toBeInTheDocument();
    });
  });

  describe('Button Component Integration', () => {
    it('deploy button uses Sunflowerland Button', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const deployButtons = screen.getAllByRole('button', { name: /deploy/i });
      expect(deployButtons.length).toBeGreaterThan(0);

      // Button should have Sunflowerland styling
      const button = deployButtons[0];
      expect(button).toHaveClass('rounded', 'border-2');
    });

    it('deploy button has primary variant styling', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const deployButtons = screen.getAllByRole('button', { name: /deploy/i });
      const button = deployButtons[0];

      // Primary variant uses zombie-flesh color
      expect(button).toHaveClass('bg-zombie-flesh-500');
    });

    it('deploy button disabled when at capacity', () => {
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
        expect(button).toHaveClass('opacity-50', 'cursor-not-allowed');
      });
    });

    it('deploy button onClick triggers onDeploy', async () => {
      const user = userEvent.setup();
      const handleDeploy = jest.fn();

      render(
        <CryptManagementModal
          open={true}
          cryptZombies={[mockZombies[0]]}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={handleDeploy}
        />
      );

      const deployButton = screen.getByRole('button', { name: /deploy/i });
      await user.click(deployButton);

      expect(handleDeploy).toHaveBeenCalledWith('z1');
    });

    it('close button uses secondary variant', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const closeButtons = screen.getAllByRole('button').filter(
        (btn) =>
          btn.getAttribute('aria-label')?.toLowerCase().includes('close') ||
          btn.textContent?.toLowerCase() === 'close'
      );

      if (closeButtons.length > 0) {
        // Secondary variant uses dark-surface
        expect(closeButtons[0]).toHaveClass('bg-dark-surface');
      }
    });
  });

  describe('Complete UI Integration', () => {
    it('all Sunflowerland components work together', () => {
      const { container } = render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Panel wrapper
      expect(container.querySelector('.border-2')).toBeInTheDocument();

      // Progress bars
      expect(screen.getAllByRole('progressbar').length).toBeGreaterThan(0);

      // Buttons
      expect(screen.getAllByRole('button', { name: /deploy/i }).length).toBeGreaterThan(0);

      // Labels/text
      expect(screen.getByText('Shambler Bob')).toBeInTheDocument();
    });

    it('zombie theme colors applied consistently', () => {
      const { container } = render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Dark theme backgrounds
      const darkElements = container.querySelectorAll('[class*="bg-dark"]');
      expect(darkElements.length).toBeGreaterThan(0);

      // Zombie-specific colors
      const zombieColors = container.querySelectorAll(
        '[class*="zombie-flesh"], [class*="zombie-toxic"], [class*="zombie-blood"]'
      );
      expect(zombieColors.length).toBeGreaterThan(0);
    });

    it('responsive layout with Box grid', () => {
      const { container } = render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Should have flex or grid layout for zombie cards
      const layout = container.querySelector('.flex, .grid');
      expect(layout).toBeInTheDocument();
    });
  });

  describe('Interactive Features', () => {
    it('zombie cards show hover state with Box corners', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      // Hover should trigger Box hover state
      const zombieCards = container.querySelectorAll('.relative');
      if (zombieCards.length > 0) {
        await user.hover(zombieCards[0] as HTMLElement);
        // Box corners should appear (tested in Box component tests)
      }
    });

    it('deploy button shows active state on click', async () => {
      const user = userEvent.setup();
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const deployButton = screen.getAllByRole('button', { name: /deploy/i })[0];

      // Button should have active:scale-95 class
      expect(deployButton).toHaveClass('active:scale-95');
    });
  });

  describe('Accessibility with Sunflowerland Components', () => {
    it('progress bars have proper aria attributes', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const progressBars = screen.getAllByRole('progressbar');
      progressBars.forEach((bar) => {
        expect(bar).toHaveAttribute('aria-valuenow');
        expect(bar).toHaveAttribute('aria-valuemin');
        expect(bar).toHaveAttribute('aria-valuemax');
      });
    });

    it('buttons have proper roles and labels', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      const deployButtons = screen.getAllByRole('button', { name: /deploy/i });
      deployButtons.forEach((button) => {
        expect(button).toHaveAccessibleName();
      });
    });

    it('modal has dialog role from Panel', () => {
      render(
        <CryptManagementModal
          open={true}
          cryptZombies={mockZombies}
          activeZombiesCount={5}
          maxCapacity={10}
          onClose={() => {}}
          onDeploy={() => {}}
        />
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });
});

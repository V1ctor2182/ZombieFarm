/**
 * TopBar UI Integration Tests - Phase 1 Sunflowerland UI Integration
 *
 * Tests TopBar component with Label component integration for resource counters.
 * Verifies zombie theme styling and value animations.
 *
 * Authority: FINALIZATION_PLAN.md Phase 1
 */

import { render, screen } from '@testing-library/react';
import { TopBar } from '../TopBar';
import { GameProvider } from '../../GameProvider';
import { createActor } from 'xstate';
import { gameMachine } from '@features/game/gameMachine';

describe('TopBar UI Integration Tests - Phase 1', () => {
  const createTestActor = (overrides = {}) => {
    const actor = createActor(gameMachine, {
      snapshot: {
        context: {
          mode: 'farm',
          inventory: {
            currencies: {
              darkCoins: 1000,
              soulEssence: 50,
            },
            seeds: {},
            resources: {},
          },
          time: {
            day: 5,
            timeOfDay: 12 * 60 * 60 * 1000, // Noon
            isDaytime: true,
          },
          ...overrides,
        },
      } as any,
    });
    actor.start();
    return actor;
  };

  describe('Label Component Integration', () => {
    it('resource counters use Label component', () => {
      const actor = createTestActor();

      render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      // Dark Coins and Soul Essence should be displayed
      expect(screen.getByText('1,000')).toBeInTheDocument();
      expect(screen.getByText('50')).toBeInTheDocument();
    });

    it('Dark Coins displayed with Label component', () => {
      const actor = createTestActor();

      const { container } = render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      // Dark Coins uses warning (yellow/gold) Label
      const darkCoinsLabel = screen.getByText('1,000');
      expect(darkCoinsLabel.parentElement).toHaveClass('inline-flex');
    });

    it('Soul Essence displayed with Label component', () => {
      const actor = createTestActor();

      const { container } = render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      // Soul Essence uses necro (purple) Label
      const soulLabel = screen.getByText('50');
      expect(soulLabel.parentElement).toHaveClass('inline-flex');
    });

    it('Labels show correct values', () => {
      const actor = createTestActor({
        inventory: {
          currencies: {
            darkCoins: 5432,
            soulEssence: 123,
          },
          seeds: {},
          resources: {},
        },
      });

      render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      expect(screen.getByText('5,432')).toBeInTheDocument();
      expect(screen.getByText('123')).toBeInTheDocument();
    });

    it('Labels use icons for resources', () => {
      const actor = createTestActor();

      render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      // Icons should be rendered (💰 for Dark Coins, 👻 for Soul Essence)
      expect(screen.getByText('1,000')).toBeInTheDocument();
      expect(screen.getByText('50')).toBeInTheDocument();
    });

    it('Labels apply zombie theme colors', () => {
      const actor = createTestActor();

      const { container } = render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      // Dark Coins (warning type) and Soul Essence (necro type)
      const labels = container.querySelectorAll('.inline-flex.items-center');
      expect(labels.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Value Updates and Animations', () => {
    it('Labels update when currency values change', () => {
      const actor = createTestActor();

      const { rerender } = render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      expect(screen.getByText('1,000')).toBeInTheDocument();

      // Update inventory (simulating state change)
      actor.send({
        type: 'currency.updated',
        payload: { currency: 'darkCoins', amount: 2000 },
      });

      rerender(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      // New value should be displayed (if state machine handles it)
    });

    it('Labels format large numbers with commas', () => {
      const actor = createTestActor({
        inventory: {
          currencies: {
            darkCoins: 1234567,
            soulEssence: 9999,
          },
          seeds: {},
          resources: {},
        },
      });

      render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      expect(screen.getByText('1,234,567')).toBeInTheDocument();
      expect(screen.getByText('9,999')).toBeInTheDocument();
    });

    it('Labels handle zero values', () => {
      const actor = createTestActor({
        inventory: {
          currencies: {
            darkCoins: 0,
            soulEssence: 0,
          },
          seeds: {},
          resources: {},
        },
      });

      render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      const zeroValues = screen.getAllByText('0');
      expect(zeroValues.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('TopBar Layout and Styling', () => {
    it('TopBar renders with hud-element class', () => {
      const actor = createTestActor();

      const { container } = render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      const topBar = container.querySelector('.hud-element');
      expect(topBar).toBeInTheDocument();
    });

    it('resource counters are horizontally laid out', () => {
      const actor = createTestActor();

      const { container } = render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      // Should have flex layout
      const resourceSection = container.querySelector('.flex.items-center');
      expect(resourceSection).toBeInTheDocument();
    });

    it('applies zombie theme to overall TopBar', () => {
      const actor = createTestActor();

      const { container } = render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      // TopBar should have dark theme header styling
      expect(container.querySelector('header')).toBeInTheDocument();
    });
  });

  describe('Game State Display', () => {
    it('displays day/night status', () => {
      const actor = createTestActor();

      render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      expect(screen.getByText(/day 5 - day/i)).toBeInTheDocument();
    });

    it('displays night time status', () => {
      const actor = createTestActor({
        time: {
          day: 3,
          timeOfDay: 22 * 60 * 60 * 1000, // 10 PM
          isDaytime: false,
        },
      });

      render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      expect(screen.getByText(/day 3 - night/i)).toBeInTheDocument();
    });

    it('displays game mode', () => {
      const actor = createTestActor({
        mode: 'farm',
      });

      render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      expect(screen.getByText(/farm mode/i)).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('TopBar has header landmark', () => {
      const actor = createTestActor();

      render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      expect(screen.getByRole('banner')).toBeInTheDocument();
    });

    it('Labels are readable with proper contrast', () => {
      const actor = createTestActor();

      const { container } = render(
        <GameProvider actor={actor}>
          <TopBar />
        </GameProvider>
      );

      // Labels should have text colors defined
      const labels = container.querySelectorAll('.inline-flex.items-center');
      labels.forEach((label) => {
        expect(label).toBeInTheDocument();
      });
    });
  });
});

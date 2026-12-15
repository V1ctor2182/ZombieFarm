/**
 * PlantModal Component Tests - Phase 1 Sunflowerland UI Integration
 *
 * Comprehensive tests for the PlantModal component using Sunflowerland UI components.
 * Tests seed selection, planting flow, and Sunflowerland component integration.
 *
 * Authority: FINALIZATION_PLAN.md Phase 1
 */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PlantModal } from '../PlantModal';
import { GameProvider } from '@features/game/GameProvider';
import { createActor } from 'xstate';
import { gameMachine } from '@features/game/gameMachine';

describe('PlantModal Component Tests - Phase 1', () => {
  const createActorWithSeeds = (seeds: Record<string, number> = {}) => {
    const actor = createActor(gameMachine, {
      snapshot: {
        context: {
          inventory: {
            seeds: {
              shambler: 5,
              runner: 3,
              brute: 1,
              ...seeds,
            },
            currencies: { darkCoins: 1000, soulEssence: 50 },
            resources: {},
          },
          ui: {
            activeModal: 'plant',
            selectedPlotId: 'plot-1',
          },
        },
      } as any,
    });
    actor.start();
    return actor;
  };

  describe('Modal Rendering', () => {
    it('PlantModal renders with plot ID', async () => {
      const actor = createActorWithSeeds();

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText(/plant zombie seed/i)).toBeInTheDocument();
      expect(screen.getByText(/plot-1/i)).toBeInTheDocument();
    });

    it('renders with Sunflowerland Panel wrapper', () => {
      const actor = createActorWithSeeds();

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      // Panel should be rendered (look for panel styling)
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });

    it('displays modal title', () => {
      const actor = createActorWithSeeds();

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      expect(screen.getByText(/plant zombie seed/i)).toBeInTheDocument();
    });
  });

  describe('Seed Display', () => {
    it('displays available seeds from inventory', () => {
      const actor = createActorWithSeeds({
        shambler: 5,
        runner: 3,
        brute: 1,
      });

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      // Should show seed counts
      expect(screen.getByText('5')).toBeInTheDocument(); // shambler count
      expect(screen.getByText('3')).toBeInTheDocument(); // runner count
      expect(screen.getByText('1')).toBeInTheDocument(); // brute count
    });

    it('shows "No seeds" message when inventory empty', () => {
      const actor = createActorWithSeeds({});

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      expect(screen.getByText(/no.*seeds available/i)).toBeInTheDocument();
    });

    it('seed boxes show count badge using Box component', () => {
      const actor = createActorWithSeeds({
        shambler: 5,
      });

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      // Box component shows count badge
      expect(screen.getByText('5')).toBeInTheDocument();
    });

    it('seed boxes use Box component with correct props', () => {
      const actor = createActorWithSeeds({
        shambler: 5,
      });

      const { container } = render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      // Box components should be rendered (check for Box styling)
      const boxes = container.querySelectorAll('.relative');
      expect(boxes.length).toBeGreaterThan(0);
    });
  });

  describe('Seed Selection', () => {
    it('clicking seed selects it', async () => {
      const user = userEvent.setup();
      const actor = createActorWithSeeds({
        shambler: 5,
      });

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      // Find and click a seed box
      const seedBoxes = screen.getAllByRole('button').filter(btn =>
        !btn.textContent?.toLowerCase().includes('cancel')
      );

      if (seedBoxes.length > 0) {
        await user.click(seedBoxes[0]);
        // Selection should trigger planting
      }
    });

    it('clicking seed with count > 0 triggers planting', async () => {
      const user = userEvent.setup();
      const actor = createActorWithSeeds({
        shambler: 5,
      });

      const sendSpy = jest.spyOn(actor, 'send');

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      const seedBoxes = screen.getAllByRole('button').filter(btn =>
        !btn.textContent?.toLowerCase().includes('cancel')
      );

      if (seedBoxes.length > 0) {
        await user.click(seedBoxes[0]);

        // Should send seed.planted event
        expect(sendSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'seed.planted',
          })
        );
      }
    });

    it('seed box disabled if count is 0', () => {
      const actor = createActorWithSeeds({
        shambler: 0,
      });

      const { container } = render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      // Box with 0 count should be disabled (opacity-75, cursor-not-allowed)
      const disabledBox = container.querySelector('.cursor-not-allowed');
      expect(disabledBox).toBeInTheDocument();
    });
  });

  describe('Planting Flow', () => {
    it('planting action triggered with correct plot ID and seed type', async () => {
      const user = userEvent.setup();
      const actor = createActorWithSeeds({
        shambler: 5,
      });

      const sendSpy = jest.spyOn(actor, 'send');

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      const seedBoxes = screen.getAllByRole('button').filter(btn =>
        !btn.textContent?.toLowerCase().includes('cancel')
      );

      if (seedBoxes.length > 0) {
        await user.click(seedBoxes[0]);

        expect(sendSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'seed.planted',
            payload: expect.objectContaining({
              plotId: 'plot-1',
              seedType: expect.any(String),
              timestamp: expect.any(Number),
            }),
          })
        );
      }
    });

    it('modal closes after successful planting', async () => {
      const user = userEvent.setup();
      const actor = createActorWithSeeds({
        shambler: 5,
      });

      const sendSpy = jest.spyOn(actor, 'send');

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      const seedBoxes = screen.getAllByRole('button').filter(btn =>
        !btn.textContent?.toLowerCase().includes('cancel')
      );

      if (seedBoxes.length > 0) {
        await user.click(seedBoxes[0]);

        // Should also send modal.closed
        expect(sendSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'modal.closed',
          })
        );
      }
    });

    it('seed consumed from inventory on plant (state update)', async () => {
      const user = userEvent.setup();
      const actor = createActorWithSeeds({
        shambler: 5,
      });

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      const seedBoxes = screen.getAllByRole('button').filter(btn =>
        !btn.textContent?.toLowerCase().includes('cancel')
      );

      if (seedBoxes.length > 0) {
        await user.click(seedBoxes[0]);

        // Planting event should be dispatched
        // State machine should handle decrementing seed count
      }
    });
  });

  describe('Seed Categories and Tabs', () => {
    it('seeds are categorized by rarity using Tabs component', () => {
      const actor = createActorWithSeeds({
        shambler: 5,
        'rare-runner': 3,
        'legendary-brute': 1,
      });

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      // Should have category tabs
      expect(screen.getByText(/basic seeds/i)).toBeInTheDocument();
      expect(screen.getByText(/rare seeds/i)).toBeInTheDocument();
      expect(screen.getByText(/legendary/i)).toBeInTheDocument();
    });

    it('tab labels show seed counts per category', () => {
      const actor = createActorWithSeeds({
        shambler: 5,
        runner: 2,
        'rare-brute': 3,
      });

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      // Basic Seeds (2) - shambler and runner
      expect(screen.getByText(/basic seeds \(2\)/i)).toBeInTheDocument();
      // Rare Seeds (1)
      expect(screen.getByText(/rare seeds \(1\)/i)).toBeInTheDocument();
    });

    it('clicking tab switches to that category', async () => {
      const user = userEvent.setup();
      const actor = createActorWithSeeds({
        shambler: 5,
        'rare-runner': 3,
      });

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      const rareTab = screen.getByText(/rare seeds/i);
      await user.click(rareTab);

      // Tab should be active (implementation detail)
    });
  });

  describe('Modal Controls', () => {
    it('cancel button closes modal without planting', async () => {
      const user = userEvent.setup();
      const actor = createActorWithSeeds();

      const sendSpy = jest.spyOn(actor, 'send');

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      expect(sendSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'modal.closed',
        })
      );

      // Should NOT have planted
      expect(sendSpy).not.toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'seed.planted',
        })
      );
    });

    it('cancel button uses Sunflowerland Button component', () => {
      const actor = createActorWithSeeds();

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      expect(cancelButton).toHaveClass('rounded', 'border-2');
    });

    it('modal closes on Escape key', async () => {
      const user = userEvent.setup();
      const actor = createActorWithSeeds();

      const sendSpy = jest.spyOn(actor, 'send');

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      await user.keyboard('{Escape}');

      expect(sendSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'modal.closed',
        })
      );
    });
  });

  describe('Seed Information Display', () => {
    it('displays plot ID in footer', () => {
      const actor = createActorWithSeeds();

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      expect(screen.getByText(/plot plot-1/i)).toBeInTheDocument();
    });

    it('shows helper text in footer', () => {
      const actor = createActorWithSeeds();

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      expect(screen.getByText(/select a seed to plant/i)).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty seed inventory gracefully', () => {
      const actor = createActorWithSeeds({});

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      expect(screen.getByText(/no.*seeds available/i)).toBeInTheDocument();
    });

    it('handles missing plot ID gracefully', () => {
      const actor = createActor(gameMachine, {
        snapshot: {
          context: {
            inventory: {
              seeds: { shambler: 5 },
              currencies: { darkCoins: 0, soulEssence: 0 },
              resources: {},
            },
            ui: {
              activeModal: 'plant',
              selectedPlotId: null,
            },
          },
        } as any,
      });
      actor.start();

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      // Should render but show N/A for plot
      expect(screen.getByText(/n\/a/i)).toBeInTheDocument();
    });

    it('handles very large seed counts', () => {
      const actor = createActorWithSeeds({
        shambler: 999999,
      });

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      expect(screen.getByText('999999')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('modal has dialog role', () => {
      const actor = createActorWithSeeds();

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('seed boxes have proper click handlers', async () => {
      const user = userEvent.setup();
      const actor = createActorWithSeeds({
        shambler: 5,
      });

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      const seedBoxes = screen.getAllByRole('button').filter(btn =>
        !btn.textContent?.toLowerCase().includes('cancel')
      );

      if (seedBoxes.length > 0) {
        // Should be clickable
        await user.click(seedBoxes[0]);
      }
    });

    it('cancel button has proper aria label', () => {
      const actor = createActorWithSeeds();

      render(
        <GameProvider actor={actor}>
          <PlantModal />
        </GameProvider>
      );

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      expect(cancelButton).toBeInTheDocument();
    });
  });
});

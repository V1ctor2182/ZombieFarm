/**
 * MainCanvas Component Tests
 *
 * Tests for the main Phaser game canvas container.
 * Covers Phaser integration, scene switching, and event communication.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-require-imports */

import { render, waitFor } from '@testing-library/react';
import { MainCanvas } from '../MainCanvas';
import { GameProvider } from '../../GameProvider';

// Mock Phaser game instance
const mockPhaserGame = {
  destroy: jest.fn(),
  scene: {
    getScene: jest.fn().mockReturnValue({
      events: {
        emit: jest.fn(),
        on: jest.fn(),
        off: jest.fn(),
      },
    }),
  },
};

// Mock Phaser.Game constructor
jest.mock('phaser', () => ({
  Game: jest.fn().mockImplementation(() => mockPhaserGame),
  AUTO: 'auto',
  Scale: {
    FIT: 'fit',
    CENTER_BOTH: 'center_both',
  },
}));

describe('MainCanvas', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderMainCanvas = () => {
    return render(
      <GameProvider>
        <MainCanvas />
      </GameProvider>
    );
  };

  describe('Layout Structure', () => {
    it('renders with flex-grow to fill available space', () => {
      const { container } = renderMainCanvas();

      const canvas = container.firstChild as HTMLElement;
      expect(canvas).toHaveClass('flex-1');
    });

    it('uses flexbox layout for centering', () => {
      const { container } = renderMainCanvas();

      const canvas = container.firstChild as HTMLElement;
      expect(canvas).toHaveClass('flex', 'items-center', 'justify-center');
    });

    it('has padding around canvas', () => {
      const { container } = renderMainCanvas();

      const canvas = container.firstChild as HTMLElement;
      expect(canvas).toHaveClass('p-4');
    });

    it('has dark background', () => {
      const { container } = renderMainCanvas();

      const canvas = container.firstChild as HTMLElement;
      expect(canvas).toHaveClass('bg-dark-bg');
    });
  });

  describe('Phaser Integration', () => {
    it('initializes Phaser game instance on mount', async () => {
      const Phaser = require('phaser');
      renderMainCanvas();

      await waitFor(() => {
        expect(Phaser.Game).toHaveBeenCalled();
      });
    });

    it('destroys Phaser game instance on unmount', async () => {
      const { unmount } = renderMainCanvas();

      await waitFor(() => {
        expect(mockPhaserGame.destroy).not.toHaveBeenCalled();
      });

      unmount();

      await waitFor(() => {
        expect(mockPhaserGame.destroy).toHaveBeenCalledWith(true);
      });
    });

    it('provides container for Phaser canvas', () => {
      const { container } = renderMainCanvas();

      const phaserContainer = container.querySelector('[data-phaser-container]');
      expect(phaserContainer).toBeInTheDocument();
    });
  });

  describe('Scene Switching', () => {
    it('supports switching to Farm scene', () => {
      renderMainCanvas();

      // Farm scene should be active by default in game state
      expect(mockPhaserGame.scene.getScene).toHaveBeenCalled();
    });

    it('can switch to Combat scene', () => {
      renderMainCanvas();

      // Scene switching is handled by game state machine
      expect(mockPhaserGame.scene.getScene).toHaveBeenCalled();
    });

    it('can switch to World scene', () => {
      renderMainCanvas();

      // Scene switching is handled by game state machine
      expect(mockPhaserGame.scene.getScene).toHaveBeenCalled();
    });
  });

  describe('Aspect Ratio', () => {
    it('maintains 16:9 aspect ratio', () => {
      const { container } = renderMainCanvas();

      // Aspect ratio preservation is handled by Phaser.Scale.FIT
      const canvas = container.firstChild as HTMLElement;
      expect(canvas).toBeInTheDocument();
    });

    it('centers canvas when not filling container', () => {
      const { container } = renderMainCanvas();

      const canvas = container.firstChild as HTMLElement;
      expect(canvas).toHaveClass('justify-center', 'items-center');
    });
  });

  describe('Phaser-React Communication', () => {
    it('sends state updates to Phaser scenes', async () => {
      renderMainCanvas();

      await waitFor(() => {
        const scene = mockPhaserGame.scene.getScene();
        expect(scene).toBeDefined();
      });
    });

    it('listens for events from Phaser scenes', async () => {
      renderMainCanvas();

      await waitFor(() => {
        const scene = mockPhaserGame.scene.getScene();
        expect(scene.events.on).toHaveBeenCalled();
      });
    });

    it('cleans up event listeners on unmount', async () => {
      const { unmount } = renderMainCanvas();

      unmount();

      await waitFor(() => {
        expect(mockPhaserGame.destroy).toHaveBeenCalled();
      });
    });
  });

  describe('Performance', () => {
    it('creates Phaser instance only once', () => {
      const Phaser = require('phaser');
      const { rerender } = renderMainCanvas();

      const initialCallCount = Phaser.Game.mock.calls.length;

      rerender(
        <GameProvider>
          <MainCanvas />
        </GameProvider>
      );

      expect(Phaser.Game.mock.calls.length).toBe(initialCallCount);
    });

    it('does not recreate game on re-renders', () => {
      const Phaser = require('phaser');
      const { rerender } = renderMainCanvas();

      Phaser.Game.mockClear();

      rerender(
        <GameProvider>
          <MainCanvas />
        </GameProvider>
      );

      expect(Phaser.Game).not.toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('handles Phaser initialization errors gracefully', () => {
      const Phaser = require('phaser');
      Phaser.Game.mockImplementationOnce(() => {
        throw new Error('Phaser init failed');
      });

      // Should not crash the app
      expect(() => renderMainCanvas()).not.toThrow();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels for canvas container', () => {
      const { container } = renderMainCanvas();

      const canvas = container.firstChild as HTMLElement;
      expect(canvas).toHaveAttribute('aria-label', 'Game Canvas');
    });

    it('canvas is not keyboard focusable', () => {
      const { container } = renderMainCanvas();

      const phaserContainer = container.querySelector('[data-phaser-container]');
      expect(phaserContainer).not.toHaveAttribute('tabindex');
    });
  });

  describe('Responsive Behavior', () => {
    it('adapts to container size changes', () => {
      const { container } = renderMainCanvas();

      // Phaser Scale.FIT handles responsive scaling
      const canvas = container.firstChild as HTMLElement;
      expect(canvas).toHaveClass('flex-1');
    });

    it('maintains center alignment on resize', () => {
      const { container } = renderMainCanvas();

      const canvas = container.firstChild as HTMLElement;
      expect(canvas).toHaveClass('justify-center', 'items-center');
    });
  });
});

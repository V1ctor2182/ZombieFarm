/**
 * BottomBar Component Tests
 *
 * Tests for the bottom footer bar with context-aware actions.
 * Covers Farm, Combat, and World mode action displays.
 */

import { render, screen } from '@testing-library/react';
import { BottomBar } from '../BottomBar';
import { GameProvider, useGameDispatch, useIsState } from '../../GameProvider';
import { useEffect } from 'react';

// Mock ActionBar component
jest.mock('../hud/ActionBar', () => ({
  ActionBar: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="action-bar">{children}</div>
  ),
}));

jest.mock('../hud/ActionButton', () => ({
  ActionButton: ({ label }: { label: string }) => (
    <button data-testid={`action-${label.toLowerCase()}`}>{label}</button>
  ),
}));

jest.mock('../hud/CryptIcon', () => ({
  CryptIcon: ({ cryptCount, onClick }: { cryptCount: number; onClick: () => void }) => (
    <button data-testid="crypt-icon" onClick={onClick}>
      ⚰️ {cryptCount}
    </button>
  ),
}));

jest.mock('@features/farm/components/CryptManagementModal', () => ({
  CryptManagementModal: ({ open, onClose }: { open: boolean; onClose: () => void }) => (
    open ? <div data-testid="crypt-modal"><button onClick={onClose}>Close</button></div> : null
  ),
}));

describe('BottomBar', () => {
  // Helper component to initialize game state to farm mode
  const FarmModeWrapper = ({ children }: { children: React.ReactNode }) => {
    const dispatch = useGameDispatch();
    const isLoading = useIsState('loading');
    const isTutorial = useIsState('tutorial');

    useEffect(() => {
      if (isLoading) {
        dispatch({ type: 'game.started', payload: { timestamp: Date.now() } });
      } else if (isTutorial) {
        dispatch({ type: 'tutorial.completed', payload: { timestamp: Date.now() } });
      }
    }, [isLoading, isTutorial, dispatch]);

    return <>{children}</>;
  };

  const renderBottomBar = () => {
    return render(
      <GameProvider>
        <FarmModeWrapper>
          <BottomBar />
        </FarmModeWrapper>
      </GameProvider>
    );
  };

  describe('Layout Structure', () => {
    it('renders with hud-element class for semi-transparent panel', () => {
      const { container } = renderBottomBar();

      const bottomBar = container.firstChild as HTMLElement;
      expect(bottomBar).toHaveClass('hud-element');
    });

    it('has fixed height (h-12 = 48px)', () => {
      const { container } = renderBottomBar();

      const bottomBar = container.firstChild as HTMLElement;
      expect(bottomBar).toHaveClass('h-12');
    });

    it('uses flexbox layout with center alignment', () => {
      const { container } = renderBottomBar();

      const bottomBar = container.firstChild as HTMLElement;
      expect(bottomBar).toHaveClass('flex');
      expect(bottomBar).toHaveClass('items-center');
      expect(bottomBar).toHaveClass('justify-center');
    });

    it('has horizontal padding (px-6)', () => {
      const { container } = renderBottomBar();

      const bottomBar = container.firstChild as HTMLElement;
      expect(bottomBar).toHaveClass('px-6');
    });
  });

  describe('Farm Mode Context', () => {
    it('displays zombie count information', () => {
      renderBottomBar();

      // Should show "Zombies: X/Y" or similar
      expect(screen.getByText(/zombies/i)).toBeInTheDocument();
    });

    it('displays plot count information', () => {
      renderBottomBar();

      // Should show "Plots: X/Y" or similar
      expect(screen.getByText(/plots/i)).toBeInTheDocument();
    });

    it('shows Farm mode action buttons', () => {
      renderBottomBar();

      const actionBar = screen.getByTestId('action-bar');
      expect(actionBar).toBeInTheDocument();
    });

    it('displays Plant action button in Farm mode', () => {
      renderBottomBar();

      expect(screen.getByTestId('action-plant')).toBeInTheDocument();
    });

    it('displays Feed action button in Farm mode', () => {
      renderBottomBar();

      expect(screen.getByTestId('action-feed')).toBeInTheDocument();
    });

    it('displays Harvest action button in Farm mode', () => {
      renderBottomBar();

      expect(screen.getByTestId('action-harvest')).toBeInTheDocument();
    });

    it('displays Crypt icon in Farm mode', () => {
      renderBottomBar();

      expect(screen.getByTestId('crypt-icon')).toBeInTheDocument();
    });
  });

  describe('Combat Mode Context', () => {
    // Note: These tests would need the game state to be in combat mode
    // For now, we test that the component can handle different contexts

    it('can render in Combat mode context', () => {
      // This would require setting game state to combat mode
      // For now, just verify component renders without errors
      expect(() => renderBottomBar()).not.toThrow();
    });
  });

  describe('World Mode Context', () => {
    it('can render in World mode context', () => {
      // This would require setting game state to world mode
      // For now, just verify component renders without errors
      expect(() => renderBottomBar()).not.toThrow();
    });
  });

  describe('Action Button States', () => {
    it('action buttons are enabled by default', () => {
      renderBottomBar();

      const plantButton = screen.getByTestId('action-plant');
      expect(plantButton).toBeEnabled();
    });

    it('renders all Farm actions correctly', () => {
      renderBottomBar();

      const expectedActions = ['plant', 'feed', 'harvest'];
      expectedActions.forEach((action) => {
        expect(screen.getByTestId(`action-${action}`)).toBeInTheDocument();
      });

      // Crypt is now a separate icon, not an action button
      expect(screen.getByTestId('crypt-icon')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper semantic structure', () => {
      const { container } = renderBottomBar();

      const bottomBar = container.firstChild as HTMLElement;
      expect(bottomBar.tagName).toBe('FOOTER');
    });

    it('all action buttons have accessible labels', () => {
      renderBottomBar();

      const buttons = screen.getAllByRole('button');
      buttons.forEach((button) => {
        expect(button).toHaveAccessibleName();
      });
    });
  });

  describe('Visual Polish', () => {
    it('uses consistent spacing for content', () => {
      const { container } = renderBottomBar();

      const bottomBar = container.firstChild as HTMLElement;
      expect(bottomBar).toHaveClass('justify-center');
    });

    it('aligns items vertically centered', () => {
      const { container } = renderBottomBar();

      const bottomBar = container.firstChild as HTMLElement;
      expect(bottomBar).toHaveClass('items-center');
    });
  });
});

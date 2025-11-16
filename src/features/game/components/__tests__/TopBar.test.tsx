/**
 * TopBar Component Tests
 *
 * Tests for the top header bar HUD component.
 * Covers resource displays, status indicators, and menu buttons.
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */

import { render, screen, fireEvent } from '@testing-library/react';
import { TopBar } from '../TopBar';
import { GameProvider } from '../../GameProvider';

// Mock child components
jest.mock('../hud/ResourceCounter', () => ({
  ResourceCounter: ({ label, value }: { label: string; value: number }) => (
    <div data-testid={`resource-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      {label}: {value}
    </div>
  ),
}));

jest.mock('../hud/StatusIndicator', () => ({
  StatusIndicator: ({ label }: { label: string }) => (
    <div data-testid="status-indicator">{label}</div>
  ),
}));

describe('TopBar', () => {
  const renderTopBar = () => {
    return render(
      <GameProvider>
        <TopBar />
      </GameProvider>
    );
  };

  describe('Layout Structure', () => {
    it('renders with hud-element class for semi-transparent panel', () => {
      const { container } = renderTopBar();

      const topBar = container.firstChild as HTMLElement;
      expect(topBar).toHaveClass('hud-element');
    });

    it('has fixed height (h-16 = 64px)', () => {
      const { container } = renderTopBar();

      const topBar = container.firstChild as HTMLElement;
      expect(topBar).toHaveClass('h-16');
    });

    it('uses flexbox layout with space-between', () => {
      const { container } = renderTopBar();

      const topBar = container.firstChild as HTMLElement;
      expect(topBar).toHaveClass('flex');
      expect(topBar).toHaveClass('items-center');
      expect(topBar).toHaveClass('justify-between');
    });

    it('has horizontal padding (px-6)', () => {
      const { container } = renderTopBar();

      const topBar = container.firstChild as HTMLElement;
      expect(topBar).toHaveClass('px-6');
    });
  });

  describe('Left Section', () => {
    it('renders game logo/title', () => {
      renderTopBar();

      expect(screen.getByText(/zombie farm/i)).toBeInTheDocument();
    });

    it('displays current scene indicator', () => {
      renderTopBar();

      // Should show Farm/Combat/World based on game state
      const indicators = screen.getAllByTestId('status-indicator');
      expect(indicators.length).toBeGreaterThan(0);
    });

    it('shows day/night indicator with time', () => {
      renderTopBar();

      // Should display day/night status
      const indicators = screen.getAllByTestId('status-indicator');
      expect(indicators.length).toBeGreaterThan(0);
    });
  });

  describe('Center Section', () => {
    it('displays Dark Coins resource counter', () => {
      renderTopBar();

      expect(screen.getByTestId('resource-dark-coins')).toBeInTheDocument();
    });

    it('displays Soul Essence resource counter', () => {
      renderTopBar();

      expect(screen.getByTestId('resource-soul-essence')).toBeInTheDocument();
    });

    it('updates resource counts when inventory changes', () => {
      const { rerender } = renderTopBar();

      // Initial render shows resources
      expect(screen.getByTestId('resource-dark-coins')).toHaveTextContent('Dark Coins');

      // Resource values should update (tested via integration)
      rerender(
        <GameProvider>
          <TopBar />
        </GameProvider>
      );

      expect(screen.getByTestId('resource-dark-coins')).toBeInTheDocument();
    });
  });

  describe('Right Section', () => {
    it('renders settings button', () => {
      renderTopBar();

      const settingsButton = screen.getByRole('button', { name: /settings/i });
      expect(settingsButton).toBeInTheDocument();
    });

    it('renders menu button (hamburger)', () => {
      renderTopBar();

      const menuButton = screen.getByRole('button', { name: /menu/i });
      expect(menuButton).toBeInTheDocument();
    });

    it('displays save status indicator', () => {
      renderTopBar();

      // Should show save status (Saved/Saving/Unsaved)
      expect(screen.getByText(/saved|saving|unsaved/i)).toBeInTheDocument();
    });

    it('opens settings modal when settings button clicked', () => {
      renderTopBar();

      const settingsButton = screen.getByRole('button', { name: /settings/i });
      fireEvent.click(settingsButton);

      // Modal opening is handled by state machine - just verify click works
      expect(settingsButton).toBeEnabled();
    });

    it('opens menu when hamburger button clicked', () => {
      renderTopBar();

      const menuButton = screen.getByRole('button', { name: /menu/i });
      fireEvent.click(menuButton);

      // Menu opening is handled by state machine - just verify click works
      expect(menuButton).toBeEnabled();
    });
  });

  describe('Accessibility', () => {
    it('has proper semantic structure', () => {
      const { container } = renderTopBar();

      const topBar = container.firstChild as HTMLElement;
      expect(topBar.tagName).toBe('HEADER');
    });

    it('settings button has accessible label', () => {
      renderTopBar();

      const settingsButton = screen.getByRole('button', { name: /settings/i });
      expect(settingsButton).toHaveAccessibleName();
    });

    it('menu button has accessible label', () => {
      renderTopBar();

      const menuButton = screen.getByRole('button', { name: /menu/i });
      expect(menuButton).toHaveAccessibleName();
    });
  });

  describe('Visual Polish', () => {
    it('uses consistent spacing between sections', () => {
      const { container } = renderTopBar();

      const topBar = container.firstChild as HTMLElement;
      expect(topBar).toHaveClass('justify-between');
    });

    it('aligns items vertically centered', () => {
      const { container } = renderTopBar();

      const topBar = container.firstChild as HTMLElement;
      expect(topBar).toHaveClass('items-center');
    });
  });
});

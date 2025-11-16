/**
 * GameContainer Component Tests
 *
 * Tests for the main game container component that structures the entire game UI.
 * Covers layout structure, responsive behavior, and portal rendering.
 */

import { render, screen } from '@testing-library/react';
import { GameContainer } from '../GameContainer';
import { GameProvider } from '../../GameProvider';

// Mock child components to isolate GameContainer tests
jest.mock('../TopBar', () => ({
  TopBar: () => <div data-testid="top-bar">TopBar</div>,
}));

jest.mock('../MainCanvas', () => ({
  MainCanvas: () => <div data-testid="main-canvas">MainCanvas</div>,
}));

jest.mock('../BottomBar', () => ({
  BottomBar: () => <div data-testid="bottom-bar">BottomBar</div>,
}));

jest.mock('../ModalLayer', () => ({
  ModalLayer: () => <div data-testid="modal-layer">ModalLayer</div>,
}));

jest.mock('../NotificationStack', () => ({
  NotificationStack: () => <div data-testid="notification-stack">NotificationStack</div>,
}));

describe('GameContainer', () => {
  // Helper to render with GameProvider
  const renderGameContainer = () => {
    return render(
      <GameProvider>
        <GameContainer />
      </GameProvider>
    );
  };

  describe('Layout Structure', () => {
    it('renders with TopBar, MainCanvas, and BottomBar', () => {
      renderGameContainer();

      expect(screen.getByTestId('top-bar')).toBeInTheDocument();
      expect(screen.getByTestId('main-canvas')).toBeInTheDocument();
      expect(screen.getByTestId('bottom-bar')).toBeInTheDocument();
    });

    it('uses correct container classes (h-screen w-screen bg-dark-bg flex flex-col overflow-hidden)', () => {
      const { container } = renderGameContainer();

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass('h-screen');
      expect(mainContainer).toHaveClass('w-screen');
      expect(mainContainer).toHaveClass('bg-dark-bg');
      expect(mainContainer).toHaveClass('flex');
      expect(mainContainer).toHaveClass('flex-col');
      expect(mainContainer).toHaveClass('overflow-hidden');
    });

    it('renders TopBar before MainCanvas and BottomBar', () => {
      const { container } = renderGameContainer();

      const children = Array.from(container.firstChild?.childNodes || []);
      const topBarIndex = children.findIndex(
        (node) => (node as HTMLElement).getAttribute?.('data-testid') === 'top-bar'
      );
      const canvasIndex = children.findIndex(
        (node) => (node as HTMLElement).getAttribute?.('data-testid') === 'main-canvas'
      );
      const bottomBarIndex = children.findIndex(
        (node) => (node as HTMLElement).getAttribute?.('data-testid') === 'bottom-bar'
      );

      expect(topBarIndex).toBeLessThan(canvasIndex);
      expect(canvasIndex).toBeLessThan(bottomBarIndex);
    });
  });

  describe('Portal Rendering', () => {
    it('renders ModalLayer portal', () => {
      renderGameContainer();

      // ModalLayer should be rendered (portals render outside the container tree)
      expect(screen.getByTestId('modal-layer')).toBeInTheDocument();
    });

    it('renders NotificationStack portal', () => {
      renderGameContainer();

      // NotificationStack should be rendered (portals render outside the container tree)
      expect(screen.getByTestId('notification-stack')).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior', () => {
    it('container fills entire viewport', () => {
      const { container } = renderGameContainer();

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass('h-screen'); // 100vh
      expect(mainContainer).toHaveClass('w-screen'); // 100vw
    });

    it('uses flexbox layout for vertical stacking', () => {
      const { container } = renderGameContainer();

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass('flex');
      expect(mainContainer).toHaveClass('flex-col');
    });

    it('prevents overflow with overflow-hidden class', () => {
      const { container } = renderGameContainer();

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass('overflow-hidden');
    });
  });

  describe('Dark Theme', () => {
    it('applies bg-dark-bg background class', () => {
      const { container } = renderGameContainer();

      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass('bg-dark-bg');
    });
  });

  describe('Component Integration', () => {
    it('renders all child components without errors', () => {
      expect(() => renderGameContainer()).not.toThrow();
    });

    it('maintains component hierarchy', () => {
      const { container } = renderGameContainer();

      // Container should have exactly 5 direct children:
      // TopBar, MainCanvas, BottomBar, ModalLayer, NotificationStack
      // Note: ModalLayer and NotificationStack use portals (render content elsewhere),
      // but their component elements are still part of the DOM tree
      const directChildren = Array.from(container.firstChild?.childNodes || []).filter(
        (node) => node.nodeType === Node.ELEMENT_NODE
      );

      expect(directChildren.length).toBe(5);
    });
  });
});

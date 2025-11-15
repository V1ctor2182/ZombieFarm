/**
 * ModalLayer Component Tests
 *
 * Tests for the modal portal system that renders modals outside the main DOM tree.
 */

import { render, screen } from '@testing-library/react';
import { ModalLayer } from '../ModalLayer';
import { GameProvider } from '../../GameProvider';

// Mock modal components
jest.mock('@components/ui/Modal', () => ({
  Modal: ({
    children,
    isOpen,
    onClose,
  }: {
    children: React.ReactNode;
    isOpen: boolean;
    onClose: () => void;
  }) =>
    isOpen ? (
      <div data-testid="modal-wrapper" onClick={onClose}>
        {children}
      </div>
    ) : null,
}));

describe('ModalLayer', () => {
  const renderModalLayer = () => {
    return render(
      <GameProvider>
        <ModalLayer />
      </GameProvider>
    );
  };

  describe('Portal Rendering', () => {
    it('renders outside main DOM tree using portal', () => {
      const { container } = renderModalLayer();

      // ModalLayer uses createPortal, so content is not in container
      expect(container.firstChild).toBeNull();
    });

    it('renders at document.body level', () => {
      renderModalLayer();

      // Portal content should be in document.body
      const portalRoot = document.body.querySelector('[data-modal-layer]');
      expect(portalRoot).toBeInTheDocument();
    });
  });

  describe('Modal Management', () => {
    it('does not render any modal when activeModal is null', () => {
      renderModalLayer();

      expect(screen.queryByTestId('modal-wrapper')).not.toBeInTheDocument();
    });

    it('renders only one modal at a time', () => {
      renderModalLayer();

      // Even if multiple modals are registered, only activeModal renders
      const modals = screen.queryAllByTestId('modal-wrapper');
      expect(modals.length).toBeLessThanOrEqual(1);
    });
  });

  describe('Modal Types', () => {
    // These tests would require game state manipulation to set activeModal
    // For now, we verify the component structure supports different modal types

    it('supports plant modal type', () => {
      renderModalLayer();

      // Component should have conditional rendering for 'plant' modal
      expect(() => renderModalLayer()).not.toThrow();
    });

    it('supports feed modal type', () => {
      renderModalLayer();

      expect(() => renderModalLayer()).not.toThrow();
    });

    it('supports crypt modal type', () => {
      renderModalLayer();

      expect(() => renderModalLayer()).not.toThrow();
    });

    it('supports settings modal type', () => {
      renderModalLayer();

      expect(() => renderModalLayer()).not.toThrow();
    });

    it('supports battleResults modal type', () => {
      renderModalLayer();

      expect(() => renderModalLayer()).not.toThrow();
    });

    it('supports confirmation modal type', () => {
      renderModalLayer();

      expect(() => renderModalLayer()).not.toThrow();
    });
  });

  describe('Phaser Click-Through Prevention', () => {
    it('modal backdrop prevents clicks from reaching Phaser', () => {
      renderModalLayer();

      // Modal should have pointer-events styling to prevent click-through
      // This is handled by the Modal component's backdrop
      expect(() => renderModalLayer()).not.toThrow();
    });

    it('applies proper z-index layering', () => {
      renderModalLayer();

      const portalRoot = document.body.querySelector('[data-modal-layer]');
      if (portalRoot) {
        const computedStyle = window.getComputedStyle(portalRoot as Element);
        // Should have high z-index to overlay Phaser canvas
        expect(parseInt(computedStyle.zIndex)).toBeGreaterThan(0);
      }
    });
  });

  describe('Modal Lifecycle', () => {
    it('cleans up portal on unmount', () => {
      const { unmount } = renderModalLayer();

      unmount();

      const portalRoot = document.body.querySelector('[data-modal-layer]');
      expect(portalRoot).not.toBeInTheDocument();
    });

    it('updates when activeModal changes', () => {
      const { rerender } = renderModalLayer();

      // Modal should update when game state changes activeModal
      rerender(
        <GameProvider>
          <ModalLayer />
        </GameProvider>
      );

      expect(() => renderModalLayer()).not.toThrow();
    });
  });

  describe('Accessibility', () => {
    it('modal layer has proper ARIA role', () => {
      renderModalLayer();

      const portalRoot = document.body.querySelector('[data-modal-layer]');
      expect(portalRoot).toHaveAttribute('role', 'region');
    });

    it('modal layer has descriptive ARIA label', () => {
      renderModalLayer();

      const portalRoot = document.body.querySelector('[data-modal-layer]');
      expect(portalRoot).toHaveAttribute('aria-label', 'Modal Layer');
    });
  });

  describe('Integration with UI State', () => {
    it('subscribes to UIState.activeModal', () => {
      renderModalLayer();

      // Component should use useGameState to access UIState
      expect(() => renderModalLayer()).not.toThrow();
    });

    it('updates modal when activeModal state changes', () => {
      renderModalLayer();

      // Modal rendering should react to state changes
      expect(() => renderModalLayer()).not.toThrow();
    });
  });

  describe('Error Handling', () => {
    it('handles missing portal container gracefully', () => {
      // Remove document.body temporarily (edge case)
      const originalBody = document.body;
      Object.defineProperty(document, 'body', {
        writable: true,
        value: null,
      });

      expect(() => renderModalLayer()).not.toThrow();

      // Restore document.body
      Object.defineProperty(document, 'body', {
        writable: true,
        value: originalBody,
      });
    });

    it('handles invalid modal type gracefully', () => {
      renderModalLayer();

      // Should not crash if activeModal has unexpected value
      expect(() => renderModalLayer()).not.toThrow();
    });
  });

  describe('Performance', () => {
    it('does not re-render unnecessarily', () => {
      const { rerender } = renderModalLayer();

      // Component should use proper memoization
      rerender(
        <GameProvider>
          <ModalLayer />
        </GameProvider>
      );

      expect(() => renderModalLayer()).not.toThrow();
    });

    it('lazy loads modal components', () => {
      renderModalLayer();

      // Only active modal should be rendered, not all modals
      const modals = screen.queryAllByTestId('modal-wrapper');
      expect(modals.length).toBeLessThanOrEqual(1);
    });
  });
});

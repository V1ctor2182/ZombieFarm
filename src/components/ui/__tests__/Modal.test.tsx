/**
 * Modal Component Tests
 */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from '../Modal';

describe('Modal', () => {
  describe('Rendering', () => {
    it('renders when open is true', () => {
      render(
        <Modal open onClose={() => {}}>
          <div>Modal content</div>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Modal content')).toBeInTheDocument();
    });

    it('does not render when open is false', () => {
      render(
        <Modal open={false} onClose={() => {}}>
          <div>Modal content</div>
        </Modal>
      );
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders with title', () => {
      render(
        <Modal open onClose={() => {}} title="Test Modal">
          <div>Content</div>
        </Modal>
      );
      expect(screen.getByText('Test Modal')).toBeInTheDocument();
    });

    it('renders backdrop', () => {
      render(
        <Modal open onClose={() => {}}>
          <div>Content</div>
        </Modal>
      );
      expect(screen.getByTestId('modal-backdrop')).toBeInTheDocument();
    });
  });

  describe('Closing Behavior', () => {
    it('calls onClose when close button is clicked', async () => {
      const user = userEvent.setup();
      const handleClose = jest.fn();
      render(
        <Modal open onClose={handleClose}>
          <div>Content</div>
        </Modal>
      );
      await user.click(screen.getByRole('button', { name: /close/i }));
      expect(handleClose).toHaveBeenCalled();
    });

    it('calls onClose when backdrop is clicked', async () => {
      const user = userEvent.setup();
      const handleClose = jest.fn();
      render(
        <Modal open onClose={handleClose}>
          <div>Content</div>
        </Modal>
      );
      await user.click(screen.getByTestId('modal-backdrop'));
      expect(handleClose).toHaveBeenCalled();
    });

    it('does not close when modal content is clicked', async () => {
      const user = userEvent.setup();
      const handleClose = jest.fn();
      render(
        <Modal open onClose={handleClose}>
          <div>Content</div>
        </Modal>
      );
      await user.click(screen.getByText('Content'));
      expect(handleClose).not.toHaveBeenCalled();
    });

    it('calls onClose when Escape key is pressed', async () => {
      const user = userEvent.setup();
      const handleClose = jest.fn();
      render(
        <Modal open onClose={handleClose}>
          <div>Content</div>
        </Modal>
      );
      await user.keyboard('{Escape}');
      expect(handleClose).toHaveBeenCalled();
    });

    it('does not close on backdrop click when closeOnBackdropClick is false', async () => {
      const user = userEvent.setup();
      const handleClose = jest.fn();
      render(
        <Modal open onClose={handleClose} closeOnBackdropClick={false}>
          <div>Content</div>
        </Modal>
      );
      await user.click(screen.getByTestId('modal-backdrop'));
      expect(handleClose).not.toHaveBeenCalled();
    });
  });

  describe('Size Variants', () => {
    it('renders small size', () => {
      render(
        <Modal open onClose={() => {}} size="sm">
          <div>Content</div>
        </Modal>
      );
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('max-w-sm');
    });

    it('renders medium size by default', () => {
      render(
        <Modal open onClose={() => {}}>
          <div>Content</div>
        </Modal>
      );
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('max-w-md');
    });

    it('renders large size', () => {
      render(
        <Modal open onClose={() => {}} size="lg">
          <div>Content</div>
        </Modal>
      );
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('max-w-lg');
    });

    it('renders extra large size', () => {
      render(
        <Modal open onClose={() => {}} size="xl">
          <div>Content</div>
        </Modal>
      );
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('max-w-xl');
    });
  });

  describe('Accessibility', () => {
    it('has proper dialog role', () => {
      render(
        <Modal open onClose={() => {}}>
          <div>Content</div>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('has aria-labelledby when title is provided', () => {
      render(
        <Modal open onClose={() => {}} title="Test Title">
          <div>Content</div>
        </Modal>
      );
      const dialog = screen.getByRole('dialog');
      const titleId = dialog.getAttribute('aria-labelledby');
      expect(titleId).toBeTruthy();
      expect(screen.getByText('Test Title')).toHaveAttribute('id', titleId);
    });

    it('has aria-modal attribute', () => {
      render(
        <Modal open onClose={() => {}}>
          <div>Content</div>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    });

    it('traps focus within modal', async () => {
      const user = userEvent.setup();
      render(
        <Modal open onClose={() => {}}>
          <button>First</button>
          <button>Second</button>
        </Modal>
      );

      const firstButton = screen.getByRole('button', { name: /first/i });
      const closeButton = screen.getByRole('button', { name: /close/i });

      // Focus should start in modal
      await user.tab();
      expect(closeButton).toHaveFocus();

      await user.tab();
      expect(firstButton).toHaveFocus();
    });
  });

  describe('Animation', () => {
    it('applies fade-in animation', () => {
      render(
        <Modal open onClose={() => {}}>
          <div>Content</div>
        </Modal>
      );
      const backdrop = screen.getByTestId('modal-backdrop');
      expect(backdrop).toHaveClass('animate-fade-in');
    });

    it('applies scale animation to modal content', () => {
      render(
        <Modal open onClose={() => {}}>
          <div>Content</div>
        </Modal>
      );
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('animate-slide-up');
    });
  });

  describe('Custom Styling', () => {
    it('accepts custom className', () => {
      render(
        <Modal open onClose={() => {}} className="custom-modal">
          <div>Content</div>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toHaveClass('custom-modal');
    });
  });
});

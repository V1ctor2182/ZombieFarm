/**
 * CryptIcon Component Tests
 *
 * Tests for Farm Phase 5.2 - Crypt Storage UI
 * Tests the Crypt icon HUD component that shows zombie count and opens Crypt modal.
 *
 * Authority: TODO-FARM.md Phase 5.2 (10 tests total for Crypt UI)
 * These are 5 of the 10 UI tests
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CryptIcon } from '../CryptIcon';

describe('CryptIcon Component - Phase 5.2', () => {
  describe('Rendering', () => {
    it('renders Crypt icon with zombie count', () => {
      render(<CryptIcon cryptCount={5} onClick={() => {}} />);

      expect(screen.getByText('⚰️')).toBeInTheDocument();
      expect(screen.getByText('5')).toBeInTheDocument();
    });

    it('displays zero when no zombies in Crypt', () => {
      render(<CryptIcon cryptCount={0} onClick={() => {}} />);

      expect(screen.getByText('⚰️')).toBeInTheDocument();
      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('displays large zombie counts correctly', () => {
      render(<CryptIcon cryptCount={127} onClick={() => {}} />);

      expect(screen.getByText('127')).toBeInTheDocument();
    });
  });

  describe('Interactivity', () => {
    it('calls onClick handler when clicked', async () => {
      const user = userEvent.setup();
      const handleClick = jest.fn();

      render(<CryptIcon cryptCount={5} onClick={handleClick} />);

      const button = screen.getByRole('button', { name: /crypt/i });
      await user.click(button);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('is clickable when zombies are in Crypt', async () => {
      const user = userEvent.setup();
      const handleClick = jest.fn();

      render(<CryptIcon cryptCount={5} onClick={handleClick} />);

      const button = screen.getByRole('button');
      await user.click(button);

      expect(handleClick).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('has accessible button with aria-label', () => {
      render(<CryptIcon cryptCount={5} onClick={() => {}} />);

      const button = screen.getByRole('button', { name: /crypt storage/i });
      expect(button).toBeInTheDocument();
    });

    it('includes zombie count in accessible name', () => {
      render(<CryptIcon cryptCount={12} onClick={() => {}} />);

      const button = screen.getByRole('button', { name: /12.*zombies/i });
      expect(button).toBeInTheDocument();
    });
  });

  describe('Visual States', () => {
    it('applies correct styling classes', () => {
      const { container } = render(<CryptIcon cryptCount={5} onClick={() => {}} />);

      const button = container.querySelector('button');
      expect(button).toHaveClass('flex', 'items-center');
    });

    it('applies hover state styling', () => {
      const { container } = render(<CryptIcon cryptCount={5} onClick={() => {}} />);

      const button = container.querySelector('button');
      expect(button).toHaveClass('hover:bg-dark-hover');
    });
  });

  describe('Integration', () => {
    it('can be used in TopBar or BottomBar', () => {
      const { container } = render(
        <div className="hud-element">
          <CryptIcon cryptCount={8} onClick={() => {}} />
        </div>
      );

      expect(container.querySelector('.hud-element')).toBeInTheDocument();
      expect(screen.getByText('8')).toBeInTheDocument();
    });
  });
});

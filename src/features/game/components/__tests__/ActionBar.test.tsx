/**
 * ActionBar and ActionButton Component Tests
 *
 * Tests for context-aware action bar and action buttons.
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { ActionBar } from '../hud/ActionBar';
import { ActionButton } from '../hud/ActionButton';

describe('ActionButton', () => {
  describe('Basic Rendering', () => {
    it('renders icon and label', () => {
      render(<ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />);

      expect(screen.getByText('🌱')).toBeInTheDocument();
      expect(screen.getByText('Plant')).toBeInTheDocument();
    });

    it('renders as a button element', () => {
      render(<ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />);

      const button = screen.getByRole('button', { name: /plant/i });
      expect(button).toBeInTheDocument();
    });
  });

  describe('Click Handling', () => {
    it('calls onClick when clicked', () => {
      const handleClick = jest.fn();
      render(<ActionButton icon="🌱" label="Plant" onClick={handleClick} />);

      const button = screen.getByRole('button', { name: /plant/i });
      fireEvent.click(button);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('does not call onClick when disabled', () => {
      const handleClick = jest.fn();
      render(
        <ActionButton icon="🌱" label="Plant" onClick={handleClick} disabled={true} />
      );

      const button = screen.getByRole('button', { name: /plant/i });
      fireEvent.click(button);

      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('Disabled State', () => {
    it('is enabled by default', () => {
      render(<ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />);

      const button = screen.getByRole('button', { name: /plant/i });
      expect(button).toBeEnabled();
    });

    it('is disabled when disabled prop is true', () => {
      render(
        <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} disabled={true} />
      );

      const button = screen.getByRole('button', { name: /plant/i });
      expect(button).toBeDisabled();
    });

    it('applies disabled styling when disabled', () => {
      render(
        <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} disabled={true} />
      );

      const button = screen.getByRole('button', { name: /plant/i });
      expect(button).toHaveClass('opacity-50', 'cursor-not-allowed');
    });
  });

  describe('Keyboard Shortcuts', () => {
    it('displays keyboard shortcut when provided', () => {
      render(
        <ActionButton
          icon="🌱"
          label="Plant"
          onClick={jest.fn()}
          shortcut="P"
        />
      );

      expect(screen.getByText('P')).toBeInTheDocument();
    });

    it('does not show shortcut text when not provided', () => {
      render(<ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />);

      // Should not have any keyboard indicator
      const button = screen.getByRole('button', { name: /plant/i });
      expect(button).not.toHaveTextContent(/\[.*\]/);
    });

    it('shortcut is visible on hover (via title attribute)', () => {
      render(
        <ActionButton
          icon="🌱"
          label="Plant"
          onClick={jest.fn()}
          shortcut="P"
        />
      );

      const button = screen.getByRole('button', { name: /plant/i });
      expect(button).toHaveAttribute('title', expect.stringContaining('P'));
    });
  });

  describe('Accessibility', () => {
    it('has accessible name from label', () => {
      render(<ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />);

      expect(screen.getByRole('button', { name: /plant/i })).toBeInTheDocument();
    });

    it('has proper aria-label', () => {
      render(<ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />);

      const button = screen.getByRole('button', { name: /plant/i });
      expect(button).toHaveAccessibleName();
    });

    it('has aria-disabled when disabled', () => {
      render(
        <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} disabled={true} />
      );

      const button = screen.getByRole('button', { name: /plant/i });
      expect(button).toHaveAttribute('aria-disabled', 'true');
    });
  });

  describe('Visual Styling', () => {
    it('applies base button styling', () => {
      const { container } = render(
        <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />
      );

      const button = container.querySelector('button');
      expect(button).toHaveClass('px-4', 'py-2', 'rounded');
    });

    it('applies hover effects', () => {
      const { container } = render(
        <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />
      );

      const button = container.querySelector('button');
      expect(button).toHaveClass('hover:bg-decay-green');
    });
  });
});

describe('ActionBar', () => {
  describe('Basic Rendering', () => {
    it('renders children buttons', () => {
      render(
        <ActionBar>
          <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />
          <ActionButton icon="🍖" label="Feed" onClick={jest.fn()} />
        </ActionBar>
      );

      expect(screen.getByRole('button', { name: /plant/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /feed/i })).toBeInTheDocument();
    });

    it('renders multiple action buttons', () => {
      render(
        <ActionBar>
          <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />
          <ActionButton icon="🍖" label="Feed" onClick={jest.fn()} />
          <ActionButton icon="⚰️" label="Crypt" onClick={jest.fn()} />
        </ActionBar>
      );

      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBe(3);
    });
  });

  describe('Layout', () => {
    it('uses flexbox layout with spacing', () => {
      const { container } = render(
        <ActionBar>
          <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />
        </ActionBar>
      );

      const actionBar = container.firstChild as HTMLElement;
      expect(actionBar).toHaveClass('flex', 'space-x-4');
    });

    it('centers items horizontally', () => {
      const { container } = render(
        <ActionBar>
          <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />
        </ActionBar>
      );

      const actionBar = container.firstChild as HTMLElement;
      expect(actionBar).toHaveClass('justify-center');
    });

    it('aligns items vertically centered', () => {
      const { container } = render(
        <ActionBar>
          <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />
        </ActionBar>
      );

      const actionBar = container.firstChild as HTMLElement;
      expect(actionBar).toHaveClass('items-center');
    });
  });

  describe('Context Awareness', () => {
    it('renders Farm mode actions', () => {
      render(
        <ActionBar>
          <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />
          <ActionButton icon="🍖" label="Feed" onClick={jest.fn()} />
          <ActionButton icon="✂️" label="Harvest" onClick={jest.fn()} />
          <ActionButton icon="⚰️" label="Crypt" onClick={jest.fn()} />
        </ActionBar>
      );

      expect(screen.getByRole('button', { name: /plant/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /feed/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /harvest/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /crypt/i })).toBeInTheDocument();
    });

    it('renders Combat mode actions', () => {
      render(
        <ActionBar>
          <ActionButton icon="⚔️" label="Auto" onClick={jest.fn()} />
          <ActionButton icon="🏃" label="Retreat" onClick={jest.fn()} />
        </ActionBar>
      );

      expect(screen.getByRole('button', { name: /auto/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /retreat/i })).toBeInTheDocument();
    });

    it('renders World mode actions', () => {
      render(
        <ActionBar>
          <ActionButton icon="⚔️" label="Raid" onClick={jest.fn()} />
          <ActionButton icon="🔍" label="Scout" onClick={jest.fn()} />
          <ActionButton icon="🏠" label="Return" onClick={jest.fn()} />
        </ActionBar>
      );

      expect(screen.getByRole('button', { name: /raid/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /scout/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /return/i })).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper semantic structure', () => {
      const { container } = render(
        <ActionBar>
          <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />
        </ActionBar>
      );

      const actionBar = container.firstChild as HTMLElement;
      expect(actionBar).toHaveAttribute('role', 'toolbar');
    });

    it('all buttons are keyboard accessible', () => {
      render(
        <ActionBar>
          <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />
          <ActionButton icon="🍖" label="Feed" onClick={jest.fn()} />
        </ActionBar>
      );

      const buttons = screen.getAllByRole('button');
      buttons.forEach((button) => {
        expect(button).toBeInTheDocument();
      });
    });
  });

  describe('Edge Cases', () => {
    it('renders with no children', () => {
      const { container } = render(<ActionBar />);

      expect(container.firstChild).toBeInTheDocument();
    });

    it('renders with single action', () => {
      render(
        <ActionBar>
          <ActionButton icon="🌱" label="Plant" onClick={jest.fn()} />
        </ActionBar>
      );

      expect(screen.getAllByRole('button').length).toBe(1);
    });

    it('handles many actions gracefully', () => {
      const actions = Array.from({ length: 10 }, (_, i) => (
        <ActionButton key={i} icon="🌱" label={`Action ${i}`} onClick={jest.fn()} />
      ));

      render(<ActionBar>{actions}</ActionBar>);

      expect(screen.getAllByRole('button').length).toBe(10);
    });
  });
});

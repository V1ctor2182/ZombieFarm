/**
 * ResourceCounter Component Tests
 *
 * Tests for the reusable resource counter HUD component.
 * Covers all variants (compact, detailed, large) and different resource types.
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { ResourceCounter } from '../hud/ResourceCounter';

describe('ResourceCounter', () => {
  describe('Compact Variant', () => {
    it('renders icon and value in compact mode', () => {
      render(<ResourceCounter icon="💰" value={1250} variant="compact" />);

      expect(screen.getByText('💰')).toBeInTheDocument();
      expect(screen.getByText('1,250')).toBeInTheDocument();
    });

    it('does not show label in compact mode', () => {
      render(<ResourceCounter icon="💰" label="Dark Coins" value={1250} variant="compact" />);

      expect(screen.queryByText('Dark Coins')).not.toBeInTheDocument();
    });

    it('formats large numbers correctly in compact mode', () => {
      render(<ResourceCounter icon="💰" value={1500000} variant="compact" />);

      expect(screen.getByText('1.5M')).toBeInTheDocument();
    });

    it('applies compact styling classes', () => {
      const { container } = render(
        <ResourceCounter icon="💰" value={100} variant="compact" />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('flex', 'items-center', 'space-x-1');
    });
  });

  describe('Detailed Variant', () => {
    it('renders icon, label, and value in detailed mode', () => {
      render(
        <ResourceCounter
          icon="💰"
          label="Dark Coins"
          value={1250}
          variant="detailed"
        />
      );

      expect(screen.getByText('💰')).toBeInTheDocument();
      expect(screen.getByText('Dark Coins')).toBeInTheDocument();
      expect(screen.getByText('1,250')).toBeInTheDocument();
    });

    it('shows tooltip when provided in detailed mode', () => {
      render(
        <ResourceCounter
          icon="💰"
          label="Dark Coins"
          value={1250}
          tooltip="Primary currency"
          variant="detailed"
        />
      );

      const container = screen.getByText('Dark Coins').closest('div');
      expect(container).toHaveAttribute('title', 'Primary currency');
    });

    it('formats value with thousands separators in detailed mode', () => {
      render(
        <ResourceCounter
          icon="💰"
          label="Dark Coins"
          value={1234567}
          variant="detailed"
        />
      );

      expect(screen.getByText('1,234,567')).toBeInTheDocument();
    });
  });

  describe('Large Variant', () => {
    it('renders full card with description in large mode', () => {
      render(
        <ResourceCounter
          icon="💰"
          label="Dark Coins"
          value={1250}
          tooltip="Primary currency for purchasing items and upgrades"
          variant="large"
        />
      );

      expect(screen.getByText('💰')).toBeInTheDocument();
      expect(screen.getByText('Dark Coins')).toBeInTheDocument();
      expect(screen.getByText('1,250')).toBeInTheDocument();
      expect(
        screen.getByText(/primary currency/i)
      ).toBeInTheDocument();
    });

    it('applies card styling in large mode', () => {
      const { container } = render(
        <ResourceCounter
          icon="💰"
          label="Dark Coins"
          value={1250}
          variant="large"
        />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('hud-panel');
    });
  });

  describe('Value Formatting', () => {
    it('formats small numbers with commas', () => {
      render(<ResourceCounter icon="💰" value={1000} variant="compact" />);

      expect(screen.getByText('1,000')).toBeInTheDocument();
    });

    it('formats thousands as K', () => {
      render(<ResourceCounter icon="💰" value={5500} variant="compact" />);

      expect(screen.getByText('5.5K')).toBeInTheDocument();
    });

    it('formats millions as M', () => {
      render(<ResourceCounter icon="💰" value={2500000} variant="compact" />);

      expect(screen.getByText('2.5M')).toBeInTheDocument();
    });

    it('handles zero value', () => {
      render(<ResourceCounter icon="💰" value={0} variant="compact" />);

      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('handles negative values', () => {
      render(<ResourceCounter icon="💰" value={-100} variant="compact" />);

      expect(screen.getByText('-100')).toBeInTheDocument();
    });
  });

  describe('Different Resource Types', () => {
    it('renders Dark Coins correctly', () => {
      render(
        <ResourceCounter
          icon="💰"
          label="Dark Coins"
          value={1250}
          variant="detailed"
        />
      );

      expect(screen.getByText('Dark Coins')).toBeInTheDocument();
    });

    it('renders Soul Essence correctly', () => {
      render(
        <ResourceCounter
          icon="👻"
          label="Soul Essence"
          value={45}
          variant="detailed"
        />
      );

      expect(screen.getByText('Soul Essence')).toBeInTheDocument();
    });

    it('renders custom resources', () => {
      render(
        <ResourceCounter
          icon="🦴"
          label="Bones"
          value={200}
          variant="detailed"
        />
      );

      expect(screen.getByText('Bones')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has accessible label in detailed mode', () => {
      render(
        <ResourceCounter
          icon="💰"
          label="Dark Coins"
          value={1250}
          variant="detailed"
        />
      );

      expect(screen.getByText('Dark Coins')).toBeInTheDocument();
    });

    it('has tooltip as title attribute when provided', () => {
      render(
        <ResourceCounter
          icon="💰"
          label="Dark Coins"
          value={1250}
          tooltip="Primary currency"
          variant="detailed"
        />
      );

      const container = screen.getByText('Dark Coins').closest('div');
      expect(container).toHaveAttribute('title');
    });
  });

  describe('Visual Styling', () => {
    it('applies correct spacing for compact variant', () => {
      const { container } = render(
        <ResourceCounter icon="💰" value={100} variant="compact" />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('space-x-1');
    });

    it('applies text color classes', () => {
      const { container } = render(
        <ResourceCounter
          icon="💰"
          label="Dark Coins"
          value={100}
          variant="detailed"
        />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('text-bone-white');
    });
  });

  describe('Edge Cases', () => {
    it('handles very large numbers', () => {
      render(<ResourceCounter icon="💰" value={999999999} variant="compact" />);

      expect(screen.getByText(/\d+\.?\d*[KMB]/)).toBeInTheDocument();
    });

    it('handles decimal values', () => {
      render(<ResourceCounter icon="💰" value={123.45} variant="compact" />);

      expect(screen.getByText('123')).toBeInTheDocument();
    });

    it('renders without label (compact default)', () => {
      render(<ResourceCounter icon="💰" value={100} />);

      expect(screen.getByText('💰')).toBeInTheDocument();
      expect(screen.getByText('100')).toBeInTheDocument();
    });
  });
});

/**
 * StatusIndicator Component Tests
 *
 * Tests for the status indicator HUD component.
 * Used for day/night cycle, game mode, save status, etc.
 */

import { render, screen } from '@testing-library/react';
import { StatusIndicator } from '../hud/StatusIndicator';

describe('StatusIndicator', () => {
  describe('Basic Rendering', () => {
    it('renders label and icon', () => {
      render(<StatusIndicator label="Day 5" icon="☀️" />);

      expect(screen.getByText('Day 5')).toBeInTheDocument();
      expect(screen.getByText('☀️')).toBeInTheDocument();
    });

    it('renders label only when no icon provided', () => {
      render(<StatusIndicator label="Farm Mode" />);

      expect(screen.getByText('Farm Mode')).toBeInTheDocument();
    });

    it('renders with custom color', () => {
      const { container } = render(
        <StatusIndicator label="Day 5" icon="☀️" color="warning-yellow" />
      );

      const indicator = container.firstChild as HTMLElement;
      expect(indicator).toHaveClass('text-warning-yellow');
    });
  });

  describe('Pulse Animation', () => {
    it('applies pulse animation when pulse is true', () => {
      const { container } = render(
        <StatusIndicator label="Saving..." icon="💾" pulse={true} />
      );

      const indicator = container.firstChild as HTMLElement;
      expect(indicator).toHaveClass('animate-pulse');
    });

    it('does not apply pulse animation when pulse is false', () => {
      const { container } = render(
        <StatusIndicator label="Saved" icon="✓" pulse={false} />
      );

      const indicator = container.firstChild as HTMLElement;
      expect(indicator).not.toHaveClass('animate-pulse');
    });

    it('does not pulse by default', () => {
      const { container } = render(<StatusIndicator label="Day 5" icon="☀️" />);

      const indicator = container.firstChild as HTMLElement;
      expect(indicator).not.toHaveClass('animate-pulse');
    });
  });

  describe('Use Cases - Day/Night Cycle', () => {
    it('renders day indicator correctly', () => {
      render(<StatusIndicator label="Day 5" icon="☀️" color="warning-yellow" />);

      expect(screen.getByText('Day 5')).toBeInTheDocument();
      expect(screen.getByText('☀️')).toBeInTheDocument();
    });

    it('renders night indicator correctly', () => {
      render(<StatusIndicator label="Night" icon="🌙" color="shadow-purple" />);

      expect(screen.getByText('Night')).toBeInTheDocument();
      expect(screen.getByText('🌙')).toBeInTheDocument();
    });

    it('renders time remaining', () => {
      render(<StatusIndicator label="12:34 remaining" icon="⏱️" />);

      expect(screen.getByText('12:34 remaining')).toBeInTheDocument();
    });
  });

  describe('Use Cases - Game Mode', () => {
    it('renders Farm mode indicator', () => {
      render(<StatusIndicator label="Farm Mode" icon="🌾" color="decay-green" />);

      expect(screen.getByText('Farm Mode')).toBeInTheDocument();
    });

    it('renders Combat mode indicator', () => {
      render(<StatusIndicator label="Combat" icon="⚔️" color="blood-red" />);

      expect(screen.getByText('Combat')).toBeInTheDocument();
    });

    it('renders World mode indicator', () => {
      render(<StatusIndicator label="World Map" icon="🗺️" color="bone-white" />);

      expect(screen.getByText('World Map')).toBeInTheDocument();
    });
  });

  describe('Use Cases - Save Status', () => {
    it('renders "Saved" status', () => {
      render(<StatusIndicator label="Saved" icon="✓" color="health-green" />);

      expect(screen.getByText('Saved')).toBeInTheDocument();
    });

    it('renders "Saving..." status with pulse', () => {
      render(<StatusIndicator label="Saving..." icon="💾" pulse={true} />);

      expect(screen.getByText('Saving...')).toBeInTheDocument();
      const indicator = screen.getByText('Saving...').closest('div');
      expect(indicator).toHaveClass('animate-pulse');
    });

    it('renders "Unsaved changes" status', () => {
      render(
        <StatusIndicator label="Unsaved changes" icon="⚠️" color="warning-yellow" />
      );

      expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
    });
  });

  describe('Color Variants', () => {
    const colorVariants = [
      'warning-yellow',
      'danger-red',
      'health-green',
      'blood-red',
      'decay-green',
      'shadow-purple',
      'bone-white',
    ];

    colorVariants.forEach((color) => {
      it(`applies ${color} color class`, () => {
        const { container } = render(
          <StatusIndicator label="Test" color={color} />
        );

        const indicator = container.firstChild as HTMLElement;
        expect(indicator).toHaveClass(`text-${color}`);
      });
    });
  });

  describe('Accessibility', () => {
    it('has accessible label', () => {
      render(<StatusIndicator label="Day 5" icon="☀️" />);

      expect(screen.getByText('Day 5')).toBeInTheDocument();
    });

    it('icon is decorative (not required for accessibility)', () => {
      render(<StatusIndicator label="Day 5" icon="☀️" />);

      // Label provides the context, icon is visual enhancement
      expect(screen.getByText('Day 5')).toBeInTheDocument();
    });
  });

  describe('Visual Styling', () => {
    it('applies flex layout with spacing', () => {
      const { container } = render(<StatusIndicator label="Day 5" icon="☀️" />);

      const indicator = container.firstChild as HTMLElement;
      expect(indicator).toHaveClass('flex', 'items-center', 'space-x-2');
    });

    it('applies text sizing classes', () => {
      const { container } = render(<StatusIndicator label="Day 5" icon="☀️" />);

      const indicator = container.firstChild as HTMLElement;
      expect(indicator).toHaveClass('text-sm');
    });

    it('applies font weight for emphasis', () => {
      const { container } = render(<StatusIndicator label="Day 5" icon="☀️" />);

      const label = screen.getByText('Day 5');
      expect(label).toHaveClass('font-semibold');
    });
  });

  describe('Edge Cases', () => {
    it('handles long labels gracefully', () => {
      render(
        <StatusIndicator label="This is a very long status indicator label" />
      );

      expect(screen.getByText(/very long status/i)).toBeInTheDocument();
    });

    it('handles empty label', () => {
      const { container } = render(<StatusIndicator label="" icon="☀️" />);

      expect(container.firstChild).toBeInTheDocument();
    });

    it('handles special characters in label', () => {
      render(<StatusIndicator label="Day 5 - 50% complete" icon="☀️" />);

      expect(screen.getByText(/50% complete/i)).toBeInTheDocument();
    });
  });
});

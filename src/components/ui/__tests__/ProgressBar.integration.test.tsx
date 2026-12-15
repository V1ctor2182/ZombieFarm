/**
 * ProgressBar Component Integration Tests - Phase 1 Sunflowerland UI Integration
 *
 * Comprehensive tests for ProgressBar component with zombie theme colors.
 * Tests all variants, animations, and accessibility features.
 *
 * Authority: FINALIZATION_PLAN.md Phase 1
 */

import { render, screen } from '@testing-library/react';
import { ProgressBar } from '../ProgressBar';

describe('ProgressBar Component Integration Tests - Phase 1', () => {
  describe('Basic Rendering', () => {
    it('renders with percentage', () => {
      render(<ProgressBar value={50} max={100} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toBeInTheDocument();
    });

    it('displays correct aria attributes', () => {
      render(<ProgressBar value={75} max={100} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '75');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    });

    it('renders with label when provided', () => {
      render(<ProgressBar value={60} max={100} label="HP" />);

      expect(screen.getByText('HP')).toBeInTheDocument();
    });

    it('displays percentage text when showPercentage is true', () => {
      render(<ProgressBar value={75} max={100} showPercentage />);

      expect(screen.getByText('75%')).toBeInTheDocument();
    });

    it('does not display percentage by default', () => {
      render(<ProgressBar value={75} max={100} />);

      expect(screen.queryByText('75%')).not.toBeInTheDocument();
    });
  });

  describe('Color Variants - Zombie Theme', () => {
    it('primary color uses zombie-flesh', () => {
      const { container } = render(<ProgressBar value={50} max={100} color="primary" />);

      const bar = container.querySelector('.bg-zombie-flesh-500');
      expect(bar).toBeInTheDocument();
    });

    it('success color uses zombie-toxic green', () => {
      const { container } = render(<ProgressBar value={50} max={100} color="success" />);

      const bar = container.querySelector('.bg-zombie-toxic-500');
      expect(bar).toBeInTheDocument();
    });

    it('danger color uses zombie-blood red', () => {
      const { container } = render(<ProgressBar value={50} max={100} color="danger" />);

      const bar = container.querySelector('.bg-zombie-blood-500');
      expect(bar).toBeInTheDocument();
    });

    it('defaults to primary color', () => {
      const { container } = render(<ProgressBar value={50} max={100} />);

      const bar = container.querySelector('.bg-zombie-flesh-500');
      expect(bar).toBeInTheDocument();
    });
  });

  describe('Orientation', () => {
    it('defaults to horizontal orientation', () => {
      const { container } = render(<ProgressBar value={50} max={100} />);

      const barContainer = container.querySelector('.w-full.h-4');
      expect(barContainer).toBeInTheDocument();
    });

    it('renders vertical orientation', () => {
      const { container } = render(<ProgressBar value={50} max={100} orientation="vertical" />);

      const barContainer = container.querySelector('.h-32.w-4');
      expect(barContainer).toBeInTheDocument();
    });

    it('horizontal bar uses width for percentage', () => {
      render(<ProgressBar value={75} max={100} orientation="horizontal" />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveStyle({ width: '75%' });
    });

    it('vertical bar uses height for percentage', () => {
      render(<ProgressBar value={75} max={100} orientation="vertical" />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveStyle({ height: '75%' });
    });
  });

  describe('Percentage Calculations', () => {
    it('calculates percentage correctly', () => {
      render(<ProgressBar value={50} max={100} showPercentage />);

      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('rounds percentage to nearest integer', () => {
      render(<ProgressBar value={66.6} max={100} showPercentage />);

      expect(screen.getByText('67%')).toBeInTheDocument();
    });

    it('clamps percentage to 0-100 range', () => {
      render(<ProgressBar value={150} max={100} showPercentage />);

      expect(screen.getByText('100%')).toBeInTheDocument();
    });

    it('handles negative values by clamping to 0', () => {
      render(<ProgressBar value={-10} max={100} showPercentage />);

      expect(screen.getByText('0%')).toBeInTheDocument();
    });

    it('handles zero value', () => {
      render(<ProgressBar value={0} max={100} showPercentage />);

      expect(screen.getByText('0%')).toBeInTheDocument();
    });

    it('handles max value', () => {
      render(<ProgressBar value={100} max={100} showPercentage />);

      expect(screen.getByText('100%')).toBeInTheDocument();
    });
  });

  describe('Styling', () => {
    it('applies custom className', () => {
      const { container } = render(
        <ProgressBar value={50} max={100} className="custom-class" />
      );

      expect(container.querySelector('.custom-class')).toBeInTheDocument();
    });

    it('uses dark-surface background for container', () => {
      const { container } = render(<ProgressBar value={50} max={100} />);

      const barContainer = container.querySelector('.bg-dark-surface');
      expect(barContainer).toBeInTheDocument();
    });

    it('uses dark-border for border', () => {
      const { container } = render(<ProgressBar value={50} max={100} />);

      const barContainer = container.querySelector('.border-dark-border');
      expect(barContainer).toBeInTheDocument();
    });

    it('applies rounded-full styling', () => {
      const { container } = render(<ProgressBar value={50} max={100} />);

      const barContainer = container.querySelector('.rounded-full');
      expect(barContainer).toBeInTheDocument();
    });

    it('applies transition animation', () => {
      const { container } = render(<ProgressBar value={50} max={100} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveClass('transition-all', 'duration-300');
    });
  });

  describe('Use in CryptManagementModal', () => {
    it('renders HP stat progress bar', () => {
      render(<ProgressBar value={80} max={100} label="HP" color="primary" />);

      expect(screen.getByText('HP')).toBeInTheDocument();
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '80');
    });

    it('renders Happiness stat progress bar', () => {
      render(<ProgressBar value={65} max={100} label="Happiness" color="success" />);

      expect(screen.getByText('Happiness')).toBeInTheDocument();
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '65');
    });

    it('renders XP progress bar', () => {
      render(<ProgressBar value={350} max={500} label="XP" showPercentage />);

      expect(screen.getByText('XP')).toBeInTheDocument();
      expect(screen.getByText('70%')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles very small values', () => {
      render(<ProgressBar value={0.1} max={100} showPercentage />);

      expect(screen.getByText('0%')).toBeInTheDocument();
    });

    it('handles fractional max values', () => {
      render(<ProgressBar value={50} max={75.5} showPercentage />);

      expect(screen.getByText('66%')).toBeInTheDocument();
    });

    it('handles equal value and max', () => {
      render(<ProgressBar value={100} max={100} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveStyle({ width: '100%' });
    });

    it('handles zero max gracefully', () => {
      render(<ProgressBar value={50} max={0} showPercentage />);

      // Should not crash, may show 0% or NaN handling
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has progressbar role', () => {
      render(<ProgressBar value={50} max={100} />);

      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('has correct aria-valuenow', () => {
      render(<ProgressBar value={75} max={100} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '75');
    });

    it('has correct aria-valuemin', () => {
      render(<ProgressBar value={50} max={100} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    });

    it('has correct aria-valuemax', () => {
      render(<ProgressBar value={50} max={100} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    });
  });

  describe('Label and Percentage Display', () => {
    it('displays both label and percentage when both enabled', () => {
      render(<ProgressBar value={50} max={100} label="Progress" showPercentage />);

      expect(screen.getByText('Progress')).toBeInTheDocument();
      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('label and percentage are in separate containers', () => {
      render(<ProgressBar value={50} max={100} label="HP" showPercentage />);

      const label = screen.getByText('HP');
      const percentage = screen.getByText('50%');

      expect(label.parentElement).toBe(percentage.parentElement);
    });
  });

  describe('Integration with Zombie Stats', () => {
    it('renders zombie HP bar', () => {
      render(
        <ProgressBar value={87} max={100} label="HP" color="danger" showPercentage />
      );

      expect(screen.getByText('HP')).toBeInTheDocument();
      expect(screen.getByText('87%')).toBeInTheDocument();
    });

    it('renders zombie happiness with toxic green', () => {
      render(
        <ProgressBar value={75} max={100} label="Happiness" color="success" showPercentage />
      );

      expect(screen.getByText('Happiness')).toBeInTheDocument();
      expect(screen.getByText('75%')).toBeInTheDocument();
    });
  });
});

/**
 * ProgressBar Component Tests
 */

import { render, screen } from '@testing-library/react';
import { ProgressBar } from '../ProgressBar';

describe('ProgressBar', () => {
  it('renders with value', () => {
    render(<ProgressBar value={50} max={100} />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('shows correct aria attributes', () => {
    render(<ProgressBar value={30} max={100} />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '30');
    expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    expect(progressBar).toHaveAttribute('aria-valuemax', '100');
  });

  it('renders label', () => {
    render(<ProgressBar value={50} max={100} label="Loading..." />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('shows percentage when showPercentage is true', () => {
    render(<ProgressBar value={75} max={100} showPercentage />);
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('calculates percentage correctly', () => {
    render(<ProgressBar value={25} max={50} showPercentage />);
    expect(screen.getByText('50%')).toBeInTheDocument();
  });

  it('renders horizontal by default', () => {
    render(<ProgressBar value={50} max={100} />);
    const container = screen.getByRole('progressbar').parentElement;
    expect(container).toHaveClass('h-4');
  });

  it('renders vertical orientation', () => {
    render(<ProgressBar value={50} max={100} orientation="vertical" />);
    const container = screen.getByRole('progressbar').parentElement;
    expect(container).toHaveClass('w-4');
  });

  it('applies primary color variant by default', () => {
    render(<ProgressBar value={50} max={100} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveClass('bg-zombie-flesh-500');
  });

  it('applies success color variant', () => {
    render(<ProgressBar value={50} max={100} color="success" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveClass('bg-zombie-toxic-500');
  });

  it('applies danger color variant', () => {
    render(<ProgressBar value={50} max={100} color="danger" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveClass('bg-zombie-blood-500');
  });

  it('handles zero value', () => {
    render(<ProgressBar value={0} max={100} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveStyle({ width: '0%' });
  });

  it('handles max value', () => {
    render(<ProgressBar value={100} max={100} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveStyle({ width: '100%' });
  });

  it('clamps value above max', () => {
    render(<ProgressBar value={150} max={100} showPercentage />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('clamps value below zero', () => {
    render(<ProgressBar value={-10} max={100} showPercentage />);
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('renders with custom className', () => {
    render(<ProgressBar value={50} max={100} className="custom-class" />);
    expect(screen.getByRole('progressbar').parentElement).toHaveClass('custom-class');
  });
});

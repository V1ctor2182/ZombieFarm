/**
 * Loading Component Tests
 */

import { render, screen } from '@testing-library/react';
import { Loading } from '../Loading';

describe('Loading', () => {
  it('renders loading spinner', () => {
    render(<Loading />);
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  it('renders with text', () => {
    render(<Loading text="Loading..." />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders small size', () => {
    render(<Loading size="sm" />);
    expect(screen.getByTestId('loading-spinner')).toHaveClass('w-4', 'h-4');
  });

  it('renders medium size by default', () => {
    render(<Loading />);
    expect(screen.getByTestId('loading-spinner')).toHaveClass('w-8', 'h-8');
  });

  it('renders large size', () => {
    render(<Loading size="lg" />);
    expect(screen.getByTestId('loading-spinner')).toHaveClass('w-12', 'h-12');
  });

  it('renders fullscreen variant', () => {
    render(<Loading fullscreen />);
    const container = screen.getByTestId('loading-spinner').parentElement;
    expect(container).toHaveClass('fixed', 'inset-0');
  });

  it('applies custom className', () => {
    render(<Loading className="custom-class" />);
    expect(screen.getByTestId('loading-spinner').parentElement).toHaveClass('custom-class');
  });
});

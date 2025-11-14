/**
 * Skeleton Component Tests
 */

import { render, screen } from '@testing-library/react';
import { Skeleton } from '../Skeleton';

describe('Skeleton', () => {
  it('renders skeleton element', () => {
    render(<Skeleton />);
    expect(screen.getByTestId('skeleton')).toBeInTheDocument();
  });

  it('renders rectangle variant by default', () => {
    render(<Skeleton />);
    expect(screen.getByTestId('skeleton')).not.toHaveClass('rounded-full');
  });

  it('renders circle variant', () => {
    render(<Skeleton variant="circle" />);
    expect(screen.getByTestId('skeleton')).toHaveClass('rounded-full');
  });

  it('renders with custom width', () => {
    render(<Skeleton width="200px" />);
    expect(screen.getByTestId('skeleton')).toHaveStyle({ width: '200px' });
  });

  it('renders with custom height', () => {
    render(<Skeleton height="100px" />);
    expect(screen.getByTestId('skeleton')).toHaveStyle({ height: '100px' });
  });

  it('renders multiple skeleton lines', () => {
    render(<Skeleton count={3} />);
    const skeletons = screen.getAllByTestId('skeleton');
    expect(skeletons).toHaveLength(3);
  });

  it('applies animation', () => {
    render(<Skeleton />);
    expect(screen.getByTestId('skeleton')).toHaveClass('animate-pulse');
  });

  it('applies custom className', () => {
    render(<Skeleton className="custom-class" />);
    expect(screen.getByTestId('skeleton')).toHaveClass('custom-class');
  });
});

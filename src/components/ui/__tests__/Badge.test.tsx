/**
 * Badge Component Tests
 */

import { render, screen } from '@testing-library/react';
import { Badge } from '../Badge';

describe('Badge', () => {
  it('renders children', () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('renders numeric count', () => {
    render(<Badge>99</Badge>);
    expect(screen.getByText('99')).toBeInTheDocument();
  });

  it('applies primary variant by default', () => {
    render(<Badge>Badge</Badge>);
    expect(screen.getByText('Badge')).toHaveClass('bg-zombie-flesh-500');
  });

  it('applies success variant', () => {
    render(<Badge variant="success">Success</Badge>);
    expect(screen.getByText('Success')).toHaveClass('bg-zombie-toxic-500');
  });

  it('applies danger variant', () => {
    render(<Badge variant="danger">Danger</Badge>);
    expect(screen.getByText('Danger')).toHaveClass('bg-zombie-blood-500');
  });

  it('applies info variant', () => {
    render(<Badge variant="info">Info</Badge>);
    expect(screen.getByText('Info')).toHaveClass('bg-soul-500');
  });

  it('renders small size', () => {
    render(<Badge size="sm">Small</Badge>);
    expect(screen.getByText('Small')).toHaveClass('text-xs', 'px-1.5', 'py-0.5');
  });

  it('renders medium size by default', () => {
    render(<Badge>Medium</Badge>);
    expect(screen.getByText('Medium')).toHaveClass('text-sm', 'px-2', 'py-1');
  });

  it('renders with dot indicator', () => {
    render(<Badge dot>With Dot</Badge>);
    expect(screen.getByTestId('badge-dot')).toBeInTheDocument();
  });

  it('renders with custom className', () => {
    render(<Badge className="custom-class">Badge</Badge>);
    expect(screen.getByText('Badge')).toHaveClass('custom-class');
  });
});

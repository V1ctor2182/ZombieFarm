/**
 * IconButton Component Tests
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IconButton } from '../IconButton';

describe('IconButton', () => {
  const TestIcon = () => <span data-testid="test-icon">🔥</span>;

  it('renders icon', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Fire" />);
    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
  });

  it('requires aria-label', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Fire button" />);
    expect(screen.getByRole('button')).toHaveAccessibleName('Fire button');
  });

  it('triggers onClick when clicked', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();
    render(<IconButton icon={<TestIcon />} aria-label="Click" onClick={handleClick} />);
    await user.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalled();
  });

  it('renders small size', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Small" size="sm" />);
    expect(screen.getByRole('button')).toHaveClass('w-8', 'h-8');
  });

  it('renders medium size by default', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Medium" />);
    expect(screen.getByRole('button')).toHaveClass('w-10', 'h-10');
  });

  it('renders large size', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Large" size="lg" />);
    expect(screen.getByRole('button')).toHaveClass('w-12', 'h-12');
  });

  it('applies primary variant by default', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Primary" />);
    expect(screen.getByRole('button')).toHaveClass('bg-zombie-flesh-500');
  });

  it('applies ghost variant', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Ghost" variant="ghost" />);
    expect(screen.getByRole('button')).toHaveClass('bg-transparent');
  });

  it('applies danger variant', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Danger" variant="danger" />);
    expect(screen.getByRole('button')).toHaveClass('bg-zombie-blood-500');
  });

  it('disables button', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Disabled" disabled />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('does not trigger onClick when disabled', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();
    render(
      <IconButton icon={<TestIcon />} aria-label="Disabled" disabled onClick={handleClick} />
    );
    await user.click(screen.getByRole('button'));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('renders with custom className', () => {
    render(<IconButton icon={<TestIcon />} aria-label="Custom" className="custom-class" />);
    expect(screen.getByRole('button')).toHaveClass('custom-class');
  });
});

/**
 * Card Component Tests
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Card } from '../Card';

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('renders with title', () => {
    render(<Card title="Card Title">Content</Card>);
    expect(screen.getByText('Card Title')).toBeInTheDocument();
  });

  it('renders with footer', () => {
    render(<Card footer={<div>Footer content</div>}>Content</Card>);
    expect(screen.getByText('Footer content')).toBeInTheDocument();
  });

  it('is clickable when onClick is provided', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();
    render(<Card onClick={handleClick}>Clickable card</Card>);
    await user.click(screen.getByText('Clickable card'));
    expect(handleClick).toHaveBeenCalled();
  });

  it('applies hover effect when clickable', () => {
    render(<Card onClick={() => {}}>Clickable</Card>);
    const card = screen.getByText('Clickable').parentElement;
    expect(card).toHaveClass('cursor-pointer', 'hover:border-zombie-flesh-500');
  });

  it('does not apply hover effect when not clickable', () => {
    render(<Card>Not clickable</Card>);
    const card = screen.getByText('Not clickable').parentElement;
    expect(card).not.toHaveClass('cursor-pointer');
  });

  it('renders with custom className', () => {
    render(<Card className="custom-class">Content</Card>);
    expect(screen.getByText('Content').parentElement).toHaveClass('custom-class');
  });

  it('has proper structure with title and footer', () => {
    render(
      <Card title="Title" footer={<div>Footer</div>}>
        Body
      </Card>
    );
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });
});

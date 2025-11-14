/**
 * Stack Component Tests
 */

import { render, screen } from '@testing-library/react';
import { Stack } from '../Stack';

describe('Stack', () => {
  it('renders children', () => {
    render(
      <Stack>
        <div>Item 1</div>
        <div>Item 2</div>
      </Stack>
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('applies vertical direction by default', () => {
    render(<Stack>Content</Stack>);
    expect(screen.getByText('Content').parentElement).toHaveClass('flex-col');
  });

  it('applies horizontal direction', () => {
    render(<Stack direction="horizontal">Content</Stack>);
    expect(screen.getByText('Content').parentElement).toHaveClass('flex-row');
  });

  it('applies gap', () => {
    render(<Stack gap={6}>Content</Stack>);
    expect(screen.getByText('Content').parentElement).toHaveClass('gap-6');
  });

  it('applies center alignment', () => {
    render(<Stack align="center">Content</Stack>);
    expect(screen.getByText('Content').parentElement).toHaveClass('items-center');
  });

  it('applies custom className', () => {
    render(<Stack className="custom-class">Content</Stack>);
    expect(screen.getByText('Content').parentElement).toHaveClass('custom-class');
  });
});

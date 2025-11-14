/**
 * Panel Component Tests
 */

import { render, screen } from '@testing-library/react';
import { Panel } from '../Panel';

describe('Panel', () => {
  it('renders children', () => {
    render(<Panel>Panel content</Panel>);
    expect(screen.getByText('Panel content')).toBeInTheDocument();
  });

  it('renders with title', () => {
    render(<Panel title="Panel Title">Content</Panel>);
    expect(screen.getByText('Panel Title')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<Panel className="custom-class">Content</Panel>);
    const panel = container.firstChild as HTMLElement;
    expect(panel).toHaveClass('custom-class');
  });

  it('applies padding by default', () => {
    render(<Panel>Content</Panel>);
    const contentDiv = screen.getByText('Content');
    expect(contentDiv).toHaveClass('p-4');
  });

  it('removes padding when noPadding is true', () => {
    render(<Panel noPadding>Content</Panel>);
    const contentDiv = screen.getByText('Content');
    expect(contentDiv).toHaveClass('p-0');
  });
});

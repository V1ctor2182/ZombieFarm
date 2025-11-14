/**
 * Grid Component Tests
 */

import { render, screen } from '@testing-library/react';
import { Grid } from '../Grid';

describe('Grid', () => {
  it('renders children', () => {
    render(
      <Grid>
        <div>Item 1</div>
        <div>Item 2</div>
      </Grid>
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('applies 2 columns by default', () => {
    render(<Grid>Content</Grid>);
    expect(screen.getByText('Content').parentElement).toHaveClass('grid-cols-2');
  });

  it('applies custom column count', () => {
    render(<Grid cols={4}>Content</Grid>);
    expect(screen.getByText('Content').parentElement).toHaveClass('grid-cols-4');
  });

  it('applies gap', () => {
    render(<Grid gap={6}>Content</Grid>);
    expect(screen.getByText('Content').parentElement).toHaveClass('gap-6');
  });

  it('applies custom className', () => {
    render(<Grid className="custom-class">Content</Grid>);
    expect(screen.getByText('Content').parentElement).toHaveClass('custom-class');
  });
});

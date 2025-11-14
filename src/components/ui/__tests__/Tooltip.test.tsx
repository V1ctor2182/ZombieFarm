/**
 * Tooltip Component Tests
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tooltip } from '../Tooltip';

describe('Tooltip', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('renders children', () => {
    render(
      <Tooltip content="Tooltip text">
        <button>Hover me</button>
      </Tooltip>
    );
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('shows tooltip on hover', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Tooltip content="Tooltip text">
        <button>Hover me</button>
      </Tooltip>
    );

    await user.hover(screen.getByRole('button'));
    jest.advanceTimersByTime(200);

    await waitFor(() => {
      expect(screen.getByText('Tooltip text')).toBeInTheDocument();
    });
  });

  it('hides tooltip on mouse leave', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Tooltip content="Tooltip text">
        <button>Hover me</button>
      </Tooltip>
    );

    await user.hover(screen.getByRole('button'));
    jest.advanceTimersByTime(200);
    await user.unhover(screen.getByRole('button'));

    await waitFor(() => {
      expect(screen.queryByText('Tooltip text')).not.toBeInTheDocument();
    });
  });

  it('respects delay prop', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Tooltip content="Tooltip text" delay={500}>
        <button>Hover me</button>
      </Tooltip>
    );

    await user.hover(screen.getByRole('button'));
    jest.advanceTimersByTime(300);
    expect(screen.queryByText('Tooltip text')).not.toBeInTheDocument();

    jest.advanceTimersByTime(200);
    await waitFor(() => {
      expect(screen.getByText('Tooltip text')).toBeInTheDocument();
    });
  });

  it('positions tooltip on top by default', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Tooltip content="Tooltip text">
        <button>Hover me</button>
      </Tooltip>
    );

    await user.hover(screen.getByRole('button'));
    jest.advanceTimersByTime(200);

    await waitFor(() => {
      const tooltip = screen.getByText('Tooltip text').parentElement;
      expect(tooltip).toHaveClass('bottom-full');
    });
  });

  it('positions tooltip on bottom', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Tooltip content="Tooltip text" position="bottom">
        <button>Hover me</button>
      </Tooltip>
    );

    await user.hover(screen.getByRole('button'));
    jest.advanceTimersByTime(200);

    await waitFor(() => {
      const tooltip = screen.getByText('Tooltip text').parentElement;
      expect(tooltip).toHaveClass('top-full');
    });
  });

  it('positions tooltip on left', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Tooltip content="Tooltip text" position="left">
        <button>Hover me</button>
      </Tooltip>
    );

    await user.hover(screen.getByRole('button'));
    jest.advanceTimersByTime(200);

    await waitFor(() => {
      const tooltip = screen.getByText('Tooltip text').parentElement;
      expect(tooltip).toHaveClass('right-full');
    });
  });

  it('positions tooltip on right', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Tooltip content="Tooltip text" position="right">
        <button>Hover me</button>
      </Tooltip>
    );

    await user.hover(screen.getByRole('button'));
    jest.advanceTimersByTime(200);

    await waitFor(() => {
      const tooltip = screen.getByText('Tooltip text').parentElement;
      expect(tooltip).toHaveClass('left-full');
    });
  });

  it('does not show when disabled', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Tooltip content="Tooltip text" disabled>
        <button>Hover me</button>
      </Tooltip>
    );

    await user.hover(screen.getByRole('button'));
    jest.advanceTimersByTime(200);

    expect(screen.queryByText('Tooltip text')).not.toBeInTheDocument();
  });
});

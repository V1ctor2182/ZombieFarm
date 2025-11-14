/**
 * Slider Component Tests
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Slider } from '../Slider';

describe('Slider', () => {
  it('renders with value', () => {
    render(<Slider value={50} onChange={() => {}} />);
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });

  it('shows correct aria attributes', () => {
    render(<Slider value={30} min={0} max={100} onChange={() => {}} />);
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('aria-valuenow', '30');
    expect(slider).toHaveAttribute('aria-valuemin', '0');
    expect(slider).toHaveAttribute('aria-valuemax', '100');
  });

  it('renders with label', () => {
    render(<Slider value={50} onChange={() => {}} label="Volume" />);
    expect(screen.getByText('Volume')).toBeInTheDocument();
  });

  it('shows value label when showValue is true', () => {
    render(<Slider value={75} onChange={() => {}} showValue />);
    expect(screen.getByText('75')).toBeInTheDocument();
  });

  it('calls onChange when value changes', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(<Slider value={50} onChange={handleChange} />);

    // Note: Testing slider drag is complex, so we'll test keyboard controls
    const slider = screen.getByRole('slider');
    slider.focus();
    await user.keyboard('{ArrowRight}');

    expect(handleChange).toHaveBeenCalled();
  });

  it('increments value with arrow keys', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(<Slider value={50} onChange={handleChange} step={10} />);

    const slider = screen.getByRole('slider');
    slider.focus();
    await user.keyboard('{ArrowRight}');

    expect(handleChange).toHaveBeenCalledWith(60);
  });

  it('decrements value with arrow keys', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(<Slider value={50} onChange={handleChange} step={10} />);

    const slider = screen.getByRole('slider');
    slider.focus();
    await user.keyboard('{ArrowLeft}');

    expect(handleChange).toHaveBeenCalledWith(40);
  });

  it('respects min value', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(<Slider value={0} min={0} max={100} onChange={handleChange} />);

    const slider = screen.getByRole('slider');
    slider.focus();
    await user.keyboard('{ArrowLeft}');

    expect(handleChange).not.toHaveBeenCalled();
  });

  it('respects max value', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(<Slider value={100} min={0} max={100} onChange={handleChange} />);

    const slider = screen.getByRole('slider');
    slider.focus();
    await user.keyboard('{ArrowRight}');

    expect(handleChange).not.toHaveBeenCalled();
  });

  it('renders disabled slider', () => {
    render(<Slider value={50} onChange={() => {}} disabled />);
    expect(screen.getByRole('slider')).toHaveClass('cursor-not-allowed', 'opacity-50');
  });

  it('does not change value when disabled', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(<Slider value={50} onChange={handleChange} disabled />);

    const slider = screen.getByRole('slider');
    slider.focus();
    await user.keyboard('{ArrowRight}');

    expect(handleChange).not.toHaveBeenCalled();
  });
});

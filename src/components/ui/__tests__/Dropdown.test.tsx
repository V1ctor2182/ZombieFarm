/**
 * Dropdown Component Tests
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dropdown } from '../Dropdown';

describe('Dropdown', () => {
  const options = [
    { value: '1', label: 'Option 1' },
    { value: '2', label: 'Option 2' },
    { value: '3', label: 'Option 3' },
  ];

  it('renders with placeholder', () => {
    render(<Dropdown options={options} placeholder="Select..." />);
    expect(screen.getByText('Select...')).toBeInTheDocument();
  });

  it('renders with label', () => {
    render(<Dropdown options={options} label="Choose option" />);
    expect(screen.getByText('Choose option')).toBeInTheDocument();
  });

  it('shows options when clicked', async () => {
    const user = userEvent.setup();
    render(<Dropdown options={options} placeholder="Select" />);

    await user.click(screen.getByRole('button'));

    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
    expect(screen.getByText('Option 3')).toBeInTheDocument();
  });

  it('selects option on click', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();

    render(<Dropdown options={options} onChange={handleChange} />);

    await user.click(screen.getByRole('button'));
    await user.click(screen.getByText('Option 2'));

    expect(handleChange).toHaveBeenCalledWith('2');
    expect(screen.getByText('Option 2')).toBeInTheDocument();
  });

  it('closes dropdown after selection', async () => {
    const user = userEvent.setup();
    render(<Dropdown options={options} />);

    await user.click(screen.getByRole('button'));
    await user.click(screen.getByText('Option 1'));

    expect(screen.queryByText('Option 3')).not.toBeInTheDocument();
  });

  it('supports controlled mode', () => {
    render(<Dropdown options={options} value="2" onChange={() => {}} />);
    expect(screen.getByText('Option 2')).toBeInTheDocument();
  });

  it('renders as disabled', () => {
    render(<Dropdown options={options} disabled />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('supports keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<Dropdown options={options} />);

    const button = screen.getByRole('button');
    button.focus();
    await user.keyboard('{Enter}');

    expect(screen.getByText('Option 1')).toBeInTheDocument();

    await user.keyboard('{ArrowDown}');
    await user.keyboard('{Enter}');

    expect(screen.getByText('Option 1')).toBeInTheDocument();
  });

  it('renders with error state', () => {
    render(<Dropdown options={options} error="Required field" />);
    expect(screen.getByText('Required field')).toBeInTheDocument();
  });
});

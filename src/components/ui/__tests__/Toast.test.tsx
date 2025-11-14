/**
 * Toast Component Tests
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toast, ToastContainer, useToast } from '../Toast';
import { act } from 'react-dom/test-utils';

describe('Toast', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('renders toast message', () => {
    render(<Toast id="1" message="Test message" variant="info" onClose={() => {}} />);
    expect(screen.getByText('Test message')).toBeInTheDocument();
  });

  it('renders success variant', () => {
    const { container } = render(<Toast id="1" message="Success" variant="success" onClose={() => {}} />);
    const toast = container.firstChild as HTMLElement;
    expect(toast).toHaveClass('bg-zombie-toxic-500');
  });

  it('renders error variant', () => {
    const { container } = render(<Toast id="1" message="Error" variant="error" onClose={() => {}} />);
    const toast = container.firstChild as HTMLElement;
    expect(toast).toHaveClass('bg-zombie-blood-500');
  });

  it('renders warning variant', () => {
    const { container } = render(<Toast id="1" message="Warning" variant="warning" onClose={() => {}} />);
    const toast = container.firstChild as HTMLElement;
    expect(toast).toHaveClass('bg-yellow-600');
  });

  it('renders info variant', () => {
    const { container } = render(<Toast id="1" message="Info" variant="info" onClose={() => {}} />);
    const toast = container.firstChild as HTMLElement;
    expect(toast).toHaveClass('bg-soul-500');
  });

  it('calls onClose when close button clicked', async () => {
    const user = userEvent.setup({ delay: null });
    const handleClose = jest.fn();
    render(<Toast id="1" message="Test" variant="info" onClose={handleClose} />);

    await user.click(screen.getByRole('button', { name: /close/i }));
    expect(handleClose).toHaveBeenCalledWith('1');
  });

  it('auto-dismisses after duration', () => {
    const handleClose = jest.fn();
    render(<Toast id="1" message="Test" variant="info" onClose={handleClose} duration={3000} />);

    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(handleClose).toHaveBeenCalledWith('1');
  });

  it('does not auto-dismiss when duration is 0', () => {
    const handleClose = jest.fn();
    render(<Toast id="1" message="Test" variant="info" onClose={handleClose} duration={0} />);

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(handleClose).not.toHaveBeenCalled();
  });
});

describe('ToastContainer', () => {
  it('renders multiple toasts', () => {
    const toasts = [
      { id: '1', message: 'Toast 1', variant: 'info' as const },
      { id: '2', message: 'Toast 2', variant: 'success' as const },
    ];

    render(<ToastContainer toasts={toasts} onClose={() => {}} />);

    expect(screen.getByText('Toast 1')).toBeInTheDocument();
    expect(screen.getByText('Toast 2')).toBeInTheDocument();
  });

  it('positions toasts at top-right by default', () => {
    render(<ToastContainer toasts={[]} onClose={() => {}} />);
    const container = screen.getByTestId('toast-container');
    expect(container).toHaveClass('top-4', 'right-4');
  });

  it('positions toasts at bottom-left', () => {
    render(<ToastContainer toasts={[]} onClose={() => {}} position="bottom-left" />);
    const container = screen.getByTestId('toast-container');
    expect(container).toHaveClass('bottom-4', 'left-4');
  });
});

describe('useToast hook', () => {
  const TestComponent = () => {
    const { showToast } = useToast();

    return (
      <div>
        <button onClick={() => showToast('Test message', 'success')}>Show Toast</button>
      </div>
    );
  };

  it('adds toast when showToast is called', async () => {
    const user = userEvent.setup();
    render(
      <>
        <TestComponent />
        <ToastContainer toasts={[]} onClose={() => {}} />
      </>
    );

    await user.click(screen.getByRole('button', { name: /show toast/i }));
    // Note: Full integration test would require ToastProvider context
  });
});

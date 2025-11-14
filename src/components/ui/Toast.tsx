/**
 * Toast Component
 *
 * A toast notification system with auto-dismiss and stacking.
 */

import { useEffect, createContext, useContext, useState, ReactNode } from 'react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastData {
  id: string;
  message: string;
  variant: ToastVariant;
  duration?: number;
}

export interface ToastProps extends ToastData {
  onClose: (id: string) => void;
}

/**
 * Individual Toast component
 */
export const Toast = ({ id, message, variant, duration = 3000, onClose }: ToastProps) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => onClose(id), duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  const variantClasses = {
    success: 'bg-zombie-toxic-500',
    error: 'bg-zombie-blood-500',
    warning: 'bg-yellow-600',
    info: 'bg-soul-500',
  };

  return (
    <div
      className={[
        'flex',
        'items-center',
        'gap-3',
        'p-4',
        'rounded-lg',
        'shadow-lg',
        'text-white',
        'animate-slide-up',
        variantClasses[variant],
      ].join(' ')}
    >
      <div className="flex-1">{message}</div>
      <button
        onClick={() => onClose(id)}
        aria-label="Close toast"
        className="text-white/80 hover:text-white transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};

export interface ToastContainerProps {
  toasts: ToastData[];
  onClose: (id: string) => void;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

/**
 * Toast container for managing multiple toasts
 */
export const ToastContainer = ({
  toasts,
  onClose,
  position = 'top-right',
}: ToastContainerProps) => {
  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
  };

  return (
    <div
      data-testid="toast-container"
      className={['fixed', 'z-50', 'flex', 'flex-col', 'gap-2', 'w-80', positionClasses[position]].join(' ')}
    >
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onClose={onClose} />
      ))}
    </div>
  );
};

// Toast context for managing toasts globally
interface ToastContextValue {
  showToast: (message: string, variant: ToastVariant, duration?: number) => void;
  hideToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const showToast = (message: string, variant: ToastVariant, duration = 3000) => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [...prev, { id, message, variant, duration }]);
  };

  const hideToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}
      <ToastContainer toasts={toasts} onClose={hideToast} />
    </ToastContext.Provider>
  );
};

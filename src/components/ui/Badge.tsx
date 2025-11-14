/**
 * Badge Component
 *
 * A small badge for displaying counts, notifications, or status indicators.
 */

import { ReactNode } from 'react';

export interface BadgeProps {
  /** Badge content */
  children: ReactNode;
  /** Color variant */
  variant?: 'primary' | 'success' | 'danger' | 'info';
  /** Size */
  size?: 'sm' | 'md';
  /** Show dot indicator */
  dot?: boolean;
  /** Custom className */
  className?: string;
}

/**
 * Badge component
 */
export const Badge = ({
  children,
  variant = 'primary',
  size = 'md',
  dot = false,
  className = '',
}: BadgeProps) => {
  const variantClasses = {
    primary: 'bg-zombie-flesh-500 text-white',
    success: 'bg-zombie-toxic-500 text-white',
    danger: 'bg-zombie-blood-500 text-white',
    info: 'bg-soul-500 text-white',
  };

  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2 py-1',
  };

  return (
    <span
      className={[
        'inline-flex',
        'items-center',
        'gap-1',
        'rounded-full',
        'font-semibold',
        variantClasses[variant],
        sizeClasses[size],
        className,
      ].join(' ')}
    >
      {dot && (
        <span
          data-testid="badge-dot"
          className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"
        />
      )}
      {children}
    </span>
  );
};

Badge.displayName = 'Badge';

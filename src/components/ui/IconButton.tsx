/**
 * IconButton Component
 *
 * A button that displays only an icon, useful for toolbars and compact UIs.
 */

import { forwardRef, ButtonHTMLAttributes, ReactNode } from 'react';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon to display */
  icon: ReactNode;
  /** Button size */
  size?: 'sm' | 'md' | 'lg';
  /** Button variant */
  variant?: 'primary' | 'ghost' | 'danger';
  /** Required aria-label for accessibility */
  'aria-label': string;
}

/**
 * IconButton component
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      size = 'md',
      variant = 'primary',
      disabled = false,
      className = '',
      type = 'button',
      ...rest
    },
    ref
  ) => {
    const sizeClasses = {
      sm: 'w-8 h-8 text-sm',
      md: 'w-10 h-10 text-base',
      lg: 'w-12 h-12 text-lg',
    };

    const variantClasses = {
      primary: 'bg-zombie-flesh-500 hover:bg-zombie-flesh-600 text-white',
      ghost: 'bg-transparent hover:bg-dark-hover text-dark-text',
      danger: 'bg-zombie-blood-500 hover:bg-zombie-blood-600 text-white',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={[
          'inline-flex',
          'items-center',
          'justify-center',
          'rounded-full',
          'transition-all',
          'duration-200',
          'focus:outline-none',
          'focus:ring-2',
          'focus:ring-zombie-toxic-500',
          'focus:ring-offset-2',
          'focus:ring-offset-dark-bg',
          sizeClasses[size],
          variantClasses[variant],
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95',
          className,
        ].join(' ')}
        {...rest}
      >
        {icon}
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';

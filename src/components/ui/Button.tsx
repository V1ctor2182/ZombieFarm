/**
 * Button Component
 *
 * A flexible button component with support for variants, sizes, loading states,
 * and icons. Styled with zombie theme colors from Tailwind config.
 *
 * @example
 * ```tsx
 * <Button variant="primary" size="md" onClick={handleClick}>
 *   Click me
 * </Button>
 *
 * <Button loading iconLeft={<Icon />}>
 *   Loading...
 * </Button>
 * ```
 */

import { forwardRef, ButtonHTMLAttributes, ReactNode } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Button variant style */
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  /** Button size */
  size?: 'sm' | 'md' | 'lg';
  /** Show loading spinner */
  loading?: boolean;
  /** Icon to display on the left */
  iconLeft?: ReactNode;
  /** Icon to display on the right */
  iconRight?: ReactNode;
  /** Full width button */
  fullWidth?: boolean;
  /** Button children (text/elements) */
  children: ReactNode;
}

/**
 * Button component with zombie theme styling
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      iconLeft,
      iconRight,
      fullWidth = false,
      className = '',
      children,
      type = 'button',
      onClick,
      ...rest
    },
    ref
  ) => {
    // Variant styles
    const variantClasses = {
      primary: 'bg-zombie-flesh-500 hover:bg-zombie-flesh-600 text-white border-zombie-flesh-700',
      secondary: 'bg-dark-surface hover:bg-dark-hover text-dark-text border-dark-border',
      danger: 'bg-zombie-blood-500 hover:bg-zombie-blood-600 text-white border-zombie-blood-700',
      ghost: 'bg-transparent hover:bg-dark-hover text-dark-text border-transparent',
    };

    // Size styles
    const sizeClasses = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
    };

    // Compute disabled state (disabled or loading)
    const isDisabled = disabled || loading;

    // Base classes
    const baseClasses = [
      'relative',
      'inline-flex',
      'items-center',
      'justify-center',
      'gap-2',
      'font-medium',
      'rounded',
      'border-2',
      'transition-all',
      'duration-200',
      'focus:outline-none',
      'focus:ring-2',
      'focus:ring-zombie-toxic-500',
      'focus:ring-offset-2',
      'focus:ring-offset-dark-bg',
    ];

    // Disabled/loading styles
    const stateClasses = isDisabled
      ? ['opacity-50', 'cursor-not-allowed']
      : ['cursor-pointer', 'active:scale-95'];

    // Width classes
    const widthClasses = fullWidth ? ['w-full'] : [];

    const allClasses = [
      ...baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      ...stateClasses,
      ...widthClasses,
      className,
    ].join(' ');

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!isDisabled && onClick) {
        onClick(e);
      }
    };

    return (
      <button
        ref={ref}
        type={type}
        className={allClasses}
        disabled={isDisabled}
        aria-busy={loading}
        onClick={handleClick}
        {...rest}
      >
        {/* Loading spinner */}
        {loading && (
          <div
            className="absolute inset-0 flex items-center justify-center"
            data-testid="button-spinner"
          >
            <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Content wrapper - hidden when loading */}
        <div className={`flex items-center gap-2 ${loading ? 'opacity-0' : ''}`}>
          {iconLeft && <span className="flex-shrink-0">{iconLeft}</span>}
          <span>{children}</span>
          {iconRight && <span className="flex-shrink-0">{iconRight}</span>}
        </div>
      </button>
    );
  }
);

Button.displayName = 'Button';

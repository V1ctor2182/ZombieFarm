/**
 * Input Component
 *
 * A text input component with validation states, labels, and helper text.
 * Supports text, number, email, and password input types.
 *
 * @example
 * ```tsx
 * <Input
 *   label="Username"
 *   placeholder="Enter username"
 *   error="Username is required"
 *   required
 * />
 * ```
 */

import { forwardRef, InputHTMLAttributes, useId } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Input label */
  label?: string;
  /** Error message to display */
  error?: string;
  /** Show success state */
  success?: boolean;
  /** Helper text below input */
  helperText?: string;
  /** Full width input */
  fullWidth?: boolean;
}

/**
 * Input component with zombie theme styling
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      success,
      helperText,
      fullWidth = false,
      disabled = false,
      required = false,
      className = '',
      id: providedId,
      type = 'text',
      ...rest
    },
    ref
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const helperId = `${id}-helper`;
    const errorId = `${id}-error`;

    // Determine border color based on state
    const getBorderColor = () => {
      if (error) return 'border-zombie-blood-500 focus:ring-zombie-blood-500';
      if (success) return 'border-zombie-toxic-500 focus:ring-zombie-toxic-500';
      return 'border-dark-border focus:ring-zombie-flesh-500';
    };

    const inputClasses = [
      'px-3',
      'py-2',
      'bg-dark-surface',
      'text-dark-text',
      'border-2',
      'rounded',
      'transition-all',
      'duration-200',
      'focus:outline-none',
      'focus:ring-2',
      'focus:ring-offset-2',
      'focus:ring-offset-dark-bg',
      'placeholder:text-dark-textDim',
      getBorderColor(),
      disabled ? 'opacity-50 cursor-not-allowed' : '',
      className,
    ].join(' ');

    const containerClasses = [fullWidth ? 'w-full' : ''].join(' ');

    return (
      <div className={containerClasses}>
        {/* Label */}
        {label && (
          <label htmlFor={id} className="block mb-1 text-sm font-medium text-dark-text">
            {label}
            {required && <span className="text-zombie-blood-500 ml-1">*</span>}
          </label>
        )}

        {/* Input wrapper with icon */}
        <div className="relative">
          <input
            ref={ref}
            id={id}
            type={type}
            disabled={disabled}
            required={required}
            className={inputClasses}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={
              error ? errorId : helperText ? helperId : undefined
            }
            {...rest}
          />

          {/* Success/Error icons */}
          {success && !error && (
            <div
              className="absolute right-3 top-1/2 -translate-y-1/2"
              data-testid="input-success-icon"
            >
              <svg
                className="w-5 h-5 text-zombie-toxic-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          )}

          {error && (
            <div
              className="absolute right-3 top-1/2 -translate-y-1/2"
              data-testid="input-error-icon"
            >
              <svg
                className="w-5 h-5 text-zombie-blood-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          )}
        </div>

        {/* Helper text */}
        {helperText && (
          <p id={helperId} className="mt-1 text-sm text-dark-textDim">
            {helperText}
          </p>
        )}

        {/* Error text */}
        {error && (
          <p id={errorId} className="mt-1 text-sm text-zombie-blood-400">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

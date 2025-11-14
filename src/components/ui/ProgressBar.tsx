/**
 * ProgressBar Component
 *
 * A progress bar component with horizontal/vertical orientations and color variants.
 */

import { clamp } from '../../lib/utils/math';

export interface ProgressBarProps {
  /** Current value */
  value: number;
  /** Maximum value */
  max: number;
  /** Label text */
  label?: string;
  /** Show percentage text */
  showPercentage?: boolean;
  /** Orientation */
  orientation?: 'horizontal' | 'vertical';
  /** Color variant */
  color?: 'primary' | 'success' | 'danger';
  /** Custom className */
  className?: string;
}

/**
 * ProgressBar component
 */
export const ProgressBar = ({
  value,
  max,
  label,
  showPercentage = false,
  orientation = 'horizontal',
  color = 'primary',
  className = '',
}: ProgressBarProps) => {
  const percentage = clamp((value / max) * 100, 0, 100);

  const colorClasses = {
    primary: 'bg-zombie-flesh-500',
    success: 'bg-zombie-toxic-500',
    danger: 'bg-zombie-blood-500',
  };

  const isHorizontal = orientation === 'horizontal';

  return (
    <div className={className}>
      {/* Label and percentage */}
      {(label || showPercentage) && (
        <div className="flex justify-between mb-1 text-sm text-dark-text">
          {label && <span>{label}</span>}
          {showPercentage && <span>{Math.round(percentage)}%</span>}
        </div>
      )}

      {/* Progress bar */}
      <div
        className={[
          'bg-dark-surface',
          'rounded-full',
          'overflow-hidden',
          'border',
          'border-dark-border',
          isHorizontal ? 'w-full h-4' : 'h-32 w-4',
        ].join(' ')}
      >
        <div
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
          className={[
            colorClasses[color],
            'h-full',
            'transition-all',
            'duration-300',
            'rounded-full',
          ].join(' ')}
          style={
            isHorizontal
              ? { width: `${percentage}%` }
              : { height: `${percentage}%` }
          }
        />
      </div>
    </div>
  );
};

ProgressBar.displayName = 'ProgressBar';

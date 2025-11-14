/**
 * Slider Component
 *
 * A slider input for selecting numeric values.
 */

import { clamp } from '../../lib/utils/math';

export interface SliderProps {
  /** Current value */
  value: number;
  /** Change handler */
  onChange: (value: number) => void;
  /** Minimum value */
  min?: number;
  /** Maximum value */
  max?: number;
  /** Step increment */
  step?: number;
  /** Label */
  label?: string;
  /** Show value label */
  showValue?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Custom className */
  className?: string;
}

/**
 * Slider component
 */
export const Slider = ({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = false,
  disabled = false,
  className = '',
}: SliderProps) => {
  const percentage = ((value - min) / (max - min)) * 100;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!disabled) {
      onChange(Number(e.target.value));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const newValue = clamp(value + step, min, max);
      if (newValue !== value) onChange(newValue);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      const newValue = clamp(value - step, min, max);
      if (newValue !== value) onChange(newValue);
    }
  };

  return (
    <div className={className}>
      {(label || showValue) && (
        <div className="flex justify-between mb-2 text-sm text-dark-text">
          {label && <span>{label}</span>}
          {showValue && <span className="font-semibold">{value}</span>}
        </div>
      )}

      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          role="slider"
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          className={[
            'w-full',
            'h-2',
            'bg-dark-surface',
            'rounded-full',
            'appearance-none',
            'cursor-pointer',
            '[&::-webkit-slider-thumb]:appearance-none',
            '[&::-webkit-slider-thumb]:w-4',
            '[&::-webkit-slider-thumb]:h-4',
            '[&::-webkit-slider-thumb]:bg-zombie-flesh-500',
            '[&::-webkit-slider-thumb]:rounded-full',
            '[&::-webkit-slider-thumb]:cursor-pointer',
            '[&::-moz-range-thumb]:w-4',
            '[&::-moz-range-thumb]:h-4',
            '[&::-moz-range-thumb]:bg-zombie-flesh-500',
            '[&::-moz-range-thumb]:rounded-full',
            '[&::-moz-range-thumb]:border-0',
            '[&::-moz-range-thumb]:cursor-pointer',
            disabled ? 'cursor-not-allowed opacity-50' : '',
          ].join(' ')}
          style={{
            background: `linear-gradient(to right, #3A4A2D ${percentage}%, #1A1A1A ${percentage}%)`,
          }}
        />
      </div>
    </div>
  );
};

Slider.displayName = 'Slider';

/**
 * Dropdown Component
 *
 * A select dropdown component with keyboard navigation.
 */

import { useState, useRef, useEffect, useId } from 'react';

export interface DropdownOption {
  value: string;
  label: string;
}

export interface DropdownProps {
  /** Options to display */
  options: DropdownOption[];
  /** Selected value */
  value?: string;
  /** Change handler */
  onChange?: (value: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Label */
  label?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Error message */
  error?: string;
  /** Custom className */
  className?: string;
}

/**
 * Dropdown component
 */
export const Dropdown = ({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  label,
  disabled = false,
  error,
  className = '',
}: DropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const selectedOption = options.find((opt) => opt.value === (value || selectedValue));

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleSelect = (optionValue: string) => {
    setSelectedValue(optionValue);
    onChange?.(optionValue);
    setIsOpen(false);
  };

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block mb-1 text-sm font-medium text-dark-text">
          {label}
        </label>
      )}

      <div ref={dropdownRef} className="relative">
        <button
          id={id}
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={[
            'w-full',
            'px-3',
            'py-2',
            'text-left',
            'bg-dark-surface',
            'border-2',
            'rounded',
            'transition-all',
            'focus:outline-none',
            'focus:ring-2',
            'focus:ring-zombie-flesh-500',
            error ? 'border-zombie-blood-500' : 'border-dark-border',
            disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
          ].join(' ')}
        >
          <span className={selectedOption ? 'text-dark-text' : 'text-dark-textDim'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            <svg
              className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </span>
        </button>

        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-dark-panel border-2 border-dark-border rounded shadow-lg max-h-60 overflow-auto">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleSelect(option.value)}
                className={[
                  'w-full',
                  'px-3',
                  'py-2',
                  'text-left',
                  'hover:bg-dark-hover',
                  'transition-colors',
                  option.value === (value || selectedValue)
                    ? 'bg-zombie-flesh-500 text-white'
                    : 'text-dark-text',
                ].join(' ')}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <p className="mt-1 text-sm text-zombie-blood-400">{error}</p>}
    </div>
  );
};

Dropdown.displayName = 'Dropdown';

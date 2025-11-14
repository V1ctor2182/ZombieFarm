/**
 * Tooltip Component
 *
 * A tooltip that appears on hover with configurable position and delay.
 */

import { useState, useRef, ReactNode, cloneElement, ReactElement } from 'react';

export interface TooltipProps {
  /** Tooltip content */
  content: ReactNode;
  /** Position of tooltip */
  position?: 'top' | 'bottom' | 'left' | 'right';
  /** Delay before showing (ms) */
  delay?: number;
  /** Disable tooltip */
  disabled?: boolean;
  /** Child element to attach tooltip to */
  children: ReactElement;
}

/**
 * Tooltip component
 */
export const Tooltip = ({
  content,
  position = 'top',
  delay = 200,
  disabled = false,
  children,
}: TooltipProps) => {
  const [show, setShow] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const handleMouseEnter = () => {
    if (disabled) return;
    timeoutRef.current = setTimeout(() => setShow(true), delay);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current !== undefined) {
      clearTimeout(timeoutRef.current);
    }
    setShow(false);
  };

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  // Clone element with event handlers (no ref access during render)
  // eslint-disable-next-line react-hooks/refs
  const wrappedChild = cloneElement(children, {
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
  });

  return (
    <div className="relative inline-block">
      {wrappedChild}
      {show && !disabled && (
        <div
          className={[
            'absolute',
            'z-50',
            'px-2',
            'py-1',
            'text-xs',
            'text-white',
            'bg-dark-bg',
            'border',
            'border-dark-border',
            'rounded',
            'whitespace-nowrap',
            'pointer-events-none',
            'animate-fade-in',
            positionClasses[position],
          ].join(' ')}
        >
          {content}
        </div>
      )}
    </div>
  );
};

Tooltip.displayName = 'Tooltip';

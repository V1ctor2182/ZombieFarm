/**
 * Stack Component
 *
 * A flexbox stack layout for arranging items vertically or horizontally.
 */

import { ReactNode } from 'react';

export interface StackProps {
  /** Stack direction */
  direction?: 'vertical' | 'horizontal';
  /** Gap between items */
  gap?: number;
  /** Alignment */
  align?: 'start' | 'center' | 'end' | 'stretch';
  /** Stack children */
  children: ReactNode;
  /** Custom className */
  className?: string;
}

/**
 * Stack component
 */
export const Stack = ({
  direction = 'vertical',
  gap = 4,
  align = 'stretch',
  children,
  className = '',
}: StackProps) => {
  const directionClass = direction === 'vertical' ? 'flex-col' : 'flex-row';

  const gapClasses: Record<number, string> = {
    0: 'gap-0',
    1: 'gap-1',
    2: 'gap-2',
    3: 'gap-3',
    4: 'gap-4',
    5: 'gap-5',
    6: 'gap-6',
    8: 'gap-8',
  };

  const alignClasses = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
  };

  return (
    <div
      className={[
        'flex',
        directionClass,
        gapClasses[gap] || 'gap-4',
        alignClasses[align],
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
};

Stack.displayName = 'Stack';

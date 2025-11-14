/**
 * Grid Component
 *
 * A grid layout component for organizing content.
 */

import { ReactNode } from 'react';

export interface GridProps {
  /** Number of columns */
  cols?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Gap size */
  gap?: number;
  /** Grid children */
  children: ReactNode;
  /** Custom className */
  className?: string;
}

/**
 * Grid component
 */
export const Grid = ({ cols = 2, gap = 4, children, className = '' }: GridProps) => {
  const colsClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6',
  };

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

  return (
    <div className={['grid', colsClasses[cols], gapClasses[gap] || 'gap-4', className].join(' ')}>
      {children}
    </div>
  );
};

Grid.displayName = 'Grid';

/**
 * Panel Component
 *
 * A bordered container panel for grouping content.
 */

import { ReactNode } from 'react';

export interface PanelProps {
  /** Panel title */
  title?: string;
  /** Panel content */
  children: ReactNode;
  /** Remove padding */
  noPadding?: boolean;
  /** Custom className */
  className?: string;
}

/**
 * Panel component
 */
export const Panel = ({ title, children, noPadding = false, className = '' }: PanelProps) => {
  return (
    <div
      className={[
        'bg-dark-panel',
        'border-2',
        'border-dark-border',
        'rounded-lg',
        'overflow-hidden',
        className,
      ].join(' ')}
    >
      {title && (
        <div className="px-4 py-3 border-b border-dark-border bg-dark-surface">
          <h3 className="text-lg font-semibold text-dark-text">{title}</h3>
        </div>
      )}
      <div className={noPadding ? 'p-0' : 'p-4'}>{children}</div>
    </div>
  );
};

Panel.displayName = 'Panel';

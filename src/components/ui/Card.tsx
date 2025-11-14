/**
 * Card Component
 *
 * A card container for displaying content with optional title and footer.
 */

import { ReactNode } from 'react';

export interface CardProps {
  /** Card title */
  title?: string;
  /** Card content */
  children: ReactNode;
  /** Card footer */
  footer?: ReactNode;
  /** Click handler (makes card clickable) */
  onClick?: () => void;
  /** Custom className */
  className?: string;
}

/**
 * Card component
 */
export const Card = ({ title, children, footer, onClick, className = '' }: CardProps) => {
  const isClickable = !!onClick;

  return (
    <div
      className={[
        'bg-dark-panel',
        'border-2',
        'border-dark-border',
        'rounded-lg',
        'overflow-hidden',
        'transition-all',
        'duration-200',
        isClickable ? 'cursor-pointer hover:border-zombie-flesh-500' : '',
        className,
      ].join(' ')}
      onClick={onClick}
    >
      {title && (
        <div className="px-4 py-3 border-b border-dark-border">
          <h3 className="text-lg font-semibold text-dark-text">{title}</h3>
        </div>
      )}
      <div className="px-4 py-3">{children}</div>
      {footer && (
        <div className="px-4 py-3 border-t border-dark-border bg-dark-surface">{footer}</div>
      )}
    </div>
  );
};

Card.displayName = 'Card';

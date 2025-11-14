/**
 * Skeleton Component
 *
 * A skeleton loader for displaying placeholder content.
 */

export interface SkeletonProps {
  /** Skeleton variant */
  variant?: 'rectangle' | 'circle';
  /** Width */
  width?: string | number;
  /** Height */
  height?: string | number;
  /** Number of skeleton lines */
  count?: number;
  /** Custom className */
  className?: string;
}

/**
 * Skeleton component
 */
export const Skeleton = ({
  variant = 'rectangle',
  width = '100%',
  height = '20px',
  count = 1,
  className = '',
}: SkeletonProps) => {
  const baseClasses = ['bg-dark-surface', 'animate-pulse'];

  const variantClass = variant === 'circle' ? 'rounded-full' : 'rounded';

  const skeletonElement = (key?: number) => (
    <div
      key={key}
      data-testid="skeleton"
      className={[...baseClasses, variantClass, className].join(' ')}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
      }}
    />
  );

  if (count === 1) {
    return skeletonElement();
  }

  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => skeletonElement(i))}
    </div>
  );
};

Skeleton.displayName = 'Skeleton';

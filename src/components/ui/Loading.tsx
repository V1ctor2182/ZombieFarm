/**
 * Loading Component
 *
 * A loading spinner component.
 */

export interface LoadingProps {
  /** Loading text */
  text?: string;
  /** Spinner size */
  size?: 'sm' | 'md' | 'lg';
  /** Fullscreen overlay */
  fullscreen?: boolean;
  /** Custom className */
  className?: string;
}

/**
 * Loading component
 */
export const Loading = ({ text, size = 'md', fullscreen = false, className = '' }: LoadingProps) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-4',
  };

  const spinner = (
    <div
      data-testid="loading-spinner"
      className={[
        sizeClasses[size],
        'border-zombie-flesh-500',
        'border-t-transparent',
        'rounded-full',
        'animate-spin',
      ].join(' ')}
    />
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
        <div className="flex flex-col items-center gap-4">
          {spinner}
          {text && <p className="text-dark-text">{text}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={['flex', 'items-center', 'gap-3', className].join(' ')}>
      {spinner}
      {text && <span className="text-dark-text">{text}</span>}
    </div>
  );
};

Loading.displayName = 'Loading';

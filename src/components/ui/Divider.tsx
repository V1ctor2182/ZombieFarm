/**
 * Divider Component
 *
 * A visual divider for separating content.
 */

export interface DividerProps {
  /** Orientation */
  orientation?: 'horizontal' | 'vertical';
  /** Optional label */
  label?: string;
  /** Custom className */
  className?: string;
}

/**
 * Divider component
 */
export const Divider = ({
  orientation = 'horizontal',
  label,
  className = '',
}: DividerProps) => {
  if (label) {
    return (
      <div className="flex items-center gap-4 w-full">
        <div className="flex-1 h-px bg-dark-border" role="separator" />
        <span className="text-sm text-dark-textDim">{label}</span>
        <div className="flex-1 h-px bg-dark-border" role="separator" />
      </div>
    );
  }

  const classes =
    orientation === 'horizontal'
      ? ['w-full', 'h-px', 'bg-dark-border']
      : ['w-px', 'h-full', 'bg-dark-border'];

  return <div role="separator" className={[...classes, className].join(' ')} />;
};

Divider.displayName = 'Divider';

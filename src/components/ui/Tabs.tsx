/**
 * Tabs Component
 *
 * A tabs component for organizing content into multiple panels.
 */

import { createContext, useContext, useState, ReactNode } from 'react';

interface TabsContextValue {
  value: string;
  onChange: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

const useTabsContext = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tab components must be used within Tabs');
  }
  return context;
};

export interface TabsProps {
  /** Currently active tab value */
  value?: string;
  /** Default active tab value */
  defaultValue?: string;
  /** Change handler */
  onChange?: (value: string) => void;
  /** Children */
  children: ReactNode;
}

export const Tabs = ({ value: controlledValue, defaultValue, onChange, children }: TabsProps) => {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue || '');
  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;

  const handleChange = (newValue: string) => {
    if (controlledValue === undefined) {
      setUncontrolledValue(newValue);
    }
    onChange?.(newValue);
  };

  return (
    <TabsContext.Provider value={{ value, onChange: handleChange }}>
      <div>{children}</div>
    </TabsContext.Provider>
  );
};

export interface TabListProps {
  children: ReactNode;
}

export const TabList = ({ children }: TabListProps) => {
  return (
    <div role="tablist" className="flex border-b-2 border-dark-border">
      {children}
    </div>
  );
};

export interface TabProps {
  value: string;
  children: ReactNode;
  disabled?: boolean;
}

export const Tab = ({ value, children, disabled = false }: TabProps) => {
  const { value: activeValue, onChange } = useTabsContext();
  const isSelected = value === activeValue;

  const handleClick = () => {
    if (!disabled) {
      onChange(value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      const next = (e.target as HTMLElement).nextElementSibling as HTMLElement;
      next?.focus();
    } else if (e.key === 'ArrowLeft') {
      const prev = (e.target as HTMLElement).previousElementSibling as HTMLElement;
      prev?.focus();
    }
  };

  return (
    <button
      role="tab"
      aria-selected={isSelected}
      disabled={disabled}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={[
        'px-4',
        'py-2',
        'font-medium',
        'transition-all',
        'duration-200',
        'border-b-2',
        '-mb-0.5',
        isSelected
          ? 'border-zombie-flesh-500 text-zombie-flesh-500'
          : 'border-transparent text-dark-textDim hover:text-dark-text',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
      ].join(' ')}
    >
      {children}
    </button>
  );
};

export interface TabPanelProps {
  value: string;
  children: ReactNode;
}

export const TabPanel = ({ value, children }: TabPanelProps) => {
  const { value: activeValue } = useTabsContext();

  if (value !== activeValue) return null;

  return (
    <div role="tabpanel" className="py-4">
      {children}
    </div>
  );
};

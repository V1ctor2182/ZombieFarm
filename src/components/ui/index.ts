/**
 * UI Component Library
 *
 * A comprehensive set of reusable UI components for the Zombie Farm game.
 * All components follow the zombie/undead theme with dark colors and
 * decay-inspired animations.
 *
 * @module components/ui
 */

// Base Components
export { Button } from './Button';
export type { ButtonProps } from './Button';

export { Input } from './Input';
export type { InputProps } from './Input';

export { Modal } from './Modal';
export type { ModalProps } from './Modal';

export { Tooltip } from './Tooltip';
export type { TooltipProps } from './Tooltip';

export { ProgressBar } from './ProgressBar';
export type { ProgressBarProps } from './ProgressBar';

// Game Components
export { Card } from './Card';
export type { CardProps } from './Card';

export { IconButton } from './IconButton';
export type { IconButtonProps } from './IconButton';

export { Badge } from './Badge';
export type { BadgeProps } from './Badge';

export { Tabs, TabList, Tab, TabPanel } from './Tabs';
export type { TabsProps, TabListProps, TabProps, TabPanelProps } from './Tabs';

export { Dropdown } from './Dropdown';
export type { DropdownProps, DropdownOption } from './Dropdown';

export { Slider } from './Slider';
export type { SliderProps } from './Slider';

// Layout Components
export { Panel } from './Panel';
export type { PanelProps } from './Panel';

export { Grid } from './Grid';
export type { GridProps } from './Grid';

export { Stack } from './Stack';
export type { StackProps } from './Stack';

export { Divider } from './Divider';
export type { DividerProps } from './Divider';

// Feedback Components
export { Toast, ToastContainer, ToastProvider, useToast } from './Toast';
export type { ToastProps, ToastData, ToastContainerProps, ToastVariant } from './Toast';

export { Loading } from './Loading';
export type { LoadingProps } from './Loading';

export { Skeleton } from './Skeleton';
export type { SkeletonProps } from './Skeleton';

export { ErrorBoundary } from './ErrorBoundary';
export type { ErrorBoundaryProps } from './ErrorBoundary';

// Sunflowerland-inspired Components (Phase 1 Quick Wins)
export { Label } from './Label';
export type { LabelProps, LabelType } from './Label';

export { Box } from './Box';
export type { BoxProps } from './Box';

export { SquareIcon } from './SquareIcon';

export { ZombieStatBars } from './ZombieStatBars';
export type { ZombieStatBarsProps } from './ZombieStatBars';

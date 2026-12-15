/**
 * Panel Component - Zombie Farm UI
 *
 * Adapted from: Sunflowerland-ref/src/components/ui/Panel.tsx
 *
 * Provides layered pixel-art panel containers with zombie theme styling.
 * Includes variants: Panel (double-layered), OuterPanel, InnerPanel, ButtonPanel.
 *
 * Color scheme:
 * - Outer panels: #1A1A1A (dark-surface)
 * - Inner panels: #242424 (dark-panel)
 * - Borders: Pixel-style dark borders
 */

import React from 'react';
import classNames from 'classnames';
import { pixelDarkBorderStyle, pixelLightBorderStyle } from '@lib/style';
import { PIXEL_SCALE } from '@lib/constants';

export interface PanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Panel has tabs (adds top padding) */
  hasTabs?: boolean;
  /** Tab alignment direction */
  tabAlignment?: 'top' | 'left';
}

/**
 * Default panel with double-layered pixel effect
 *
 * @example
 * ```tsx
 * <Panel>
 *   <h2>Content</h2>
 * </Panel>
 * ```
 */
export const Panel: React.FC<React.PropsWithChildren<PanelProps>> = ({
  children,
  hasTabs,
  ...divProps
}) => {
  return (
    <OuterPanel hasTabs={hasTabs} {...divProps}>
      <InnerPanel>{children}</InnerPanel>
    </OuterPanel>
  );
};

/**
 * Light inner panel with pixel border
 */
export const InnerPanel: React.FC<
  React.PropsWithChildren<
    React.HTMLAttributes<HTMLDivElement> & {
      divRef?: React.RefObject<HTMLDivElement>;
    }
  >
> = ({ children, ...divProps }) => {
  const { className, style, divRef, ...otherDivProps } = divProps;

  return (
    <div
      className={classNames(className)}
      style={{
        ...pixelLightBorderStyle,
        padding: `${PIXEL_SCALE * 1}px`,
        background: '#242424', // dark-panel
        ...style,
      }}
      ref={divRef}
      {...otherDivProps}
    >
      {children}
    </div>
  );
};

/**
 * Dark outer panel with single-layered pixel border
 */
export const OuterPanel: React.FC<React.PropsWithChildren<PanelProps>> = ({
  children,
  hasTabs,
  tabAlignment = 'top',
  ...divProps
}) => {
  const { className, style, ...otherDivProps } = divProps;

  return (
    <div
      className={classNames(className, 'bg-dark-surface')}
      style={{
        ...pixelDarkBorderStyle,
        padding: `${PIXEL_SCALE * 1}px`,
        ...(hasTabs
          ? {
              paddingTop: tabAlignment === 'top' ? `${PIXEL_SCALE * 15}px` : undefined,
              paddingLeft: tabAlignment === 'left' ? `${PIXEL_SCALE * 15}px` : undefined,
            }
          : {}),
        ...style,
      }}
      {...otherDivProps}
    >
      {children}
    </div>
  );
};

type ButtonPanelProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Clickable button-style panel with hover/active states
 *
 * @example
 * ```tsx
 * <ButtonPanel
 *   variant="primary"
 *   onClick={handleClick}
 *   selected={isSelected}
 * >
 *   Click me
 * </ButtonPanel>
 * ```
 */
export const ButtonPanel: React.FC<
  React.PropsWithChildren<
    ButtonPanelProps & {
      disabled?: boolean;
      selected?: boolean;
      variant?: 'primary' | 'secondary' | 'card';
    }
  >
> = ({ children, disabled, variant = 'primary', ...divProps }) => {
  const { className, style, selected, onClick, ...otherDivProps } = divProps;

  // Button background colors based on variant
  const buttonColors = {
    primary: '#1FBF1F', // zombie-toxic-500
    secondary: '#333333', // dark-border
    card: '#242424', // dark-panel
  };

  const buttonPressedColors = {
    primary: '#1FAF1F', // zombie-toxic-600
    secondary: '#2A2A2A', // dark-hover
    card: '#1A1A1A', // dark-surface
  };

  const bgColor = selected ? '#5B21B6' : buttonColors[variant]; // necro-500 when selected
  const bgPressedColor = selected ? '#4C1D95' : buttonPressedColors[variant];

  return (
    <div
      className={classNames(
        `transition-transform active:scale-[0.997] ${className}`,
        'relative',
        {
          'opacity-50': !!disabled,
          'cursor-pointer': !disabled,
          'hover:brightness-90': !disabled,
        },
      )}
      style={{
        ...pixelDarkBorderStyle,
        padding: `${PIXEL_SCALE * 1}px`,
        borderStyle: 'solid',
        borderWidth: `8px 8px 10px 8px`,
        imageRendering: 'pixelated',
        background: bgColor,
        color: '#FFFFFF', // White text
        ...style,
      }}
      onClick={disabled ? undefined : onClick}
      {...otherDivProps}
      onMouseDown={(e) => {
        if (!disabled) {
          e.currentTarget.style.background = bgPressedColor;
        }
      }}
      onMouseUp={(e) => {
        if (!disabled) {
          e.currentTarget.style.background = bgColor;
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.background = bgColor;
        }
      }}
    >
      {children}
    </div>
  );
};

Panel.displayName = 'Panel';
InnerPanel.displayName = 'InnerPanel';
OuterPanel.displayName = 'OuterPanel';
ButtonPanel.displayName = 'ButtonPanel';

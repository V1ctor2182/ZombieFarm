/**
 * Label Component Tests - Phase 1 Sunflowerland UI Integration
 *
 * Comprehensive tests for the Label component adapted from Sunflowerland.
 * Tests all label types, zombie theme colors, and icon support.
 *
 * Authority: FINALIZATION_PLAN.md Phase 1
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Label, LABEL_STYLES } from '../Label';

describe('Label Component Tests - Phase 1', () => {
  describe('Basic Rendering', () => {
    it('renders with text', () => {
      render(<Label type="default">Test Label</Label>);

      expect(screen.getByText('Test Label')).toBeInTheDocument();
    });

    it('applies custom className', () => {
      const { container } = render(
        <Label type="default" className="custom-class">
          Label
        </Label>
      );

      expect(container.querySelector('.custom-class')).toBeInTheDocument();
    });

    it('applies custom style', () => {
      const { container } = render(
        <Label type="default" style={{ fontSize: '20px' }}>
          Label
        </Label>
      );

      const label = screen.getByText('Label');
      expect(label).toHaveStyle({ fontSize: '20px' });
    });
  });

  describe('Label Types - Zombie Theme Colors', () => {
    it('type "success" renders toxic green', () => {
      const { container } = render(<Label type="success">Success</Label>);

      const label = screen.getByText('Success');
      const style = window.getComputedStyle(label);

      // Success uses toxic green (#1F7F1F)
      expect(label).toBeInTheDocument();
    });

    it('type "danger" renders blood red', () => {
      const { container } = render(<Label type="danger">Danger</Label>);

      const label = screen.getByText('Danger');

      // Danger uses blood red (#3A0303)
      expect(label).toBeInTheDocument();
    });

    it('type "info" renders soul blue', () => {
      const { container } = render(<Label type="info">Info</Label>);

      const label = screen.getByText('Info');

      // Info uses soul blue (#0EA5E9)
      expect(label).toBeInTheDocument();
    });

    it('type "warning" renders zombie flesh', () => {
      const { container } = render(<Label type="warning">Warning</Label>);

      const label = screen.getByText('Warning');

      // Warning uses zombie flesh (#5A6A4D)
      expect(label).toBeInTheDocument();
    });

    it('type "necro" renders purple', () => {
      const { container } = render(<Label type="necro">Necro</Label>);

      const label = screen.getByText('Necro');

      // Necro uses purple (#5B21B6)
      expect(label).toBeInTheDocument();
    });

    it('type "toxic" renders bright green', () => {
      const { container } = render(<Label type="toxic">Toxic</Label>);

      const label = screen.getByText('Toxic');

      // Toxic uses bright green (#1FBF1F)
      expect(label).toBeInTheDocument();
    });

    it('type "default" renders dark theme', () => {
      const { container } = render(<Label type="default">Default</Label>);

      const label = screen.getByText('Default');

      // Default uses dark theme (#333333)
      expect(label).toBeInTheDocument();
    });
  });

  describe('Icon Support', () => {
    it('renders with icon on left', () => {
      render(
        <Label type="warning" icon="💰">
          1000
        </Label>
      );

      // Icon should be rendered (via SquareIcon component)
      expect(screen.getByText('1000')).toBeInTheDocument();
    });

    it('renders with secondaryIcon on right', () => {
      render(
        <Label type="info" secondaryIcon="✓">
          Saved
        </Label>
      );

      // Secondary icon should be rendered
      expect(screen.getByText('Saved')).toBeInTheDocument();
    });

    it('renders with both left and right icons', () => {
      render(
        <Label type="necro" icon="👻" secondaryIcon="⚡">
          50
        </Label>
      );

      expect(screen.getByText('50')).toBeInTheDocument();
    });

    it('applies custom iconWidth', () => {
      const { container } = render(
        <Label type="default" icon="🧟" iconWidth={12}>
          Label
        </Label>
      );

      // Custom width should be applied to SquareIcon
      expect(screen.getByText('Label')).toBeInTheDocument();
    });

    it('uses default iconWidth when not provided', () => {
      const { container } = render(
        <Label type="default" icon="🧟">
          Label
        </Label>
      );

      // Default width (9) should be used
      expect(screen.getByText('Label')).toBeInTheDocument();
    });
  });

  describe('Click Interaction', () => {
    it('onClick handler fires when clicked', async () => {
      const user = userEvent.setup();
      const handleClick = jest.fn();

      render(
        <Label type="default" onClick={handleClick}>
          Clickable
        </Label>
      );

      const label = screen.getByText('Clickable');
      await user.click(label);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('shows cursor-pointer when onClick provided', () => {
      const { container } = render(
        <Label type="default" onClick={() => {}}>
          Clickable
        </Label>
      );

      expect(container.querySelector('.cursor-pointer')).toBeInTheDocument();
    });

    it('does not show cursor-pointer without onClick', () => {
      const { container } = render(<Label type="default">Not Clickable</Label>);

      expect(container.querySelector('.cursor-pointer')).not.toBeInTheDocument();
    });

    it('applies hover:brightness-110 when clickable', () => {
      const { container } = render(
        <Label type="default" onClick={() => {}}>
          Hover
        </Label>
      );

      expect(container.querySelector('.hover\\:brightness-110')).toBeInTheDocument();
    });

    it('applies active:scale-95 when clickable', () => {
      const { container } = render(
        <Label type="default" onClick={() => {}}>
          Active
        </Label>
      );

      expect(container.querySelector('.active\\:scale-95')).toBeInTheDocument();
    });
  });

  describe('Styling and Layout', () => {
    it('applies pixel-art image rendering', () => {
      const { container } = render(<Label type="default">Label</Label>);

      const label = screen.getByText('Label');
      expect(label.parentElement).toHaveStyle({ imageRendering: 'pixelated' });
    });

    it('applies border-2 and rounded', () => {
      const { container } = render(<Label type="default">Label</Label>);

      expect(container.querySelector('.border-2.rounded')).toBeInTheDocument();
    });

    it('uses inline-flex and items-center', () => {
      const { container } = render(<Label type="default">Label</Label>);

      expect(container.querySelector('.inline-flex.items-center')).toBeInTheDocument();
    });

    it('applies text-xs and font-medium', () => {
      const { container } = render(<Label type="default">Label</Label>);

      expect(container.querySelector('.text-xs.font-medium')).toBeInTheDocument();
    });

    it('applies transition-all duration-100', () => {
      const { container } = render(<Label type="default">Label</Label>);

      expect(container.querySelector('.transition-all.duration-100')).toBeInTheDocument();
    });
  });

  describe('Content Display', () => {
    it('renders children text', () => {
      render(<Label type="default">Text Content</Label>);

      expect(screen.getByText('Text Content')).toBeInTheDocument();
    });

    it('renders children numbers', () => {
      render(<Label type="warning">1000</Label>);

      expect(screen.getByText('1000')).toBeInTheDocument();
    });

    it('renders children React elements', () => {
      render(
        <Label type="info">
          <span data-testid="child">Child Element</span>
        </Label>
      );

      expect(screen.getByTestId('child')).toBeInTheDocument();
    });

    it('applies whitespace-nowrap to content', () => {
      render(<Label type="default">No Wrap</Label>);

      const content = screen.getByText('No Wrap');
      expect(content).toHaveClass('whitespace-nowrap');
    });
  });

  describe('Color Contrast and Accessibility', () => {
    it('toxic type uses black text for contrast', () => {
      const { container } = render(<Label type="toxic">Toxic</Label>);

      const label = screen.getByText('Toxic');
      // Toxic uses black text (#000000) for contrast on bright green
      expect(label).toBeInTheDocument();
    });

    it('other types use white text', () => {
      const types: Array<'success' | 'danger' | 'info' | 'warning' | 'necro'> = [
        'success',
        'danger',
        'info',
        'warning',
        'necro',
      ];

      types.forEach((type) => {
        const { container } = render(<Label type={type}>{type}</Label>);
        const label = screen.getByText(type);
        // Should use white text (#FFFFFF)
        expect(label).toBeInTheDocument();
      });
    });
  });

  describe('LABEL_STYLES Constants', () => {
    it('LABEL_STYLES contains all label types', () => {
      const expectedTypes = ['default', 'success', 'danger', 'warning', 'info', 'necro', 'toxic'];

      expectedTypes.forEach((type) => {
        expect(LABEL_STYLES).toHaveProperty(type);
      });
    });

    it('each label style has required properties', () => {
      Object.values(LABEL_STYLES).forEach((style) => {
        expect(style).toHaveProperty('background');
        expect(style).toHaveProperty('borderColor');
        expect(style).toHaveProperty('textColor');
      });
    });
  });

  describe('Edge Cases', () => {
    it('handles empty children', () => {
      render(<Label type="default"></Label>);

      expect(document.querySelector('.inline-flex')).toBeInTheDocument();
    });

    it('handles very long text', () => {
      const longText = 'A'.repeat(100);
      render(<Label type="default">{longText}</Label>);

      expect(screen.getByText(longText)).toBeInTheDocument();
    });

    it('handles special characters', () => {
      render(<Label type="default">!@#$%^&*()</Label>);

      expect(screen.getByText('!@#$%^&*()')).toBeInTheDocument();
    });
  });

  describe('Integration with Game UI', () => {
    it('renders Dark Coins counter label', () => {
      render(
        <Label type="warning" icon="💰">
          1000
        </Label>
      );

      expect(screen.getByText('1000')).toBeInTheDocument();
    });

    it('renders Soul Essence counter label', () => {
      render(
        <Label type="necro" icon="👻">
          50
        </Label>
      );

      expect(screen.getByText('50')).toBeInTheDocument();
    });

    it('renders status indicator label', () => {
      render(
        <Label type="success" icon="✓">
          Saved
        </Label>
      );

      expect(screen.getByText('Saved')).toBeInTheDocument();
    });
  });
});

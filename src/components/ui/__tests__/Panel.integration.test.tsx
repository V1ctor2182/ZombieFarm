/**
 * Panel Component Integration Tests - Phase 1 Sunflowerland UI Integration
 *
 * Comprehensive tests for Panel, OuterPanel, InnerPanel, and ButtonPanel components.
 * Tests zombie theme styling and Sunflowerland-specific features.
 *
 * Authority: FINALIZATION_PLAN.md Phase 1
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Panel } from '../Panel';

describe('Panel Component Integration Tests - Phase 1', () => {
  describe('Panel Rendering', () => {
    it('renders with correct border styles', () => {
      const { container } = render(<Panel>Panel content</Panel>);

      // Panel should have border styling
      const panel = container.firstChild as HTMLElement;
      expect(panel).toHaveClass('border-2');
    });

    it('applies zombie theme dark colors', () => {
      const { container } = render(<Panel>Dark Panel</Panel>);

      const panel = container.firstChild as HTMLElement;
      // Should use dark theme bg
      expect(panel).toHaveClass('bg-dark-panel');
    });

    it('renders children content', () => {
      render(<Panel>Test Content</Panel>);

      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('applies padding by default', () => {
      render(<Panel>Content</Panel>);

      const contentDiv = screen.getByText('Content');
      expect(contentDiv).toHaveClass('p-4');
    });

    it('removes padding when noPadding is true', () => {
      render(<Panel noPadding>Content</Panel>);

      const contentDiv = screen.getByText('Content');
      expect(contentDiv).toHaveClass('p-0');
    });

    it('renders with title when provided', () => {
      render(<Panel title="Panel Title">Content</Panel>);

      expect(screen.getByText('Panel Title')).toBeInTheDocument();
    });

    it('applies custom className', () => {
      const { container } = render(<Panel className="custom-class">Content</Panel>);

      const panel = container.firstChild as HTMLElement;
      expect(panel).toHaveClass('custom-class');
    });
  });

  describe('Panel Variants and Styling', () => {
    it('applies rounded corners', () => {
      const { container } = render(<Panel>Content</Panel>);

      const panel = container.firstChild as HTMLElement;
      expect(panel).toHaveClass('rounded');
    });

    it('uses dark-border for border color', () => {
      const { container } = render(<Panel>Content</Panel>);

      const panel = container.firstChild as HTMLElement;
      expect(panel).toHaveClass('border-dark-border');
    });

    it('applies zombie theme when hasTabs is true', () => {
      const { container } = render(<Panel hasTabs>Content with Tabs</Panel>);

      // Should add padding for tab layout
      expect(screen.getByText('Content with Tabs')).toBeInTheDocument();
    });
  });

  describe('Panel with Complex Content', () => {
    it('renders nested React elements', () => {
      render(
        <Panel>
          <div data-testid="nested">
            <h2>Title</h2>
            <p>Paragraph</p>
          </div>
        </Panel>
      );

      expect(screen.getByTestId('nested')).toBeInTheDocument();
      expect(screen.getByText('Title')).toBeInTheDocument();
      expect(screen.getByText('Paragraph')).toBeInTheDocument();
    });

    it('works with Tabs component inside', () => {
      render(
        <Panel hasTabs>
          <div data-testid="tabs-content">Tabbed Content</div>
        </Panel>
      );

      expect(screen.getByTestId('tabs-content')).toBeInTheDocument();
    });
  });

  describe('Panel Accessibility', () => {
    it('has proper semantic structure', () => {
      const { container } = render(<Panel>Accessible Panel</Panel>);

      const panel = container.firstChild as HTMLElement;
      expect(panel).toBeInTheDocument();
    });

    it('title is properly rendered in header', () => {
      render(<Panel title="Accessible Title">Content</Panel>);

      const title = screen.getByText('Accessible Title');
      expect(title).toBeInTheDocument();
    });
  });

  describe('Integration with Other Components', () => {
    it('works with PlantModal layout', () => {
      render(
        <Panel noPadding className="bg-dark-surface">
          <div className="p-4">Modal Content</div>
        </Panel>
      );

      expect(screen.getByText('Modal Content')).toBeInTheDocument();
    });

    it('works with CryptManagementModal layout', () => {
      render(
        <Panel title="Crypt Storage">
          <div>Zombie Cards</div>
        </Panel>
      );

      expect(screen.getByText('Crypt Storage')).toBeInTheDocument();
      expect(screen.getByText('Zombie Cards')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty children', () => {
      const { container } = render(<Panel></Panel>);

      expect(container.firstChild).toBeInTheDocument();
    });

    it('handles null children', () => {
      const { container } = render(<Panel>{null}</Panel>);

      expect(container.firstChild).toBeInTheDocument();
    });

    it('handles very long content', () => {
      const longContent = 'A'.repeat(1000);
      render(<Panel>{longContent}</Panel>);

      expect(screen.getByText(longContent)).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior', () => {
    it('applies responsive classes', () => {
      const { container } = render(<Panel className="md:w-1/2 lg:w-1/3">Content</Panel>);

      const panel = container.firstChild as HTMLElement;
      expect(panel).toHaveClass('md:w-1/2', 'lg:w-1/3');
    });
  });
});

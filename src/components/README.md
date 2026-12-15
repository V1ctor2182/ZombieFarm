# Shared Components

This directory contains reusable React components used across multiple features.

## Directory Contents

At the moment all shared UI lives under `components/ui`. Historic folders (`game/`, `layout/`, `feedback/`) were merged into this single Sunflowerland-inspired kit during Phase 1. Use the table below to find the canonical files and docs:

| Path | Description | Reference |
| ---- | ----------- | --------- |
| `components/ui/` | Pixel-art UI kit (Panel, Box, Label, ProgressBar, etc.) used across farm, combat, and HUD layers. | `src/components/ui/README-SUNFLOWERLAND.md` |
| `components/ui/README-SUNFLOWERLAND.md` | How each component was ported/adapted from Sunflowerland, color mapping, accessibility notes, and usage examples. | `META/UIUX.md` (theme + integration plan) |
| `components/ui/__tests__/` | React Testing Library suites validating the shared components. | `META/TODOs/TODO-TEST.md` |
| `components/index.ts` | Single export barrel for bundling shared UI. | — |

## Component Guidelines

### Base Components (ui/)

- Generic, reusable across any feature.
- No domain logic; they emit events or callbacks only.
- Highly customizable via props + Tailwind classes.
- Includes pixel borders, long-press helpers, and HUD chroming adapted from Sunflowerland.

## Development Guidelines

1. **TypeScript**: Strict typing for props and state
2. **Composition**: Prefer composition over inheritance
3. **Accessibility**: Include ARIA labels, keyboard support
4. **Styling**: Use Tailwind CSS utility classes
5. **Testing**: Test with React Testing Library
6. **Documentation**: PropTypes in JSDoc or TypeScript interfaces

## Example Component Structure

```typescript
// Button.tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ ... }) => {
  // Implementation
};
```

## Testing

All components should have corresponding test files:

- `Button.tsx` → `Button.test.tsx`
- Test rendering, props, user interactions
- Use custom render utilities from `@lib/test-utils`

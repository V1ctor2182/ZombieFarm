# Sunflowerland-Inspired UI Components

Phase 1 Quick Wins - Pixel-art components adapted from Sunflowerland for Zombie Farm's dark, undead aesthetic.

## Overview

This document covers the **5 core components** integrated from Sunflowerland to immediately improve Zombie Farm's visual polish:

1. **Label** - Resource badges and stat indicators
2. **Box** - Inventory item containers
3. **SquareIcon** - Icon rendering helper
4. **ZombieStatBars** - Zombie-specific stat display wrapper
5. **Utility Hooks** - useLongPress for interaction patterns

These components work alongside the existing Zombie Farm UI library, adding pixel-perfect styling and proven interaction patterns.

---

## Components

### 1. Label Component

**File:** `src/components/ui/Label.tsx`
**Source:** `Sunflowerland-ref/src/components/ui/Label.tsx`

Badge component for resource displays, status indicators, and counts.

#### Features
- 7 color variants (default, success, danger, warning, info, necro, toxic)
- Optional left/right icons
- Pixel-art borders
- Dark zombie theme colors
- Clickable variant

#### Zombie Theme Adaptations
- **Removed:** Bright Sunflowerland browns and oranges
- **Added:** Dark panel backgrounds, necro purple, toxic green
- **Changed:** All colors mapped to zombie palette from `tailwind.config.js`

#### Usage

```tsx
import { Label } from '@components/ui';

// Resource display (Dark Coins)
<Label type="warning" icon="💰">
  1,000
</Label>

// Soul Essence counter
<Label type="necro" icon="👻">
  50
</Label>

// Status indicator
<Label type="success" icon="✓">
  Saved
</Label>

// Health/danger
<Label type="danger">
  Critical HP!
</Label>
```

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | - | Label content |
| `type` | `LabelType` | - | Color variant |
| `className` | `string` | - | Custom classes |
| `style` | `CSSProperties` | - | Custom styles |
| `icon` | `string` | - | Left icon (image path or emoji) |
| `iconWidth` | `number` | `9` | Icon width in game pixels |
| `secondaryIcon` | `string` | - | Right icon |
| `onClick` | `() => void` | - | Makes label clickable |

#### Label Types

```typescript
type LabelType =
  | 'default'  // Dark gray - neutral
  | 'success'  // Green - positive states
  | 'danger'   // Blood red - errors/damage
  | 'warning'  // Zombie flesh - caution
  | 'info'     // Soul blue - information
  | 'necro'    // Purple - necromancy/magic
  | 'toxic';   // Bright green - poison
```

#### Color Mapping (Sunflowerland → Zombie Farm)

| Sunflowerland | Zombie Farm | Usage |
|---------------|-------------|-------|
| Brown (`#c0cbdc`) | Dark gray (`#333`) | Default labels |
| Green (`#3e8948`) | Toxic darker (`#1F7F1F`) | Success states |
| Red (`#e43b44`) | Blood (`#3A0303`) | Danger/damage |
| Orange (`#f09100`) | Zombie flesh (`#5A6A4D`) | Warnings |
| Blue (`#1e6dd5`) | Soul (`#0EA5E9`) | Info |

---

### 2. Box Component

**File:** `src/components/ui/Box.tsx`
**Source:** `Sunflowerland-ref/src/components/ui/Box.tsx`

Item container for inventory, zombie seeds, resources, and loot.

#### Features
- Pixel-perfect square borders
- Hover/selection indicators (corner brackets)
- Count badge overlay
- Locked state with lock icon
- Disabled/enabled states
- Long-press support
- Secondary image overlay

#### Zombie Theme Adaptations
- **Removed:** Brown backgrounds, bright selection colors
- **Added:** Dark panel background, toxic green selection
- **Changed:** Selection corners use `zombie-toxic-500` instead of bright blue

#### Usage

```tsx
import { Box } from '@components/ui';

// Inventory item with count
<Box
  image="/assets/items/zombie-seed-shambler.png"
  count={5}
  onClick={handleSelect}
/>

// Selected item
<Box
  image="/assets/items/corpse-dust.png"
  count={12}
  isSelected
  onClick={handleClick}
/>

// Locked item (not yet unlocked)
<Box
  image="/assets/items/rare-seed.png"
  locked
/>

// Disabled item
<Box
  image="/assets/items/depleted-item.png"
  disabled
/>

// With long-press (for bulk actions)
<Box
  image="/assets/items/potion.png"
  count={20}
  canBeLongPressed
  onClick={handleUse}
/>
```

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `image` | `string` | - | Main item image path |
| `count` | `number` | - | Item count (shows badge) |
| `onClick` | `() => void` | - | Click handler |
| `isSelected` | `boolean` | `false` | Show selection corners |
| `disabled` | `boolean` | `false` | Disable interaction |
| `locked` | `boolean` | `false` | Show lock icon |
| `hideCount` | `boolean` | `false` | Hide count badge |
| `secondaryImage` | `string` | - | Overlay image (bottom-right) |
| `canBeLongPressed` | `boolean` | `false` | Enable long-press |
| `showOverlay` | `boolean` | `false` | Show dark overlay |
| `overlayIcon` | `ReactNode` | - | Custom overlay icon |
| `className` | `string` | - | Custom classes |
| `iconClassName` | `string` | - | Icon-specific classes |
| `countLabelType` | `LabelType` | `'default'` | Count badge color |

#### Visual States

```
┌─────────┐  Normal
│  ITEM   │
└─────────┘

┏━━━━━━━━━┓  Selected/Hover (toxic green corners)
┃  ITEM   ┃
┗━━━━━━━━━┛

┌─────────┐  Locked (lock icon top-right)
│  ITEM 🔒│
└─────────┘

┌─────────┐  With count badge (bottom-right)
│  ITEM   │5
└─────────┘
```

---

### 3. SquareIcon Component

**File:** `src/components/ui/SquareIcon.tsx`
**Source:** `Sunflowerland-ref/src/components/ui/SquareIcon.tsx`

Helper component for rendering icons with proper pixel-art scaling.

#### Features
- Auto-scales images based on PIXEL_SCALE constant
- Handles different image dimensions
- Prevents flickering on icon change
- Used internally by Label and Box

#### Usage

```tsx
import { SquareIcon } from '@components/ui';

// Render icon at specific width
<SquareIcon icon="/assets/coins.png" width={9} />

// With custom styles
<SquareIcon
  icon="/assets/soul.png"
  width={12}
  className="absolute top-0"
  style={{ opacity: 0.8 }}
/>
```

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `icon` | `string` | - | Image path or emoji |
| `width` | `number` | - | Width in game pixels |
| `className` | `string` | - | Custom classes |
| `style` | `CSSProperties` | - | Custom styles |

---

### 4. ZombieStatBars Component

**File:** `src/components/ui/ZombieStatBars.tsx`
**Status:** New wrapper component (not in Sunflowerland)

Zombie-specific wrapper for displaying HP, Happiness, and XP as progress bars.

#### Features
- Combines 2-3 progress bars
- Color-coded (HP = red, Happiness = green, XP = primary)
- Compact and full modes
- Optional labels and percentages

#### Usage

```tsx
import { ZombieStatBars } from '@components/ui';

// Full display with labels
<ZombieStatBars
  hp={45}
  maxHp={100}
  happiness={75}
  xp={350}
  maxXp={500}
  showLabels
/>

// Compact mode (no percentages)
<ZombieStatBars
  hp={80}
  maxHp={100}
  happiness={60}
  compact
/>

// Without XP (just HP and Happiness)
<ZombieStatBars
  hp={30}
  maxHp={100}
  happiness={45}
/>
```

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `hp` | `number` | - | Current HP |
| `maxHp` | `number` | - | Maximum HP |
| `happiness` | `number` | - | Happiness (0-100) |
| `xp` | `number` | - | Current XP (optional) |
| `maxXp` | `number` | - | Max XP (optional) |
| `showLabels` | `boolean` | `false` | Show stat labels |
| `compact` | `boolean` | `false` | Compact mode |
| `className` | `string` | - | Custom classes |

---

### 5. useLongPress Hook

**File:** `src/lib/utils/hooks/useLongPress.ts`
**Source:** `Sunflowerland-ref/src/lib/utils/hooks/useLongPress.ts`

Custom hook for long-press interactions (hold to repeat action).

#### Features
- Configurable delay before long-press activates
- Configurable interval between repeated calls
- Works with mouse and touch events
- Optional touch event prevention

#### Zombie Theme Adaptations
- **Removed:** Decimal.js dependency (simplified to use numbers)
- **Kept:** All interaction logic and event handlers

#### Usage

```tsx
import { useLongPress } from '@lib/utils/hooks/useLongPress';

function PlantButton() {
  const longPressEvents = useLongPress(
    handlePlant, // callback
    10,          // max count
    {
      delay: 500,     // 500ms before long-press starts
      interval: 100,  // repeat every 100ms
    }
  );

  return (
    <button {...longPressEvents}>
      Plant Zombies
    </button>
  );
}
```

#### Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `onClick` | `(e) => void` | - | Callback to fire |
| `count` | `number` | `0` | Max repetitions |
| `options` | `UseLongPressOptions` | `{}` | Configuration |

#### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `delay` | `number` | `300` | ms before long-press starts |
| `interval` | `number` | `200` | ms between repetitions |
| `shouldPreventDefault` | `boolean` | `true` | Prevent touch defaults |

---

## Integration Examples

### TopBar Resource Display

**File:** `src/features/game/components/TopBar.tsx`

**Before:**
```tsx
<ResourceCounter
  icon="💰"
  label="Dark Coins"
  value={darkCoins}
  variant="compact"
/>
```

**After:**
```tsx
<Label type="warning" icon="💰">
  {darkCoins.toLocaleString()}
</Label>
```

**Benefits:**
- Pixel-art borders
- More compact visual
- Consistent with other labels

---

### CryptManagementModal Zombie Stats

**File:** `src/features/farm/components/CryptManagementModal.tsx`

**Before:**
```tsx
<div className="flex gap-4 mt-2 text-xs">
  <span>HP: {hp}/{maxHp}</span>
  <span>ATK: {attack}</span>
  <span>DEF: {defense}</span>
  <span>Happiness: {happiness}%</span>
</div>
```

**After:**
```tsx
<div className="flex gap-6 mt-2 items-center">
  <div className="flex-1 max-w-xs">
    <ZombieStatBars
      hp={zombie.stats.hp}
      maxHp={zombie.stats.maxHp}
      happiness={zombie.happiness}
      compact
    />
  </div>
  <div className="flex gap-4 text-xs">
    <span>ATK: {attack}</span>
    <span>DEF: {defense}</span>
  </div>
</div>
```

**Benefits:**
- Visual progress bars instead of numbers
- Color-coded stats (red HP, green happiness)
- More engaging UI

---

## Design System

### Color Palette

All components use colors from `tailwind.config.js`:

```typescript
// Backgrounds
'dark-bg'      // #0F0F0F - Almost black
'dark-surface' // #1A1A1A - Slightly lighter
'dark-panel'   // #242424 - Panel background
'dark-border'  // #333333 - Border color

// Text
'dark-text'    // #E5E5E5 - Main text
'dark-textDim' // #999999 - Dimmed text

// Zombie Theme
'zombie-flesh-*'  // Green flesh tones
'zombie-blood-*'  // Dark blood reds
'zombie-toxic-*'  // Bright toxic greens
'necro-*'         // Purple magic
'soul-*'          // Ethereal blues
```

### Typography

- **Font family:** System default (will use pixel fonts when added)
- **Label size:** `text-xs` (12px)
- **Body size:** `text-sm` (14px)
- **Header size:** `text-lg` (18px)

### Spacing

- **Component padding:** `p-2` (8px) or `p-4` (16px)
- **Gap between items:** `gap-2` (8px) to `gap-6` (24px)
- **Margins:** Use PIXEL_SCALE for pixel-perfect alignment

### Pixel Scale Constant

```typescript
export const PIXEL_SCALE = 2.625;
```

Used for:
- Image scaling
- Border widths
- Icon sizes
- Precise positioning

---

## Accessibility

All components follow accessibility best practices:

### Label
- ✅ Proper semantic HTML
- ✅ Color contrast meets WCAG AA (white text on dark backgrounds)
- ✅ Clickable labels have cursor pointer
- ✅ Icons have alt text via SquareIcon

### Box
- ✅ Keyboard accessible (onClick = keyboard support)
- ✅ Hover states work with keyboard focus
- ✅ Disabled state prevents interaction
- ✅ Count badges have sufficient contrast

### ZombieStatBars
- ✅ Uses ProgressBar with proper ARIA attributes
- ✅ Labels describe stat purpose
- ✅ Color not sole indicator (percentages shown)

---

## Performance Considerations

### Image Loading
- **SquareIcon** handles image scaling on load to prevent layout shift
- Images are reused across components (browser caching)

### Re-renders
- **Label** is a pure functional component (memoizable)
- **Box** uses useState for hover only (minimal re-renders)
- **ZombieStatBars** only re-renders when props change

### Long-Press
- **useLongPress** uses useCallback to prevent recreation
- Timers are properly cleaned up on unmount

---

## Future Enhancements (Phase 2+)

### Planned Additions
1. **Tab System** - Sunflowerland tab navigation
2. **Modal System** - Enhanced modal with pixel borders
3. **Tooltip System** - Hover tooltips for items
4. **Notification System** - Toast-style notifications
5. **Inventory Grid** - Full drag-and-drop inventory

### Potential Improvements
- Add pixel-art border images (currently using CSS borders)
- Implement hover sound effects
- Add micro-animations (pulse, glow, shake)
- Create zombie-specific icon set

---

## Testing

### Manual Testing Checklist

#### Label
- [ ] All 7 color variants render correctly
- [ ] Icons display on left and right
- [ ] Click handler fires when onClick provided
- [ ] Hover state works
- [ ] Numbers format correctly (toLocaleString)

#### Box
- [ ] Hover corners appear (toxic green)
- [ ] Selection corners appear when isSelected
- [ ] Locked icon displays when locked
- [ ] Count badge displays correctly
- [ ] Long-press triggers repeated clicks
- [ ] Disabled state prevents clicks

#### ZombieStatBars
- [ ] HP bar shows red
- [ ] Happiness bar shows green
- [ ] XP bar shows primary color
- [ ] Compact mode hides percentages
- [ ] Labels display when showLabels=true
- [ ] Bars animate smoothly on value change

---

## Maintenance

### Updating Colors
To change component colors, edit:
1. **Tailwind config:** `tailwind.config.js`
2. **Label styles:** `src/components/ui/Label.tsx` (LABEL_STYLES)

### Adding New Label Types
```typescript
// In Label.tsx
export const LABEL_STYLES: Record<LabelType, LabelStyle> = {
  // ...existing types
  newType: {
    background: '#HEX_COLOR',
    borderColor: '#HEX_COLOR',
    textColor: '#HEX_COLOR',
  },
};
```

### Adjusting Pixel Scale
To change pixel-perfect scaling:
```typescript
// In src/lib/constants.ts
export const PIXEL_SCALE = 2.625; // Adjust this value
```

---

## Credits

**Original Components:** Sunflower Land game
**Adapted By:** Zombie Farm UI/UX Agent
**Theme:** Dark zombie/undead aesthetic
**License:** Adapted for Zombie Farm project

These components demonstrate proven UI patterns from a successful farming game, adapted to Zombie Farm's darker, undead theme while maintaining pixel-art charm and accessibility.

---

## Quick Reference

### Import Paths
```typescript
import { Label, Box, ZombieStatBars, SquareIcon } from '@components/ui';
import { useLongPress } from '@lib/utils/hooks/useLongPress';
import { PIXEL_SCALE } from '@lib/constants';
```

### Common Patterns
```tsx
// Resource display
<Label type="warning" icon="💰">{value}</Label>

// Item slot
<Box image={item.icon} count={item.count} onClick={handleClick} />

// Zombie stats
<ZombieStatBars hp={hp} maxHp={maxHp} happiness={happiness} compact />
```

---

**Last Updated:** 2025-11-16
**Phase:** 1 - Quick Wins
**Status:** Complete ✅

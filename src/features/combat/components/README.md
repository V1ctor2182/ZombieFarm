# Combat UI Components

This directory contains all React UI components for the Combat system in Zombie Farm.

## Components Overview

### 1. TargetSelectionUI.tsx (378 lines)

**Purpose:** Modal for selecting a raid target location before battle.

**Features:**
- Two-column layout (location list + details)
- Enemy composition preview (shown only if scouted)
- Rewards preview (Dark Coins, Soul Essence, loot)
- Difficulty indicators (color-coded skulls: 💀 to 💀💀💀💀)
- Scout/Attack/Back actions
- Level range and lore text

**Props:**
- `open`: boolean - Modal visibility
- `onClose`: () => void - Close callback
- `gameState`: GameState - Current game state
- `gameService`: any - Game service for events
- `locations`: RaidLocation[] - Available raid locations
- `initialLocation?`: string - Initially selected location ID

**Events Emitted:**
- `combat.scoutLocation` - When scout button clicked
- `combat.raidSelected` - When attack button clicked (opens SquadSelectionUI)

**Integration:**
```tsx
<TargetSelectionUI
  open={showTargetSelection}
  onClose={() => setShowTargetSelection(false)}
  gameState={gameState}
  gameService={gameService}
  locations={RAID_LOCATIONS}
/>
```

---

### 2. SquadSelectionUI.tsx (427 lines)

**Purpose:** Modal for selecting and organizing zombies to deploy in a raid.

**Features:**
- Tabs for zombie categories (Basic, Rare, Legendary)
- Available zombie list with stats (HP, Attack, Defense, Speed)
- Deployment slots (max 10, configurable)
- Squad stats summary (Total HP, Avg Attack/Defense/Speed)
- Auto-fill (best zombies) and clear squad actions
- Click zombie to add/remove from squad
- Health status indicators (injured warning)

**Props:**
- `open`: boolean - Modal visibility
- `onClose`: () => void - Close callback
- `gameState`: GameState - Current game state
- `gameService`: any - Game service for events
- `raidLocation`: { id, name, difficulty } - Selected raid location
- `maxSquadSize?`: number - Max zombies (default: 10)

**Events Emitted:**
- `combat.squadSelected` - When Ready for Battle clicked
- `combat.startBattle` - Triggers combat scene switch

**Integration:**
```tsx
<SquadSelectionUI
  open={showSquadSelection}
  onClose={() => setShowSquadSelection(false)}
  gameState={gameState}
  gameService={gameService}
  raidLocation={{ id, name, difficulty }}
  maxSquadSize={10}
/>
```

---

### 3. BattleHUD.tsx (196 lines)

**Purpose:** In-battle heads-up display overlay for combat.

**Features:**
- **Top bar:** Wave indicator, location name, unit counts
- **Bottom bar:** Pause, speed control (1x/2x), retreat button
- **Retreat countdown overlay:** 10-second countdown with cancel option
- **Pause overlay:** Shows "PAUSED" message
- Keyboard shortcuts: P (pause/resume), R (retreat)
- Semi-transparent design (doesn't obscure battlefield)
- Fixed to camera (z-index 40)

**Props:**
- `locationName`: string - Raid location name
- `currentWave`: number - Current wave number
- `totalWaves`: number - Total waves in battle
- `zombieCount`: number - Alive zombies
- `enemyCount`: number - Alive enemies
- `isPaused`: boolean - Is battle paused?
- `speed`: 1 | 2 - Current speed multiplier
- `isRetreating`: boolean - Is retreat active?
- `retreatCountdown`: number - Retreat countdown (seconds)
- `onPause`: () => void - Pause callback
- `onResume`: () => void - Resume callback
- `onSpeedToggle`: () => void - Toggle speed callback
- `onRetreat`: () => void - Start retreat callback
- `onCancelRetreat`: () => void - Cancel retreat callback

**Integration:**
```tsx
<BattleHUD
  locationName="Cursed Crypt"
  currentWave={2}
  totalWaves={3}
  zombieCount={7}
  enemyCount={12}
  isPaused={false}
  speed={1}
  isRetreating={false}
  retreatCountdown={10}
  onPause={() => { /* pause logic */ }}
  onResume={() => { /* resume logic */ }}
  onSpeedToggle={() => { /* toggle speed */ }}
  onRetreat={() => { /* start retreat */ }}
  onCancelRetreat={() => { /* cancel retreat */ }}
/>
```

---

## Supporting Files

### index.ts

Exports all combat components and types for easy importing:

```tsx
import {
  TargetSelectionUI,
  SquadSelectionUI,
  BattleHUD,
  RaidDifficulty,
  type RaidLocation,
  type SquadSelectionUIProps,
  type BattleHUDProps,
} from '@/features/combat/components';
```

### CombatUIIntegration.example.tsx

Example file demonstrating:
- How to integrate all three components together
- Event-driven communication with Phaser game registry
- State management for combat UI flow
- Keyboard shortcut handling

**Not imported in production** - reference only.

---

## Configuration Data

### /src/lib/config/raidLocations.ts

Mock raid location data with 5 example locations:
1. **Willowbrook Village** (Weak, Lvl 1-3)
2. **Blackthorn Military Camp** (Medium, Lvl 3-6)
3. **Crimson Tower** (Hard, Lvl 5-8)
4. **Cathedral of Eternal Light** (Extreme, Lvl 7-10)
5. **Stormwind Castle** (Extreme, Lvl 10-15)

Each location includes:
- Name, description, lore
- Level range and difficulty
- Enemy composition (type, count, level)
- Rewards (Dark Coins, Soul Essence, loot items)
- Scout cost (if not pre-scouted)

---

## Event Flow

### Typical Combat UI Flow:

1. **Player initiates raid** → Opens `TargetSelectionUI`
   - Browse available locations
   - Scout location (if not scouted) → `combat.scoutLocation`
   - Select location and click "Attack" → `combat.raidSelected`

2. **TargetSelectionUI closes** → Opens `SquadSelectionUI`
   - Select zombies from tabs (Basic, Rare, Legendary)
   - Auto-fill or manually build squad
   - Click "Ready for Battle" → `combat.squadSelected`, `combat.startBattle`

3. **SquadSelectionUI closes** → Game switches to CombatScene
   - Phaser CombatScene renders battlefield
   - `BattleHUD` overlay appears on top

4. **During battle** → `BattleHUD` controls
   - Press P or click Pause button → `combat.pause`
   - Press P or click Resume button → `combat.resume`
   - Click Speed button → `combat.setSpeed`
   - Press R or click Retreat button → `combat.retreat`
   - Cancel retreat → `combat.cancelRetreat`

5. **Battle ends** → Victory/Defeat screen
   - CombatScene emits `combat.battleEnd`
   - BattleHUD unmounts
   - Show rewards or casualties

---

## Styling & Theme

All components follow the **Zombie Farm dark theme**:

### Color Palette:
- **zombie-flesh**: Putrid greens (#3A4A2D to #0F1506)
- **zombie-blood**: Dark blood reds (#3A0303 to #0F0000)
- **zombie-toxic**: Bright toxic greens (#1FBF1F to #1F7F1F)
- **zombie-bone**: Bone whites (#F5F5DC to #686858)
- **dark-bg/surface/panel**: Dark backgrounds (#0F0F0F to #242424)
- **necro**: Necromantic purples (#5B21B6)
- **soul**: Ethereal blues (#0EA5E9)

### UI Components Used:
- `Modal` - Full-screen modal with backdrop
- `Panel` - Bordered container
- `Button` - Primary, secondary, danger, ghost variants
- `Tabs` - Category tabs (Basic/Rare/Legendary)
- `Box` - Zombie item cards (not used in current implementation)
- `Label` - Resource/stat badges with icons

### Accessibility:
- Keyboard navigation (Tab, Arrow keys)
- ARIA labels and roles
- Focus management
- Escape key to close modals
- Keyboard shortcuts (P for pause, R for retreat)

---

## Testing

**Note:** Test Agent will handle writing tests for these components.

Expected test coverage:
- Component rendering (React Testing Library)
- User interactions (click, keyboard)
- Event emissions
- Modal open/close behavior
- Squad selection logic
- Retreat countdown
- Accessibility (keyboard navigation, ARIA)

---

## Integration with CombatScene

The Combat Agent is responsible for:
1. Updating `BattleHUD` props from CombatScene state
2. Listening to UI events and updating battle logic
3. Synchronizing Phaser battlefield with UI state

**Example CombatScene integration:**

```typescript
// In CombatScene.ts:
this.registry.on('combat.pause', () => {
  this.scene.pause();
});

this.registry.on('combat.resume', () => {
  this.scene.resume();
});

this.registry.on('combat.retreat', () => {
  this.startRetreat();
});

// Update battle state every frame:
this.registry.emit('combat.updateBattleState', {
  currentWave: this.currentWave,
  zombieCount: this.aliveZombies.length,
  enemyCount: this.aliveEnemies.length,
});
```

---

## Future Enhancements

Potential improvements (not required for Phase 4.3-4.4):
- Drag-and-drop zombie ordering in squad slots
- Formation presets (Tank Front, Ranged Back, etc.)
- Zombie portrait images (instead of emoji)
- Battle replay/fast-forward after victory
- Mini-map of battlefield on HUD
- Real-time damage numbers overlay
- Unit tooltips on hover (detailed stats)
- Sound effects for UI interactions

---

## Summary

**Total Lines:** 1,219 lines of TypeScript/TSX
**Files Created:**
- `TargetSelectionUI.tsx` (378 lines)
- `SquadSelectionUI.tsx` (427 lines)
- `BattleHUD.tsx` (196 lines)
- `index.ts` (18 lines)
- `CombatUIIntegration.example.tsx` (218 lines)
- `/lib/config/raidLocations.ts` (165 lines)

**Dependencies:**
- All Sunflowerland-adapted UI components (Modal, Panel, Button, Tabs, Box, Label)
- Zombie Farm theme (Tailwind CSS)
- Game state types (GameState, Zombie, etc.)
- Phaser game registry for events

**Status:** ✅ Complete - Ready for Combat Agent integration

---
title: 'World Scene Layout & Island Navigation'
module: World (Island Navigation & Travel)
priority: High (Phase 3 - Multi-Island System)
last updated: 2025-11-16
version: 1.0
---

# World Scene Layout & Island Navigation

This document defines the visual layout, UI structure, and interaction mechanisms for the World/Island navigation system in Zombie Farm. It serves as the implementation blueprint for rendering the world map, managing island unlocks, and facilitating travel between different biomes.

---

## Table of Contents

1. [WorldScene Layout Specifications](#1-worldscene-layout-specifications)
2. [Island Visual States](#2-island-visual-states)
3. [TravelModal Layout Design](#3-travelmodal-layout-design)
4. [Unlock Flow Diagrams](#4-unlock-flow-diagrams)
5. [Phaser WorldScene Structure](#5-phaser-worldscene-structure)
6. [React UI Overlay Positioning](#6-react-ui-overlay-positioning)
7. [Island Progression Map](#7-island-progression-map)

---

## 1. WorldScene Layout Specifications

### World Map Dimensions

The world map is a **large, scrollable Phaser scene** displaying all islands in the Zombie Farm universe.

**Map Specifications:**

- **Total World Size:** 2400x1600 pixels (larger than viewport for scrolling exploration)
- **Viewport Size:** 1024x768 pixels (standard game canvas size)
- **Perspective:** Top-down 2D orthogonal view (matches farm scenes)
- **Background:** Animated dark ocean with fog effects
- **Scrolling:** Camera follows Necromancer character as they walk between islands

**Camera Settings:**

- **Initial Position:** Centered on Graveyard Farm (default starting island)
- **Zoom Level:** 1.0x (fixed - no zoom on world map)
- **Bounds:** Restricted to world map edges (0, 0) to (2400, 1600)
- **Follow Mode:** `smoothFollow` with lerp factor 0.1 (smooth camera tracking)
- **Dead Zone:** 200x150px center area where character can move without camera following

### Island Node Positions

Islands are positioned as **interactive nodes** on the world map. Each island has:

- A visual sprite/image (island landmass)
- Connection paths to adjacent islands (dotted lines)
- Dock/portal interaction point (where character boards to travel)

**Island Coordinates (x, y from top-left):**

| Island             | Position (x, y) | Size (w x h) | Adjacent Islands                   |
| ------------------ | --------------- | ------------ | ---------------------------------- |
| **Graveyard Farm** | (400, 800)      | 320x240      | Cursed Forest                      |
| **Cursed Forest**  | (900, 600)      | 360x280      | Graveyard Farm, Blood Swamp        |
| **Blood Swamp**    | (1400, 900)     | 340x260      | Cursed Forest, Haunted Mountains   |
| **Haunted Mountains** | (1800, 400)  | 380x300      | Blood Swamp, Necropolis            |
| **Necropolis**     | (1200, 200)     | 400x320      | Haunted Mountains (final island)   |

**Layout Diagram:**

```
                    [Necropolis]
                         |
                    (unlock path)
                         |
      [Graveyard] ---- [Cursed] ---- [Haunted]
         Farm           Forest       Mountains
                          |              |
                      (path)         (path)
                          |              |
                      [Blood Swamp]------+
```

### Connection Path Rendering

**Visual Design:**

- **Unlocked Paths:** Solid golden/yellow lines (3px width) connecting adjacent islands
- **Locked Paths:** Dashed gray lines (2px width, 5px dash, 5px gap) indicating future routes
- **Active Path:** Glowing animated line when hovering over destination island

**Phaser Implementation:**

```typescript
// Pseudo-code for rendering connection paths
const graphics = this.add.graphics();

// Locked path (gray dashed)
graphics.lineStyle(2, 0x666666, 0.5);
graphics.lineBetween(island1.x, island1.y, island2.x, island2.y);

// Unlocked path (golden solid)
if (island2.unlocked) {
  graphics.lineStyle(3, 0xffd700, 1.0);
  graphics.lineBetween(island1.x, island1.y, island2.x, island2.y);
}
```

### NecromancerContainer Spawn Position

**Initial Spawn:**

- **Default Location:** Graveyard Farm dock at (420, 850) - just below island center
- **Orientation:** Facing right (towards Cursed Forest)
- **Scale:** 1.5x (slightly larger than farm character for visibility)

**Movement:**

- **Walk Speed:** 150 pixels/second (slower than farm walking for dramatic effect)
- **Path Constraints:** Character can only walk on unlocked paths between islands
- **Collision:** Character cannot walk over ocean (outside defined paths)

### Dock/Portal Interaction Point Locations

Each island has a **Necro Portal** (dock equivalent) where the player can board to enter that island's farm.

**Portal Positions (relative to island center):**

| Island             | Portal Offset | Interaction Prompt Position |
| ------------------ | ------------- | --------------------------- |
| **Graveyard Farm** | Bottom-center (0, +100) | Above portal (+0, -40) |
| **Cursed Forest**  | Left-center (-150, 0) | Above portal (+0, -40) |
| **Blood Swamp**    | Top-center (0, -110) | Above portal (+0, -40) |
| **Haunted Mountains** | Right-center (+160, 0) | Above portal (+0, -40) |
| **Necropolis**     | Bottom-center (0, +130) | Above portal (+0, -40) |

**Proximity Detection:**

- **Detection Radius:** 80 pixels from portal center
- **Prompt Display:** "Press E to Travel" appears when within range
- **Visual Feedback:** Portal glows when player is in range (green pulsing effect)

---

## 2. Island Visual States

Each island node can exist in **5 distinct visual states** that communicate progression to the player.

### 1. Locked State

**When:** Island has not yet met unlock requirements

**Visual Design:**

- **Island Sprite:** Grayscale/desaturated (0% saturation, 50% brightness)
- **Lock Icon:** Large padlock icon (64x64px) overlaid at island center
- **Label:** "???" displayed below island (prevents spoiling island names)
- **Connection Paths:** Dashed gray lines only
- **Interaction:** No interaction possible; clicking shows requirements in tooltip

**Phaser Implementation:**

```typescript
// Apply grayscale filter
islandSprite.setTint(0x808080); // Gray tint
islandSprite.setAlpha(0.6); // 60% opacity

// Add lock icon
const lockIcon = this.add.sprite(islandX, islandY, 'ui_lock_icon');
lockIcon.setScale(2.0); // Make it prominent

// Add ??? label
const label = this.add.text(islandX, islandY + 140, '???', {
  fontSize: '32px',
  color: '#666666',
  fontFamily: 'PixelFont',
});
```

### 2. Unlockable State

**When:** Player has met prerequisites but hasn't paid unlock cost yet

**Visual Design:**

- **Island Sprite:** Partial color (50% saturation, 75% brightness) - "tantalizingly close"
- **Glow Effect:** Pulsing yellow/gold glow around island border (500ms pulse cycle)
- **Lock Icon:** Unlocked padlock icon (showing it can be opened)
- **Label:** Island name revealed (e.g., "Cursed Forest")
- **Tooltip:** Shows unlock cost when hovering (e.g., "Unlock: 500 Dark Coins, 5 Zombies Raised")
- **Interaction:** Clicking opens TravelModal with "Unlock Island" button

**Phaser Implementation:**

```typescript
// Apply partial saturation
islandSprite.clearTint();
islandSprite.setAlpha(0.85);

// Add pulsing glow
const glow = this.add.sprite(islandX, islandY, 'island_glow_yellow');
this.tweens.add({
  targets: glow,
  alpha: { from: 0.3, to: 0.8 },
  duration: 500,
  yoyo: true,
  repeat: -1,
});

// Show island name
const label = this.add.text(islandX, islandY + 140, islandName, {
  fontSize: '28px',
  color: '#ffd700',
  fontFamily: 'PixelFont',
});
```

### 3. Unlocked State

**When:** Player has unlocked the island and can travel there (but hasn't visited yet)

**Visual Design:**

- **Island Sprite:** Full color (100% saturation, 100% brightness)
- **Glow Effect:** Subtle white glow (not pulsing) indicating availability
- **Lock Icon:** None (fully accessible)
- **Label:** Island name in bright green (#4caf50) with "Travel" subtitle
- **Connection Paths:** Solid golden lines to adjacent unlocked islands
- **Interaction:** Clicking opens TravelModal with "Travel to Island" button

**Phaser Implementation:**

```typescript
// Full color, no tint
islandSprite.clearTint();
islandSprite.setAlpha(1.0);

// Static white glow
const glow = this.add.sprite(islandX, islandY, 'island_glow_white');
glow.setAlpha(0.4);

// Green travel label
const label = this.add.text(islandX, islandY + 140, islandName, {
  fontSize: '28px',
  color: '#4caf50',
  fontFamily: 'PixelFont',
});
const subtitle = this.add.text(islandX, islandY + 170, 'Travel', {
  fontSize: '18px',
  color: '#6b8e23',
  fontFamily: 'PixelFont',
});
```

### 4. Current State (Player's Location)

**When:** This is the island where the player currently has their farm active

**Visual Design:**

- **Island Sprite:** Full color with **decay green glow** (#6b8e23 pulsing)
- **Glow Effect:** Strong green pulsing glow (800ms pulse cycle) - very prominent
- **Indicator:** Large "You are here" banner above island (with necromancer icon)
- **Label:** Island name in bright white with green outline
- **Connection Paths:** Solid golden lines
- **Interaction:** Clicking shows "You are already here" message (or "Return to Farm" if on world map)

**Phaser Implementation:**

```typescript
// Full color with strong green glow
islandSprite.clearTint();
islandSprite.setAlpha(1.0);

// Pulsing green glow (prominent)
const glow = this.add.sprite(islandX, islandY, 'island_glow_green');
this.tweens.add({
  targets: glow,
  alpha: { from: 0.5, to: 1.0 },
  scale: { from: 1.0, to: 1.1 },
  duration: 800,
  yoyo: true,
  repeat: -1,
});

// "You are here" banner
const banner = this.add.sprite(islandX, islandY - 150, 'ui_banner_here');
const bannerText = this.add.text(islandX, islandY - 150, 'You are here', {
  fontSize: '24px',
  color: '#ffffff',
  stroke: '#6b8e23',
  strokeThickness: 3,
  fontFamily: 'PixelFont',
});
```

### 5. Discovered State (Visited But Not Current)

**When:** Player has previously visited this island but is currently on a different island

**Visual Design:**

- **Island Sprite:** Full color with slight blue tint (indicating "memory")
- **Checkmark Icon:** Small green checkmark (32x32px) at top-right corner of island
- **Visited Count:** Small text showing "Visited: 3 times" (optional detail)
- **Label:** Island name in white with blue outline
- **Connection Paths:** Solid golden lines
- **Interaction:** Clicking opens TravelModal with "Travel to Island" button (costs travel fee)

**Phaser Implementation:**

```typescript
// Full color with slight blue tint (memory effect)
islandSprite.setTint(0xccddff);
islandSprite.setAlpha(0.95);

// Checkmark icon
const checkmark = this.add.sprite(islandX + 140, islandY - 100, 'ui_checkmark');
checkmark.setScale(1.0);

// Visited label
const label = this.add.text(islandX, islandY + 140, islandName, {
  fontSize: '26px',
  color: '#ffffff',
  stroke: '#4682b4',
  strokeThickness: 2,
  fontFamily: 'PixelFont',
});
```

### Visual State Priority

If multiple states could apply, use this priority order:

1. **Current State** (highest priority - always shown if this is player's location)
2. **Discovered State** (if visited before)
3. **Unlockable State** (if requirements met but not unlocked)
4. **Unlocked State** (if unlocked but never visited)
5. **Locked State** (default - no access yet)

### Phaser Graphics vs Sprite Rendering

**Recommendation:** Use **Sprite-based rendering** for islands

**Why:**

- **Performance:** Sprites are more performant than real-time graphics drawing
- **Art Quality:** Allows detailed pixel art for each unique island
- **Animation:** Easier to swap sprites for different states (locked/unlocked versions)
- **Glow Effects:** Can use separate glow sprites overlaid on islands

**Implementation Approach:**

```typescript
// Load island sprites in Preloader
this.load.image('island_graveyard_locked', 'assets/islands/graveyard_locked.png');
this.load.image('island_graveyard_unlocked', 'assets/islands/graveyard_unlocked.png');
this.load.image('island_glow_yellow', 'assets/fx/glow_yellow.png');
this.load.image('island_glow_green', 'assets/fx/glow_green.png');

// In WorldScene create()
const islandSprite = this.add.sprite(x, y, spriteKey);
islandSprite.setInteractive(); // Make clickable
islandSprite.on('pointerdown', () => this.handleIslandClick(islandData));
```

**Graphics Usage:** Reserve `Phaser.GameObjects.Graphics` for connection paths only (simple lines).

---

## 3. TravelModal Layout Design

The **TravelModal** is the primary UI for island selection and travel confirmation. It opens when the player interacts with a Necro Portal or clicks an island node.

### Modal Dimensions

- **Width:** 800px
- **Height:** 600px
- **Position:** Centered on screen
- **Background:** Dark semi-transparent backdrop (80% opacity black)
- **Modal Panel:** Uses Sunflowerland-style Panel component with zombie theme

### Two-Column Layout Structure

The modal uses a **split-screen design** for clear information hierarchy.

**Layout Structure:**

```
┌────────────────────────────────────────────────────────────┐
│                    TRAVEL MODAL                            │
│  [X Close]                                                 │
├──────────────────────────┬─────────────────────────────────┤
│   LEFT COLUMN            │   RIGHT COLUMN                  │
│   (Island Selection)     │   (Island Details)              │
│                          │                                 │
│  [Island 1] Selected     │   Island Name: Cursed Forest    │
│  [Island 2]              │   ───────────────────────────   │
│  [Island 3] Locked       │   [Island Image - 280x200px]    │
│  [Island 4] Locked       │   ───────────────────────────   │
│  [Island 5] Locked       │   Description:                  │
│                          │   "Dark woods shrouded in mist  │
│                          │    where rare zombie types      │
│                          │    emerge from cursed soil."    │
│                          │                                 │
│                          │   Prerequisites: ✓              │
│                          │   • 5 Zombies Raised            │
│                          │                                 │
│                          │   Travel Cost:                  │
│                          │   💰 100 Dark Coins             │
│                          │                                 │
│                          │   [Travel to Island] (button)   │
└──────────────────────────┴─────────────────────────────────┘
```

### Left Column: Island Selection (300px width)

**Purpose:** Vertical list of all islands with visual indicators of unlock status

**Content:**

- **Scrollable List:** If more than 5 islands, allow scrolling
- **Island List Items:** Each item shows:
  - Island icon/thumbnail (48x48px)
  - Island name
  - Lock icon (if locked) or checkmark (if visited)
  - Current location indicator (green highlight)

**Item States:**

- **Locked:** Grayed out, padlock icon, disabled (can't select)
- **Unlockable:** Yellow highlight, can select to view unlock requirements
- **Unlocked:** White text, clickable
- **Current:** Green background highlight, "You are here" text
- **Discovered:** Blue checkmark, clickable

**Layout:**

```tsx
<div className="island-selection-list">
  {islands.map(island => (
    <IslandListItem
      key={island.id}
      island={island}
      selected={selectedIsland === island.id}
      onClick={() => setSelectedIsland(island.id)}
      state={getIslandState(island)}
    />
  ))}
</div>
```

### Right Column: Island Details (500px width)

**Purpose:** Show detailed information about the currently selected island

**Content Sections (top to bottom):**

#### 1. Island Name & Status (80px height)

- **Island Name:** Large heading (32px font, PixelFont)
- **Status Badge:** "Locked" | "Unlockable" | "Unlocked" | "Current" | "Discovered"
- **Divider:** Horizontal line below

#### 2. Island Image (200px height)

- **Preview Image:** 280x200px illustration of the island's theme/biome
- **Placeholder:** If locked, show silhouette or "???" placeholder
- **Frame:** Pixel-art border around image

#### 3. Description (100px height)

- **Text:** 2-3 sentence lore/description of the island
- **Font:** 16px, line-height 1.5
- **Example:** *"Dark woods shrouded in mist where rare zombie types emerge from cursed soil. Ancient trees whisper secrets of forbidden necromancy."*

#### 4. Prerequisites List (variable height)

**If Locked/Unlockable:**

- **Title:** "Prerequisites:"
- **List Items:** Each requirement with checkmark (✓) or cross (✗)
  - "✓ 5 Zombies Raised" (completed)
  - "✗ 10 Raids Completed" (not met)
  - "✓ Level 5 Necromancer" (completed)

**If Unlocked:**

- **Text:** "All prerequisites met! ✓"

#### 5. Cost Display (80px height)

**Unlock Cost (if unlockable):**

```
Unlock Cost:
💰 500 Dark Coins
👻 50 Soul Essence
```

**Travel Cost (if unlocked but not current):**

```
Travel Cost:
💰 100 Dark Coins
```

**Current Location:**

```
(No travel cost - you are here)
```

#### 6. Action Buttons (60px height)

**Button Variants Based on State:**

| Island State   | Button Text           | Enabled | Action                          |
| -------------- | --------------------- | ------- | ------------------------------- |
| **Locked**     | "View Requirements"   | Yes     | Shows detailed prerequisite list|
| **Unlockable** | "Unlock Island"       | Yes (if can afford) | Deducts unlock cost, unlocks island |
| **Unlocked**   | "Travel to Island"    | Yes (if can afford travel) | Deducts travel cost, transitions to island's FarmScene |
| **Current**    | "Return to Farm"      | Yes     | Closes modal, returns to FarmScene |
| **Discovered** | "Travel to Island"    | Yes (if can afford travel) | Deducts travel cost, transitions to island's FarmScene |

**Button Layout:**

```tsx
<div className="action-buttons">
  <Button
    variant="primary"
    onClick={handlePrimaryAction}
    disabled={!canAfford}
  >
    {buttonText}
  </Button>
  <Button
    variant="secondary"
    onClick={closeModal}
  >
    Cancel
  </Button>
</div>
```

### Confirmation Flow

**For High-Stakes Actions (Unlock, Travel):**

1. **User clicks "Unlock Island" or "Travel to Island"**
2. **Confirmation Popup appears:**
   - "Are you sure you want to unlock Cursed Forest for 500 Dark Coins?"
   - [Confirm] [Cancel] buttons
3. **If Confirm:**
   - Deduct resources
   - Update island state
   - Show success notification: "Cursed Forest unlocked!"
   - Update TravelModal to show new state
4. **If Travel Confirm:**
   - Deduct travel cost
   - Save game state
   - Close TravelModal
   - **Scene Transition:** Fade out WorldScene → Fade in FarmScene (new island)

### Resource/Icon Display Format

**Island Info Display:**

- **Icons:** Use emoji or custom sprite icons for resources
  - 💰 Dark Coins
  - 👻 Soul Essence
  - 🧟 Zombies
  - 🏰 Raids Completed

**Example Layout:**

```tsx
<div className="island-info">
  <div className="info-row">
    <span className="icon">🧟</span>
    <span className="label">Available Zombies:</span>
    <span className="value">Shambler, Runner, Brute, Spitter</span>
  </div>
  <div className="info-row">
    <span className="icon">🌲</span>
    <span className="label">Resources:</span>
    <span className="value">Cursed Timber, Witch Moss</span>
  </div>
  <div className="info-row">
    <span className="icon">⚔️</span>
    <span className="label">Raid Difficulty:</span>
    <span className="value">Medium</span>
  </div>
</div>
```

### Error States

**Insufficient Funds:**

- **Visual:** Button disabled (grayed out)
- **Tooltip:** "Not enough Dark Coins (need 500, have 250)"
- **Red Text:** Below button showing missing resources

**Prerequisites Not Met:**

- **Visual:** "Unlock Island" button disabled
- **Tooltip:** "Prerequisites not met"
- **Red X Marks:** Next to unfulfilled requirements in list

---

## 4. Unlock Flow Diagrams

### Island State Machine

**State Diagram:**

```
┌────────────┐
│   LOCKED   │ (default state)
└─────┬──────┘
      │ (prerequisites met)
      v
┌────────────┐
│ UNLOCKABLE │ (can unlock but needs to pay cost)
└─────┬──────┘
      │ (pay unlock cost)
      v
┌────────────┐
│  UNLOCKED  │ (can travel to island)
└─────┬──────┘
      │ (first travel to island)
      v
┌────────────┐
│ DISCOVERED │ (has visited before)
└────────────┘
      │
      │ (current farm location changes)
      ├──> CURRENT (if this is active farm)
      └──> DISCOVERED (if farm is elsewhere)
```

**State Transitions:**

| From State  | Event                  | To State    | Conditions                          |
| ----------- | ---------------------- | ----------- | ----------------------------------- |
| LOCKED      | `prerequisites.met`    | UNLOCKABLE  | All prereqs satisfied               |
| UNLOCKABLE  | `island.unlocked`      | UNLOCKED    | Player pays unlock cost             |
| UNLOCKED    | `island.traveled`      | DISCOVERED  | Player travels to island (first time) |
| DISCOVERED  | `farm.activated`       | CURRENT     | Player makes this their active farm |
| CURRENT     | `farm.changed`         | DISCOVERED  | Player switches to another farm     |

### Prerequisite Checking Algorithm

**Flowchart:**

```
START
  │
  v
[Get Island Data]
  │
  v
[Load Island Prerequisites]
  │
  v
<For Each Prerequisite>
  │
  ├─> [zombiesRaised >= required?]
  │     ├─ YES → Mark ✓
  │     └─ NO  → Mark ✗, state = LOCKED
  │
  ├─> [raidsCompleted >= required?]
  │     ├─ YES → Mark ✓
  │     └─ NO  → Mark ✗, state = LOCKED
  │
  ├─> [playerLevel >= required?]
  │     ├─ YES → Mark ✓
  │     └─ NO  → Mark ✗, state = LOCKED
  │
  └─> [hasBuildings(required)?]
        ├─ YES → Mark ✓
        └─ NO  → Mark ✗, state = LOCKED
  │
  v
<All Checked?>
  ├─ All ✓ → state = UNLOCKABLE
  └─ Any ✗ → state = LOCKED
  │
  v
END
```

**TypeScript Example:**

```typescript
function checkIslandUnlockable(island: Island, gameState: GameState): boolean {
  const prereqs = island.unlockRequirements;
  if (!prereqs) return true; // No requirements (e.g., Graveyard Farm)

  // Check zombies raised
  if (prereqs.zombiesRaised && gameState.stats.zombiesRaised < prereqs.zombiesRaised) {
    return false;
  }

  // Check raids completed
  if (prereqs.raidsCompleted && gameState.stats.raidsCompleted < prereqs.raidsCompleted) {
    return false;
  }

  // Check player level
  if (prereqs.playerLevel && gameState.player.level < prereqs.playerLevel) {
    return false;
  }

  // Check required buildings
  if (prereqs.buildings) {
    const hasAllBuildings = prereqs.buildings.every(buildingType =>
      gameState.farm.buildings.some(b => b.type === buildingType)
    );
    if (!hasAllBuildings) return false;
  }

  return true; // All prerequisites met
}
```

### Cost Deduction Flow

**Unlock Cost Deduction:**

```
[User clicks "Unlock Island"]
  │
  v
<Can Afford Unlock Cost?>
  ├─ NO  → Show "Insufficient Resources" error
  │         └─> END
  │
  └─ YES
      │
      v
[Show Confirmation Dialog]
  "Unlock Cursed Forest for 500 Dark Coins?"
  [Confirm] [Cancel]
  │
  ├─ CANCEL → Close dialog, END
  │
  └─ CONFIRM
      │
      v
[Deduct Resources from Inventory]
  - darkCoins -= unlockCost.darkCoins
  - soulEssence -= unlockCost.soulEssence
  │
  v
[Update Island State]
  island.unlocked = true
  │
  v
[Dispatch Event: island.unlocked]
  │
  v
[Show Success Notification]
  "Cursed Forest unlocked!"
  │
  v
[Update TravelModal UI]
  (island now shows "Travel" button)
  │
  v
END
```

**Travel Cost Deduction:**

```
[User clicks "Travel to Island"]
  │
  v
<Can Afford Travel Cost?>
  ├─ NO  → Show "Not enough Dark Coins" error
  │         └─> END
  │
  └─ YES
      │
      v
[Show Confirmation Dialog]
  "Travel to Cursed Forest for 100 Dark Coins?"
  [Confirm] [Cancel]
  │
  ├─ CANCEL → Close dialog, END
  │
  └─ CONFIRM
      │
      v
[Deduct Travel Cost]
  darkCoins -= travelCost.darkCoins
  │
      v
[Save Game State]
  (autosave before scene transition)
  │
  v
[Update Current Island]
  world.currentIsland = targetIsland.id
  │
  v
[Scene Transition]
  WorldScene → FadeOut (300ms)
    → Load FarmScene (targetIsland)
    → FadeIn (300ms)
  │
  v
END
```

### Error Handling States

**Insufficient Funds:**

- **UI:** Button disabled + red text below
- **Message:** "Need 500 Dark Coins (you have 250)"

**Prerequisites Not Met:**

- **UI:** "Unlock" button hidden, "View Requirements" button shown
- **Message:** List unmet requirements in red

**Invalid Island:**

- **UI:** Gray out island, show error icon
- **Message:** "This island is not yet available"

**Save Failure:**

- **UI:** Show error modal
- **Message:** "Unable to save game. Travel cancelled."
- **Action:** Don't proceed with travel

---

## 5. Phaser WorldScene Structure

### Scene Creation Lifecycle

**Phaser Scene Lifecycle Methods:**

```typescript
export class WorldScene extends BaseScene {
  constructor() {
    super({ key: 'WorldScene' });
  }

  // 1. INIT - Initialize scene data
  init(data?: { fromIsland?: IslandType }) {
    this.fromIsland = data?.fromIsland;
  }

  // 2. PRELOAD - Load assets
  preload() {
    this.loadWorldAssets();
  }

  // 3. CREATE - Set up scene objects
  create() {
    this.createOceanBackground();
    this.createIslandNodes();
    this.createConnectionPaths();
    this.createNecromancerCharacter();
    this.createInteractables();
    this.setupCamera();
    this.registerEventListeners();
  }

  // 4. UPDATE - Game loop (60 FPS)
  update(time: number, delta: number) {
    this.updateNecromancerMovement();
    this.checkProximityToPortals();
    this.updateAnimations(delta);
  }

  // SHUTDOWN - Cleanup when scene stops
  shutdown() {
    this.cleanupEventListeners();
    this.destroyContainers();
  }
}
```

### Asset Loading Strategy

**Assets to Load in `preload()`:**

```typescript
preload() {
  // Ocean background
  this.load.image('ocean_bg', 'assets/world/ocean_background.png');
  this.load.spritesheet('ocean_waves', 'assets/world/ocean_waves.png', {
    frameWidth: 128,
    frameHeight: 128,
  });

  // Island sprites (locked and unlocked versions)
  this.load.image('island_graveyard_locked', 'assets/islands/graveyard_locked.png');
  this.load.image('island_graveyard_unlocked', 'assets/islands/graveyard_unlocked.png');
  this.load.image('island_forest_locked', 'assets/islands/forest_locked.png');
  this.load.image('island_forest_unlocked', 'assets/islands/forest_unlocked.png');
  // ... (repeat for all 5 islands)

  // Glow effects
  this.load.image('island_glow_yellow', 'assets/fx/glow_yellow.png');
  this.load.image('island_glow_green', 'assets/fx/glow_green.png');
  this.load.image('island_glow_white', 'assets/fx/glow_white.png');

  // UI icons
  this.load.image('ui_lock_icon', 'assets/ui/lock.png');
  this.load.image('ui_checkmark', 'assets/ui/checkmark.png');
  this.load.image('ui_banner_here', 'assets/ui/banner_you_are_here.png');

  // Necromancer character (world map version)
  this.load.spritesheet('necromancer_world', 'assets/characters/necromancer_world.png', {
    frameWidth: 64,
    frameHeight: 64,
  });

  // Portals/docks
  this.load.spritesheet('necro_portal', 'assets/world/necro_portal.png', {
    frameWidth: 96,
    frameHeight: 96,
  });
}
```

**Loading Screen:**

- Use Phaser's built-in `this.load.on('progress', callback)` to show loading bar
- Display "Loading World Map..." text
- Preload screen matches zombie theme (dark background, decay green progress bar)

### Interactable Registration

**Portals/Docks as Interactable Objects:**

```typescript
createInteractables() {
  const islands = this.getIslandData(); // From game state

  islands.forEach(island => {
    // Create portal sprite
    const portal = this.add.sprite(
      island.position.x + island.portalOffset.x,
      island.position.y + island.portalOffset.y,
      'necro_portal'
    );

    // Make interactive
    portal.setInteractive();

    // Register with ProximityDetector (from BaseScene)
    this.registerInteractable({
      id: `portal_${island.id}`,
      x: portal.x,
      y: portal.y,
      radius: 80,
      sprite: portal,
      onEnter: () => this.showTravelPrompt(island),
      onExit: () => this.hideTravelPrompt(),
      onAction: () => this.openTravelModal(island),
    });

    // Animate portal
    this.anims.create({
      key: `portal_idle_${island.id}`,
      frames: this.anims.generateFrameNumbers('necro_portal', { start: 0, end: 3 }),
      frameRate: 8,
      repeat: -1,
    });
    portal.play(`portal_idle_${island.id}`);
  });
}
```

**Proximity Detection for Travel Points:**

```typescript
checkProximityToPortals() {
  const necromancerPos = this.necromancer.getPosition();

  this.interactables.forEach(interactable => {
    const distance = Phaser.Math.Distance.Between(
      necromancerPos.x,
      necromancerPos.y,
      interactable.x,
      interactable.y
    );

    if (distance <= interactable.radius) {
      // Within range
      if (!interactable.isActive) {
        interactable.isActive = true;
        interactable.onEnter?.();
        this.highlightPortal(interactable.sprite); // Add glow
      }
    } else {
      // Out of range
      if (interactable.isActive) {
        interactable.isActive = false;
        interactable.onExit?.();
        this.unhighlightPortal(interactable.sprite); // Remove glow
      }
    }
  });

  // Listen for action key (E or Space)
  if (this.inputManager.isActionPressed()) {
    const activeInteractable = this.interactables.find(i => i.isActive);
    if (activeInteractable) {
      activeInteractable.onAction?.();
    }
  }
}
```

### Scene Transition Mechanics

**FarmScene ↔ WorldScene Transitions:**

**From FarmScene to WorldScene:**

```typescript
// In FarmScene, when player interacts with dock
openWorldMap() {
  // Emit event to React layer
  this.events.emit('open-world-map');

  // OR: Directly transition scenes
  this.scene.start('WorldScene', {
    fromIsland: this.currentIsland,
  });
}
```

**From WorldScene to FarmScene:**

```typescript
// In WorldScene, after user confirms travel
travelToIsland(targetIsland: IslandType) {
  // Fade out WorldScene
  this.cameras.main.fadeOut(300, 0, 0, 0);

  this.cameras.main.once('camerafadeoutcomplete', () => {
    // Stop WorldScene
    this.scene.stop('WorldScene');

    // Start FarmScene with target island data
    this.scene.start('FarmScene', {
      island: targetIsland,
    });

    // FarmScene will fade in automatically
  });
}
```

**Transition Animation Sequence:**

```
User confirms travel in TravelModal
  │
  v
[React: Close TravelModal]
  │
  v
[React: Dispatch "travel.confirmed" event to Phaser]
  │
  v
[Phaser WorldScene: Receive event]
  │
  v
[Camera Fade Out - 300ms black]
  │
  v
[Stop WorldScene]
  │
  v
[Start FarmScene with island data]
  │
  v
[FarmScene: Load island-specific assets]
  │
  v
[FarmScene: Create() sets up new farm]
  │
  v
[Camera Fade In - 300ms from black]
  │
  v
[Player now on new island's farm]
```

---

## 6. React UI Overlay Positioning

### TravelModal Z-Index Layering

**Z-Index Stack (from bottom to top):**

```
1. Phaser Canvas (z-index: 0)
2. Game HUD (TopBar, BottomBar) (z-index: 10)
3. Modal Backdrop (z-index: 100)
4. TravelModal Panel (z-index: 101)
5. Confirmation Dialog (z-index: 102)
6. Tooltips (z-index: 103)
```

**CSS Structure:**

```css
/* Phaser canvas container */
.phaser-game-canvas {
  position: relative;
  z-index: 0;
}

/* Game HUD */
.game-hud {
  position: fixed;
  z-index: 10;
  pointer-events: none; /* Allow click-through except on interactive elements */
}

/* Modal backdrop */
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.8);
  z-index: 100;
  pointer-events: auto; /* Block clicks to Phaser */
}

/* TravelModal */
.travel-modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 101;
  pointer-events: auto;
}
```

### ProximityPrompt Positioning on World Map

**Proximity Prompt:** "Press E to Travel" floating above portals

**Implementation:**

```tsx
// ProximityPrompt.tsx
export const ProximityPrompt: React.FC<{ worldPos: { x: number; y: number } }> = ({ worldPos }) => {
  const screenPos = convertWorldToScreen(worldPos); // Utility function

  return (
    <div
      className="proximity-prompt"
      style={{
        position: 'fixed',
        left: `${screenPos.x}px`,
        top: `${screenPos.y - 40}px`, // 40px above object
        transform: 'translate(-50%, 0)', // Center horizontally
        zIndex: 11, // Above HUD but below modals
      }}
    >
      <div className="prompt-bubble">
        <span className="prompt-key">E</span>
        <span className="prompt-text">to Travel</span>
      </div>
    </div>
  );
};
```

**Converting Phaser World Coordinates to React Screen Coordinates:**

```typescript
function convertWorldToScreen(worldPos: { x: number; y: number }): { x: number; y: number } {
  const scene = game.scene.getScene('WorldScene') as WorldScene;
  const camera = scene.cameras.main;

  // Account for camera position and zoom
  const screenX = (worldPos.x - camera.scrollX) * camera.zoom;
  const screenY = (worldPos.y - camera.scrollY) * camera.zoom;

  return { x: screenX, y: screenY };
}
```

### DarkOcean Background Rendering

**Options:**

**Option 1: Phaser Renders Ocean (Recommended)**

- **Why:** Allows animated waves, parallax scrolling, better performance
- **Implementation:** Ocean is a tiled sprite in Phaser WorldScene
- **React:** No ocean background in CSS, Phaser handles all visuals

**Option 2: CSS Overlay**

- **Why:** Simple static background, no animation needed
- **Implementation:** Dark ocean texture as CSS background-image
- **React:** `<div className="ocean-bg">` behind Phaser canvas

**Recommended: Option 1 (Phaser Renders Ocean)**

```typescript
// In WorldScene.create()
createOceanBackground() {
  // Tiled sprite for infinite scrolling ocean
  const ocean = this.add.tileSprite(
    0, 0, // Start position
    2400, 1600, // World size
    'ocean_bg'
  );
  ocean.setOrigin(0, 0);
  ocean.setDepth(-10); // Behind everything

  // Animate waves (slow scrolling)
  this.tweens.add({
    targets: ocean,
    tilePositionX: 2400, // Scroll horizontally
    duration: 60000, // 60 seconds for one full loop
    repeat: -1,
  });

  // Add fog overlay (semi-transparent dark clouds)
  const fog = this.add.sprite(1200, 800, 'fog_overlay');
  fog.setAlpha(0.3);
  fog.setDepth(-5); // Above ocean, below islands
}
```

### Modal Backdrop and Focus Trap

**Focus Trap:** Prevent user from interacting with Phaser while modal is open

**Implementation:**

```tsx
// TravelModal.tsx
export const TravelModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      // Pause Phaser scene
      const worldScene = game.scene.getScene('WorldScene') as WorldScene;
      worldScene?.scene.pause();

      // Disable Phaser input
      worldScene?.input.enabled = false;
    } else {
      // Resume Phaser scene
      const worldScene = game.scene.getScene('WorldScene') as WorldScene;
      worldScene?.scene.resume();

      // Re-enable Phaser input
      worldScene?.input.enabled = true;
    }

    return () => {
      // Cleanup on unmount
      const worldScene = game.scene.getScene('WorldScene') as WorldScene;
      if (worldScene) {
        worldScene.scene.resume();
        worldScene.input.enabled = true;
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="modal-backdrop"
        onClick={onClose} // Click outside to close
      />

      {/* Modal Panel */}
      <Panel className="travel-modal">
        {/* ... modal content ... */}
      </Panel>
    </>
  );
};
```

**Focus Trap Library (Optional):**

- Use `focus-trap-react` library to ensure keyboard navigation stays within modal
- Tab key cycles through modal buttons only

---

## 7. Island Progression Map

### Visual Diagram: 5 Islands and Unlock Requirements

**Island Progression Flow:**

```
START: Graveyard Farm (Always Unlocked)
  │
  │ Unlock Requirement:
  │ • 5 Zombies Raised
  │ • 0 Raids Completed
  │ • Level 3 Necromancer
  │
  v
Cursed Forest (Unlock Cost: 500 Dark Coins)
  │
  │ Unlock Requirement:
  │ • 10 Zombies Raised
  │ • 5 Raids Completed
  │ • Level 6 Necromancer
  │
  v
Blood Swamp (Unlock Cost: 1,000 Dark Coins, 50 Soul Essence)
  │
  │ Unlock Requirement:
  │ • 20 Zombies Raised
  │ • 15 Raids Completed
  │ • Level 10 Necromancer
  │ • Crypt Built (on any island)
  │
  v
Haunted Mountains (Unlock Cost: 2,500 Dark Coins, 100 Soul Essence)
  │
  │ Unlock Requirement:
  │ • 50 Zombies Raised
  │ • 30 Raids Completed
  │ • Level 15 Necromancer
  │ • Mutation Lab Built
  │
  v
Necropolis (Unlock Cost: 5,000 Dark Coins, 200 Soul Essence)
  (Final Island - Endgame Content)
```

### Linear Progression Path

**Progression Type:** **Linear Unlocking**

- Islands unlock in sequence: you must unlock Cursed Forest before Blood Swamp
- No parallel paths: one clear progression route
- Ensures balanced difficulty curve

**Alternative Design (Not Implemented):**

- **Branching Paths:** Player could choose Blood Swamp OR Haunted Mountains after Cursed Forest
- **Hub Model:** All islands accessible from Graveyard Farm once unlocked
- **Current Design:** Simple linear path (easier to balance and implement)

### Unlock Costs and Prerequisites for Each Island

**Island Data Table:**

| Island              | Unlock Cost             | Travel Cost   | Prerequisites                                                      |
| ------------------- | ----------------------- | ------------- | ------------------------------------------------------------------ |
| **Graveyard Farm**  | Free (starting island)  | Free          | None (always unlocked)                                             |
| **Cursed Forest**   | 500 Dark Coins          | 100 Dark Coins| • 5 Zombies Raised<br>• Level 3 Necromancer                        |
| **Blood Swamp**     | 1,000 Dark Coins<br>50 Soul Essence | 150 Dark Coins | • 10 Zombies Raised<br>• 5 Raids Completed<br>• Level 6 Necromancer |
| **Haunted Mountains** | 2,500 Dark Coins<br>100 Soul Essence | 200 Dark Coins | • 20 Zombies Raised<br>• 15 Raids Completed<br>• Level 10 Necromancer<br>• Crypt Built |
| **Necropolis**      | 5,000 Dark Coins<br>200 Soul Essence | 250 Dark Coins | • 50 Zombies Raised<br>• 30 Raids Completed<br>• Level 15 Necromancer<br>• Mutation Lab Built |

**Notes:**

- **Unlock Cost:** One-time payment to unlock island (makes it accessible)
- **Travel Cost:** Recurring cost each time you travel to that island (encourages strategic planning)
- **First Travel Free:** After unlocking, first travel to a new island is free (encourages exploration)

### Available Features Per Island

**Island-Specific Content:**

#### 1. Graveyard Farm (Starter Island)

**Theme:** Forgotten cemetery with overgrown graves

**Available Zombie Types:**

- Shambler (common)
- Runner (common)

**Available Resources:**

- Rotten Wood (from dead trees)
- Bones (from grave digging)

**Raid Difficulty:** Easy (Level 1-3 human settlements)

**Plot Count:** 10 plots (expandable to 20)

**Special Features:**

- Tutorial area
- Necromancer's Hut (starter building)
- Small Crypt (3 zombie storage)

---

#### 2. Cursed Forest (Level 3+ Island)

**Theme:** Dark woods shrouded in mist

**Available Zombie Types:**

- Shambler, Runner (carry over)
- Brute (new - high HP tank)
- Spitter (new - ranged acid attacker)

**Available Resources:**

- Cursed Timber (superior wood for advanced buildings)
- Witch Moss (rare crafting material)
- Blood Berries (zombie food, +15% happiness)

**Raid Difficulty:** Medium (Level 4-6 human settlements)

**Plot Count:** 15 plots (expandable to 30)

**Special Features:**

- Ancient Tree (resource node - yields rare seeds)
- Witch's Hut (NPC vendor for potions)

---

#### 3. Blood Swamp (Level 6+ Island)

**Theme:** Toxic marshland with murky red water

**Available Zombie Types:**

- All previous types
- Ghoul (new - fast melee with lifesteal)
- Bloater (new - explodes on death, poison AoE)

**Available Resources:**

- Blood Water (used for watering plots, speeds growth by 20%)
- Corpse Mud (crafting material for advanced structures)
- Swamp Gas (fuel for certain buildings)

**Raid Difficulty:** Hard (Level 7-10 human settlements)

**Plot Count:** 20 plots (expandable to 40)

**Special Features:**

- Bog of Decay (passive decay reduction for all zombies on island)
- Blood Altar (sacrifice zombies for Soul Essence)

---

#### 4. Haunted Mountains (Level 10+ Island)

**Theme:** High-altitude haunted peaks with snow and mist

**Available Zombie Types:**

- All previous types
- Wraith (new - phase through enemies, ignore armor)
- Bone Giant (new - massive slow tank with AoE stomp)

**Available Resources:**

- Soul Crystals (high-value currency alternative)
- Frozen Bones (crafting material for cold-themed items)
- Mountain Herbs (zombie food, +25% happiness)

**Raid Difficulty:** Very Hard (Level 11-15 human settlements)

**Plot Count:** 25 plots (expandable to 50)

**Special Features:**

- Mountain Shrine (grants XP bonuses)
- Ice Cavern (yields rare mutation reagents)

---

#### 5. Necropolis (Level 15+ Island - Endgame)

**Theme:** Ancient undead city with towering obsidian structures

**Available Zombie Types:**

- All previous types
- Lich (new - powerful magic caster, resurrects allies)
- Abomination (new - fused zombie with multiple abilities)
- Reaper (new - ultimate assassin, instant kill backline)

**Available Resources:**

- Soul Essence (abundant here)
- Obsidian Shards (endgame crafting material)
- Ancient Scrolls (unlock unique abilities)

**Raid Difficulty:** Extreme (Level 16-20+ human fortresses, boss battles)

**Plot Count:** 30 plots (expandable to 100)

**Special Features:**

- Necromancer's Tower (endgame building - unlocks special research)
- Soul Forge (craft legendary items)
- PvE Boss Arena (weekly boss fights for rare loot)
- Undead Library (lore/story content)

---

### Progression Impact

**Why Multi-Island System:**

1. **Content Gating:** Spread zombie types and resources across progression to maintain discovery excitement
2. **Difficulty Scaling:** Each island has harder raid targets, ensuring combat stays challenging
3. **Strategic Choices:** Players decide which island to focus on for specific resources or zombie types
4. **Replayability:** Multiple farms to manage (can maintain zombies on different islands)
5. **Vertical Progression:** Clear sense of advancement as player unlocks new biomes

**Farm Management Across Islands:**

- **Option 1 (Current Design):** Only one farm active at a time; traveling switches active farm
- **Option 2 (Future Feature):** Multiple farms running simultaneously (more complex state management)

**Current Design (Option 1):**

- Player has ONE active farm at a time
- When traveling to a new island, previous island's farm is saved but "paused"
- Zombies on inactive islands do NOT decay (preserved in stasis)
- Encourages strategic resource gathering trips ("I'll visit Blood Swamp for Blood Water, then return to Graveyard")

---

## Implementation Checklist

### Phase 3.7: LAYOUT-WORLD.md Creation ✅

- [x] Section 1: WorldScene Layout Specifications (complete)
- [x] Section 2: Island Visual States (complete)
- [x] Section 3: TravelModal Layout Design (complete)
- [x] Section 4: Unlock Flow Diagrams (complete)
- [x] Section 5: Phaser WorldScene Structure (complete)
- [x] Section 6: React UI Overlay Positioning (complete)
- [x] Section 7: Island Progression Map (complete)

### Phase 3.8: Update Existing Documentation (Next)

- [ ] Update ARCHITECTURE.md (add Island/World State Management section)
- [ ] Update DOMAIN-FARM.md (add Island-Specific Mechanics section)
- [ ] Update GLOSSARY.md (add 10+ island-related terms)

---

## References

- **CHARACTER_MOVEMENT_REFACTOR_V2.md:** Phase 3 specifications (lines 253-306)
- **LAYOUT-CORE.md:** Pattern for layout documentation structure
- **LAYOUT-FARM.md:** Farm rendering and interaction patterns
- **Sunflowerland-ref/World.tsx:** Multi-scene world navigation reference
- **Sunflowerland-ref/BoatModal.tsx:** Travel modal UI pattern

---

**Last Updated:** 2025-11-16
**Version:** 1.0
**Author:** Documentation Maintainer Agent (Claude)

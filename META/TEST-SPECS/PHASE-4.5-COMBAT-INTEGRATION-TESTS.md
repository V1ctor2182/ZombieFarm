---
title: "Phase 4.5: Combat Integration Test Specifications"
module: Combat Integration
phase: Character Movement Refactor V2 - Phase 4.5
priority: High
author: test-qa-guardian
date: 2025-11-16
status: Specification Ready
---

# Phase 4.5: Combat Integration Test Specifications

## Overview

This document specifies comprehensive test cases for the full combat flow integration with the character movement system (Phases 1-4). These tests ensure seamless transitions from WorldScene → TargetSelectionUI → SquadSelectionUI → CombatScene → Results.

**Test-Driven Development (TDD) Approach:**
- **Step 1:** TEST agent writes specifications (this document) ✅
- **Step 2:** Combat & UI agents implement features (in progress)
- **Step 3:** TEST agent implements actual test code following these specs
- **Step 4:** Verify all tests pass after implementation

## Test Metrics Summary

| Test Suite | Test Count | Priority | Dependencies |
|------------|-----------|----------|--------------|
| 4.5.1 WorldScene Combat Entry | 10 | High | WorldScene, game state |
| 4.5.2 TargetSelectionUI | 16 | High | React UI, combat state |
| 4.5.3 SquadSelectionUI | 19 | High | React UI, zombie state |
| 4.5.4 BattleHUD | 20 | Medium | React UI, combat events |
| 4.5.5 CombatScene Integration | 15 | High | Phaser, combat logic |
| 4.5.6 E2E Combat Flow | 12 | Critical | All above |
| **TOTAL** | **92** | - | - |

**Estimated Implementation Time:** 8-12 hours (after feature implementation complete)

---

## 4.5.1 WorldScene to Combat Entry Tests

**File Path:** `/Users/victor/work/ZombieFarm/src/features/game/scenes/__tests__/WorldScene.combat.test.ts`

**Test Suite:** `WorldScene - Combat Entry Flow`

**Purpose:** Verify that raid locations are properly rendered on the world map and that proximity-based interaction triggers work correctly.

### Test Setup Requirements

**Dependencies:**
- WorldScene from `@/features/game/scenes/WorldScene`
- Mock game state with raid locations
- Mock Phaser scene system
- Mock game service for event emission

**Fixtures:**
```typescript
// Mock raid location data
const mockRaidLocation: Location = {
  id: 'village_1',
  name: 'Peaceful Village',
  description: 'A small human settlement',
  type: LocationType.VILLAGE,
  regionId: 'grasslands',
  difficulty: 1,
  recommendedLevel: 1,
  mapPosition: { x: 500, y: 400 },
  isUnlocked: true,
  isConquered: false,
  enemies: [
    { type: EnemyType.PEASANT, count: 5, wave: 1 },
    { type: EnemyType.MILITIA, count: 2, wave: 1 },
  ],
  fortifications: [],
  waves: 1,
  firstTimeRewards: { darkCoins: 100, soulEssence: 10 },
  repeatRewards: { darkCoins: 50 },
  unlocks: [],
  raidCooldown: 24,
  nextRaidAvailable: null,
  prerequisites: {},
};

const mockGameStateWithRaids = createTestGameState({
  world: {
    locations: [mockRaidLocation],
    unlockedLocations: ['village_1'],
    conqueredLocations: [],
    currentRegion: 'grasslands',
    unlockedRegions: ['grasslands'],
    islands: mockIslandsState,
    currentIsland: IslandType.GRAVEYARD_FARM,
    unlockedIslands: [IslandType.GRAVEYARD_FARM],
    discoveredIslands: [IslandType.GRAVEYARD_FARM],
    totalTravels: 0,
  },
});
```

### Test Cases

#### Test 1: Render Raid Locations on World Map
**Given:** WorldScene is created with raid locations in game state
**When:** Scene.create() is called
**Then:**
- Raid location nodes are rendered at correct mapPosition coordinates
- Nodes are interactive (have pointer event handlers)
- Each node has correct visual representation (icon, name, difficulty indicator)

**Assertions:**
```typescript
expect(scene.raidLocationNodes.size).toBe(1);
expect(scene.raidLocationNodes.has('village_1')).toBe(true);
const node = scene.raidLocationNodes.get('village_1');
expect(node.x).toBe(500);
expect(node.y).toBe(400);
expect(node.interactive).toBe(true);
```

#### Test 2: Difficulty Indicators Display Correctly
**Given:** Raid locations with varying difficulty (1-10)
**When:** Nodes are rendered
**Then:**
- Difficulty 1-3: Green indicator
- Difficulty 4-6: Yellow indicator
- Difficulty 7-8: Red indicator
- Difficulty 9-10: Purple indicator (extreme)

**Assertions:**
```typescript
const easyNode = getDifficultyIndicator('village_1'); // difficulty 1
expect(easyNode.tint).toBe(0x00ff00); // Green

const hardNode = getDifficultyIndicator('fortress_1'); // difficulty 8
expect(hardNode.tint).toBe(0xff0000); // Red
```

#### Test 3: Locked Raid Locations Visual State
**Given:** Raid location with `isUnlocked: false`
**When:** Node is rendered
**Then:**
- Node shows locked icon (🔒)
- Node is greyed out (reduced alpha or grayscale)
- Node is not interactive (no pointer events)

**Assertions:**
```typescript
const lockedNode = scene.raidLocationNodes.get('castle_locked');
expect(lockedNode.alpha).toBe(0.5);
expect(lockedNode.lockIcon.visible).toBe(true);
expect(lockedNode.interactive).toBe(false);
```

#### Test 4: Unlocked Raid Locations Visual State
**Given:** Raid location with `isUnlocked: true` and `isConquered: false`
**When:** Node is rendered
**Then:**
- Node is fully visible (alpha 1.0)
- No lock icon
- Interactive (has pointer events)
- Shows pulsing glow animation (available to attack)

**Assertions:**
```typescript
const unlockedNode = scene.raidLocationNodes.get('village_1');
expect(unlockedNode.alpha).toBe(1.0);
expect(unlockedNode.lockIcon).toBeUndefined();
expect(unlockedNode.interactive).toBe(true);
expect(unlockedNode.glowAnimation).toBeDefined();
```

#### Test 5: Completed Raid Locations Show Checkmark
**Given:** Raid location with `isConquered: true`
**When:** Node is rendered
**Then:**
- Node shows checkmark icon (✅)
- Node has different color (e.g., blue tint)
- Node is still interactive (can be re-raided if cooldown passed)

**Assertions:**
```typescript
const conqueredNode = scene.raidLocationNodes.get('village_conquered');
expect(conqueredNode.checkmarkIcon.visible).toBe(true);
expect(conqueredNode.tint).toBe(0x2196f3); // Blue
expect(conqueredNode.interactive).toBe(true);
```

#### Test 6: Proximity Prompt Appears Near Raid Location
**Given:** Player is within 100 pixels of raid location
**When:** Player position updates
**Then:**
- Proximity prompt displays: "Press E to Attack [Location Name]"
- Prompt is positioned above raid location node
- Prompt has correct styling (dark background, white text)

**Assertions:**
```typescript
scene.player.setPosition(510, 410); // Near village at (500, 400)
scene.update(0, 16);
expect(scene.proximityPrompt.visible).toBe(true);
expect(scene.proximityPrompt.text).toBe('Press E to Attack Peaceful Village');
expect(scene.proximityPrompt.y).toBeLessThan(400); // Above node
```

#### Test 7: Proximity Prompt Hides When Walking Away
**Given:** Proximity prompt is visible
**When:** Player walks more than 100 pixels away
**Then:**
- Proximity prompt becomes invisible
- No prompt text is rendered

**Assertions:**
```typescript
scene.player.setPosition(510, 410); // Near village
scene.update(0, 16);
expect(scene.proximityPrompt.visible).toBe(true);

scene.player.setPosition(700, 400); // Far from village (200px away)
scene.update(0, 16);
expect(scene.proximityPrompt.visible).toBe(false);
```

#### Test 8: Pressing E Near Raid Location Emits Event
**Given:** Player is within proximity of unlocked raid location
**When:** Player presses 'E' key
**Then:**
- `combat.raidSelected` event is emitted to game service
- Event payload contains correct location ID
- TargetSelectionUI should open (tested in 4.5.2)

**Assertions:**
```typescript
const mockGameService = { send: jest.fn() };
scene.gameService = mockGameService;
scene.player.setPosition(510, 410); // Near village
scene.update(0, 16);

simulateKeyPress('E');

expect(mockGameService.send).toHaveBeenCalledWith({
  type: 'combat.raidSelected',
  payload: { locationId: 'village_1' },
});
```

#### Test 9: Pressing E Far From Raid Location Does Nothing
**Given:** Player is NOT within proximity of any raid location
**When:** Player presses 'E' key
**Then:**
- No event is emitted
- No UI changes occur

**Assertions:**
```typescript
const mockGameService = { send: jest.fn() };
scene.gameService = mockGameService;
scene.player.setPosition(200, 200); // Far from all locations
scene.update(0, 16);

simulateKeyPress('E');

expect(mockGameService.send).not.toHaveBeenCalled();
```

#### Test 10: Cannot Attack Locked Raid Location
**Given:** Player is near locked raid location
**When:** Player presses 'E' key
**Then:**
- No event is emitted
- Optional: Error message displays ("Location locked. Complete prerequisites first.")

**Assertions:**
```typescript
const mockGameService = { send: jest.fn() };
scene.gameService = mockGameService;
const lockedLocation = createLockedLocation();
scene.addRaidLocation(lockedLocation);
scene.player.setPosition(lockedLocation.mapPosition.x + 10, lockedLocation.mapPosition.y);
scene.update(0, 16);

simulateKeyPress('E');

expect(mockGameService.send).not.toHaveBeenCalled();
// Optional: expect(scene.errorToast.visible).toBe(true);
```

---

## 4.5.2 TargetSelectionUI Tests

**File Path:** `/Users/victor/work/ZombieFarm/src/features/combat/components/__tests__/TargetSelectionUI.test.tsx`

**Test Suite:** `TargetSelectionUI - Raid Target Selection Modal`

**Purpose:** Verify pre-battle modal displays raid information, scouting mechanics, and transitions to squad selection.

### Test Setup Requirements

**Dependencies:**
- TargetSelectionUI component
- Mock game state with locations
- Mock scout action
- Mock Dark Coins resource

**Render Helper:**
```typescript
function renderTargetSelectionUI(props: Partial<TargetSelectionUIProps> = {}) {
  const defaultProps: TargetSelectionUIProps = {
    isOpen: true,
    location: mockRaidLocation,
    onClose: jest.fn(),
    onAttack: jest.fn(),
    onScout: jest.fn(),
    darkCoins: 500,
    isScouted: false,
  };

  return render(<TargetSelectionUI {...defaultProps} {...props} />);
}
```

### Test Cases

#### Test 1: Modal Opens When Event Fires
**Given:** `combat.raidSelected` event is dispatched
**When:** Event payload contains locationId
**Then:**
- TargetSelectionUI modal becomes visible
- Modal displays location information
- Modal is centered on screen

**Assertions:**
```typescript
const { getByRole } = renderTargetSelectionUI({ isOpen: true });
const modal = getByRole('dialog');
expect(modal).toBeVisible();
expect(modal).toHaveClass('modal-centered');
```

#### Test 2: Display Raid Location Info
**Given:** Modal is open with raid location data
**When:** Component renders
**Then:**
- Location name is displayed as modal title
- Location description is shown
- Location type is indicated (e.g., "Village", "Castle")
- Difficulty is displayed with color-coded indicator

**Assertions:**
```typescript
const { getByText, getByTestId } = renderTargetSelectionUI();
expect(getByText('Peaceful Village')).toBeInTheDocument();
expect(getByText('A small human settlement')).toBeInTheDocument();
expect(getByTestId('location-type')).toHaveTextContent('Village');
expect(getByTestId('difficulty-indicator')).toHaveClass('difficulty-easy');
```

#### Test 3: Show Enemy Composition If Scouted
**Given:** Location has been scouted (`isScouted: true`)
**When:** Modal renders
**Then:**
- Enemy composition list is visible
- Each enemy type shows: icon, name, count, wave number
- Boss units are highlighted (if present)

**Assertions:**
```typescript
const { getByText, getAllByTestId } = renderTargetSelectionUI({ isScouted: true });
expect(getByText('Enemy Forces:')).toBeInTheDocument();
const enemyEntries = getAllByTestId('enemy-entry');
expect(enemyEntries).toHaveLength(2); // 5 Peasants, 2 Militia
expect(getByText('5x Peasant')).toBeInTheDocument();
expect(getByText('2x Militia')).toBeInTheDocument();
```

#### Test 4: Show "Not Scouted" Message If Not Scouted
**Given:** Location has NOT been scouted (`isScouted: false`)
**When:** Modal renders
**Then:**
- Enemy composition is hidden (placeholder or "???")
- "Not Scouted" message is displayed
- "Scout Location" button is visible

**Assertions:**
```typescript
const { getByText, queryByText } = renderTargetSelectionUI({ isScouted: false });
expect(getByText('Enemy forces unknown')).toBeInTheDocument();
expect(getByText('Scout this location to reveal enemy details')).toBeInTheDocument();
expect(queryByText('5x Peasant')).not.toBeInTheDocument();
```

#### Test 5: "Scout" Button Visible For Unscouted Raids
**Given:** Location is not scouted
**When:** Modal renders
**Then:**
- "Scout Location" button is visible
- Button shows Dark Coins cost (e.g., "Scout (50 Dark Coins)")
- Button is enabled if player has sufficient Dark Coins

**Assertions:**
```typescript
const { getByRole } = renderTargetSelectionUI({ isScouted: false, darkCoins: 100 });
const scoutButton = getByRole('button', { name: /scout/i });
expect(scoutButton).toBeVisible();
expect(scoutButton).toHaveTextContent('50');
expect(scoutButton).toBeEnabled();
```

#### Test 6: "Scout" Button Hidden For Scouted Raids
**Given:** Location is already scouted
**When:** Modal renders
**Then:**
- "Scout Location" button is not present
- Enemy composition is displayed instead

**Assertions:**
```typescript
const { queryByRole } = renderTargetSelectionUI({ isScouted: true });
const scoutButton = queryByRole('button', { name: /scout/i });
expect(scoutButton).not.toBeInTheDocument();
```

#### Test 7: Clicking "Scout" Deducts Dark Coins
**Given:** Player has 100 Dark Coins, scout cost is 50
**When:** "Scout Location" button is clicked
**Then:**
- `onScout` callback is called with locationId
- Dark Coins should be reduced by 50 (in parent state)
- Enemy composition becomes visible

**Assertions:**
```typescript
const mockOnScout = jest.fn();
const { getByRole } = renderTargetSelectionUI({
  isScouted: false,
  darkCoins: 100,
  onScout: mockOnScout
});
const scoutButton = getByRole('button', { name: /scout/i });

fireEvent.click(scoutButton);

expect(mockOnScout).toHaveBeenCalledWith('village_1');
```

#### Test 8: Clicking "Scout" Reveals Enemy Composition
**Given:** Location is scouted successfully
**When:** Component re-renders with `isScouted: true`
**Then:**
- "Not Scouted" message disappears
- Enemy composition list appears
- "Scout" button is removed

**Assertions:**
```typescript
const { rerender, getByText, queryByRole } = renderTargetSelectionUI({ isScouted: false });
expect(getByText('Enemy forces unknown')).toBeInTheDocument();

rerender(<TargetSelectionUI {...defaultProps} isScouted={true} />);

expect(queryByText('Enemy forces unknown')).not.toBeInTheDocument();
expect(getByText('5x Peasant')).toBeInTheDocument();
expect(queryByRole('button', { name: /scout/i })).not.toBeInTheDocument();
```

#### Test 9: Cannot Scout If Insufficient Dark Coins
**Given:** Player has 30 Dark Coins, scout cost is 50
**When:** Modal renders
**Then:**
- "Scout" button is disabled
- Tooltip or message indicates insufficient funds

**Assertions:**
```typescript
const { getByRole } = renderTargetSelectionUI({ isScouted: false, darkCoins: 30 });
const scoutButton = getByRole('button', { name: /scout/i });
expect(scoutButton).toBeDisabled();
expect(scoutButton).toHaveAttribute('title', 'Not enough Dark Coins');
```

#### Test 10: Rewards Preview Displayed
**Given:** Location has firstTimeRewards and repeatRewards
**When:** Modal renders
**Then:**
- Rewards section is visible
- First-time rewards are listed (if not conquered)
- Repeat rewards are listed (if already conquered)

**Assertions:**
```typescript
const { getByText } = renderTargetSelectionUI();
expect(getByText('Rewards')).toBeInTheDocument();
expect(getByText('100 Dark Coins')).toBeInTheDocument();
expect(getByText('10 Soul Essence')).toBeInTheDocument();
```

#### Test 11: Difficulty Indicator Shows Correct Color
**Given:** Locations with different difficulty levels
**When:** Modal renders
**Then:**
- Easy (1-3): Green badge
- Medium (4-6): Yellow badge
- Hard (7-8): Red badge
- Extreme (9-10): Purple badge

**Assertions:**
```typescript
const { getByTestId } = renderTargetSelectionUI({
  location: { ...mockRaidLocation, difficulty: 1 }
});
const badge = getByTestId('difficulty-badge');
expect(badge).toHaveClass('badge-success'); // Green

const { getByTestId: getHardBadge } = renderTargetSelectionUI({
  location: { ...mockRaidLocation, difficulty: 8 }
});
expect(getHardBadge('difficulty-badge')).toHaveClass('badge-danger'); // Red
```

#### Test 12: "Attack" Button Opens Squad Selection
**Given:** Modal is open
**When:** "Attack" button is clicked
**Then:**
- `onAttack` callback is called with locationId
- SquadSelectionUI should open (tested in parent)

**Assertions:**
```typescript
const mockOnAttack = jest.fn();
const { getByRole } = renderTargetSelectionUI({ onAttack: mockOnAttack });
const attackButton = getByRole('button', { name: /attack/i });

fireEvent.click(attackButton);

expect(mockOnAttack).toHaveBeenCalledWith('village_1');
```

#### Test 13: "Back" Button Closes Modal
**Given:** Modal is open
**When:** "Back" or "Cancel" button is clicked
**Then:**
- `onClose` callback is called
- Modal should close

**Assertions:**
```typescript
const mockOnClose = jest.fn();
const { getByRole } = renderTargetSelectionUI({ onClose: mockOnClose });
const backButton = getByRole('button', { name: /back|cancel/i });

fireEvent.click(backButton);

expect(mockOnClose).toHaveBeenCalled();
```

#### Test 14: Clicking Outside Modal Closes It (If Enabled)
**Given:** Modal has `closeOnClickOutside: true`
**When:** User clicks outside modal bounds
**Then:**
- `onClose` callback is called

**Assertions:**
```typescript
const mockOnClose = jest.fn();
const { getByTestId } = renderTargetSelectionUI({
  onClose: mockOnClose,
  closeOnClickOutside: true
});
const overlay = getByTestId('modal-overlay');

fireEvent.click(overlay);

expect(mockOnClose).toHaveBeenCalled();
```

#### Test 15: Escape Key Closes Modal
**Given:** Modal is open
**When:** User presses Escape key
**Then:**
- `onClose` callback is called

**Assertions:**
```typescript
const mockOnClose = jest.fn();
renderTargetSelectionUI({ onClose: mockOnClose });

fireEvent.keyDown(document, { key: 'Escape' });

expect(mockOnClose).toHaveBeenCalled();
```

#### Test 16: Raid Cooldown Warning Displayed
**Given:** Location is on cooldown (`nextRaidAvailable` is in future)
**When:** Modal renders
**Then:**
- Warning message: "Location can be raided again in X hours"
- "Attack" button is disabled
- Countdown timer is displayed

**Assertions:**
```typescript
const futureTime = Date.now() + 5 * 60 * 60 * 1000; // 5 hours
const { getByText, getByRole } = renderTargetSelectionUI({
  location: { ...mockRaidLocation, nextRaidAvailable: futureTime },
});
expect(getByText(/can be raided again in/i)).toBeInTheDocument();
expect(getByRole('button', { name: /attack/i })).toBeDisabled();
```

---

## 4.5.3 SquadSelectionUI Tests

**File Path:** `/Users/victor/work/ZombieFarm/src/features/combat/components/__tests__/SquadSelectionUI.test.tsx`

**Test Suite:** `SquadSelectionUI - Zombie Squad Selection`

**Purpose:** Verify squad selection interface allows player to choose zombies, validate selections, and proceed to battle.

### Test Setup Requirements

**Dependencies:**
- SquadSelectionUI component
- Mock game state with active zombies
- createTestZombie factory

**Fixtures:**
```typescript
const mockZombies = [
  createTestZombie({
    id: 'z1',
    type: ZombieType.SHAMBLER,
    quality: ZombieQuality.BASIC,
    stats: { hp: 100, maxHp: 100, attack: 15, defense: 8 },
  }),
  createTestZombie({
    id: 'z2',
    type: ZombieType.BRUTE,
    quality: ZombieQuality.RARE,
    stats: { hp: 250, maxHp: 250, attack: 45, defense: 25 },
  }),
  createTestZombie({
    id: 'z3',
    type: ZombieType.RUNNER,
    quality: ZombieQuality.LEGENDARY,
    stats: { hp: 80, maxHp: 150, attack: 30, defense: 5 }, // Injured
  }),
];

function renderSquadSelectionUI(props: Partial<SquadSelectionUIProps> = {}) {
  const defaultProps: SquadSelectionUIProps = {
    isOpen: true,
    zombies: mockZombies,
    maxSquadSize: 10,
    onConfirm: jest.fn(),
    onBack: jest.fn(),
  };

  return render(<SquadSelectionUI {...defaultProps} {...props} />);
}
```

### Test Cases

#### Test 1: Modal Displays All Active Zombies
**Given:** Player has 3 active zombies on farm
**When:** SquadSelectionUI opens
**Then:**
- All 3 zombies are listed in the available zombies panel
- Each zombie shows: name, type, level, HP, stats preview
- Zombies are sorted by combat power (or custom sort order)

**Assertions:**
```typescript
const { getAllByTestId } = renderSquadSelectionUI();
const zombieCards = getAllByTestId('zombie-card');
expect(zombieCards).toHaveLength(3);
expect(zombieCards[0]).toHaveTextContent('Shambler');
expect(zombieCards[1]).toHaveTextContent('Brute');
```

#### Test 2: Tabs Filter Zombies By Quality
**Given:** Zombies with mixed quality (Basic, Rare, Legendary)
**When:** Quality filter tabs are clicked
**Then:**
- "All" tab shows all zombies
- "Basic" tab shows only Basic quality
- "Rare" tab shows only Rare quality
- "Legendary" tab shows only Legendary quality

**Assertions:**
```typescript
const { getByRole, getAllByTestId } = renderSquadSelectionUI();

// All tab (default)
expect(getAllByTestId('zombie-card')).toHaveLength(3);

// Basic tab
fireEvent.click(getByRole('tab', { name: /basic/i }));
expect(getAllByTestId('zombie-card')).toHaveLength(1);

// Rare tab
fireEvent.click(getByRole('tab', { name: /rare/i }));
expect(getAllByTestId('zombie-card')).toHaveLength(1);

// Legendary tab
fireEvent.click(getByRole('tab', { name: /legendary/i }));
expect(getAllByTestId('zombie-card')).toHaveLength(1);
```

#### Test 3: Clicking Zombie Adds To Deployment Slot
**Given:** Empty squad selection
**When:** User clicks on a zombie card
**Then:**
- Zombie is added to the first empty deployment slot
- Zombie card shows "selected" visual state
- Deployment slot shows zombie portrait and stats

**Assertions:**
```typescript
const { getByTestId, getAllByTestId } = renderSquadSelectionUI();
const zombieCard = getByTestId('zombie-card-z1');

fireEvent.click(zombieCard);

const deploymentSlots = getAllByTestId('deployment-slot');
expect(deploymentSlots[0]).toHaveTextContent('Shambler');
expect(zombieCard).toHaveClass('selected');
```

#### Test 4: Cannot Add Same Zombie Twice
**Given:** Zombie is already in deployment slot
**When:** User clicks on the same zombie card again
**Then:**
- Zombie is removed from deployment slot (toggle behavior)
- OR: No action (depending on UX design)

**Assertions:**
```typescript
const { getByTestId, getAllByTestId } = renderSquadSelectionUI();
const zombieCard = getByTestId('zombie-card-z1');

fireEvent.click(zombieCard);
expect(getAllByTestId('deployment-slot')[0]).toHaveTextContent('Shambler');

fireEvent.click(zombieCard); // Click again
expect(getAllByTestId('deployment-slot')[0]).not.toHaveTextContent('Shambler');
expect(zombieCard).not.toHaveClass('selected');
```

#### Test 5: Cannot Add More Than Max Squad Size
**Given:** maxSquadSize is 10, 10 zombies already deployed
**When:** User tries to add 11th zombie
**Then:**
- Zombie is not added
- Error message displays: "Squad is full (max 10 zombies)"

**Assertions:**
```typescript
const manyZombies = Array.from({ length: 12 }, (_, i) =>
  createTestZombie({ id: `z${i}` })
);
const { getByTestId, getAllByTestId, getByText } = renderSquadSelectionUI({
  zombies: manyZombies,
  maxSquadSize: 10,
});

// Add 10 zombies
for (let i = 0; i < 10; i++) {
  fireEvent.click(getByTestId(`zombie-card-z${i}`));
}

expect(getAllByTestId('deployment-slot-filled')).toHaveLength(10);

// Try to add 11th
fireEvent.click(getByTestId('zombie-card-z10'));
expect(getAllByTestId('deployment-slot-filled')).toHaveLength(10); // Still 10
expect(getByText(/squad is full/i)).toBeInTheDocument();
```

#### Test 6: Clicking Zombie In Slot Removes It
**Given:** Zombie is in deployment slot
**When:** User clicks on the zombie in the slot
**Then:**
- Zombie is removed from slot
- Slot becomes empty
- Zombie card in available panel is no longer "selected"

**Assertions:**
```typescript
const { getByTestId, getAllByTestId } = renderSquadSelectionUI();
const zombieCard = getByTestId('zombie-card-z1');

fireEvent.click(zombieCard); // Add to slot
expect(getAllByTestId('deployment-slot-filled')).toHaveLength(1);

const slotZombie = getByTestId('slot-zombie-z1');
fireEvent.click(slotZombie); // Remove from slot

expect(getAllByTestId('deployment-slot-filled')).toHaveLength(0);
expect(zombieCard).not.toHaveClass('selected');
```

#### Test 7: "Auto-Fill" Selects Best Zombies
**Given:** 15 zombies available, maxSquadSize is 10
**When:** "Auto-Fill" button is clicked
**Then:**
- Top 10 zombies (by combat power) are automatically selected
- Deployment slots are filled in order
- Weaker zombies are not selected

**Assertions:**
```typescript
const manyZombies = [
  createTestZombie({ id: 'z1', stats: { attack: 10, defense: 5, hp: 50, maxHp: 50 } }),
  createTestZombie({ id: 'z2', stats: { attack: 50, defense: 30, hp: 200, maxHp: 200 } }), // Best
  createTestZombie({ id: 'z3', stats: { attack: 30, defense: 15, hp: 100, maxHp: 100 } }),
  // ... more zombies
];
const { getByRole, getAllByTestId } = renderSquadSelectionUI({
  zombies: manyZombies,
  maxSquadSize: 3,
});

fireEvent.click(getByRole('button', { name: /auto-fill/i }));

const slots = getAllByTestId('deployment-slot-filled');
expect(slots).toHaveLength(3);
expect(slots[0]).toHaveTextContent('z2'); // Best zombie first
```

#### Test 8: "Auto-Fill" Respects Max Squad Size
**Given:** 20 zombies available, maxSquadSize is 10
**When:** "Auto-Fill" is clicked
**Then:**
- Exactly 10 zombies are selected
- No more than maxSquadSize

**Assertions:**
```typescript
const manyZombies = Array.from({ length: 20 }, (_, i) =>
  createTestZombie({ id: `z${i}` })
);
const { getByRole, getAllByTestId } = renderSquadSelectionUI({
  zombies: manyZombies,
  maxSquadSize: 10,
});

fireEvent.click(getByRole('button', { name: /auto-fill/i }));

expect(getAllByTestId('deployment-slot-filled')).toHaveLength(10);
```

#### Test 9: "Clear Squad" Removes All Zombies
**Given:** 5 zombies are deployed
**When:** "Clear Squad" button is clicked
**Then:**
- All deployment slots become empty
- All zombie cards return to "not selected" state

**Assertions:**
```typescript
const { getByRole, getAllByTestId, queryAllByTestId } = renderSquadSelectionUI();

// Add 3 zombies
for (let i = 1; i <= 3; i++) {
  fireEvent.click(getByTestId(`zombie-card-z${i}`));
}
expect(getAllByTestId('deployment-slot-filled')).toHaveLength(3);

fireEvent.click(getByRole('button', { name: /clear squad/i }));

expect(queryAllByTestId('deployment-slot-filled')).toHaveLength(0);
```

#### Test 10: Squad Stats Summary Updates Dynamically
**Given:** Zombies are added to squad
**When:** Squad composition changes
**Then:**
- Total HP is sum of all zombie HP
- Average Attack is mean attack value
- Average Defense is mean defense value
- Stats update in real-time

**Assertions:**
```typescript
const { getByTestId, getByText } = renderSquadSelectionUI();

// Add zombie 1 (HP 100, ATK 15, DEF 8)
fireEvent.click(getByTestId('zombie-card-z1'));
expect(getByText(/Total HP: 100/i)).toBeInTheDocument();
expect(getByText(/Avg Attack: 15/i)).toBeInTheDocument();

// Add zombie 2 (HP 250, ATK 45, DEF 25)
fireEvent.click(getByTestId('zombie-card-z2'));
expect(getByText(/Total HP: 350/i)).toBeInTheDocument();
expect(getByText(/Avg Attack: 30/i)).toBeInTheDocument(); // (15 + 45) / 2
```

#### Test 11: Total HP Calculation Is Correct
**Given:** Squad with 3 zombies (HP: 100, 250, 80)
**When:** All zombies are added
**Then:** Total HP = 430

**Assertions:**
```typescript
const { getByText } = renderSquadSelectionUI();
// Add all 3 zombies
for (let i = 1; i <= 3; i++) {
  fireEvent.click(getByTestId(`zombie-card-z${i}`));
}
expect(getByText(/Total HP: 430/i)).toBeInTheDocument();
```

#### Test 12: Average Attack Calculation Is Correct
**Given:** Squad with 2 zombies (ATK: 15, 45)
**When:** Both zombies are added
**Then:** Average Attack = 30

**Assertions:**
```typescript
const { getByText } = renderSquadSelectionUI();
fireEvent.click(getByTestId('zombie-card-z1')); // ATK 15
fireEvent.click(getByTestId('zombie-card-z2')); // ATK 45
expect(getByText(/Avg Attack: 30/i)).toBeInTheDocument();
```

#### Test 13: Zombies With 0 HP Cannot Be Selected
**Given:** Zombie has stats.hp = 0 (dead)
**When:** User tries to click on zombie card
**Then:**
- Zombie card is disabled (greyed out)
- Click does nothing
- Tooltip: "This zombie is dead and cannot be deployed"

**Assertions:**
```typescript
const deadZombie = createTestZombie({ id: 'z_dead', stats: { hp: 0, maxHp: 100 } });
const { getByTestId } = renderSquadSelectionUI({
  zombies: [...mockZombies, deadZombie]
});
const deadCard = getByTestId('zombie-card-z_dead');

expect(deadCard).toHaveClass('disabled');
fireEvent.click(deadCard);
expect(deadCard).not.toHaveClass('selected');
```

#### Test 14: Injured Zombies Show HP Status Indicator
**Given:** Zombie has hp < maxHp (e.g., 80 / 150)
**When:** Zombie card is rendered
**Then:**
- HP bar shows current/max HP visually
- HP percentage is color-coded (green > 75%, yellow 50-75%, red < 50%)
- Warning icon if HP < 25%

**Assertions:**
```typescript
const { getByTestId } = renderSquadSelectionUI();
const injuredCard = getByTestId('zombie-card-z3'); // 80/150 HP
const hpBar = within(injuredCard).getByTestId('hp-bar');

expect(hpBar).toHaveStyle('width: 53%'); // 80/150
expect(hpBar).toHaveClass('hp-yellow'); // 50-75% range
```

#### Test 15: Low Morale Zombies Show Status Indicator
**Given:** Zombie has happiness < 30 (low morale)
**When:** Zombie card is rendered
**Then:**
- Morale indicator shows warning icon
- Tooltip: "Low morale reduces combat effectiveness"

**Assertions:**
```typescript
const lowMoraleZombie = createTestZombie({
  id: 'z_sad',
  happiness: 20, // Low morale
});
const { getByTestId } = renderSquadSelectionUI({
  zombies: [...mockZombies, lowMoraleZombie]
});
const card = getByTestId('zombie-card-z_sad');
expect(within(card).getByTestId('morale-warning')).toBeVisible();
```

#### Test 16: "Ready for Battle" Button Disabled When Empty
**Given:** No zombies in deployment slots
**When:** Component renders
**Then:**
- "Ready for Battle" button is disabled
- Button has tooltip: "Select at least one zombie"

**Assertions:**
```typescript
const { getByRole } = renderSquadSelectionUI();
const confirmButton = getByRole('button', { name: /ready for battle/i });
expect(confirmButton).toBeDisabled();
expect(confirmButton).toHaveAttribute('title', 'Select at least one zombie');
```

#### Test 17: "Ready for Battle" Button Enabled With Squad
**Given:** At least 1 zombie is deployed
**When:** Component renders
**Then:**
- "Ready for Battle" button is enabled
- Button is clickable

**Assertions:**
```typescript
const { getByRole, getByTestId } = renderSquadSelectionUI();
fireEvent.click(getByTestId('zombie-card-z1')); // Add one zombie

const confirmButton = getByRole('button', { name: /ready for battle/i });
expect(confirmButton).toBeEnabled();
```

#### Test 18: Clicking "Ready for Battle" Dispatches Event
**Given:** Squad has 2 zombies selected
**When:** "Ready for Battle" is clicked
**Then:**
- `onConfirm` callback is called with squad data
- Squad data contains zombie IDs in deployment order

**Assertions:**
```typescript
const mockOnConfirm = jest.fn();
const { getByRole, getByTestId } = renderSquadSelectionUI({ onConfirm: mockOnConfirm });

fireEvent.click(getByTestId('zombie-card-z1'));
fireEvent.click(getByTestId('zombie-card-z2'));

fireEvent.click(getByRole('button', { name: /ready for battle/i }));

expect(mockOnConfirm).toHaveBeenCalledWith({
  zombieIds: ['z1', 'z2'],
  locationId: 'village_1',
});
```

#### Test 19: Deployment Order Is Preserved
**Given:** Zombies added in order: z2, z1, z3
**When:** "Ready for Battle" is clicked
**Then:**
- Squad zombieIds array is ['z2', 'z1', 'z3'] (first added = first deployed)

**Assertions:**
```typescript
const mockOnConfirm = jest.fn();
const { getByTestId, getByRole } = renderSquadSelectionUI({ onConfirm: mockOnConfirm });

fireEvent.click(getByTestId('zombie-card-z2'));
fireEvent.click(getByTestId('zombie-card-z1'));
fireEvent.click(getByTestId('zombie-card-z3'));

fireEvent.click(getByRole('button', { name: /ready for battle/i }));

expect(mockOnConfirm).toHaveBeenCalledWith(
  expect.objectContaining({
    zombieIds: ['z2', 'z1', 'z3'],
  })
);
```

---

## 4.5.4 BattleHUD Tests

**File Path:** `/Users/victor/work/ZombieFarm/src/features/combat/components/__tests__/BattleHUD.test.tsx`

**Test Suite:** `BattleHUD - Combat HUD Overlay`

**Purpose:** Verify in-battle HUD displays correct information, controls work, and keyboard shortcuts function.

### Test Setup Requirements

**Dependencies:**
- BattleHUD component
- Mock battle state
- Keyboard event simulation

**Fixtures:**
```typescript
const mockBattleState: Partial<BattleState> = {
  currentWave: 2,
  totalWaves: 3,
  locationId: 'village_1',
  playerSquad: mockSquad, // 5 alive, 2 dead
  enemies: mockEnemies, // 3 alive
  phase: BattlePhase.ACTIVE,
  isRetreating: false,
  retreatCountdown: 0,
};

function renderBattleHUD(props: Partial<BattleHUDProps> = {}) {
  const defaultProps: BattleHUDProps = {
    battleState: mockBattleState,
    onPause: jest.fn(),
    onResume: jest.fn(),
    onSpeedChange: jest.fn(),
    onRetreat: jest.fn(),
    isPaused: false,
    currentSpeed: 1,
  };

  return render(<BattleHUD {...defaultProps} {...props} />);
}
```

### Test Cases

#### Test 1: HUD Displays Current Wave Number
**Given:** Battle is on wave 2 of 3
**When:** HUD renders
**Then:** Wave indicator shows "Wave 2 / 3"

**Assertions:**
```typescript
const { getByText } = renderBattleHUD();
expect(getByText(/Wave 2 \/ 3/i)).toBeInTheDocument();
```

#### Test 2: HUD Displays Total Wave Count
**Given:** Battle has 3 total waves
**When:** HUD renders
**Then:** Total waves is displayed correctly

**Assertions:**
```typescript
const { getByTestId } = renderBattleHUD();
const waveIndicator = getByTestId('wave-indicator');
expect(waveIndicator).toHaveTextContent('3');
```

#### Test 3: HUD Displays Location Name
**Given:** Battle at "Peaceful Village"
**When:** HUD renders
**Then:** Location name is shown in HUD title

**Assertions:**
```typescript
const { getByText } = renderBattleHUD();
expect(getByText('Peaceful Village')).toBeInTheDocument();
```

#### Test 4: HUD Shows Zombie Count (Alive Units)
**Given:** Squad has 5 alive zombies, 2 dead
**When:** HUD renders
**Then:** Zombie count shows 5

**Assertions:**
```typescript
const { getByTestId } = renderBattleHUD();
const zombieCount = getByTestId('zombie-count');
expect(zombieCount).toHaveTextContent('5');
```

#### Test 5: HUD Shows Enemy Count (Alive Units)
**Given:** 3 enemies alive, 7 dead
**When:** HUD renders
**Then:** Enemy count shows 3

**Assertions:**
```typescript
const { getByTestId } = renderBattleHUD();
const enemyCount = getByTestId('enemy-count');
expect(enemyCount).toHaveTextContent('3');
```

#### Test 6: Unit Counts Update When Units Die
**Given:** Battle state updates with unit deaths
**When:** Component re-renders with new state
**Then:**
- Zombie count decrements
- Enemy count decrements

**Assertions:**
```typescript
const { rerender, getByTestId } = renderBattleHUD();
expect(getByTestId('zombie-count')).toHaveTextContent('5');

const updatedState = {
  ...mockBattleState,
  playerSquad: mockSquad.slice(0, 4), // One zombie died
};
rerender(<BattleHUD battleState={updatedState} {...otherProps} />);

expect(getByTestId('zombie-count')).toHaveTextContent('4');
```

#### Test 7: Pause Button Pauses Battle
**Given:** Battle is running (isPaused: false)
**When:** Pause button is clicked
**Then:**
- `onPause` callback is called
- Pause button changes to "Resume"

**Assertions:**
```typescript
const mockOnPause = jest.fn();
const { getByRole } = renderBattleHUD({ onPause: mockOnPause, isPaused: false });
const pauseButton = getByRole('button', { name: /pause/i });

fireEvent.click(pauseButton);

expect(mockOnPause).toHaveBeenCalled();
```

#### Test 8: Pause Button Unpauses Battle
**Given:** Battle is paused (isPaused: true)
**When:** Resume button is clicked
**Then:**
- `onResume` callback is called
- Button changes back to "Pause"

**Assertions:**
```typescript
const mockOnResume = jest.fn();
const { getByRole } = renderBattleHUD({ onResume: mockOnResume, isPaused: true });
const resumeButton = getByRole('button', { name: /resume/i });

fireEvent.click(resumeButton);

expect(mockOnResume).toHaveBeenCalled();
```

#### Test 9: P Key Pauses/Unpauses Battle
**Given:** Battle is running
**When:** User presses 'P' key
**Then:**
- `onPause` is called (if not paused)
- `onResume` is called (if paused)

**Assertions:**
```typescript
const mockOnPause = jest.fn();
renderBattleHUD({ onPause: mockOnPause, isPaused: false });

fireEvent.keyDown(document, { key: 'p' });

expect(mockOnPause).toHaveBeenCalled();
```

#### Test 10: Speed Button Toggles Between 1x and 2x
**Given:** Current speed is 1x
**When:** Speed button is clicked
**Then:**
- `onSpeedChange` is called with 2
- Button shows "2x"

**Assertions:**
```typescript
const mockOnSpeedChange = jest.fn();
const { getByRole } = renderBattleHUD({ onSpeedChange: mockOnSpeedChange, currentSpeed: 1 });
const speedButton = getByRole('button', { name: /speed/i });

fireEvent.click(speedButton);

expect(mockOnSpeedChange).toHaveBeenCalledWith(2);
```

#### Test 11: "1" Key Sets Speed to 1x
**Given:** Current speed is 2x
**When:** User presses '1' key
**Then:** `onSpeedChange` is called with 1

**Assertions:**
```typescript
const mockOnSpeedChange = jest.fn();
renderBattleHUD({ onSpeedChange: mockOnSpeedChange, currentSpeed: 2 });

fireEvent.keyDown(document, { key: '1' });

expect(mockOnSpeedChange).toHaveBeenCalledWith(1);
```

#### Test 12: "2" Key Sets Speed to 2x
**Given:** Current speed is 1x
**When:** User presses '2' key
**Then:** `onSpeedChange` is called with 2

**Assertions:**
```typescript
const mockOnSpeedChange = jest.fn();
renderBattleHUD({ onSpeedChange: mockOnSpeedChange, currentSpeed: 1 });

fireEvent.keyDown(document, { key: '2' });

expect(mockOnSpeedChange).toHaveBeenCalledWith(2);
```

#### Test 13: Retreat Button Shows Confirmation
**Given:** Battle is active
**When:** Retreat button is clicked
**Then:**
- Retreat confirmation modal opens
- "Are you sure?" message is displayed

**Assertions:**
```typescript
const { getByRole, getByText } = renderBattleHUD();
const retreatButton = getByRole('button', { name: /retreat/i });

fireEvent.click(retreatButton);

expect(getByText(/are you sure you want to retreat/i)).toBeInTheDocument();
```

#### Test 14: R Key Triggers Retreat Countdown
**Given:** Battle is active
**When:** User presses 'R' key
**Then:**
- Retreat countdown starts from 10 seconds
- Countdown displays on HUD

**Assertions:**
```typescript
const { getByText, getByTestId } = renderBattleHUD();

fireEvent.keyDown(document, { key: 'r' });

expect(getByTestId('retreat-countdown')).toBeVisible();
expect(getByText(/Retreating in 10/i)).toBeInTheDocument();
```

#### Test 15: Retreat Countdown Counts Down
**Given:** Retreat countdown is active
**When:** 1 second passes
**Then:** Countdown decrements by 1

**Assertions:**
```typescript
jest.useFakeTimers();
const { getByTestId } = renderBattleHUD({
  battleState: { ...mockBattleState, isRetreating: true, retreatCountdown: 10 }
});

expect(getByTestId('retreat-countdown')).toHaveTextContent('10');

jest.advanceTimersByTime(1000);

expect(getByTestId('retreat-countdown')).toHaveTextContent('9');
jest.useRealTimers();
```

#### Test 16: Retreat Countdown Can Be Cancelled
**Given:** Retreat countdown is at 7 seconds
**When:** User presses 'C' key or clicks "Cancel Retreat"
**Then:**
- Retreat is cancelled
- Countdown disappears
- Battle resumes

**Assertions:**
```typescript
const mockOnCancelRetreat = jest.fn();
const { getByRole } = renderBattleHUD({
  battleState: { ...mockBattleState, isRetreating: true, retreatCountdown: 7 },
  onCancelRetreat: mockOnCancelRetreat,
});

fireEvent.click(getByRole('button', { name: /cancel retreat/i }));

expect(mockOnCancelRetreat).toHaveBeenCalled();
```

#### Test 17: After Countdown, Survivors Return to Farm
**Given:** Retreat countdown reaches 0
**When:** Countdown completes
**Then:**
- `onRetreat` callback is called with survivor data
- Battle ends (CombatScene should stop)

**Assertions:**
```typescript
const mockOnRetreat = jest.fn();
jest.useFakeTimers();
const { getByTestId } = renderBattleHUD({
  battleState: { ...mockBattleState, isRetreating: true, retreatCountdown: 1 },
  onRetreat: mockOnRetreat,
});

jest.advanceTimersByTime(1000);

expect(mockOnRetreat).toHaveBeenCalledWith({
  survivors: expect.arrayContaining(['z1', 'z2', 'z3', 'z4', 'z5']),
});
jest.useRealTimers();
```

#### Test 18: Retreat Saves Survivors (Not Destroyed)
**Given:** Retreat completes with 3 zombies alive
**When:** Retreat finishes
**Then:**
- 3 zombies are marked as survivors
- They return to farm with current HP
- No permadeath for survivors

**Assertions:**
```typescript
const mockOnRetreat = jest.fn();
// Test implemented in integration tests (4.5.5 or 4.5.6)
```

#### Test 19: HUD Is Fixed to Camera
**Given:** Battle camera pans/zooms
**When:** Camera moves
**Then:**
- HUD stays fixed to viewport (top/bottom)
- HUD does not scroll with battlefield

**Assertions:**
```typescript
const { getByTestId } = renderBattleHUD();
const hud = getByTestId('battle-hud');
expect(hud).toHaveStyle('position: fixed');
expect(hud).toHaveStyle('top: 0');
```

#### Test 20: HUD Doesn't Obscure Battlefield Center
**Given:** HUD is rendered
**When:** Component layout is calculated
**Then:**
- HUD is at top or bottom edges
- Center 60% of screen is unobstructed
- Important UI is in corners/edges

**Assertions:**
```typescript
const { getByTestId } = renderBattleHUD();
const hud = getByTestId('battle-hud');
const rect = hud.getBoundingClientRect();

expect(rect.top).toBeLessThan(100); // Top of screen
expect(rect.height).toBeLessThan(window.innerHeight * 0.2); // < 20% height
```

---

## 4.5.5 CombatScene Integration Tests

**File Path:** `/Users/victor/work/ZombieFarm/src/features/game/scenes/__tests__/CombatScene.integration.test.ts`

**Test Suite:** `CombatScene - Integration with Combat System`

**Purpose:** Verify CombatScene properly integrates with squad selection, combat logic, and state management.

### Test Setup Requirements

**Dependencies:**
- CombatScene (Phaser scene)
- Mock battle state
- Mock game service
- Phaser test utilities

**Fixtures:**
```typescript
function createMockCombatScene(initData?: any) {
  const scene = new CombatScene();
  scene.init(initData);
  scene.create();
  return scene;
}

const mockSquadData = {
  zombieIds: ['z1', 'z2', 'z3'],
  locationId: 'village_1',
};
```

### Test Cases

#### Test 1: Scene Initializes With Squad Data
**Given:** SquadSelectionUI confirms squad selection
**When:** CombatScene.init() is called with squad data
**Then:**
- Scene stores squad zombie IDs
- Scene stores location ID
- Scene is ready to spawn units

**Assertions:**
```typescript
const scene = new CombatScene();
scene.init({ squad: mockSquadData });

expect(scene.squadZombieIds).toEqual(['z1', 'z2', 'z3']);
expect(scene.locationId).toBe('village_1');
```

#### Test 2: Scene Auto-Spawns Squad Zombies on Start
**Given:** Scene initialized with squad data
**When:** Scene.create() is called
**Then:**
- All squad zombies are spawned on battlefield
- Zombies are positioned in zombie spawn zone (x: 0-200)
- Zombies are in deployment order

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });

expect(scene.zombieSprites.size).toBe(3);
expect(scene.zombieSprites.has('z1')).toBe(true);
expect(scene.zombieSprites.has('z2')).toBe(true);
expect(scene.zombieSprites.has('z3')).toBe(true);

const z1Sprite = scene.zombieSprites.get('z1');
expect(z1Sprite.x).toBeGreaterThanOrEqual(0);
expect(z1Sprite.x).toBeLessThanOrEqual(200);
```

#### Test 3: Scene Does NOT Spawn Zombies on Click
**Given:** Old CombatScene implementation spawned zombies on click
**When:** User clicks on battlefield
**Then:**
- No new zombies are spawned
- Only pre-selected squad zombies exist

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });
expect(scene.zombieSprites.size).toBe(3);

simulatePointerDown(scene, { x: 500, y: 500 });

expect(scene.zombieSprites.size).toBe(3); // Still 3, no new spawns
```

#### Test 4: Squad Zombies Spawn in Correct Positions
**Given:** Squad has 3 zombies in order: [z1, z2, z3]
**When:** Zombies are spawned
**Then:**
- z1 spawns first (leftmost, front)
- z2 spawns behind z1
- z3 spawns behind z2
- Deployment order is preserved

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });

const z1 = scene.zombieSprites.get('z1');
const z2 = scene.zombieSprites.get('z2');
const z3 = scene.zombieSprites.get('z3');

expect(z1.x).toBeLessThan(z2.x);
expect(z2.x).toBeLessThan(z3.x);
```

#### Test 5: Keyboard Controls Work (P, R, 1, 2)
**Given:** CombatScene is active
**When:** User presses P, R, 1, or 2 keys
**Then:**
- P: Pauses/resumes battle
- R: Starts retreat countdown
- 1: Sets speed to 1x
- 2: Sets speed to 2x

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });
const mockEventCallback = jest.fn();
scene.setEventCallback(mockEventCallback);

simulateKeyPress('p');
expect(mockEventCallback).toHaveBeenCalledWith({ type: 'pause.requested' });

simulateKeyPress('r');
expect(mockEventCallback).toHaveBeenCalledWith({ type: 'retreat.requested' });
```

#### Test 6: Retreat Event Saves Survivors to Farm State
**Given:** Battle is in progress, retreat is triggered
**When:** Retreat countdown completes
**Then:**
- `retreat.completed` event is emitted
- Survivor zombie IDs are sent to game state
- Casualties are NOT included in survivors

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });
const mockEventCallback = jest.fn();
scene.setEventCallback(mockEventCallback);

// Simulate retreat completion (3 zombies alive)
scene.handleRetreatComplete();

expect(mockEventCallback).toHaveBeenCalledWith({
  type: 'retreat.completed',
  payload: {
    survivors: ['z1', 'z2', 'z3'],
    casualties: [],
  },
});
```

#### Test 7: Retreat Event Applies Permadeath to Casualties
**Given:** 2 zombies died before retreat, 1 alive
**When:** Retreat completes
**Then:**
- 2 dead zombies are in casualties array
- 1 alive zombie is in survivors array
- Dead zombies will be removed from farm state

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });
scene.onUnitDied('z1'); // Kill z1
scene.onUnitDied('z2'); // Kill z2

const mockEventCallback = jest.fn();
scene.setEventCallback(mockEventCallback);
scene.handleRetreatComplete();

expect(mockEventCallback).toHaveBeenCalledWith({
  type: 'retreat.completed',
  payload: {
    survivors: ['z3'],
    casualties: ['z1', 'z2'],
  },
});
```

#### Test 8: Victory Event Applies XP to Survivors
**Given:** Battle ends in victory, 3 zombies survived
**When:** Victory event is processed
**Then:**
- `battle.victory` event is emitted
- Each survivor gains XP based on battle difficulty
- XP amounts are included in event payload

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });
const mockEventCallback = jest.fn();
scene.setEventCallback(mockEventCallback);

scene.handleBattleVictory();

expect(mockEventCallback).toHaveBeenCalledWith({
  type: 'battle.ended',
  victory: true,
  payload: {
    survivors: ['z1', 'z2', 'z3'],
    xpGained: { z1: 50, z2: 50, z3: 50 },
    rewards: expect.any(Object),
  },
});
```

#### Test 9: Victory Event Adds Rewards to Resources
**Given:** Battle victory at Village (rewards: 100 Dark Coins, 10 Soul Essence)
**When:** Victory event fires
**Then:**
- Rewards are included in event payload
- Game state should add resources (tested in parent)

**Assertions:**
```typescript
const scene = createMockCombatScene({
  squad: mockSquadData,
  location: mockRaidLocation, // Has rewards defined
});
const mockEventCallback = jest.fn();
scene.setEventCallback(mockEventCallback);

scene.handleBattleVictory();

expect(mockEventCallback).toHaveBeenCalledWith(
  expect.objectContaining({
    payload: expect.objectContaining({
      rewards: { darkCoins: 100, soulEssence: 10 },
    }),
  })
);
```

#### Test 10: Victory Event Marks Raid as Completed
**Given:** First-time victory at a location
**When:** Victory event fires
**Then:**
- Event payload includes `locationConquered: true`
- Game state should mark location as conquered

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });
const mockEventCallback = jest.fn();
scene.setEventCallback(mockEventCallback);

scene.handleBattleVictory();

expect(mockEventCallback).toHaveBeenCalledWith(
  expect.objectContaining({
    payload: expect.objectContaining({
      locationId: 'village_1',
      conquered: true,
    }),
  })
);
```

#### Test 11: Defeat Event Applies Permadeath to All Zombies
**Given:** All zombies died in battle
**When:** Defeat event fires
**Then:**
- All squad zombie IDs are in casualties array
- No survivors
- `battle.ended` event with victory: false

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });
scene.onUnitDied('z1');
scene.onUnitDied('z2');
scene.onUnitDied('z3');

const mockEventCallback = jest.fn();
scene.setEventCallback(mockEventCallback);
scene.handleBattleDefeat();

expect(mockEventCallback).toHaveBeenCalledWith({
  type: 'battle.ended',
  victory: false,
  payload: {
    survivors: [],
    casualties: ['z1', 'z2', 'z3'],
  },
});
```

#### Test 12: Defeat Event Applies Farm Morale Penalty
**Given:** Battle ends in defeat
**When:** Defeat event fires
**Then:**
- Event payload includes `moralePenalty: true`
- Game state should reduce farm morale by 10%

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });
const mockEventCallback = jest.fn();
scene.setEventCallback(mockEventCallback);

scene.handleBattleDefeat();

expect(mockEventCallback).toHaveBeenCalledWith(
  expect.objectContaining({
    payload: expect.objectContaining({
      moralePenalty: 10, // 10% penalty
    }),
  })
);
```

#### Test 13: Battle State Updates Correctly Throughout Combat
**Given:** Battle progresses through multiple phases
**When:** Units attack, die, waves spawn
**Then:**
- Battle state is updated in real-time
- Unit positions update
- HP bars update
- Wave counter increments

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });

// Initial state
expect(scene.battleState.currentWave).toBe(1);
expect(scene.battleState.playerSquad.length).toBe(3);

// Simulate wave 2 spawn
scene.spawnWave(2);
expect(scene.battleState.currentWave).toBe(2);

// Simulate unit death
scene.onUnitDied('z1');
expect(scene.battleState.playerSquad.filter(z => !z.isDead).length).toBe(2);
```

#### Test 14: Scene Transitions Back to WorldScene After Battle
**Given:** Battle ends (victory or defeat)
**When:** Battle result is processed
**Then:**
- CombatScene emits transition event
- Game should switch to WorldScene

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });
const mockEventCallback = jest.fn();
scene.setEventCallback(mockEventCallback);

scene.handleBattleVictory();

expect(mockEventCallback).toHaveBeenCalledWith(
  expect.objectContaining({
    type: 'scene.transition',
    payload: { to: 'WorldScene' },
  })
);
```

#### Test 15: Scene Transitions to FarmScene on Retreat
**Given:** Player retreats from battle
**When:** Retreat completes
**Then:**
- CombatScene emits transition to FarmScene
- Survivors return to farm with current HP

**Assertions:**
```typescript
const scene = createMockCombatScene({ squad: mockSquadData });
const mockEventCallback = jest.fn();
scene.setEventCallback(mockEventCallback);

scene.handleRetreatComplete();

expect(mockEventCallback).toHaveBeenCalledWith(
  expect.objectContaining({
    type: 'scene.transition',
    payload: { to: 'FarmScene' },
  })
);
```

---

## 4.5.6 Full Combat Flow E2E Tests

**File Path:** `/Users/victor/work/ZombieFarm/src/features/game/__tests__/combat-flow.e2e.test.tsx`

**Test Suite:** `Combat Flow - End-to-End Integration`

**Purpose:** Verify complete combat flow from world map to battle results, testing all components together.

### Test Setup Requirements

**Dependencies:**
- All components: WorldScene, TargetSelectionUI, SquadSelectionUI, BattleHUD, CombatScene
- Mock game service with full state
- Integration test utilities

**Fixtures:**
```typescript
function setupFullGameState() {
  return createTestGameState({
    player: createTestPlayer({ level: 5, darkCoins: 500 }),
    farm: {
      activeZombies: [
        createTestZombie({ id: 'z1', stats: { hp: 100, maxHp: 100 } }),
        createTestZombie({ id: 'z2', stats: { hp: 200, maxHp: 200 } }),
        createTestZombie({ id: 'z3', stats: { hp: 150, maxHp: 150 } }),
      ],
    },
    world: {
      locations: [mockRaidLocation],
      // ... full world state
    },
  });
}
```

### Test Cases

#### Test 1: Complete Flow - WorldScene to TargetSelectionUI
**Given:** Player is on WorldScene near raid location
**When:**
1. Player walks to raid location (within proximity)
2. "Press E to Attack" prompt appears
3. Player presses E

**Then:**
- TargetSelectionUI modal opens
- Modal shows correct raid location info

**Assertions:**
```typescript
const { getByText, getByRole } = renderFullGame();

// Navigate to raid location
movePlayerTo(500, 400);
expect(getByText(/press e to attack/i)).toBeVisible();

// Press E
fireEvent.keyDown(document, { key: 'e' });

// Modal opens
expect(getByRole('dialog')).toBeVisible();
expect(getByText('Peaceful Village')).toBeInTheDocument();
```

#### Test 2: TargetSelectionUI to SquadSelectionUI
**Given:** TargetSelectionUI is open
**When:** "Attack" button is clicked
**Then:**
- TargetSelectionUI closes
- SquadSelectionUI opens
- Available zombies are displayed

**Assertions:**
```typescript
const { getByRole, getAllByTestId } = renderFullGame();

// Open TargetSelectionUI (from Test 1)
// ...

fireEvent.click(getByRole('button', { name: /attack/i }));

// Squad selection opens
expect(getByRole('dialog', { name: /squad selection/i })).toBeVisible();
expect(getAllByTestId('zombie-card')).toHaveLength(3);
```

#### Test 3: SquadSelectionUI to CombatScene Start
**Given:** SquadSelectionUI is open
**When:**
1. Player selects 2 zombies
2. Clicks "Ready for Battle"

**Then:**
- SquadSelectionUI closes
- CombatScene starts
- Selected zombies spawn on battlefield

**Assertions:**
```typescript
const { getByRole, getByTestId } = renderFullGame();

// Select zombies
fireEvent.click(getByTestId('zombie-card-z1'));
fireEvent.click(getByTestId('zombie-card-z2'));

fireEvent.click(getByRole('button', { name: /ready for battle/i }));

// Combat scene starts
expect(getCombatScene()).toBeTruthy();
expect(getCombatScene().zombieSprites.size).toBe(2);
```

#### Test 4: CombatScene Victory to BattleResultsModal
**Given:** Battle is in progress
**When:**
1. All enemies are defeated
2. Victory condition triggers

**Then:**
- BattleResultsModal opens
- Shows "Victory!" message
- Displays rewards and XP gained

**Assertions:**
```typescript
const { getByText } = renderFullGame();

// Start battle (from Test 3)
// ...

// Simulate victory
simulateBattleVictory();

expect(getByText('Victory!')).toBeVisible();
expect(getByText(/100 Dark Coins/i)).toBeInTheDocument();
expect(getByText(/50 XP/i)).toBeInTheDocument();
```

#### Test 5: Victory Modal to WorldScene Return
**Given:** Victory modal is open
**When:** "Continue" button is clicked
**Then:**
- Modal closes
- Returns to WorldScene
- Raid location shows "Conquered" status

**Assertions:**
```typescript
const { getByRole } = renderFullGame();

// Victory modal open (from Test 4)
// ...

fireEvent.click(getByRole('button', { name: /continue/i }));

// Back to world scene
expect(getWorldScene()).toBeTruthy();
expect(getRaidLocationNode('village_1').conquered).toBe(true);
```

#### Test 6: CombatScene Defeat to FarmScene With Casualties
**Given:** Battle is in progress
**When:**
1. All zombies are killed
2. Defeat condition triggers

**Then:**
- Defeat modal shows
- Casualties are listed
- Returns to FarmScene
- Dead zombies removed from activeZombies

**Assertions:**
```typescript
const { getByText, getByRole } = renderFullGame();

// Start battle
// ...

// Simulate defeat
simulateAllZombiesDeath();

expect(getByText('Defeat')).toBeVisible();
expect(getByText(/All zombies lost/i)).toBeInTheDocument();

fireEvent.click(getByRole('button', { name: /return to farm/i }));

expect(getFarmScene()).toBeTruthy();
expect(getGameState().farm.activeZombies.length).toBe(1); // 2 died, 1 was not deployed
```

#### Test 7: Retreat Flow - Survivors Saved to WorldScene
**Given:** Battle in progress with 2 zombies alive, 1 dead
**When:**
1. Player presses R to retreat
2. Countdown completes (or player confirms)

**Then:**
- 2 survivors return to farm
- 1 casualty is removed (permadeath)
- Returns to WorldScene

**Assertions:**
```typescript
const { getByTestId } = renderFullGame();

// Start battle, simulate 1 death
// ...
simulateZombieDeath('z1');

// Retreat
fireEvent.keyDown(document, { key: 'r' });
jest.advanceTimersByTime(10000); // 10 sec countdown

expect(getWorldScene()).toBeTruthy();
expect(getGameState().farm.activeZombies.map(z => z.id)).toEqual(['z2', 'z3']);
expect(getGameState().farm.activeZombies).not.toContainEqual(
  expect.objectContaining({ id: 'z1' })
);
```

#### Test 8: Scout Flow - Reveal Enemy Composition
**Given:** TargetSelectionUI open, location not scouted
**When:**
1. Player clicks "Scout" button
2. Dark Coins are deducted

**Then:**
- Enemy composition is revealed
- "Scout" button disappears
- Enemy details are visible

**Assertions:**
```typescript
const { getByRole, getByText, queryByRole } = renderFullGame();

// Open TargetSelectionUI
// ...

expect(getByText('Enemy forces unknown')).toBeVisible();

fireEvent.click(getByRole('button', { name: /scout/i }));

expect(queryByText('Enemy forces unknown')).not.toBeInTheDocument();
expect(getByText('5x Peasant')).toBeInTheDocument();
expect(queryByRole('button', { name: /scout/i })).not.toBeInTheDocument();
```

#### Test 9: Scout Flow - Cannot Scout Without Dark Coins
**Given:** Player has 30 Dark Coins, scout cost is 50
**When:** TargetSelectionUI opens
**Then:**
- "Scout" button is disabled
- Tooltip indicates insufficient funds

**Assertions:**
```typescript
const { getByRole } = renderFullGame({ darkCoins: 30 });

// Open TargetSelectionUI
// ...

const scoutButton = getByRole('button', { name: /scout/i });
expect(scoutButton).toBeDisabled();
expect(scoutButton).toHaveAttribute('title', /not enough/i);
```

#### Test 10: Squad Validation - Cannot Start With Empty Squad
**Given:** SquadSelectionUI is open
**When:** No zombies are selected
**Then:**
- "Ready for Battle" button is disabled
- Cannot proceed to combat

**Assertions:**
```typescript
const { getByRole } = renderFullGame();

// Open SquadSelectionUI
// ...

const confirmButton = getByRole('button', { name: /ready for battle/i });
expect(confirmButton).toBeDisabled();
```

#### Test 11: Permadeath Flow - Zombie Dies in Combat
**Given:** Zombie z1 dies in combat
**When:** Battle ends (victory or defeat)
**Then:**
- z1 is removed from farm.activeZombies
- z1 is NOT in farm.cryptZombies
- z1 is permanently lost

**Assertions:**
```typescript
const { getByText } = renderFullGame();

// Start battle with z1, z2, z3
// ...

// Simulate z1 death
simulateZombieDeath('z1');

// End battle (victory or retreat)
simulateBattleEnd();

const finalState = getGameState();
expect(finalState.farm.activeZombies).toHaveLength(2);
expect(finalState.farm.activeZombies.map(z => z.id)).toEqual(['z2', 'z3']);
```

#### Test 12: XP Flow - Survivor Gains XP and Levels Up
**Given:** Zombie z1 has 90/100 XP to next level
**When:**
1. Battle ends in victory
2. z1 gains 50 XP (total 140/100)

**Then:**
- z1 levels up (level 2 → 3)
- Excess XP rolls over (40/120 for next level)
- Level-up notification appears

**Assertions:**
```typescript
const { getByText } = renderFullGame();

// Setup zombie with 90 XP
const z1 = createTestZombie({
  id: 'z1',
  level: 2,
  xp: 90,
  xpToNextLevel: 100,
});

// Start and win battle
// ...
simulateBattleVictory();

const updatedZ1 = getGameState().farm.activeZombies.find(z => z.id === 'z1');
expect(updatedZ1.level).toBe(3);
expect(updatedZ1.xp).toBe(40);
expect(getByText(/Level Up!/i)).toBeVisible();
```

#### Test 13: Morale Flow - Defeat Decreases Farm Morale
**Given:** Farm has 80% morale
**When:**
1. Battle ends in defeat
2. Morale penalty applied (-10%)

**Then:**
- Farm morale becomes 70%
- Morale indicator updates on FarmScene

**Assertions:**
```typescript
const { getByTestId } = renderFullGame({ farmMorale: 80 });

// Start and lose battle
// ...
simulateBattleDefeat();

expect(getGameState().farm.morale).toBe(70);
expect(getByTestId('morale-indicator')).toHaveTextContent('70%');
```

---

## Mock Requirements Summary

### Required Mocks

1. **Phaser Mocks:**
   - Scene lifecycle methods (init, create, update)
   - Sprite creation and manipulation
   - Input handling (pointerdown, keydown)
   - Camera system
   - Tweens and animations

2. **Game State Mocks:**
   - createTestGameState with world.locations
   - createTestZombie with various stats/conditions
   - createTestEnemy with types and behaviors
   - Location data with rewards, enemies, fortifications

3. **Game Service Mock:**
   - Event emission (`send` method)
   - State transitions
   - Event subscriptions

4. **UI Component Mocks:**
   - Modal open/close handlers
   - Button click handlers
   - Keyboard event handlers

### Required Factories

1. **createMockRaidLocation:**
   - Configurable difficulty, enemies, rewards
   - Lock/unlock states
   - Conquered/unconquered states

2. **createMockSquadData:**
   - Zombie IDs array
   - Location ID

3. **createMockBattleState:**
   - Current wave, total waves
   - Player squad, enemies
   - Battle phase, retreat state

---

## Test Utilities Needed

### 1. Phaser Test Helpers
```typescript
function simulateKeyPress(key: string): void;
function simulatePointerDown(scene: Phaser.Scene, pos: Position): void;
function movePlayerTo(x: number, y: number): void;
```

### 2. Combat Simulation Helpers
```typescript
function simulateBattleVictory(): void;
function simulateBattleDefeat(): void;
function simulateZombieDeath(zombieId: string): void;
function simulateWaveSpawn(waveNum: number): void;
```

### 3. Scene Access Helpers
```typescript
function getWorldScene(): WorldScene;
function getCombatScene(): CombatScene;
function getFarmScene(): FarmScene;
function getGameState(): GameState;
```

### 4. Component Query Helpers
```typescript
function getRaidLocationNode(locationId: string): IslandNode;
function getZombieCard(zombieId: string): HTMLElement;
function getDeploymentSlot(index: number): HTMLElement;
```

---

## Edge Cases to Cover

### High Priority Edge Cases

1. **Empty State Edge Cases:**
   - No zombies on farm (cannot start battle)
   - No active zombies, only Crypt zombies (must un-crypt first)
   - All zombies injured (HP < 25%) - warning message

2. **Validation Edge Cases:**
   - Squad size exceeds max (should cap at limit)
   - Negative HP zombies (should treat as 0 HP / dead)
   - Location with 0 enemies (instant victory?)

3. **Cooldown Edge Cases:**
   - Raid on cooldown (attack button disabled)
   - Cooldown expires during TargetSelectionUI open (button becomes enabled)

4. **Resource Edge Cases:**
   - Exactly enough Dark Coins to scout (should work)
   - 1 Dark Coin short of scout cost (should fail)
   - Dark Coins change during modal open (reactive update)

5. **Battle State Edge Cases:**
   - All zombies die simultaneously (defeat triggers)
   - Last enemy dies simultaneously with last zombie (victory or defeat?)
   - Retreat during wave spawn transition

6. **Keyboard Shortcut Conflicts:**
   - Press P while modal is open (should pause battle, not close modal)
   - Press E while typing in chat/input field (should not attack)
   - Multiple rapid key presses (debounce/throttle)

---

## Success Criteria Checklist

- [x] All 10 WorldScene combat entry tests specified
- [x] All 16 TargetSelectionUI tests specified
- [x] All 19 SquadSelectionUI tests specified
- [x] All 20 BattleHUD tests specified
- [x] All 15 CombatScene integration tests specified
- [x] All 12 E2E combat flow tests specified
- [x] Edge cases identified and covered
- [x] Test specifications follow Given/When/Then structure
- [x] Mock requirements clearly documented
- [x] Setup requirements identified for each suite
- [x] Total test count calculated: **92 tests**

---

## Next Steps (After Specification)

1. **Wait for Combat & UI Agents to Complete Implementation**
   - TargetSelectionUI component
   - SquadSelectionUI component
   - BattleHUD component
   - WorldScene raid location rendering
   - CombatScene squad initialization

2. **Implement Test Code Following These Specs**
   - Create test files in specified locations
   - Write actual test implementations
   - Set up mocks and fixtures
   - Run tests to verify RED phase (tests fail)

3. **Collaborate with Implementing Agents**
   - If tests reveal issues, provide specific feedback
   - Iterate until all tests pass (GREEN phase)

4. **Refactor if Needed (BLUE phase)**
   - Clean up test code
   - Extract common utilities
   - Optimize test performance

5. **Update Documentation**
   - Mark tests as complete in TODO-TEST.md
   - Update test coverage metrics
   - Document any deviations from specs

---

## Estimated Implementation Timeline

| Phase | Task | Time Estimate |
|-------|------|---------------|
| 1 | Feature Implementation (Combat/UI) | 12-16 hours |
| 2 | Test Code Implementation (TEST) | 8-12 hours |
| 3 | Debug & Iterate | 4-6 hours |
| 4 | Refactor & Document | 2-3 hours |
| **Total** | - | **26-37 hours** |

**Note:** Parallel work by Combat, UI, and TEST agents can reduce total calendar time.

---

## Questions/Clarifications Needed

### Design Decisions Requiring Confirmation

1. **Squad Selection UX:**
   - Should clicking an already-selected zombie REMOVE it (toggle) or do nothing?
   - **Recommendation:** Toggle behavior (click to add, click again to remove)

2. **Retreat Confirmation:**
   - Is retreat instant or does it require 10-second countdown?
   - **Recommendation:** 10-second countdown (matches DOMAIN-COMBAT.md)

3. **Scout Persistence:**
   - Does scouting persist across sessions or reset?
   - **Recommendation:** Persist in game state (location.isScouted flag)

4. **Empty Squad Validation:**
   - Can player start battle with 0 zombies? (Probably not)
   - **Recommendation:** Require at least 1 zombie

5. **Simultaneous Death:**
   - If last zombie and last enemy die at same time, victory or defeat?
   - **Recommendation:** Victory (zombies completed objective before dying)

6. **Keyboard Shortcuts in Modals:**
   - Should global shortcuts (P, R, 1, 2) work when modals are open?
   - **Recommendation:** Disable battle shortcuts when modals are open

---

## Conclusion

This specification document provides comprehensive test cases for Phase 4.5 Combat Integration. All 92 tests are clearly defined with Given/When/Then structure, expected assertions, and edge case coverage.

**The TEST agent is ready to implement these tests once the Combat and UI agents complete their feature work.**

**Total Test Count:** 92 tests across 6 test suites
**Specification Status:** ✅ Complete and Ready for Implementation
**Dependencies:** Combat Agent (CombatScene updates), UI Agent (UI components)
**Next Action:** Wait for feature implementation, then write test code following these specs.

---
title: 'Phase 5.5-5.6: E2E and Regression Test Specifications'
module: Testing (test-qa-guardian)
priority: Critical
last updated: 2025-11-16
status: READY FOR IMPLEMENTATION
---

# Phase 5.5-5.6: End-to-End Integration and Regression Tests

Complete test specifications for Phase 5 final polish - E2E integration tests and regression tests for character movement refactor.

## Overview

**Total Tests Specified:** ~105 test cases
- E2E Tests: ~53 test cases (6 test suites)
- Regression Tests: ~32 test cases (4 test suites)
- Updated Existing Tests: ~20 test cases

**Test Infrastructure Created:**
- `/src/lib/test-utils/phaser-helpers.ts` ✅ COMPLETE
- `/src/lib/test-utils/combat-helpers.ts` ✅ COMPLETE

**Files to Create:**
1. ✅ `src/features/game/__tests__/tutorial.e2e.test.tsx` (27 tests)
2. ✅ `src/features/farm/__tests__/farm-flow.e2e.test.tsx` (12 tests)
3. `src/features/world/__tests__/world-flow.e2e.test.tsx` (8 tests)
4. `src/features/combat/__tests__/combat-flow.e2e.test.tsx` (11 tests)
5. `src/features/game/__tests__/offline-progress.e2e.test.tsx` (6 tests)
6. `src/features/game/__tests__/save-load.e2e.test.tsx` (6 tests)
7. `src/features/game/__tests__/character-movement.regression.test.ts` (8 tests)
8. `src/features/game/__tests__/proximity-detection.regression.test.ts` (7 tests)
9. `src/features/game/__tests__/scene-transitions.regression.test.ts` (7 tests)
10. `src/features/game/__tests__/modal-flow.regression.test.ts` (10 tests)

---

## Test Utility Helpers (COMPLETE)

### phaser-helpers.ts ✅

**Functions:**
- `mockPhaserGame()` - Create mock Phaser instance
- `getMockGame()` - Get current mock instance
- `resetMockGame()` - Reset for clean tests
- `movePlayerTo(x, y)` - Move player to coordinates
- `movePlayerNearInteractable(id)` - Move near object
- `movePlayerAwayFromInteractable(id)` - Move away from object
- `isPlayerNearInteractable(id)` - Check proximity
- `getNearestInteractable()` - Get nearest interactable
- `addInteractable(scene, object)` - Add object to scene
- `removeInteractable(scene, id)` - Remove object
- `simulateKeyPress(key)` - Simulate keyboard input
- `simulateWASDMovement(direction)` - Simulate player movement
- `transitionToScene(key, data)` - Change scenes
- `waitForSceneTransition(key)` - Wait for scene load
- `getActiveScene()` - Get current scene
- `isPlayerInBounds(bounds)` - Check bounds
- `getCameraPosition()` - Get camera position

### combat-helpers.ts ✅

**Functions:**
- `simulateBattle(squad, enemies, options)` - Run full battle simulation
- `createMockSquad(count, type)` - Generate zombie squad
- `createMockEnemies(count, difficulty)` - Generate enemies
- `calculateDamage(attacker, defender, type)` - Damage calculation
- `applyStatusEffect(unit, effect)` - Apply status
- `removeStatusEffect(unit, type)` - Remove status
- `processStatusEffects(unit)` - Process turn effects
- `hasStatusEffect(unit, type)` - Check for effect
- `calculateBattleDifficulty(squad, enemies)` - Get difficulty rating
- `estimateBattleOutcome(squad, enemies)` - Predict outcome
- `createBattleScenario(type)` - Generate scenario

---

## E2E Test Suite 1: Complete Tutorial Flow ✅

**File:** `src/features/game/__tests__/tutorial.e2e.test.tsx`
**Status:** COMPLETE (27 tests)

### Tutorial Initialization (3 tests)
1. Should start tutorial on first game load
2. Should display welcome message and WASD instructions
3. Should not start tutorial for returning players

### Tutorial Step 2: Planting (4 tests)
4. Should guide player to highlighted plot
5. Should open PlantModal when pressing E at plot
6. Should plant seed and progress to water step
7. Should show error if no seeds available

### Tutorial Step 3-4: Water and Wait (3 tests)
8. Should instruct player to water plot
9. Should fast-forward time in tutorial for growth
10. Should show growth progress during wait

### Tutorial Step 5: Harvesting (3 tests)
11. Should show harvest prompt when zombie ready
12. Should harvest zombie and add to activeZombies
13. Should celebrate first harvest achievement

### Tutorial Step 6: Feeding (3 tests)
14. Should instruct player to feed zombie
15. Should open FeedModal when pressing E near zombie
16. Should feed zombie and increase happiness

### Tutorial Step 7-8: Combat Introduction (4 tests)
17. Should unlock world travel after farming tutorial
18. Should show travel prompt at dock
19. Should transition to WorldScene when traveling
20. Should show islands on world map

### Tutorial Step 9-10: First Battle (4 tests)
21. Should show raid location on world map
22. Should open TargetSelectionUI when pressing E at raid
23. Should complete tutorial battle and show victory
24. Should complete tutorial and unlock all features

### Tutorial Skip and Replay (3 tests)
25. Should allow skipping tutorial at any step
26. Should allow replaying tutorial from Settings
27. Should persist tutorial progress if game closed mid-tutorial

---

## E2E Test Suite 2: Full Farm Flow ✅

**File:** `src/features/farm/__tests__/farm-flow.e2e.test.tsx`
**Status:** COMPLETE (12 tests)

### Complete Planting Workflow (3 tests)
1. Should complete full plant → water → grow → harvest cycle
2. Should handle watering speed boost correctly
3. Should handle fertilizing for yield increase

### Zombie Care and Management (3 tests)
4. Should feed zombie and increase happiness
5. Should prevent decay after feeding
6. Should allow viewing zombie stats and details

### Crypt Storage System (3 tests)
7. Should store zombie in Crypt
8. Should prevent decay while in Crypt
9. Should retrieve zombie from Crypt

### Combat Deployment and Return (3 tests)
10. Should deploy zombie to combat squad
11. Should return survivors with updated stats after battle
12. Should handle zombie permadeath in combat

---

## E2E Test Suite 3: Full World Flow

**File:** `src/features/world/__tests__/world-flow.e2e.test.tsx`
**Status:** SPEC ONLY (8 tests)

### World Map Viewing (2 tests)
1. **Should display all islands on world map**
   - Arrange: WorldScene loaded with discovered islands
   - Act: View map
   - Assert: All islands rendered, correct positions

2. **Should show island unlock status correctly**
   - Arrange: Mix of locked/unlocked islands
   - Act: Check island states
   - Assert: Locked islands grayed out, unlocked highlighted

### Island Unlocking (2 tests)
3. **Should unlock new island when prerequisites met**
   - Arrange: Player meets level/currency requirements
   - Act: Unlock island
   - Assert: Island unlocked, cost deducted, added to discovered

4. **Should prevent unlocking without prerequisites**
   - Arrange: Player missing requirements
   - Act: Attempt unlock
   - Assert: Error message, island stays locked

### Island Travel (2 tests)
5. **Should travel to unlocked island**
   - Arrange: Island unlocked
   - Act: Select island, confirm travel
   - Assert: Scene transitions to new island farm

6. **Should return to original island preserving progress**
   - Arrange: Multiple islands with farms
   - Act: Travel back to starting island
   - Assert: Farm state preserved, zombies intact

### Island Discovery (2 tests)
7. **Should discover new island through exploration**
   - Arrange: Hidden island on map
   - Act: Explore to discovery trigger
   - Assert: Island revealed, added to discovered list

8. **Should access island-specific resources**
   - Arrange: Different islands with unique resources
   - Act: Gather resources on each island
   - Assert: Correct resources available per island

---

## E2E Test Suite 4: Full Combat Flow

**File:** `src/features/combat/__tests__/combat-flow.e2e.test.tsx`
**Status:** SPEC ONLY (11 tests)

### Pre-Battle Preparation (3 tests)
1. **Should show proximity prompt at raid location**
   - Arrange: Player near raid on world map
   - Act: Move within interaction radius
   - Assert: "Press E to Attack" prompt appears

2. **Should open TargetSelectionUI on press E**
   - Arrange: Near raid location
   - Act: Press E
   - Assert: TargetSelectionUI opens with raid info

3. **Should allow scouting location before battle**
   - Arrange: TargetSelectionUI open, Dark Coins available
   - Act: Click Scout button
   - Assert: Enemies revealed, coins deducted

### Squad Selection (3 tests)
4. **Should open SquadSelectionUI from attack button**
   - Arrange: Target selected
   - Act: Click Attack
   - Assert: SquadSelectionUI opens, shows available zombies

5. **Should add zombies to squad manually**
   - Arrange: SquadSelectionUI open
   - Act: Select 5 zombies
   - Assert: Squad list updated, stats shown

6. **Should auto-fill squad with best zombies**
   - Arrange: 20 zombies available
   - Act: Click Auto-Fill
   - Assert: Top 10 zombies selected by stats

### Battle Execution (3 tests)
7. **Should start CombatScene with selected squad**
   - Arrange: Squad selected, ready for battle
   - Act: Click "Ready for Battle"
   - Assert: Scene transitions to CombatScene, squad deployed

8. **Should process battle rounds with damage**
   - Arrange: Battle in progress
   - Act: Units attack each other
   - Assert: HP decreases, damage numbers shown

9. **Should apply status effects correctly**
   - Arrange: Spitter zombie uses toxic attack
   - Act: Enemy hit
   - Assert: Poison status applied, DoT damage each turn

### Battle Outcomes (2 tests)
10. **Should handle victory and distribute rewards**
    - Arrange: All enemies defeated
    - Act: Battle ends
    - Assert: Victory screen, XP/coins awarded, survivors return

11. **Should handle defeat with morale penalty**
    - Arrange: All zombies defeated
    - Act: Battle ends
    - Assert: Defeat screen, morale drops, no rewards

---

## E2E Test Suite 5: Offline Progress

**File:** `src/features/game/__tests__/offline-progress.e2e.test.tsx`
**Status:** SPEC ONLY (6 tests)

### Short Offline Period (4 hours) (2 tests)
1. **Should process zombie growth during offline time**
   - Arrange: 3 plots growing, go offline 4 hours
   - Act: Load game
   - Assert: Growth progressed, ready zombies harvested

2. **Should apply decay to unfed zombies**
   - Arrange: 5 zombies unfed, go offline 4 hours
   - Act: Load game
   - Assert: Stats decreased by decay rate

### Medium Offline Period (24 hours) (2 tests)
3. **Should cap offline progress at 7 days**
   - Arrange: Go offline 24 hours (48 game days)
   - Act: Load game
   - Assert: Only 7 days processed, decay capped

4. **Should complete all growing plots**
   - Arrange: Multiple plots at different growth stages
   - Act: Offline 24 hours
   - Assert: All plots completed, ready to harvest

### Long Offline Period (1 week) (2 tests)
5. **Should enforce minimum stat floor**
   - Arrange: Zombies decay for 7 days
   - Act: Load game
   - Assert: Stats >= minimum (10 attack, 5 defense)

6. **Should process production building output**
   - Arrange: Blood Well + Composter running
   - Act: Offline 1 week
   - Assert: Resources produced, capped at max storage

---

## E2E Test Suite 6: Save/Load System

**File:** `src/features/game/__tests__/save-load.e2e.test.tsx`
**Status:** SPEC ONLY (6 tests)

### Save Functionality (2 tests)
1. **Should save complete game state**
   - Arrange: Complex game state (islands, zombies, progress)
   - Act: Save game
   - Assert: All data serialized to localStorage

2. **Should auto-save on scene transitions**
   - Arrange: Transition from Farm to World
   - Act: Scene change
   - Assert: State saved automatically

### Load Functionality (2 tests)
3. **Should load saved state correctly**
   - Arrange: Saved game exists
   - Act: Load game
   - Assert: All state restored (zombies, resources, progress)

4. **Should handle missing save gracefully**
   - Arrange: No save file
   - Act: Load game
   - Assert: New game started, no errors

### Save Management (2 tests)
5. **Should export save to JSON**
   - Arrange: Game in progress
   - Act: Export save
   - Assert: JSON file downloaded with all data

6. **Should import save from JSON**
   - Arrange: Valid save JSON
   - Act: Import save
   - Assert: Game state loaded from file

---

## Regression Test Suite 7: Character Movement

**File:** `src/features/game/__tests__/character-movement.regression.test.ts`
**Status:** SPEC ONLY (8 tests)

### WASD Movement (3 tests)
1. **Should move player with WASD keys**
   - Test: Press W/A/S/D individually
   - Assert: Player moves in correct direction

2. **Should move player with Arrow keys**
   - Test: Press Arrow keys
   - Assert: Player moves (alternative control)

3. **Should normalize diagonal movement**
   - Test: Press W+A simultaneously
   - Assert: Speed normalized (not 1.4x faster)

### Movement Constraints (3 tests)
4. **Should prevent movement outside farm bounds**
   - Test: Move to edge of map
   - Assert: Player stopped at boundary

5. **Should not walk through buildings**
   - Test: Move into building
   - Assert: Collision detected, player blocked

6. **Should not walk through other zombies**
   - Test: Move into zombie position
   - Assert: Player cannot overlap zombies

### Camera and Mobile (2 tests)
7. **Should make camera follow player smoothly**
   - Test: Move player across map
   - Assert: Camera centers on player

8. **Should work with virtual joystick on mobile**
   - Test: Mock touch events
   - Assert: Player moves via touch input

---

## Regression Test Suite 8: Proximity Detection

**File:** `src/features/game/__tests__/proximity-detection.regression.test.ts`
**Status:** SPEC ONLY (7 tests)

### Proximity Prompts (3 tests)
1. **Should show prompt when near plot**
   - Test: Walk within 50px of plot
   - Assert: "Press E to Plant" appears

2. **Should hide prompt when walking away**
   - Test: Walk >50px from plot
   - Assert: Prompt disappears

3. **Should highlight nearest interactable**
   - Test: Stand between 2 plots
   - Assert: Nearest plot highlighted

### Interaction Range (3 tests)
4. **Should only allow E press when in range**
   - Test: Press E near plot
   - Assert: Modal opens

5. **Should ignore E press when out of range**
   - Test: Press E far from plot
   - Assert: Nothing happens

6. **Should prioritize closest interactable**
   - Test: Stand between plot and zombie
   - Assert: Nearest one gets E interaction

### Visual Feedback (1 test)
7. **Should show/hide highlight correctly**
   - Test: Walk near and away from object
   - Assert: Highlight ring appears/disappears

---

## Regression Test Suite 9: Scene Transitions

**File:** `src/features/game/__tests__/scene-transitions.regression.test.ts`
**Status:** SPEC ONLY (7 tests)

### Scene Changes (3 tests)
1. **Should transition Farm → World smoothly**
   - Test: Travel from dock
   - Assert: No flicker, fade animation, World loads

2. **Should preserve farm state on World → Farm**
   - Test: Return to farm
   - Assert: Plots, zombies, buildings intact

3. **Should pass squad data to CombatScene**
   - Test: Start battle
   - Assert: Squad IDs transferred correctly

### Post-Battle Return (2 tests)
4. **Should return to WorldScene after combat**
   - Test: Battle complete
   - Assert: Scene transitions to World

5. **Should apply battle results to farm**
   - Test: Survivors return
   - Assert: HP/XP updated on zombies

### Performance (2 tests)
6. **Should not leak memory on scene destroy**
   - Test: Transition between scenes 10 times
   - Assert: Memory stable, no leaks

7. **Should show loading indicator during transitions**
   - Test: Trigger scene change
   - Assert: Loading shown, then hidden

---

## Regression Test Suite 10: Modal Flow

**File:** `src/features/game/__tests__/modal-flow.regression.test.ts`
**Status:** SPEC ONLY (10 tests)

### PlantModal (2 tests)
1. **Should open PlantModal at empty plot**
   - Test: Press E near plot
   - Assert: Modal opens, shows seeds

2. **Should deduct coins on plant**
   - Test: Plant seed
   - Assert: Dark Coins decreased

### FeedModal (2 tests)
3. **Should open FeedModal near zombie**
   - Test: Press E near zombie
   - Assert: Modal opens, shows food

4. **Should show available food items**
   - Test: Open feed modal
   - Assert: Food in inventory listed

### Other Modals (3 tests)
5. **Should open CryptManagementModal correctly**
   - Test: Click Crypt icon
   - Assert: Modal shows stored zombies

6. **Should open TravelModal from dock**
   - Test: Press E at dock
   - Assert: Modal shows islands

7. **Should open TargetSelectionUI from raid**
   - Test: Press E at raid location
   - Assert: UI shows enemy info

### Modal Closing (3 tests)
8. **Should close modal with X button**
   - Test: Click X
   - Assert: Modal closes

9. **Should close modal with Escape key**
   - Test: Press Escape
   - Assert: Modal closes

10. **Should close modal on outside click**
    - Test: Click outside modal
    - Assert: Modal closes

---

## Tests to Update (Existing Files)

### 1. planting.test.ts
**Changes:**
- Remove click-based planting tests
- Add proximity-based planting tests

**Example:**
```typescript
// OLD (remove)
test('clicking plot plants seed', () => {
  fireEvent.click(plotElement);
  expect(PlantModal).toBeVisible();
});

// NEW (add)
test('pressing E near plot plants seed', () => {
  movePlayerNearInteractable('plot_1');
  expect(ProximityPrompt).toHaveText('Press E to Plant');
  simulateKeyPress('e');
  expect(PlantModal).toBeVisible();
});
```

### 2. harvesting.test.ts
**Changes:**
- Remove click-based harvesting
- Add proximity + E press flow

### 3. deployment.test.ts
**Changes:**
- Remove click-based squad selection
- Add SquadSelectionUI flow tests

---

## Test Execution Plan

### Phase 1: Utility Setup ✅
- [x] Create phaser-helpers.ts
- [x] Create combat-helpers.ts
- [x] Test helper functions

### Phase 2: E2E Tests (Day 1)
- [x] Tutorial E2E (27 tests) ✅
- [x] Farm Flow E2E (12 tests) ✅
- [ ] World Flow E2E (8 tests)
- [ ] Combat Flow E2E (11 tests)

### Phase 3: E2E Tests (Day 2)
- [ ] Offline Progress E2E (6 tests)
- [ ] Save/Load E2E (6 tests)

### Phase 4: Regression Tests (Day 3)
- [ ] Character Movement (8 tests)
- [ ] Proximity Detection (7 tests)
- [ ] Scene Transitions (7 tests)
- [ ] Modal Flow (10 tests)

### Phase 5: Update Existing Tests (Day 4)
- [ ] Update planting.test.ts (~7 tests)
- [ ] Update harvesting.test.ts (~7 tests)
- [ ] Update deployment.test.ts (~6 tests)

### Phase 6: Verification (Day 5)
- [ ] Run full test suite
- [ ] Fix failing tests
- [ ] Verify coverage metrics
- [ ] Document any gaps

---

## Success Criteria

### E2E Tests
- [x] Tutorial flow test (27 tests) ✅
- [x] Farm flow test (12 tests) ✅
- [ ] World flow test (8 tests)
- [ ] Combat flow test (11 tests)
- [ ] Offline progress test (6 tests)
- [ ] Save/load test (6 tests)

### Regression Tests
- [ ] Character movement (8 tests)
- [ ] Proximity detection (7 tests)
- [ ] Scene transitions (7 tests)
- [ ] Modal flow (10 tests)

### Test Updates
- [ ] Planting tests updated
- [ ] Harvesting tests updated
- [ ] Deployment tests updated

### Overall Metrics
- [ ] All 105+ tests written
- [ ] 95%+ passing rate
- [ ] No regressions introduced
- [ ] Test utilities documented

---

## Current Status

**Tests Created:** 2/10 files
- ✅ tutorial.e2e.test.tsx (27 tests)
- ✅ farm-flow.e2e.test.tsx (12 tests)
- 🔲 world-flow.e2e.test.tsx (8 tests) - SPEC READY
- 🔲 combat-flow.e2e.test.tsx (11 tests) - SPEC READY
- 🔲 offline-progress.e2e.test.tsx (6 tests) - SPEC READY
- 🔲 save-load.e2e.test.tsx (6 tests) - SPEC READY
- 🔲 character-movement.regression.test.ts (8 tests) - SPEC READY
- 🔲 proximity-detection.regression.test.ts (7 tests) - SPEC READY
- 🔲 scene-transitions.regression.test.ts (7 tests) - SPEC READY
- 🔲 modal-flow.regression.test.ts (10 tests) - SPEC READY

**Utilities Created:** 2/2
- ✅ phaser-helpers.ts (20 functions)
- ✅ combat-helpers.ts (12 functions)

**Total Specified:** 105 test cases
**Total Implemented:** 39 test cases (37%)
**Remaining:** 66 test cases (63%)

---

## Next Steps

1. **Implement Remaining E2E Tests** (4 files, 31 tests)
   - World flow
   - Combat flow
   - Offline progress
   - Save/load

2. **Implement Regression Tests** (4 files, 32 tests)
   - Character movement
   - Proximity detection
   - Scene transitions
   - Modal flow

3. **Update Existing Tests** (~20 tests)
   - Planting
   - Harvesting
   - Deployment

4. **Run and Fix**
   - Execute all tests
   - Fix failures
   - Verify no regressions

5. **Document**
   - Update test coverage metrics
   - Update TODO-TEST.md
   - Report final status

---

## Notes for Implementation

### TDD Workflow
1. Write test (RED phase)
2. Verify test fails correctly
3. Implement feature (GREEN phase)
4. Verify test passes
5. Refactor if needed
6. Update documentation

### Test Patterns
- Use AAA (Arrange-Act-Assert)
- Mock Phaser interactions
- Use deterministic data
- Isolate tests (no shared state)
- Clear, descriptive names

### Integration with Other Agents
- UI Agent: Provides components for testing
- Farm Agent: Provides logic being tested
- Combat Agent: Provides battle systems
- Core Agent: Provides game state management

**This specification is ready for implementation. All test cases are defined with clear arrange-act-assert patterns.**

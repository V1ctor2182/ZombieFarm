---
title: "Phase 3 Combat UI Test Specifications"
last_updated: 2025-11-16
author: Combat Mechanics Specialist / Test Agent
status: Test Specification Document
---

# Phase 3 Combat UI Test Specifications

This document outlines all test cases needed for Phase 3 Combat UI implementation. Tests will be written by the TEST agent before implementation begins (TDD approach).

---

## Table of Contents

1. [RaidTargetModal Tests](#raidtargetmodal-tests)
2. [SquadSelectionModal Tests](#squadselectmodal-tests)
3. [BattleHUD Tests](#battlehud-tests)
4. [BattleResultsModal Tests](#battleresultsmodal-tests)
5. [Integration Tests](#integration-tests)
6. [Accessibility Tests](#accessibility-tests)

---

## RaidTargetModal Tests

### Test Category: Rendering

- [ ] Renders modal with title "TARGET SELECTION"
- [ ] Renders world map section (left panel)
- [ ] Renders location details panel (right panel)
- [ ] Renders close button (X) in top-right
- [ ] Shows location list with available/conquered/locked indicators

### Test Category: Location Selection

- [ ] Clicking a location updates the details panel
- [ ] Details panel shows location name
- [ ] Details panel shows difficulty rating (stars)
- [ ] Details panel shows recommended level range
- [ ] Details panel shows enemy composition list
- [ ] Details panel shows fortifications
- [ ] Details panel shows rewards breakdown (Dark Coins, resources)
- [ ] Selecting locked location shows lock icon and explanation
- [ ] Selecting conquered location shows checkmark

### Test Category: Display Data

- [ ] Location name displays correctly
- [ ] Difficulty rating displays 1-5 stars/skulls
- [ ] Enemy count and types display correctly
- [ ] Fortifications list shows all structures
- [ ] Reward ranges display (e.g., "75-100 Dark Coins")
- [ ] First-time reward items display (e.g., "Priest Zombie Seed")
- [ ] Cooldown information shows for repeatable locations

### Test Category: User Interactions

- [ ] ATTACK button is enabled when valid location selected
- [ ] ATTACK button is disabled when locked location selected
- [ ] ATTACK button is disabled when no location selected
- [ ] Clicking ATTACK emits `raidTargetSelected` event
- [ ] Event contains selected location ID
- [ ] CANCEL button closes modal without starting raid
- [ ] Escape key closes modal
- [ ] Clicking backdrop closes modal (if configured)
- [ ] Modal prevents interaction with elements behind it

### Test Category: Edge Cases

- [ ] Empty location list renders gracefully
- [ ] Location with no fortifications displays correctly
- [ ] Location with no special rewards displays correctly
- [ ] Very long enemy names display without overflow
- [ ] Responsive layout on mobile/tablet sizes
- [ ] Handles rapid location selection changes

### Test Category: Sunflowerland Integration

- [ ] Uses Panel component for outer container
- [ ] Uses InnerPanel for location details section
- [ ] Uses Label components for difficulty/category labels
- [ ] Uses Button components for action buttons
- [ ] Styling matches zombie theme colors

---

## SquadSelectionModal Tests

### Test Category: Rendering

- [ ] Renders modal with title "SQUAD SELECTION"
- [ ] Renders available zombies list (left panel)
- [ ] Renders deployment slots (right panel, 4 visible + locked 5-10)
- [ ] Renders formation preview
- [ ] Renders squad statistics (Total HP, Avg ATK, Avg DEF, Avg Speed)
- [ ] Renders action buttons (Back, Clear Squad, Auto-Fill, Ready)

### Test Category: Zombie Display

- [ ] Each zombie shows icon/sprite
- [ ] Each zombie shows name and level
- [ ] Each zombie shows HP/MaxHP
- [ ] Each zombie shows ATK stat
- [ ] Each zombie shows DEF stat
- [ ] Zombie cards are clickable
- [ ] Zombie cards show hover state

### Test Category: Filtering and Sorting

- [ ] Filter by type button works (Shambler, Runner, Brute, etc.)
- [ ] Filter shows only selected type
- [ ] Clear filter shows all zombies
- [ ] Sort by level (ascending) works
- [ ] Sort by level (descending) works
- [ ] Sort by HP (highest first) works
- [ ] Sort by ATK (highest first) works
- [ ] Multiple filters work together

### Test Category: Deployment Slots

- [ ] 4 deployment slots visible
- [ ] Slots 5-10 show as locked with upgrade message
- [ ] Clicking zombie adds to first empty slot
- [ ] Can't add zombie to locked slot
- [ ] Slot shows zombie icon/name when filled
- [ ] Hovering over filled slot shows zombie stats
- [ ] Can remove zombie from slot (right-click or X button)
- [ ] Can swap zombies between slots (drag or buttons)
- [ ] Reordering updates formation preview

### Test Category: Formation Preview

- [ ] Shows visual representation of deployment order
- [ ] Slot 1 is leftmost (front line)
- [ ] Slot 4 is rightmost (back line)
- [ ] Preview updates when zombie added/removed
- [ ] Preview updates when zombies reordered

### Test Category: Squad Statistics

- [ ] Total HP = sum of all deployed zombie HP
- [ ] Avg ATK = average of all deployed ATK stats
- [ ] Avg DEF = average of all deployed DEF stats
- [ ] Avg Speed = average of all deployed Speed stats
- [ ] Stats update when squad composition changes
- [ ] Stats show 0 when no zombies deployed

### Test Category: Action Buttons

- [ ] Back button closes modal without starting raid
- [ ] Back button preserves squad selection state (for user convenience)
- [ ] Clear Squad button removes all zombies from slots
- [ ] Clear Squad shows confirmation dialog
- [ ] Auto-Fill suggests balanced squad
- [ ] Auto-Fill fills all available slots
- [ ] Auto-Fill considers level/health of available zombies
- [ ] Ready for Battle button is disabled when no zombies selected
- [ ] Ready for Battle button is enabled when squad configured
- [ ] Clicking Ready emits `squadConfigured` event

### Test Category: Event Data

- [ ] `squadConfigured` event includes targetLocationId
- [ ] `squadConfigured` event includes deployedZombieIds array
- [ ] `squadConfigured` event includes formationOrder array
- [ ] `squadConfigured` event includes squadStats (HP, ATK, DEF, Speed)

### Test Category: Edge Cases

- [ ] No available zombies shows message
- [ ] All zombies at 0 HP shows tooltip (need healing)
- [ ] Very long zombie names display correctly
- [ ] Deploys with 1 zombie works
- [ ] Deploys with 4 zombies works
- [ ] Attempting to add same zombie twice is prevented
- [ ] Rapid clicking same zombie slot doesn't duplicate

### Test Category: Sunflowerland Integration

- [ ] Uses Panel component for container
- [ ] Uses InnerPanel for list and stats sections
- [ ] Uses Box component for zombie cards
- [ ] Uses Label components for stat badges
- [ ] Uses ProgressBar for HP visualization
- [ ] Uses Button components for action buttons
- [ ] Styling matches zombie theme colors

---

## BattleHUD Tests

### Test Category: Rendering

- [ ] Renders at top of battle screen
- [ ] Shows timer (MM:SS format)
- [ ] Shows speed indicator (1x or 2x)
- [ ] Shows wave counter (e.g., "Wave 1/3")
- [ ] Shows squad health bars for each deployed zombie
- [ ] Shows enemy count ("12 remaining")
- [ ] Shows action log (recent events)
- [ ] Shows control buttons (Pause, Retreat, Speed)

### Test Category: Timer Updates

- [ ] Timer starts at 00:00
- [ ] Timer increments every second (1x speed)
- [ ] Timer increments every 0.5 seconds (2x speed)
- [ ] Timer displays correctly up to 59:59

### Test Category: Speed Indicator

- [ ] Shows "1x" when speed is normal
- [ ] Shows "2x" when speed is fast
- [ ] Clicking speed button toggles speed
- [ ] Updates CombatScene timeScale when changed

### Test Category: Wave Display

- [ ] Shows current wave number
- [ ] Shows total waves
- [ ] Updates when wave changes
- [ ] Shows "Wave 1/3" format

### Test Category: Squad Health Display

- [ ] Shows one health bar per deployed zombie
- [ ] Health bar shows zombie name
- [ ] Health bar shows current HP
- [ ] Health bar shows max HP (e.g., "95/120")
- [ ] Health bar fills proportionally to HP percentage
- [ ] Health bar color is soul blue (type: 'health')
- [ ] Health bar updates when zombie takes damage
- [ ] Health bar shows red when HP < 25%
- [ ] Shows "Fallen" or grayed out when zombie dies
- [ ] Removes health bar when zombie is removed

### Test Category: Enemy Count

- [ ] Shows total enemies remaining
- [ ] Shows enemies defeated count
- [ ] Updates when enemy dies
- [ ] Shows "8 remaining (12 defeated)" format

### Test Category: Boss Health (if boss present)

- [ ] Shows boss name
- [ ] Shows boss health bar (soul blue)
- [ ] Shows HP/MaxHP
- [ ] Updates when boss takes damage
- [ ] Highlights when boss is low health

### Test Category: Action Log

- [ ] Shows recent combat events
- [ ] Events show in chronological order (newest first)
- [ ] Limits to last 5-10 events
- [ ] Auto-scrolls when new event added
- [ ] Shows event messages:
  - [ ] "Zombie defeated enemy!"
  - [ ] "Brute took 50 damage!"
  - [ ] "Shambler poisoned enemy!"
  - [ ] "Enemy wave 2 incoming!"

### Test Category: Control Buttons

- [ ] Pause button is clickable
- [ ] Clicking Pause shows pause menu
- [ ] Retreat button is clickable
- [ ] Clicking Retreat shows confirmation dialog
- [ ] Speed buttons (1x/2x) are clickable
- [ ] Speed buttons toggle correctly

### Test Category: Real-Time Updates

- [ ] HUD updates in sync with combat
- [ ] No lag between combat event and HUD update
- [ ] Multiple updates per frame handled correctly

### Test Category: Pause State

- [ ] Timer stops when paused
- [ ] Health bars freeze at pause
- [ ] Action log stops updating
- [ ] Resume button restarts timer

### Test Category: Edge Cases

- [ ] Handles single zombie squad
- [ ] Handles 4 zombie squad
- [ ] Handles no enemies remaining (victory state)
- [ ] Handles boss with very high HP
- [ ] Handles very fast combat (2x speed)

### Test Category: Sunflowerland Integration

- [ ] Uses Label components for timer, speed, wave
- [ ] Uses ProgressBar for health visualization
- [ ] Uses Button components for control buttons
- [ ] Styling matches zombie theme colors

---

## BattleResultsModal Tests

### Test Category: Victory Rendering

- [ ] Renders with 🏆 VICTORY 🏆 header
- [ ] Shows location name: "Forsaken Village Conquered!"
- [ ] Renders survivors section with count (e.g., "Survivors (4/4)")
- [ ] Renders rewards section
- [ ] Renders statistics section
- [ ] Shows [RETURN TO FARM] button

### Test Category: Survivors Display (Victory)

- [ ] Each survivor shows zombie icon
- [ ] Each survivor shows name and level
- [ ] Each survivor shows remaining HP (e.g., "95/120")
- [ ] Each survivor shows XP gained (e.g., "+50 XP")
- [ ] Survivors listed in order (most to least HP)
- [ ] Shows total survivors count

### Test Category: Rewards Display (Victory)

- [ ] Shows Dark Coins amount
- [ ] Shows resources (Rotten Wood, Bones, etc.)
- [ ] Shows special items (e.g., "Priest Zombie Seed")
- [ ] Shows Soul Essence if earned
- [ ] First-time items highlighted as "NEW!"
- [ ] Rewards section is empty if no rewards

### Test Category: Statistics Display

- [ ] Shows battle duration (MM:SS)
- [ ] Shows total enemies defeated
- [ ] Shows total zombies lost
- [ ] Shows efficiency bonus if applicable
- [ ] Shows bonus calculation (e.g., "No casualties = +10%")

### Test Category: Defeat Rendering

- [ ] Renders with 💀 DEFEAT 💀 header
- [ ] Shows location name (unconquered)
- [ ] Renders fallen heroes section (permadeath zombies)
- [ ] Renders survivors section (to be healed)
- [ ] Shows "No rewards on defeat" message
- [ ] Shows cooldown timer before retry

### Test Category: Fallen Heroes Display (Defeat)

- [ ] Each fallen zombie shows name and level
- [ ] Shows "Lost in battle - Permadeath"
- [ ] Shows "Not recoverable"
- [ ] Lists all fallen zombies

### Test Category: Survivors Display (Defeat)

- [ ] Shows surviving zombies
- [ ] Shows remaining HP
- [ ] Shows notification: "Will respawn on farm"
- [ ] Shows healing required info

### Test Category: Defeat Special Info

- [ ] Shows retry cooldown (e.g., "Can retry in 1 hour")
- [ ] Shows why battle was lost (if applicable)
- [ ] Offers retry location hint

### Test Category: User Interactions

- [ ] [RETURN TO FARM] button closes modal
- [ ] Clicking button emits `resultsConfirmed` event
- [ ] Event includes battle results data
- [ ] Escape key closes modal
- [ ] Closing modal transitions back to FarmScene

### Test Category: Event Data

- [ ] Event includes victory/defeat flag
- [ ] Event includes survivors array with XP gained
- [ ] Event includes casualties array
- [ ] Event includes rewards (if victory)
- [ ] Event includes statistics

### Test Category: Edge Cases

- [ ] All zombies survived (0 casualties)
- [ ] All zombies fell (total defeat)
- [ ] Single zombie squad victorious
- [ ] Single zombie squad defeated
- [ ] No rewards (defeated location retry)
- [ ] First-time victory rewards
- [ ] Very large reward amounts format correctly

### Test Category: Sunflowerland Integration

- [ ] Uses Panel component for container
- [ ] Uses InnerPanel for sections
- [ ] Uses Box for zombie cards
- [ ] Uses Label for category labels
- [ ] Uses ProgressBar for XP/reward visualization
- [ ] Uses Button for return action
- [ ] Styling matches zombie theme colors

---

## Integration Tests

### Test Category: Modal Flow

- [ ] RaidTargetModal → SquadSelectionModal flow works
- [ ] Squad selection emits proper event
- [ ] CombatScene receives squad config
- [ ] BattleHUD loads when battle starts
- [ ] BattleResultsModal displays after battle
- [ ] Results modal closes and returns to farm

### Test Category: Combat Scene Integration

- [ ] BattleHUD subscribes to CombatScene events
- [ ] Pause button pauses CombatScene
- [ ] Retreat button triggers retreat countdown
- [ ] Speed buttons change timeScale
- [ ] Damage numbers appear during combat
- [ ] Health bars update in real-time

### Test Category: Farm Integration

- [ ] Survivors returned to farm after victory
- [ ] Casualties removed from database after defeat
- [ ] XP distributed to survivors
- [ ] Rewards added to inventory
- [ ] Location marked as conquered
- [ ] Farm morale updated based on outcome

### Test Category: State Transitions

- [ ] Raid selection → Squad selection works
- [ ] Squad selection → Combat starts
- [ ] Combat → Results display
- [ ] Results → Farm return completes
- [ ] Can restart flow (raid again)

---

## Accessibility Tests

### Test Category: Keyboard Navigation

- [ ] Tab navigation between modals works
- [ ] Enter/Space activates buttons
- [ ] Escape closes modals
- [ ] Arrow keys navigate lists (if applicable)

### Test Category: Screen Reader

- [ ] Modal titles announced
- [ ] Buttons have proper ARIA labels
- [ ] Status updates announced (health changes)
- [ ] Action log updates announced
- [ ] Results clearly announced (Victory/Defeat)

### Test Category: Color Contrast

- [ ] All text meets WCAG AA standards
- [ ] Health bars distinguishable from background
- [ ] Status indicators visible for colorblind users

### Test Category: Animation Safety

- [ ] No flashing elements (photosensitivity)
- [ ] Animations can be disabled
- [ ] Reduced motion respected (prefers-reduced-motion)

---

## Test Summary

**Total Test Cases: 250+**

### By Component:
- RaidTargetModal: 50+ tests
- SquadSelectionModal: 70+ tests
- BattleHUD: 60+ tests
- BattleResultsModal: 50+ tests
- Integration: 15+ tests
- Accessibility: 15+ tests

### Test Types:
- Unit tests: ~150
- Component tests (RTL): ~80
- Integration tests: ~20

### Coverage Target:
- 100% critical paths
- 80%+ code coverage overall
- All edge cases covered

---

## Testing Strategy

### Test Execution Order

1. Unit tests for individual components
2. Component rendering tests
3. User interaction tests
4. Integration tests
5. Accessibility tests
6. Edge case tests

### Mocking Strategy

- Mock CombatScene for BattleHUD tests
- Mock battle state for results tests
- Mock farm state for integration tests
- Mock navigation/router

### Test Data

- Fixture zombies (Shambler, Runner, Brute, Spitter)
- Fixture locations (Village, Castle, Cathedral)
- Fixture battle states (in progress, victory, defeat)

---

**Document Status:** Test Specification Phase 1 Complete
**Next Step:** TEST agent implements test files before Phase 3 implementation
**Author:** Combat Mechanics Specialist
**Date:** 2025-11-16

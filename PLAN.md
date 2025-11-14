---
title: Zombie Farm - Master Implementation Plan
date: 2025-11-14
status: IN PROGRESS (40% Complete)
---

# Zombie Farm - Master Implementation Plan

## Current Status

- **Overall Completion:** 40-45%
- **Tests Implemented:** 1,255 passing tests
- **Tests Designed:** 2,025 total specifications (770 newly added)
- **Blocking Issue:** 252 failing tests preventing git push

---

## Phase Completion Summary

| Module     | Complete         | In Progress | Not Started        |
| ---------- | ---------------- | ----------- | ------------------ |
| **Farm**   | Phases 1-4       | -           | Phases 5-8, 11     |
| **Combat** | Phases 1-2       | -           | Phases 3-7         |
| **Core**   | Phases 1-9       | -           | Phases 10-16       |
| **UI/UX**  | Basic components | -           | Phaser integration |

---

# JOB 1: Fix Failing Tests & Clean Git State

**Objective:** Resolve 252 failing tests, unblock git push, establish clean baseline

**Priority:** CRITICAL (Blocks all other work)

**Duration:** 2-3 days

## Agent 1: farm-module-dev

**Task:** Fix placeholder tests in happiness system

- Fix 50 placeholder tests in `src/features/farm/services/__tests__/happiness.test.ts`
- Replace all `expect(true).toBe(false)` with real implementations
- Implement happiness calculation tests
- Implement petZombie tests
- Implement happiness modifier tests
- **Deliverable:** 50 tests passing

## Agent 2: core-systems-engine

**Task:** Fix autoSave memory crash

- Debug Jest worker out-of-memory error in `src/lib/storage/__tests__/autoSave.test.ts`
- Optimize test memory usage
- Fix any state management leaks
- **Deliverable:** autoSave tests passing without memory issues

## Agent 3: general-purpose (Explore)

**Task:** Identify and categorize remaining 152 test failures

- Analyze all failing tests
- Group by category (UI, integration, placeholder, etc.)
- Create priority list for fixes
- **Deliverable:** Report of remaining failures with fix plan

**Success Criteria:**

- ✅ All 252 tests passing
- ✅ Git push succeeds
- ✅ No pre-push hook failures
- ✅ Clean baseline for future work

---

# JOB 2: Complete Farm Phase 5 - Crypt Storage System

**Objective:** Implement zombie storage in Crypt to prevent decay

**Priority:** HIGH (Next sequential phase)

**Duration:** 3-5 days

**TODO Reference:** TODO-FARM.md Phase 5 (80 tests)

## Agent 1: test-qa-guardian

**Task:** Write comprehensive test specifications for Crypt Storage

- Phase 5.1: Crypt storage logic (15 tests)
- Phase 5.2: No decay in Crypt (20 tests)
- Phase 5.3: Capacity management (15 tests)
- Phase 5.4: UI interactions (20 tests)
- Phase 5.5: Edge cases (10 tests)
- **Deliverable:** 80 failing tests (Red phase of TDD)

## Agent 2: farm-module-dev

**Task:** Implement Crypt Storage logic

- Add `zombieInCrypt` field to Zombie interface
- Implement `moveZombieToCrypt(zombieId)` service
- Implement `removeZombieFromCrypt(zombieId)` service
- Implement `getCryptZombies()` query
- Update decay system to skip Crypt zombies
- Update happiness system to skip Crypt zombies
- **Deliverable:** All 80 tests passing (Green phase of TDD)

## Agent 3: farm-module-dev

**Task:** Create Crypt UI components

- Create `CryptModal.tsx` component
- List all stored zombies with stats
- Add "Store in Crypt" button on zombie management
- Add "Remove from Crypt" button in modal
- Show Crypt capacity (unlimited)
- **Deliverable:** Functional Crypt UI integrated with farm state

**Success Criteria:**

- ✅ 80 Crypt tests passing
- ✅ Zombies in Crypt do not decay
- ✅ Zombies can be stored/retrieved
- ✅ UI allows Crypt management
- ✅ Farm Phase 5 complete

**Dependencies:** JOB 1 (clean git state)

---

# JOB 3: Complete Farm Phase 6 - Resources & Structures

**Objective:** Implement resource gathering, structures, and farm buildings

**Priority:** HIGH (Sequential phase)

**Duration:** 1-2 weeks

**TODO Reference:** TODO-FARM.md Phase 6 (125 tests)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for resources & structures

- Phase 6.1: Resource gathering (30 tests)
- Phase 6.2: Building system (40 tests)
- Phase 6.3: Farm expansion (25 tests)
- Phase 6.4: Production chains (30 tests)
- **Deliverable:** 125 failing tests

## Agent 2: farm-module-dev

**Task:** Implement resource gathering system

- Implement `gatherResource(nodeId, resourceType)` service
- Add resource nodes to farm state (trees, mounds, piles)
- Implement gathering cooldowns
- Implement tool requirements
- Update inventory with gathered resources
- **Deliverable:** Resource gathering tests passing (~30 tests)

## Agent 3: farm-module-dev

**Task:** Implement building construction system

- Create building definitions (Crypt, Composter, Mutation Lab, etc.)
- Implement `placeBuilding(buildingType, x, y)` service
- Implement construction time system
- Implement building upgrades
- Validate placement (collision, spacing, resources)
- **Deliverable:** Building system tests passing (~40 tests)

## Agent 4: farm-module-dev

**Task:** Implement farm expansion mechanics

- Implement plot unlocking system
- Add expansion costs (resources, Dark Coins)
- Increase active zombie capacity with expansions
- Create expansion tiers (10 → 25 → 50 → 100 capacity)
- **Deliverable:** Farm expansion tests passing (~25 tests)

## Agent 5: farm-module-dev

**Task:** Implement production chains

- Create Composter (Corpse Dust → Fertilizer)
- Create Blood Well (converts water → Blood Water)
- Implement production timers
- Add production queue system
- **Deliverable:** Production chain tests passing (~30 tests)

**Success Criteria:**

- ✅ 125 resource & structure tests passing
- ✅ Resources can be gathered from nodes
- ✅ Buildings can be placed and upgraded
- ✅ Farm can be expanded (capacity increases)
- ✅ Production chains functional
- ✅ Farm Phase 6 complete

**Dependencies:** JOB 2 (Crypt complete)

---

# JOB 4: Combat Phase 3 - Core Battle Mechanics

**Objective:** Implement real-time battle simulation with movement, targeting, and damage

**Priority:** HIGH (Parallel with Farm work)

**Duration:** 1-2 weeks

**TODO Reference:** TODO-COMBAT.md Phase 3 (70 tests)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for core battle mechanics

- Phase 3.1: Battle initialization (6 tests)
- Phase 3.3: Movement system (9 tests)
- Phase 3.5: Targeting & engagement (10 tests)
- Phase 3.7: Attack & damage basics (15 tests)
- Phase 3.9: Unit death & cleanup (10 tests)
- Phase 3.11: Battle state updates (20 tests)
- **Deliverable:** 70 failing tests

## Agent 2: combat-mechanics-specialist

**Task:** Implement battle initialization

- Create `initializeBattle(squad, enemies, location)` service
- Set up battlefield positions (spawn zones)
- Initialize unit state (HP, position, status)
- Start battle timer
- **Deliverable:** Battle initialization tests passing (~6 tests)

## Agent 3: combat-mechanics-specialist

**Task:** Implement movement system

- Implement unit movement (zombies move right, enemies move left)
- Implement speed differences per unit type
- Implement stop-when-in-range behavior
- Handle obstacle navigation
- Update unit positions each frame
- **Deliverable:** Movement tests passing (~9 tests)

## Agent 4: combat-mechanics-specialist

**Task:** Implement targeting & engagement

- Implement target selection logic (nearest, lowest HP, backline)
- Implement range checking
- Implement target switching on death
- Add targeting indicators
- **Deliverable:** Targeting tests passing (~10 tests)

## Agent 5: combat-mechanics-specialist

**Task:** Implement basic attack & damage

- Implement attack cooldowns per unit type
- Calculate basic damage: `max(1, Attack - Defense)`
- Reduce target HP
- Handle unit death (0 HP)
- Remove dead units from battlefield
- Emit kill events
- **Deliverable:** Attack & damage tests passing (~15 tests)

## Agent 6: combat-mechanics-specialist

**Task:** Implement battle state management

- Create battle update loop (runs at 30 FPS)
- Update all unit positions
- Process all attacks
- Check victory/defeat conditions
- Update battle UI state
- **Deliverable:** Battle state tests passing (~20 tests)

**Success Criteria:**

- ✅ 70 battle mechanic tests passing
- ✅ Units move and engage enemies
- ✅ Damage is calculated and applied
- ✅ Dead units are removed
- ✅ Battle state updates correctly
- ✅ Combat Phase 3 complete

**Dependencies:** JOB 1 (clean git state)

---

# JOB 5: Combat Phase 4 - Damage Types & Combat Resolution

**Objective:** Implement 6 damage types (Physical, Toxic, Fire, Dark, Explosive, Holy)

**Priority:** HIGH (Sequential after Combat Phase 3)

**Duration:** 1 week

**TODO Reference:** TODO-COMBAT.md Phase 4 (120 tests)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for damage types

- Phase 4.1: Basic damage calculation (8 tests)
- Phase 4.3: Physical damage (10 tests)
- Phase 4.3: Toxic damage (10 tests)
- Phase 4.3: Fire damage (10 tests)
- Phase 4.3: Dark damage (10 tests)
- Phase 4.3: Explosive damage (10 tests)
- Phase 4.3: Holy damage (10 tests)
- Phase 4.5: Multiple damage sources (12 tests)
- Phase 4.7: Critical hits & modifiers (20 tests)
- **Deliverable:** 120 failing tests

## Agent 2: combat-mechanics-specialist

**Task:** Implement damage type framework

- Create `DamageType` enum (Physical, Toxic, Fire, Dark, Explosive, Holy)
- Create `applyDamage(target, amount, type)` service
- Add damage type to unit attacks
- **Deliverable:** Damage framework ready

## Agent 3: combat-mechanics-specialist

**Task:** Implement Physical, Toxic, Fire damage

- **Physical:** Standard damage reduced by armor
- **Toxic:** Bypasses armor completely, applies Poisoned status
- **Fire:** AoE damage, applies Burning status, spreads to nearby units
- **Deliverable:** 30 tests passing

## Agent 4: combat-mechanics-specialist

**Task:** Implement Dark, Explosive, Holy damage

- **Dark:** Ignores armor, applies Fear status
- **Explosive:** AoE damage, damages all units in radius
- **Holy:** 2x damage vs undead, applies Stun/Weaken
- **Deliverable:** 30 tests passing

## Agent 5: combat-mechanics-specialist

**Task:** Implement damage modifiers & critical hits

- Implement critical hit system (chance, multiplier)
- Add weakness/resistance system
- Add damage-over-time (DoT) tracking
- **Deliverable:** 20 tests passing

**Success Criteria:**

- ✅ 120 damage type tests passing
- ✅ All 6 damage types implemented
- ✅ Status effects applied correctly
- ✅ AoE damage affects multiple targets
- ✅ Combat Phase 4 complete

**Dependencies:** JOB 4 (Combat Phase 3)

---

# JOB 6: Combat Phase 5 - Status Effects

**Objective:** Implement 7 status effects (Poisoned, Burning, Stunned, Fear, Bleeding, Rooted, Slowed)

**Priority:** MEDIUM (Sequential after Combat Phase 4)

**Duration:** 1 week

**TODO Reference:** TODO-COMBAT.md Phase 5 (100 tests)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for status effects

- Phase 5.1: Status effect framework (10 tests)
- Phase 5.2: Poisoned effect (15 tests)
- Phase 5.3: Burning effect (15 tests)
- Phase 5.4: Stunned effect (10 tests)
- Phase 5.5: Fear effect (10 tests)
- Phase 5.6: Bleeding effect (10 tests)
- Phase 5.7: Rooted effect (10 tests)
- Phase 5.8: Slowed effect (10 tests)
- Phase 5.9: Status stacking & cleanse (10 tests)
- **Deliverable:** 100 failing tests

## Agent 2: combat-mechanics-specialist

**Task:** Implement status effect framework

- Create `StatusEffect` interface (type, duration, intensity, icon)
- Create `applyStatus(target, effect)` service
- Create `updateStatuses(unit, deltaTime)` service
- Create `removeStatus(unit, statusType)` service
- Add status effect icons above units (max 5)
- **Deliverable:** Framework tests passing (~10 tests)

## Agent 3: combat-mechanics-specialist

**Task:** Implement DoT status effects

- **Poisoned:** 2% HP/sec for 10 seconds (Toxic damage)
- **Burning:** 3% HP/sec, spreads to nearby units (Fire damage)
- **Bleeding:** 1% HP/sec for 5 seconds (Physical damage)
- **Deliverable:** DoT tests passing (~40 tests)

## Agent 4: combat-mechanics-specialist

**Task:** Implement control status effects

- **Stunned:** Cannot move or attack for 2 seconds
- **Fear:** Unit retreats for 3 seconds (moves away from enemies)
- **Rooted:** Cannot move, can still attack
- **Slowed:** 50% movement speed for 4 seconds
- **Deliverable:** Control tests passing (~40 tests)

## Agent 5: combat-mechanics-specialist

**Task:** Implement status stacking & cleanse

- Allow multiple status effects on one unit
- Implement status duration tracking
- Remove expired effects automatically
- Add cleanse ability (removes all negative effects)
- **Deliverable:** Stacking tests passing (~10 tests)

**Success Criteria:**

- ✅ 100 status effect tests passing
- ✅ All 7 status effects implemented
- ✅ DoT effects tick over time
- ✅ Control effects prevent actions
- ✅ Status icons display above units
- ✅ Combat Phase 5 complete

**Dependencies:** JOB 5 (Combat Phase 4)

---

# JOB 7: Combat Phase 6 - Special Abilities

**Objective:** Implement unit abilities with cooldowns and auto-casting

**Priority:** MEDIUM (Sequential after Combat Phase 5)

**Duration:** 1 week

**TODO Reference:** TODO-COMBAT.md Phase 6 (70 tests)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for abilities

- Phase 6.1: Ability framework (10 tests)
- Phase 6.2: Zombie abilities (20 tests)
- Phase 6.3: Enemy abilities (20 tests)
- Phase 6.4: Ability auto-casting (10 tests)
- Phase 6.5: Ability interruption (10 tests)
- **Deliverable:** 70 failing tests

## Agent 2: combat-mechanics-specialist

**Task:** Implement ability framework

- Create `Ability` interface (name, cooldown, effect, targeting)
- Create `castAbility(caster, ability, target)` service
- Implement cooldown tracking
- Implement targeting types (Single, AoE, Line, Cone)
- **Deliverable:** Framework tests passing (~10 tests)

## Agent 3: combat-mechanics-specialist

**Task:** Implement zombie abilities

- **Brute Smash:** AoE physical damage, stuns nearby enemies (30s cooldown)
- **Runner Leap:** Jump to backline, deals damage (20s cooldown)
- **Lich Dark Bolt:** High dark damage single target (15s cooldown)
- **Spitter Acid Spray:** Cone toxic damage (10s cooldown)
- **Deliverable:** Zombie ability tests passing (~20 tests)

## Agent 4: combat-mechanics-specialist

**Task:** Implement enemy abilities

- **Paladin Divine Shield:** Absorbs damage for 5s (40s cooldown)
- **Mage Fireball:** AoE fire damage to backline (25s cooldown)
- **Priest Heal:** Restore HP to ally (30s cooldown)
- **Archer Volley:** Multiple projectiles (15s cooldown)
- **Deliverable:** Enemy ability tests passing (~20 tests)

## Agent 5: combat-mechanics-specialist

**Task:** Implement ability auto-casting AI

- AI decides when to cast abilities (low HP, high threat, cooldown ready)
- Prioritize targets (backline, low HP, clustered)
- Handle ability interruption (stun, death)
- **Deliverable:** Auto-casting tests passing (~20 tests)

**Success Criteria:**

- ✅ 70 ability tests passing
- ✅ Zombie abilities implemented
- ✅ Enemy abilities implemented
- ✅ Abilities auto-cast intelligently
- ✅ Cooldowns enforced
- ✅ Combat Phase 6 complete

**Dependencies:** JOB 6 (Combat Phase 5)

---

# JOB 8: Combat Phase 7 - Battle Outcomes

**Objective:** Implement victory, defeat, retreat, permadeath, rewards, XP

**Priority:** HIGH (Completes combat logic)

**Duration:** 1 week

**TODO Reference:** TODO-COMBAT.md Phase 7 (100 tests)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for battle outcomes

- Phase 7.1: Victory conditions (30 tests)
- Phase 7.3: Defeat conditions (35 tests)
- Phase 7.5: Retreat mechanics (35 tests)
- **Deliverable:** 100 failing tests

## Agent 2: combat-mechanics-specialist

**Task:** Implement victory system

- Detect when all enemies are dead
- End battle immediately
- Calculate XP per surviving zombie (based on kills, participation)
- Generate loot rewards (Dark Coins, resources, items, seeds)
- Scale rewards by location difficulty
- Mark location as conquered
- Emit `battle.victory` event
- **Deliverable:** Victory tests passing (~30 tests)

## Agent 3: combat-mechanics-specialist

**Task:** Implement defeat system

- Detect when all zombies are dead
- Apply permadeath (remove zombies from farm permanently)
- End battle with no rewards
- Location remains unconquered
- Calculate farm morale loss
- Emit `battle.defeat` event
- **Deliverable:** Defeat tests passing (~35 tests)

## Agent 4: combat-mechanics-specialist

**Task:** Implement retreat mechanics

- Add "Retreat" button with 10-second countdown
- Save surviving zombies (return to farm with current HP)
- Counts as defeat (no rewards, location unconquered)
- Cannot retreat if all zombies dead
- **Deliverable:** Retreat tests passing (~35 tests)

## Agent 5: farm-module-dev

**Task:** Integrate battle results with farm state

- Update zombie XP and levels
- Remove defeated zombies (permadeath)
- Return survivors to farm with current HP
- Add rewards to inventory
- Update farm morale
- **Deliverable:** Integration tests passing

**Success Criteria:**

- ✅ 100 battle outcome tests passing
- ✅ Victory gives rewards and XP
- ✅ Defeat applies permadeath
- ✅ Retreat saves survivors
- ✅ Farm state updates correctly
- ✅ Combat Phase 7 complete
- ✅ **Combat logic 100% complete**

**Dependencies:** JOB 7 (Combat Phase 6)

---

# JOB 9: Core Phase 10 - Core Layout & HUD Implementation

**Objective:** Create main game UI container, HUD components, Phaser integration wrapper

**Priority:** HIGH (Prerequisite for Phaser rendering)

**Duration:** 1 week

**TODO Reference:** TODO-CORE.md Phase 10 (entire phase)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for layout & HUD

- Phase 10.1: GameContainer tests (7 tests)
- Phase 10.3: TopBar tests (8 tests)
- Phase 10.5: BottomBar tests (6 tests)
- Phase 10.7: MainCanvas tests (7 tests)
- Phase 10.9: ModalLayer tests (6 tests)
- Phase 10.11: NotificationStack tests (6 tests)
- Phase 10.17: HUD component tests (6 tests)
- **Deliverable:** ~50 failing tests

## Agent 2: core-systems-engine

**Task:** Implement main game container structure

- Create `GameContainer.tsx` (header, canvas, footer)
- Create `TopBar.tsx` (resources, scene indicator, settings)
- Create `BottomBar.tsx` (context-aware action buttons)
- Create `MainCanvas.tsx` (Phaser container with aspect ratio)
- **Deliverable:** Layout structure tests passing (~25 tests)

## Agent 3: core-systems-engine

**Task:** Implement HUD components

- Create `ResourceCounter.tsx` (compact, detailed, large variants)
- Create `StatusIndicator.tsx` (day/night, mode, save status)
- Create `ActionBar.tsx` (container for context actions)
- Create `ActionButton.tsx` (icon, label, keyboard shortcut)
- **Deliverable:** HUD component tests passing (~10 tests)

## Agent 4: core-systems-engine

**Task:** Implement modal and notification portals

- Create `ModalLayer.tsx` (renders modals at document.body level)
- Create `NotificationStack.tsx` (top-right notifications)
- Connect to game state (UIState.activeModal, UIState.notifications)
- Implement z-index layering
- **Deliverable:** Portal tests passing (~12 tests)

## Agent 5: core-systems-engine

**Task:** Implement Phaser-React integration layer

- Update `PhaserGame.tsx` wrapper component
- Add state update listener (React → Phaser)
- Add event listener (Phaser → React)
- Implement scene switching (Farm/Combat/World)
- **Deliverable:** Integration tests passing (~10 tests)

**Success Criteria:**

- ✅ ~50 layout & HUD tests passing
- ✅ GameContainer renders with header/canvas/footer
- ✅ HUD components display resources and actions
- ✅ Phaser canvas renders in MainCanvas
- ✅ Modal and notification systems work
- ✅ Core Phase 10 complete
- ✅ **Ready for Phaser scene implementation**

**Dependencies:** JOB 1 (clean git state)

---

# JOB 10: Farm Phase 11 - Phaser FarmScene Rendering

**Objective:** Render farm visually in Phaser with grid, sprites, interactions

**Priority:** HIGH (First visual milestone)

**Duration:** 1-2 weeks

**TODO Reference:** TODO-FARM.md Phase 11 (entire phase)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for FarmScene

- Phase 11.1: Scene initialization (10 tests)
- Phase 11.1: Camera system (10 tests)
- Phase 11.1: Sprite rendering (15 tests)
- Phase 11.1: Input handling (10 tests)
- Phase 11.2: Grid & minimap (10 tests)
- **Deliverable:** ~55 failing tests

## Agent 2: farm-module-dev

**Task:** Create FarmScene skeleton

- Create `FarmScene.ts` extending `Phaser.Scene`
- Implement scene lifecycle (preload, create, update)
- Set up 20x20 grid coordinate system
- Create tile-based coordinate conversion (grid ↔ pixel)
- **Deliverable:** Scene initialization tests passing (~10 tests)

## Agent 3: farm-module-dev

**Task:** Implement camera system

- Implement panning (WASD, mouse drag, edge scrolling)
- Implement zoom (0.5x to 2.0x)
- Add camera bounds (restrict to farm edges)
- Smart camera follow for player character
- **Deliverable:** Camera tests passing (~10 tests)

## Agent 4: farm-module-dev

**Task:** Implement sprite rendering groups

- Create sprite group for plots (with state-based sprites)
- Create sprite group for zombies (animated sprites)
- Create sprite group for buildings (static sprites)
- Create sprite group for resource nodes
- Layer ordering (background → plots → buildings → zombies → UI)
- **Deliverable:** Sprite rendering tests passing (~15 tests)

## Agent 5: farm-module-dev

**Task:** Implement input handling

- Click detection on plots (opens plant/water/harvest modal)
- Click detection on zombies (opens zombie management)
- Click detection on buildings (opens building UI)
- Click detection on resource nodes (gather resources)
- Right-click context menu
- **Deliverable:** Input handling tests passing (~10 tests)

## Agent 6: farm-module-dev

**Task:** Implement Phaser-React event bridge

- Listen for state updates from React (plot changes, zombie positions)
- Emit events to React (plot clicked, zombie selected)
- Update sprites when farm state changes
- **Deliverable:** Event bridge tests passing

## Agent 7: farm-module-dev

**Task:** Implement grid system & minimap

- Render grid overlay in build mode
- Create minimap canvas (150x150px, bottom-right)
- Show player, zombies, plots on minimap
- Click-to-jump navigation
- **Deliverable:** Grid & minimap tests passing (~10 tests)

**Success Criteria:**

- ✅ ~55 FarmScene tests passing
- ✅ Farm renders with grid and sprites
- ✅ Camera can pan and zoom
- ✅ Clicks on plots/zombies work
- ✅ Phaser-React communication functional
- ✅ Farm Phase 11 complete
- ✅ **Farm is visually playable!**

**Dependencies:** JOB 9 (Core Phase 10 - Layout & HUD)

---

# JOB 11: Farm Phase 7 - Offline Progress

**Objective:** Calculate offline progress for growth, decay, production, construction

**Priority:** MEDIUM (Can be done in parallel)

**Duration:** 3-5 days

**TODO Reference:** TODO-FARM.md Phase 7 (100 tests)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for offline progress

- Phase 7.1: Time calculation (15 tests)
- Phase 7.2: Zombie growth during offline (20 tests)
- Phase 7.3: Decay during offline (25 tests)
- Phase 7.4: Production during offline (20 tests)
- Phase 7.5: Construction during offline (10 tests)
- Phase 7.6: Offline summary modal (10 tests)
- **Deliverable:** 100 failing tests

## Agent 2: farm-module-dev

**Task:** Implement offline time calculation

- Calculate time elapsed since last session
- Cap offline progress to max duration (e.g., 7 days)
- Store lastSeenAt timestamp
- **Deliverable:** Time calculation tests passing (~15 tests)

## Agent 3: farm-module-dev

**Task:** Implement offline zombie growth

- Advance zombie growth stages
- Auto-harvest ready zombies
- Add to inventory or farm
- **Deliverable:** Growth tests passing (~20 tests)

## Agent 4: farm-module-dev

**Task:** Implement offline decay

- Apply decay to unfed zombies
- Reduce stats by daily percentage
- Handle zombie death if stats reach 0
- **Deliverable:** Decay tests passing (~25 tests)

## Agent 5: farm-module-dev

**Task:** Implement offline production & construction

- Process Composter production
- Complete building construction
- Update farm state
- **Deliverable:** Production tests passing (~30 tests)

## Agent 6: farm-module-dev

**Task:** Create offline summary modal

- Create "Welcome Back!" modal
- Show zombies harvested, decay applied, production completed
- Display rewards (resources gained)
- **Deliverable:** Summary modal tests passing (~10 tests)

**Success Criteria:**

- ✅ 100 offline progress tests passing
- ✅ Zombies grow while offline
- ✅ Decay applies while offline
- ✅ Production completes while offline
- ✅ Summary modal shows what happened
- ✅ Farm Phase 7 complete

**Dependencies:** JOB 2 (Farm Phase 5), JOB 3 (Farm Phase 6)

---

# JOB 12: Farm Phase 8 - Weather & Day/Night Effects

**Objective:** Implement weather system with visual effects

**Priority:** LOW (Polish, can be done later)

**Duration:** 3-5 days

**TODO Reference:** TODO-FARM.md Phase 8.5 (60 tests)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for weather

- Phase 8.5: Weather system (20 tests)
- Phase 8.5: Blood Rain effects (15 tests)
- Phase 8.5: Bright Sunlight effects (15 tests)
- Phase 8.5: Fog effects (10 tests)
- **Deliverable:** 60 failing tests

## Agent 2: farm-module-dev

**Task:** Implement weather system

- Create weather state machine (Clear → Blood Rain → Bright Sunlight → Fog)
- Implement weather transitions
- Add weather forecast
- **Deliverable:** Weather system tests passing (~20 tests)

## Agent 3: farm-module-dev

**Task:** Implement weather effects

- **Blood Rain:** +20% zombie growth, +10% mutation chance, red tint
- **Bright Sunlight:** -10% zombie happiness, -5% growth, bright tint
- **Fog:** -10% visibility, eerie green tint
- **Deliverable:** Weather effect tests passing (~40 tests)

## Agent 4: farm-module-dev

**Task:** Add weather visuals to FarmScene

- Add particle effects (rain, fog)
- Add screen tints per weather
- Add weather icon to HUD
- **Deliverable:** Visual effects integrated

**Success Criteria:**

- ✅ 60 weather tests passing
- ✅ Weather changes over time
- ✅ Weather affects zombie growth and happiness
- ✅ Visual effects render in Phaser
- ✅ Farm Phase 8 complete

**Dependencies:** JOB 10 (FarmScene rendering)

---

# JOB 13: Core Phase 12 - Asset Management

**Objective:** Implement asset loading, preloading, sprite sheets, audio

**Priority:** MEDIUM (Needed for full game)

**Duration:** 3-5 days

**TODO Reference:** TODO-CORE.md Phase 12 (50 tests)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for asset management

- Phase 12.1: Asset loading system (10 tests)
- Phase 12.2: Sprite sheets (10 tests)
- Phase 12.3: Audio assets (10 tests)
- Phase 12.4: Loading screens (10 tests)
- Phase 12.5: Asset validation (10 tests)
- **Deliverable:** 50 failing tests

## Agent 2: core-systems-engine

**Task:** Implement asset manifest system

- Create asset manifest JSON (sprites, audio, fonts, data)
- Implement manifest loader
- Add asset versioning (cache busting)
- **Deliverable:** Manifest tests passing (~10 tests)

## Agent 3: core-systems-engine

**Task:** Implement preloading system

- Create loading screen component with progress bar
- Preload all assets before game starts
- Track loading progress (0-100%)
- Handle missing assets (fallback)
- **Deliverable:** Preloading tests passing (~10 tests)

## Agent 4: core-systems-engine

**Task:** Implement sprite sheet loading

- Load JSON atlas definitions
- Parse frame mappings
- Create Phaser sprite sheets
- **Deliverable:** Sprite sheet tests passing (~10 tests)

## Agent 5: core-systems-engine

**Task:** Implement audio asset loading

- Load music, SFX, ambient audio
- Create audio manager
- Implement volume controls
- **Deliverable:** Audio tests passing (~10 tests)

## Agent 6: core-systems-engine

**Task:** Implement asset validation & cleanup

- Validate assets exist and are correct format
- Unload unused assets (free memory)
- Preload next scene assets during transitions
- **Deliverable:** Validation tests passing (~10 tests)

**Success Criteria:**

- ✅ 50 asset management tests passing
- ✅ Assets load with progress bar
- ✅ Sprite sheets render correctly
- ✅ Audio plays without errors
- ✅ Memory usage optimized
- ✅ Core Phase 12 complete

**Dependencies:** JOB 9 (Core Phase 10)

---

# JOB 14: Combat Phaser CombatScene Rendering

**Objective:** Render combat battlefield in Phaser with units, animations, effects

**Priority:** HIGH (Second visual milestone)

**Duration:** 1-2 weeks

**TODO Reference:** TODO-COMBAT.md (no specific Phaser phase, needs creation)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for CombatScene

- Scene initialization (10 tests)
- Unit sprite rendering (15 tests)
- Animation system (15 tests)
- Damage visuals (10 tests)
- Status effect visuals (10 tests)
- **Deliverable:** ~60 failing tests

## Agent 2: combat-mechanics-specialist

**Task:** Create CombatScene skeleton

- Create `CombatScene.ts` extending `Phaser.Scene`
- Implement scene lifecycle
- Set up battlefield (1920x1080, side-scrolling)
- Define spawn zones (zombie left, enemy right)
- **Deliverable:** Scene initialization tests passing (~10 tests)

## Agent 3: combat-mechanics-specialist

**Task:** Implement unit sprite rendering

- Create sprite group for zombie units
- Create sprite group for enemy units
- Render health bars above units
- Update positions each frame (based on combat state)
- **Deliverable:** Unit rendering tests passing (~15 tests)

## Agent 4: combat-mechanics-specialist

**Task:** Implement combat animations

- Unit walk/idle animations
- Attack animations (melee, ranged, magic)
- Ability cast animations
- Death animations
- **Deliverable:** Animation tests passing (~15 tests)

## Agent 5: combat-mechanics-specialist

**Task:** Implement damage visuals

- Damage numbers float above units
- Projectile sprites (arrows, fireballs, bolts)
- Impact effects (explosions, slashes, splashes)
- Color-coded by damage type (red=physical, green=toxic, orange=fire)
- **Deliverable:** Damage visual tests passing (~10 tests)

## Agent 6: combat-mechanics-specialist

**Task:** Implement status effect visuals

- Status effect icons above units (max 5)
- DoT visual effects (poison drips, fire flames, blood drips)
- Control effect indicators (stun stars, fear exclamation, roots)
- **Deliverable:** Status visual tests passing (~10 tests)

## Agent 7: combat-mechanics-specialist

**Task:** Implement Phaser-React event bridge for combat

- Listen for battle state updates from React
- Update unit positions, HP, status
- Emit click events to React (unit selected, retreat clicked)
- **Deliverable:** Event bridge tests passing

**Success Criteria:**

- ✅ ~60 CombatScene tests passing
- ✅ Combat renders with units and battlefield
- ✅ Units move and attack visually
- ✅ Damage numbers and effects display
- ✅ Status effects show visually
- ✅ Phaser-React communication functional
- ✅ **Combat is visually playable!**

**Dependencies:** JOB 8 (Combat Phase 7 - outcomes), JOB 9 (Core Phase 10), JOB 13 (Asset management)

---

# JOB 15: Core Phase 16 - Cross-Module Integration

**Objective:** Ensure Farm, Combat, Core modules communicate correctly

**Priority:** HIGH (Critical for full game loop)

**Duration:** 3-5 days

**TODO Reference:** TODO-CORE.md Phase 16 (100 tests)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for integration

- Phase 16.1: Farm-Core integration (20 tests)
- Phase 16.2: Combat-Core integration (20 tests)
- Phase 16.3: Combat-Farm integration (30 tests)
- Phase 16.4: Full game loop integration (30 tests)
- **Deliverable:** 100 failing tests

## Agent 2: core-systems-engine

**Task:** Implement Farm-Core integration

- Farm state syncs with game state
- Farm events propagate to Core
- Save/load includes farm data
- **Deliverable:** Farm-Core tests passing (~20 tests)

## Agent 3: combat-mechanics-specialist

**Task:** Implement Combat-Core integration

- Combat state syncs with game state
- Battle results update Core (XP, rewards, deaths)
- Save/load includes combat data
- **Deliverable:** Combat-Core tests passing (~20 tests)

## Agent 4: farm-module-dev + combat-mechanics-specialist (paired)

**Task:** Implement Combat-Farm integration

- Zombie stats transfer from Farm to Combat
- Battle results update Farm (permadeath, XP, HP)
- Rewards add to Farm inventory
- Farm morale affected by battle outcomes
- **Deliverable:** Combat-Farm tests passing (~30 tests)

## Agent 5: general-purpose (Explore)

**Task:** Test full game loop integration

- Plant → Grow → Harvest → Feed → Raid → Results loop
- Offline progress affects both Farm and Time systems
- State consistency across modules
- Error propagation across modules
- **Deliverable:** Full game loop tests passing (~30 tests)

**Success Criteria:**

- ✅ 100 integration tests passing
- ✅ Farm and Combat communicate correctly
- ✅ Battle results update Farm state
- ✅ Full game loop works end-to-end
- ✅ Core Phase 16 complete
- ✅ **All modules integrated!**

**Dependencies:** JOB 8 (Combat complete), JOB 11 (Farm Phase 7), JOB 10 (FarmScene)

---

# JOB 16: World/PvE System (New Phase)

**Objective:** Implement world map, locations, exploration, PvE raids

**Priority:** MEDIUM (Post-core gameplay)

**Duration:** 1-2 weeks

**TODO Reference:** TODO-CORE.md (needs new phase creation)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for World system

- World map structure (15 tests)
- Location system (20 tests)
- Exploration mechanics (15 tests)
- Raid initiation (10 tests)
- **Deliverable:** ~60 failing tests

## Agent 2: core-systems-engine

**Task:** Implement world map structure

- Create world regions (Forsaken Village, Cursed Forest, etc.)
- Define locations per region (difficulty tiers)
- Implement location unlocking (sequential progression)
- **Deliverable:** World map tests passing (~15 tests)

## Agent 3: combat-mechanics-specialist

**Task:** Implement location system

- Create location definitions (enemies, loot tables, difficulty)
- Implement conquered/unconquered state
- Scale rewards by difficulty tier
- **Deliverable:** Location tests passing (~20 tests)

## Agent 4: core-systems-engine

**Task:** Implement exploration mechanics

- Implement scout action (reveals new locations)
- Add exploration costs (time, resources)
- Show location info before raid
- **Deliverable:** Exploration tests passing (~15 tests)

## Agent 5: combat-mechanics-specialist

**Task:** Implement raid initiation from world map

- Select location from world map
- Show location details (enemies, difficulty, rewards preview)
- Transition to Combat scene
- **Deliverable:** Raid initiation tests passing (~10 tests)

## Agent 6: core-systems-engine

**Task:** Create WorldScene in Phaser

- Render world map with regions
- Show unlocked/locked locations
- Click location to view details
- Transition to CombatScene for raids
- **Deliverable:** WorldScene rendering functional

**Success Criteria:**

- ✅ ~60 World system tests passing
- ✅ World map displays regions and locations
- ✅ Players can explore and unlock locations
- ✅ Raids can be initiated from world map
- ✅ WorldScene renders in Phaser
- ✅ **PvE world exploration complete!**

**Dependencies:** JOB 14 (CombatScene), JOB 15 (Integration)

---

# JOB 17: Tutorial & Onboarding Flow

**Objective:** Implement guided tutorial for new players

**Priority:** HIGH (For playability)

**Duration:** 3-5 days

**TODO Reference:** TODO-TEST.md Phase 10.1 (30 tests for tutorial flow)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for tutorial

- Tutorial flow (10 tests)
- Step-by-step guidance (10 tests)
- Tutorial completion tracking (10 tests)
- **Deliverable:** 30 failing tests

## Agent 2: core-systems-engine

**Task:** Implement tutorial state machine

- Create tutorial steps (plant, water, harvest, feed, raid, victory)
- Implement tutorial progression
- Add skip tutorial option
- Track tutorial completion
- **Deliverable:** Tutorial flow tests passing (~10 tests)

## Agent 3: core-systems-engine

**Task:** Create tutorial UI overlays

- Highlight clickable elements
- Show instruction text
- Add next/skip buttons
- Prevent non-tutorial actions
- **Deliverable:** Tutorial UI tests passing (~10 tests)

## Agent 4: farm-module-dev + combat-mechanics-specialist

**Task:** Integrate tutorial with game systems

- Tutorial zombie auto-planted
- Tutorial battle scripted (easy win)
- Guide player through each step
- **Deliverable:** Tutorial integration tests passing (~10 tests)

**Success Criteria:**

- ✅ 30 tutorial tests passing
- ✅ New players guided through first actions
- ✅ Tutorial can be skipped
- ✅ Tutorial completion tracked
- ✅ **Game is onboardable!**

**Dependencies:** JOB 15 (Integration), JOB 10 (FarmScene), JOB 14 (CombatScene)

---

# JOB 18: Animation & Visual Polish

**Objective:** Add animations, particle effects, screen shake, polish

**Priority:** LOW (Polish phase)

**Duration:** 1 week

**TODO Reference:** TODO-FARM.md Phase 11.3, 11.4 (animation phases)

## Agent 1: farm-module-dev

**Task:** Implement farm animations

- Zombie emergence animation
- Plot growth stage animations (5 stages)
- Zombie roaming animations (idle, walk, social)
- Harvesting effects (floating resources)
- **Deliverable:** Farm animations complete

## Agent 2: combat-mechanics-specialist

**Task:** Implement combat animations

- Screen shake on impact
- Particle effects (blood, explosions, magic)
- Ability cast animations (wind-up, projectile, impact)
- Death animations (fade out, dissolve)
- **Deliverable:** Combat animations complete

## Agent 3: core-systems-engine

**Task:** Implement day/night visual effects

- Lighting system (ambient light, point lights)
- Sky color transitions
- Shadow rendering
- Night lighting (bonfire, windows, Blood Well glow)
- **Deliverable:** Day/night visuals complete

## Agent 4: core-systems-engine

**Task:** Add UI polish

- Button hover effects
- Modal slide-in animations
- Notification slide-in/fade-out
- Resource counter number animations
- **Deliverable:** UI polish complete

**Success Criteria:**

- ✅ Farm animations smooth and engaging
- ✅ Combat animations impactful
- ✅ Day/night cycle visually distinct
- ✅ UI feels polished and responsive
- ✅ **Game looks great!**

**Dependencies:** JOB 10 (FarmScene), JOB 14 (CombatScene)

---

# JOB 19: Audio System & Sound Effects

**Objective:** Add music, SFX, ambient sounds

**Priority:** LOW (Polish phase)

**Duration:** 3-5 days

**TODO Reference:** TODO-CORE.md Phase 11 (Audio System)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for audio

- Audio manager (10 tests)
- Music playback (10 tests)
- SFX triggers (10 tests)
- Volume controls (10 tests)
- **Deliverable:** 40 failing tests

## Agent 2: core-systems-engine

**Task:** Implement audio manager

- Create audio manager service
- Load audio assets
- Implement play/stop/pause
- Handle audio volume (master, music, SFX)
- **Deliverable:** Audio manager tests passing (~10 tests)

## Agent 3: core-systems-engine

**Task:** Implement music system

- Background music per scene (Farm, Combat, World)
- Music fades on scene transitions
- Volume controls
- **Deliverable:** Music tests passing (~10 tests)

## Agent 4: farm-module-dev + combat-mechanics-specialist

**Task:** Implement SFX triggers

- Farm sounds (planting, watering, harvesting, zombie moans)
- Combat sounds (sword slashes, arrows, magic, explosions)
- UI sounds (clicks, modal opens, notifications)
- **Deliverable:** SFX tests passing (~20 tests)

**Success Criteria:**

- ✅ 40 audio tests passing
- ✅ Background music plays per scene
- ✅ SFX trigger on actions
- ✅ Volume controls work
- ✅ **Game sounds alive!**

**Dependencies:** JOB 13 (Asset management)

---

# JOB 20: Performance Optimization

**Objective:** Optimize rendering, memory usage, FPS stability

**Priority:** MEDIUM (Playability)

**Duration:** 3-5 days

**TODO Reference:** TODO-CORE.md Phase 14 (Performance Optimization)

## Agent 1: test-qa-guardian

**Task:** Write test specifications for performance

- FPS benchmarks (10 tests)
- Memory usage benchmarks (10 tests)
- Load testing (10 tests)
- **Deliverable:** 30 failing tests

## Agent 2: core-systems-engine

**Task:** Optimize React rendering

- Implement React.memo for HUD components
- Use useMemo for expensive calculations
- Use useCallback for event handlers
- Split context by concern (reduce re-renders)
- **Deliverable:** React optimizations complete

## Agent 3: farm-module-dev + combat-mechanics-specialist

**Task:** Optimize Phaser rendering

- Implement sprite pooling (reuse sprites)
- Cull off-screen sprites
- Optimize particle effects
- Reduce draw calls
- **Deliverable:** Phaser optimizations complete

## Agent 4: core-systems-engine

**Task:** Optimize memory usage

- Unload unused assets
- Clear old event listeners
- Limit notification queue (max 5)
- Profile memory leaks
- **Deliverable:** Memory optimizations complete

**Success Criteria:**

- ✅ 30 FPS minimum (target 60 FPS)
- ✅ Memory usage <500MB
- ✅ No memory leaks during long sessions
- ✅ Smooth gameplay on mid-range hardware
- ✅ **Game runs smoothly!**

**Dependencies:** JOB 10 (FarmScene), JOB 14 (CombatScene)

---

# JOB 21: Debug Tools & Development UI

**Objective:** Add dev tools for testing and debugging

**Priority:** LOW (Quality of life)

**Duration:** 2-3 days

**TODO Reference:** TODO-CORE.md Phase 13 (Debug Tools)

## Agent 1: core-systems-engine

**Task:** Implement debug panel

- Toggle debug panel (F12 or ~)
- Show current state (zombies, resources, time)
- Add cheat buttons (add resources, skip time, heal all)
- Show FPS and memory usage
- **Deliverable:** Debug panel complete

## Agent 2: core-systems-engine

**Task:** Add in-game console

- Command input (type commands)
- Add common commands (spawn, kill, teleport, speed)
- Command history (up/down arrows)
- **Deliverable:** Console complete

## Agent 3: general-purpose

**Task:** Add development shortcuts

- Skip tutorial (Ctrl+Shift+T)
- Fast forward time (Ctrl+Shift+F)
- Instant harvest (Ctrl+Shift+H)
- God mode (Ctrl+Shift+G)
- **Deliverable:** Shortcuts implemented

**Success Criteria:**

- ✅ Debug panel accessible
- ✅ Cheat commands work
- ✅ Development faster and easier
- ✅ **Dev experience improved!**

**Dependencies:** None (can be done anytime)

---

# JOB 22: Testing & Quality Assurance

**Objective:** Implement remaining 770 test specifications, achieve 80%+ coverage

**Priority:** HIGH (Quality)

**Duration:** Ongoing (throughout all jobs)

**TODO Reference:** TODO-TEST.md Phase 10 (160 integration tests)

## Agent 1: test-qa-guardian (ongoing)

**Task:** Monitor test coverage throughout development

- Ensure all features have tests BEFORE implementation
- Write integration tests as features complete
- Write edge case tests
- Write performance tests
- **Deliverable:** 2,025 total tests implemented and passing

## Agent 2: test-qa-guardian

**Task:** Implement Phase 10 integration tests

- Phase 10.1: Complete game loops (30 tests)
- Phase 10.2: Cross-module integration (40 tests)
- Phase 10.3: Edge cases & exploits (40 tests)
- Phase 10.4: Performance & load testing (30 tests)
- Phase 10.5: Balance & feel testing (20 tests)
- **Deliverable:** 160 integration tests passing

## Agent 3: general-purpose

**Task:** Manual playtesting

- Play through full game loop
- Find bugs and edge cases
- Test on different browsers/devices
- Document issues
- **Deliverable:** Bug reports and fixes

**Success Criteria:**

- ✅ 2,025 total tests passing
- ✅ 80%+ code coverage (overall)
- ✅ ~100% coverage for critical logic (farm, combat)
- ✅ All integration tests passing
- ✅ No critical bugs remaining
- ✅ **Game is polished and stable!**

**Dependencies:** All jobs (ongoing)

---

# JOB 23: Documentation & Code Cleanup

**Objective:** Update documentation, clean up code, prepare for release

**Priority:** LOW (Final polish)

**Duration:** 2-3 days

**TODO Reference:** TODO-CORE.md Phase 18 (Documentation)

## Agent 1: doc-maintainer

**Task:** Update all documentation

- Update DOMAIN-FARM.md with final mechanics
- Update DOMAIN-COMBAT.md with final mechanics
- Update ARCHITECTURE.md with final structure
- Update CLAUDE.md version history
- Update README.md with setup instructions
- **Deliverable:** All docs up-to-date

## Agent 2: general-purpose

**Task:** Code cleanup

- Remove dead code
- Remove console.logs
- Fix ESLint warnings
- Organize imports
- Add missing comments
- **Deliverable:** Clean codebase

## Agent 3: core-systems-engine

**Task:** Create deployment build

- Test production build
- Optimize bundle size
- Add deployment scripts
- Create release notes
- **Deliverable:** Production-ready build

**Success Criteria:**

- ✅ All documentation updated
- ✅ Code clean and organized
- ✅ Production build succeeds
- ✅ Ready for deployment
- ✅ **Game ready to ship!**

**Dependencies:** All jobs complete

---

# JOB 24: Deployment & Launch

**Objective:** Deploy game to production

**Priority:** CRITICAL (Final step)

**Duration:** 1 day

**TODO Reference:** TODO-CORE.md Phase 20 (CI/CD & Deployment)

## Agent 1: core-systems-engine

**Task:** Set up hosting

- Choose hosting platform (Vercel, Netlify, GitHub Pages)
- Configure deployment pipeline
- Set up custom domain (optional)
- **Deliverable:** Hosting configured

## Agent 2: core-systems-engine

**Task:** Deploy to production

- Run production build
- Deploy to hosting
- Test deployed version
- Monitor for errors
- **Deliverable:** Game live!

## Agent 3: doc-maintainer

**Task:** Create launch materials

- Create landing page
- Write game description
- Add screenshots/GIFs
- Share on social media
- **Deliverable:** Launch materials ready

**Success Criteria:**

- ✅ Game deployed to production
- ✅ Game accessible via URL
- ✅ No critical errors in production
- ✅ Launch materials published
- ✅ **GAME LAUNCHED! 🎉**

**Dependencies:** JOB 23 (Documentation & cleanup)

---

# Summary of All Jobs

| Job # | Job Name                        | Duration  | Agent(s)                          | Priority | Dependencies   |
| ----- | ------------------------------- | --------- | --------------------------------- | -------- | -------------- |
| 1     | Fix Failing Tests               | 2-3 days  | farm, core, explore               | CRITICAL | None           |
| 2     | Farm Phase 5 - Crypt            | 3-5 days  | test, farm                        | HIGH     | JOB 1          |
| 3     | Farm Phase 6 - Resources        | 1-2 weeks | test, farm (x4)                   | HIGH     | JOB 2          |
| 4     | Combat Phase 3 - Mechanics      | 1-2 weeks | test, combat (x5)                 | HIGH     | JOB 1          |
| 5     | Combat Phase 4 - Damage Types   | 1 week    | test, combat (x4)                 | HIGH     | JOB 4          |
| 6     | Combat Phase 5 - Status Effects | 1 week    | test, combat (x4)                 | MEDIUM   | JOB 5          |
| 7     | Combat Phase 6 - Abilities      | 1 week    | test, combat (x4)                 | MEDIUM   | JOB 6          |
| 8     | Combat Phase 7 - Outcomes       | 1 week    | test, combat (x4), farm           | HIGH     | JOB 7          |
| 9     | Core Phase 10 - Layout & HUD    | 1 week    | test, core (x4)                   | HIGH     | JOB 1          |
| 10    | Farm Phase 11 - FarmScene       | 1-2 weeks | test, farm (x6)                   | HIGH     | JOB 9          |
| 11    | Farm Phase 7 - Offline Progress | 3-5 days  | test, farm (x5)                   | MEDIUM   | JOB 2, 3       |
| 12    | Farm Phase 8 - Weather          | 3-5 days  | test, farm (x3)                   | LOW      | JOB 10         |
| 13    | Core Phase 12 - Assets          | 3-5 days  | test, core (x5)                   | MEDIUM   | JOB 9          |
| 14    | Combat CombatScene Phaser       | 1-2 weeks | test, combat (x6)                 | HIGH     | JOB 8, 9, 13   |
| 15    | Core Phase 16 - Integration     | 3-5 days  | test, core, combat, farm, explore | HIGH     | JOB 8, 10, 11  |
| 16    | World/PvE System                | 1-2 weeks | test, core (x3), combat (x2)      | MEDIUM   | JOB 14, 15     |
| 17    | Tutorial & Onboarding           | 3-5 days  | test, core (x3), farm, combat     | HIGH     | JOB 10, 14, 15 |
| 18    | Animation & Visual Polish       | 1 week    | farm, combat, core (x3)           | LOW      | JOB 10, 14     |
| 19    | Audio System & SFX              | 3-5 days  | test, core (x3), farm, combat     | LOW      | JOB 13         |
| 20    | Performance Optimization        | 3-5 days  | test, core (x2), farm, combat     | MEDIUM   | JOB 10, 14     |
| 21    | Debug Tools & Dev UI            | 2-3 days  | core (x2), general                | LOW      | None           |
| 22    | Testing & QA                    | Ongoing   | test (x2), general                | HIGH     | All jobs       |
| 23    | Documentation & Cleanup         | 2-3 days  | doc, general, core                | LOW      | All jobs       |
| 24    | Deployment & Launch             | 1 day     | core (x2), doc                    | CRITICAL | JOB 23         |

---

# Critical Path to Minimum Playable Game (MPG)

The **fastest path to a playable game** (ignoring polish):

1. ✅ **JOB 1:** Fix failing tests (2-3 days)
2. ✅ **JOB 2:** Farm Phase 5 - Crypt (3-5 days)
3. ✅ **JOB 3:** Farm Phase 6 - Resources (1-2 weeks)
4. ✅ **JOB 4:** Combat Phase 3 - Mechanics (1-2 weeks) [PARALLEL]
5. ✅ **JOB 5:** Combat Phase 4 - Damage Types (1 week)
6. ✅ **JOB 8:** Combat Phase 7 - Outcomes (1 week) [Skip 6, 7 for now]
7. ✅ **JOB 9:** Core Phase 10 - Layout & HUD (1 week) [PARALLEL]
8. ✅ **JOB 10:** Farm Phase 11 - FarmScene (1-2 weeks)
9. ✅ **JOB 13:** Core Phase 12 - Assets (3-5 days) [PARALLEL]
10. ✅ **JOB 14:** Combat CombatScene Phaser (1-2 weeks)
11. ✅ **JOB 15:** Core Phase 16 - Integration (3-5 days)
12. ✅ **JOB 17:** Tutorial & Onboarding (3-5 days)

**Estimated Time to MPG:** 10-14 weeks (2.5-3.5 months)

---

# Current Recommendation: Start with JOB 1

**Next Steps:**

1. Launch **JOB 1** (Fix Failing Tests) with 3 agents
2. Once tests pass, launch **JOB 2** (Farm Phase 5 - Crypt)
3. Continue with critical path jobs sequentially

**Would you like me to launch JOB 1 agents now?**

---

**Document Version:** 1.0
**Created:** 2025-11-14
**Status:** Ready for execution
**Total Jobs:** 24
**Total Duration:** 20-30 weeks (5-7.5 months to full completion)
**Critical Path Duration:** 10-14 weeks (2.5-3.5 months to MPG)

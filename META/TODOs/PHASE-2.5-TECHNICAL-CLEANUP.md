# Phase 2.5: Technical Cleanup & Refactoring

**Created:** 2025-11-17
**Status:** Planning
**Duration:** 1-2 days
**Priority:** HIGH (blocks Phase 3)

---

## Executive Summary

Before proceeding to Phase 3 (Farm UI & Rendering), we need to address critical architectural issues that have accumulated:

1. **Enum/Mode Drift** - GameMode enum doesn't include WORLD mode referenced in components
2. **Monolithic State Machine** - gameMachine.ts is 1,200+ lines and needs decomposition
3. **Type Definition Misalignment** - GameState/Inventory/UIState don't match actual usage
4. **Missing Documentation** - No STATE_SHAPE.md documenting canonical state structure

**Goal:** Achieve Sunflowerland-level code clarity and prevent tech debt bottlenecks.

---

## Issue 1: Fix Enum and Mode Drift

### Problem
- `GameMode` enum in `src/types/global.ts:19` only has: `FARM = 'farm'`, `COMBAT = 'combat'`
- Components reference `WORLD` mode that doesn't exist:
  - `TopBar.tsx` - Has world mode branches
  - `BottomBar.tsx` - Has world mode branches
  - `PhaserGame.tsx` - May have world mode logic
- This causes type errors and runtime issues

### Solution Options

**Option A: Add WORLD Mode (Recommended)**
```typescript
// src/types/global.ts
export enum GameMode {
  FARM = 'farm',
  COMBAT = 'combat',
  WORLD = 'world' // Add this
}
```

**Option B: Remove WORLD References**
- Remove all `world` mode branches from TopBar, BottomBar, PhaserGame
- Only use `farm` and `combat` modes
- Handle island travel within farm mode

### Tasks
- [ ] **Decision:** Choose Option A or B
- [ ] If Option A: Add WORLD to GameMode enum
- [ ] If Option A: Document WORLD mode lifecycle in gameMachine
- [ ] If Option A: Create WorldScene Phaser scene
- [ ] If Option B: Remove WORLD branches from all components
- [ ] Update all GameMode type guards to handle correct set of modes
- [ ] Add tests for mode transitions

**Agent:** Core Agent (core-systems-engine)
**Estimated Time:** 2-3 hours

---

## Issue 2: Decompose the Game Machine

### Problem
- `src/features/game/gameMachine.ts` is **1,200+ lines**
- Contains context, actions, guards, actors all in one file
- Hard for agents to navigate and modify
- Risk of merge conflicts when multiple agents work on state

### Current Structure
```
gameMachine.ts (1,200+ lines)
├─ Context initialization (lines 1-200)
├─ Farm actions (lines 200-400)
├─ Combat actions (lines 400-600)
├─ UI actions (lines 600-800)
├─ Guards (lines 800-900)
├─ Actors (lines 900-1000)
└─ Machine setup (lines 1000-1200)
```

### Proposed Modular Structure
```
src/features/game/
├─ gameMachine.ts (main composition file, ~100 lines)
├─ README.md (navigation guide for agents)
├─ context/
│   ├─ initialContext.ts (default game state)
│   ├─ initialPlayer.ts (player stats)
│   ├─ initialFarm.ts (farm state)
│   ├─ initialWorld.ts (island/world state)
│   └─ initialUI.ts (UI state)
├─ actions/
│   ├─ farmActions.ts (planting, watering, harvesting)
│   ├─ combatActions.ts (battle init, damage, rewards)
│   ├─ worldActions.ts (travel, unlock, discovery)
│   ├─ uiActions.ts (modal, notifications, settings)
│   └─ playerActions.ts (level up, currency, XP)
├─ guards/
│   ├─ farmGuards.ts (canPlant, canHarvest, etc.)
│   ├─ combatGuards.ts (canStartBattle, canRetreat)
│   ├─ worldGuards.ts (canUnlockIsland, canTravel)
│   └─ uiGuards.ts (canOpenModal, etc.)
└─ actors/
    ├─ battleActor.ts (combat state machine)
    ├─ tutorialActor.ts (tutorial flow)
    └─ notificationActor.ts (notification queue)
```

### Tasks
- [ ] Create `src/features/game/README.md` with module navigation guide
- [ ] Extract context initialization to `context/` folder (5 files)
- [ ] Extract actions to `actions/` folder (5 files)
- [ ] Extract guards to `guards/` folder (4 files)
- [ ] Extract actors to `actors/` folder (3 files)
- [ ] Update `gameMachine.ts` to compose from modules
- [ ] Update all imports in components that use gameMachine
- [ ] Verify all tests still pass
- [ ] Update ARCHITECTURE.md with new structure

**Agent:** Core Agent (core-systems-engine)
**Estimated Time:** 4-6 hours

---

## Issue 3: Realign Type Definitions with Actual State

### Problem
- Type definitions don't match actual runtime state
- Components access fields that aren't typed
- TypeScript `any` escapes and type assertions scattered throughout

### Specific Mismatches

**1. GameState (src/types/global.ts:167)**
```typescript
// Current (incomplete)
interface GameState {
  player: Player;
  farm: Farm;
  inventory: Inventory;
  // Missing: world, ui, combat, tutorial, etc.
}

// Actual runtime state
{
  player: Player,
  farm: Farm,
  world: WorldState,      // ← Missing
  ui: UIState,            // ← Missing
  combat: CombatState,    // ← Missing
  tutorial: TutorialState, // ← Missing
  inventory: Inventory,
  currencies: Currencies,  // ← Missing
  farmId: string,         // ← Missing
  state: string           // ← Missing (XState internal)
}
```

**2. Inventory (src/types/resources.ts:115)**
```typescript
// Needs to include all actual inventory fields
interface Inventory {
  seeds: { [key: string]: number };
  resources: { [key: string]: number };
  items: { [key: string]: number };
  equipment: { [key: string]: number }; // ← May be missing
}
```

**3. UIState (src/types/ui.ts:12)**
```typescript
// Current may be incomplete
interface UIState {
  modal: { type: string; data: any } | null;
  notification: Notification | null;
  selectedItem: string | null;
  // Missing fields?
}
```

### Solution: Create STATE_SHAPE.md

Create authoritative documentation of the entire state tree:

```markdown
# STATE_SHAPE.md - Canonical Game State Structure

## Complete State Tree

\`\`\`typescript
interface GameContext {
  // Player Stats
  player: {
    id: string;
    name: string;
    level: number;
    xp: number;
    xpToNextLevel: number;
    zombiesRaised: number;
    raidsCompleted: number;
    raidsWon: number;
    totalPlayTime: number;
    createdAt: number;
  };

  // Currencies
  currencies: {
    darkCoins: number;
    soulEssence: number;
  };

  // World/Island State
  world: {
    currentIsland: IslandType;
    unlockedIslands: IslandType[];
    discoveredIslands: IslandType[];
    conqueredRaidLocations: string[];
    islandProgress: {
      [islandId: string]: {
        explorationPercent: number;
        secretsFound: number;
        achievementsUnlocked: string[];
      };
    };
  };

  // Farm State (per-island)
  farm: {
    plots: Plot[];
    buildings: Building[];
    activeZombies: Zombie[];
    resourceNodes: ResourceNode[];
  };

  // Inventory
  inventory: {
    seeds: { [seedType: string]: number };
    resources: { [resourceType: string]: number };
    items: { [itemId: string]: number };
    equipment: { [equipmentId: string]: number };
  };

  // UI State
  ui: {
    modal: { type: string; data: any } | null;
    notification: Notification | null;
    selectedItem: string | null;
    settings: SettingsState;
  };

  // Combat State
  combat: CombatState | null;

  // Tutorial State
  tutorial: {
    currentStep: TutorialStep | null;
    completedSteps: TutorialStep[];
    isActive: boolean;
  };

  // Game Metadata
  farmId: string;
  currentMode: GameMode;
  lastSaved: number;
  version: string;
}
\`\`\`

## Field Usage

### player.zombiesRaised
- **Used by:** Island unlock requirements, player progression
- **Updated by:** `harvestPlot` action when zombie emerges
- **Type:** `number` (total count across all time)

### world.currentIsland
- **Used by:** TopBar island indicator, FarmScene rendering, growth modifiers
- **Updated by:** `travelToIsland` action
- **Type:** `IslandType` enum

(Continue for all fields...)
```

### Tasks
- [ ] Create `META/STATE_SHAPE.md` with complete state tree
- [ ] Update `src/types/global.ts` GameState interface to match
- [ ] Update `src/types/resources.ts` Inventory interface to match
- [ ] Update `src/types/ui.ts` UIState interface to match
- [ ] Add WorldState, CombatState, TutorialState type definitions
- [ ] Audit all components for type assertion usage
- [ ] Replace `any` types with proper interfaces
- [ ] Add JSDoc comments linking to STATE_SHAPE.md
- [ ] Update ARCHITECTURE.md to reference STATE_SHAPE.md

**Agent:** Core Agent (core-systems-engine) + Doc Maintainer
**Estimated Time:** 3-4 hours

---

## Issue 4: Component State Access Patterns

### Problem
Components like `PhaserGame` and `TopBar` access state fields that may not exist in types:

```typescript
// PhaserGame.tsx:35
const farm = useGameSelector((state) => state.context.farm);
const farmId = useGameSelector((state) => state.context.farmId);
const gameState = useGameSelector((state) => state.context.state); // ← What is 'state'?

// TopBar.tsx:45
const world = useGameSelector((state) => state.context.world); // ← May not be typed
```

### Solution
1. Document all `useGameSelector` usage patterns in STATE_SHAPE.md
2. Create typed selector hooks:
```typescript
// src/features/game/hooks/useTypedSelectors.ts
export const useFarm = () => useGameSelector((state) => state.context.farm);
export const useWorld = () => useGameSelector((state) => state.context.world);
export const usePlayer = () => useGameSelector((state) => state.context.player);
export const useInventory = () => useGameSelector((state) => state.context.inventory);
```

### Tasks
- [ ] Create `src/features/game/hooks/useTypedSelectors.ts`
- [ ] Define typed selectors for all state branches
- [ ] Update all components to use typed selectors
- [ ] Remove direct `state.context.X` access patterns
- [ ] Add tests for selector hooks

**Agent:** Core Agent (core-systems-engine)
**Estimated Time:** 2-3 hours

---

## Phase 2.5 Success Criteria

- [ ] **Enum Consistency:** GameMode enum matches actual usage in all components
- [ ] **Machine Modularity:** gameMachine.ts < 200 lines, all logic in submodules
- [ ] **Type Alignment:** All type definitions match actual runtime state
- [ ] **State Documentation:** STATE_SHAPE.md created and comprehensive
- [ ] **Typed Selectors:** All components use typed selector hooks
- [ ] **Tests Passing:** All existing tests still pass after refactoring
- [ ] **Documentation Updated:** ARCHITECTURE.md reflects new structure

---

## Execution Plan

### Day 1: State Shape & Type Alignment
**Morning (3-4 hours):**
1. Create STATE_SHAPE.md (Core Agent + Doc Maintainer)
2. Update GameState, Inventory, UIState types (Core Agent)
3. Fix GameMode enum drift (Core Agent)

**Afternoon (3-4 hours):**
4. Create typed selector hooks (Core Agent)
5. Update components to use typed selectors (Core Agent)
6. Run tests and fix type errors (Core Agent)

### Day 2: Machine Decomposition
**Morning (3-4 hours):**
1. Create folder structure and README (Core Agent)
2. Extract context initializers (Core Agent)
3. Extract actions (Core Agent)

**Afternoon (3-4 hours):**
4. Extract guards and actors (Core Agent)
5. Update gameMachine.ts composition (Core Agent)
6. Update ARCHITECTURE.md (Doc Maintainer)
7. Run full test suite and verify (Test Agent)

---

## Parallel Agent Execution

**Core Agent (8-10 hours):**
- All refactoring work
- Type updates
- Machine decomposition
- Selector creation

**Doc Maintainer (2-3 hours):**
- STATE_SHAPE.md creation
- ARCHITECTURE.md updates
- README.md creation

**Test Agent (1-2 hours):**
- Verify all tests pass
- Add new tests for selectors
- Update test documentation

---

## Risk Mitigation

**Risk:** Breaking existing functionality during refactor
**Mitigation:**
- Run tests after each file extraction
- Use git branches for each major change
- Keep original gameMachine.ts until all modules tested

**Risk:** Type changes break existing code
**Mitigation:**
- Update types first, then fix errors incrementally
- Use TypeScript strict mode to catch all issues
- Create STATE_SHAPE.md as source of truth

**Risk:** Time overrun
**Mitigation:**
- Prioritize State Shape & Enum fixes (Day 1)
- Machine decomposition can be incremental if needed
- Can proceed to Phase 3 with partial decomposition

---

## Benefits for Future Phases

**Phase 3 (Farm UI & Rendering):**
- Agents can navigate state machine easily
- Clear separation between farm, world, combat state
- Typed selectors reduce bugs

**Phase 4 (Combat UI & Integration):**
- Combat actions isolated in dedicated file
- No risk of breaking farm logic when editing combat
- Clear state boundaries

**Phase 5-8 (Polish, Advanced Features, Mobile, Launch):**
- Scalable architecture supports new features
- Easy to add new actions/guards without conflicts
- State shape documentation prevents drift

---

## Open Questions

1. **GameMode WORLD:** Should we add WORLD mode or keep travel in FARM mode?
2. **Actor Extraction:** Should battle, tutorial, notifications be separate actors or stay in main machine?
3. **State Migration:** Do we need to migrate old saves after type changes?
4. **Phaser Registry:** Should we update Phaser game registry with typed selectors?

---

**Document Version:** 1.0
**Created:** 2025-11-17
**Status:** Ready for Review
**Next Action:** User approval to proceed with Phase 2.5

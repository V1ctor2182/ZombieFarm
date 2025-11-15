---
title: 'Crypt Storage Phase 5 - Handoff Document'
date: 2025-11-14
author: farm-module-dev (Claude Agent)
status: 53/80 tests complete (66%)
---

# Farm Phase 5: Crypt Storage - Handoff Document

## Executive Summary

**Status**: 53/80 tests passing (66% complete)

- Phase 5.1 (Crypt Storage Logic): ✅ 15/15 COMPLETE
- Phase 5.2 (No Decay in Crypt): ✅ 20/20 COMPLETE
- Phase 5.3 (Capacity Management): ✅ 15/15 COMPLETE
- Phase 5.4 (UI Interactions): ❌ 0/20 PENDING (UI Agent)
- Phase 5.5 (Edge Cases): 🟡 3/10 PARTIAL (27 remaining tests)

**What's Complete**: All core Crypt storage logic, decay prevention, and capacity management.

**What Remains**: UI implementation (20 tests) and cross-module integration (7 tests).

---

## Phase 5.4: UI Interactions (20 Tests) - REQUIRES UI AGENT

All 20 tests in Phase 5.4 are **React component tests** requiring UI implementation.

### Required Components

#### 1. CryptManagementModal Component

**Location**: `/src/features/farm/components/CryptManagementModal.tsx`

**Props**:

```typescript
interface CryptManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  farmState: FarmState;
  onStoreZombie: (zombieId: ZombieId) => void;
  onDeployZombie: (zombieId: ZombieId) => void;
  onBatchStore: (zombieIds: ZombieId[]) => void;
  onBatchDeploy: (zombieIds: ZombieId[]) => void;
}
```

**Features Required**:

- Full-screen modal overlay
- Display list of all Crypt zombies with details:
  - Zombie sprite/icon
  - Name
  - Type
  - Level
  - Stats (HP, Attack, Defense, Speed)
  - Quality tier (Bronze, Silver, Gold, Diamond)
  - Time stored (e.g., "Stored: 5 days ago")
- **Filtering**: Dropdown to filter by zombie type (All, Shambler, Runner, Brute, etc.)
- **Sorting**: Dropdown to sort by (Name, Level, Type, Date Stored)
- **Search**: Text input to search zombies by name
- **Multi-select**: Checkboxes for batch operations
- **Deploy button** for each zombie (disabled if farm at capacity)
- **Deploy Selected** button (batch deploy, disabled if no space)
- **Close** button

**State Management**:

- Use service functions from `/src/features/farm/services/cryptStorage.ts`:
  - `getCryptZombies(farmState)` - Get all Crypt zombies
  - `removeZombieFromCrypt(zombieId, farmState)` - Deploy single zombie
  - `batchRemoveZombiesFromCrypt(zombieIds, farmState)` - Deploy multiple
  - `isAtCapacity(farmState)` - Check if deployment allowed
  - `getRemainingCapacity(farmState)` - Show available slots

**UI Reference**: See LAYOUT-FARM.md lines 516-549 for detailed spec.

#### 2. ZombieInfoPanel Updates

**Location**: `/src/features/farm/components/ZombieInfoPanel.tsx` (or create if doesn't exist)

**Add "Store in Crypt" Button**:

- Appears when viewing active zombie details
- Disabled if zombie already in Crypt
- Calls `moveZombieToCrypt(zombieId, farmState)` when clicked
- Shows confirmation: "Zombie stored in Crypt"

#### 3. CryptIcon HUD Element

**Location**: `/src/features/farm/components/FarmHUD.tsx` (or `/src/components/ui/HUD.tsx`)

**Features**:

- Crypt icon in HUD (top bar or sidebar)
- Badge showing number of stored zombies (e.g., "23")
- Tooltip on hover: "Zombies in Crypt do not decay or consume resources"
- Click to open CryptManagementModal
- Hotkey: `V` (Vault)

### Tests to Implement (Phase 5.4)

All tests are in `/src/features/farm/services/__tests__/cryptStorage.test.ts` lines 1019-1235.

#### CryptModal Display Tests (5 tests):

1. `CryptModal displays all stored zombies` - Renders all zombies from `farmState.cryptZombies`
2. `CryptModal shows zombie name, level, stats` - Each row displays full zombie details
3. `CryptModal shows how long zombie has been stored` - Calculate and display storage duration
4. `Crypt icon shows number of stored zombies` - HUD badge shows `getCryptZombieCount(farmState)`
5. `Crypt icon clickable to open CryptModal` - Click handler opens modal

#### CryptModal Interactions (9 tests):

6. `"Store in Crypt" button appears on active zombie` - ZombieInfoPanel has button
7. `"Remove from Crypt" button appears in CryptModal` - Each Crypt zombie row has Deploy button
8. `Click "Store in Crypt" moves zombie to Crypt` - Calls `moveZombieToCrypt()`, updates UI
9. `Click "Remove from Crypt" returns zombie to farm` - Calls `removeZombieFromCrypt()`, updates UI
10. `CryptModal updates count when zombie stored` - Live count update when storing
11. `CryptModal updates count when zombie removed` - Live count update when deploying
12. `Tooltip shows "No decay in Crypt" message` - Tooltip component on Crypt icon
13. `"Store in Crypt" disabled if zombie already in Crypt` - Button disabled if `isZombieInCrypt()`
14. `"Remove from Crypt" disabled if farm at capacity` - Deploy button disabled if `isAtCapacity()`

#### CryptModal Features (6 tests):

15. `CryptModal sortable by name, level, stats, date stored` - Dropdown changes sort order
16. `CryptModal filterable by zombie type` - Filter dropdown (All, Shambler, Runner, etc.)
17. `CryptModal search by zombie name` - Text input filters list by name
18. `Batch store multiple zombies at once` - Multi-select + "Store Selected" button
19. `Batch remove multiple zombies at once` - Multi-select + "Deploy Selected" button (stops if capacity reached)
20. `CryptModal shows storage date for each zombie` - Display "Stored: X days ago" per zombie

### Integration Points (Farm → UI)

**Service Functions Available** (from `/src/features/farm/services/cryptStorage.ts`):

```typescript
// Querying
getCryptZombies(farmState): Zombie[] // All Crypt zombies
getActiveZombieCount(farmState): number
getCryptZombieCount(farmState): number
getTotalZombieCount(farmState): number
getActiveCapacity(farmState): number
getRemainingCapacity(farmState): number
isAtCapacity(farmState): boolean
canDeployFromCrypt(farmState): boolean
getCryptStats(farmState): CryptStats // All stats in one object

// Single Operations
moveZombieToCrypt(zombieId, farmState): Result<...>
removeZombieFromCrypt(zombieId, farmState): Result<...>

// Batch Operations
batchMoveZombiesToCrypt(zombieIds[], farmState): Result<...>
batchRemoveZombiesFromCrypt(zombieIds[], farmState): Result<...>

// Location Checks
isZombieInCrypt(zombieId, farmState): boolean
isZombieActive(zombieId, farmState): boolean
findZombie(zombieId, farmState): Zombie | null
```

**State Structure**:

```typescript
interface FarmState {
  activeZombies: Zombie[]; // Active zombies on farm
  cryptZombies: Zombie[]; // Zombies in Crypt storage
  activeZombieCapacity: number; // Max active zombies (default: 10)
  // ... other farm state
}
```

**Recommended Component Architecture**:

1. Create `<CryptManagementModal>` as controlled component
2. Parent component (FarmScene or HUD) maintains `isCryptModalOpen` state
3. Use React Testing Library for all component tests
4. Follow existing Sunflowerland UI patterns (see `/Sunflowerland-ref/src/components/ui/Modal.tsx` for reference)

---

## Phase 5.5: Edge Cases (3/10 Complete) - MIXED OWNERSHIP

### ✅ Completed Tests (3/10)

These farm-scoped tests are now passing:

1. **✅ Zombie happiness preserved in Crypt** (line 1290)
   - Verifies happiness value unchanged after Crypt storage cycle
   - Implementation: moveZombieToCrypt/removeZombieFromCrypt preserve all zombie properties

2. **✅ Storing last active zombie allows farm to be "empty"** (line 1346)
   - Verifies farm can have 0 active zombies (all in Crypt)
   - Implementation: No minimum active zombie requirement

3. **✅ Crypt state persists across save/load** (line 1362)
   - Verifies Crypt zombies survive JSON serialization
   - Implementation: `cryptZombies` array in FarmState is serializable

### ❌ Pending Tests (7/10) - REQUIRE OTHER AGENTS

#### Combat Integration Tests (3 tests) - **COMBAT AGENT**

4. **❌ Cannot store zombie during combat** (line 1241)
   - **Blocker**: Requires `zombie.inCombat` flag or `farmState.combatActive` state
   - **Combat Agent Action**: Add combat state tracking to Zombie or FarmState
   - **Farm Agent Action**: Add validation in `moveZombieToCrypt()`:
     ```typescript
     if (zombie.inCombat || farmState.combatActive) {
       return { success: false, error: 'Cannot store zombie during combat' };
     }
     ```

5. **❌ Cannot remove zombie to deploy in combat if in Crypt** (line 1251)
   - **Blocker**: Same as #4, requires combat state
   - **Combat Agent Action**: Provide combat state check
   - **Farm Agent Action**: Add validation in `removeZombieFromCrypt()`

6. **❌ Zombie in Crypt not available for raid selection** (line 1261)
   - **Blocker**: Raid selection UI (Combat + UI collaboration)
   - **Combat Agent Action**: Ensure raid squad selection only queries `farmState.activeZombies`
   - **UI Agent Action**: Squad selection UI uses `getActiveZombies()` not `getTotalZombies()`
   - **No Farm Agent action needed** - already separated activeZombies from cryptZombies

#### Growth System Tests (2 tests) - **DEFERRED (Growth system not implemented)**

7. **❌ Storing zombie mid-growth stops growth** (line 1270)
   - **Blocker**: Zombie growth system (plot → seed → growing → harvest) not yet implemented
   - **Future Farm Agent Action**: When growth system exists, ensure Crypt zombies don't process growth timers

8. **❌ Removing zombie mid-growth resumes growth** (line 1281)
   - **Blocker**: Same as #7
   - **Future Farm Agent Action**: Preserve growth timers when storing/deploying zombies

#### Feature System Tests (2 tests) - **DEFERRED (Features not implemented)**

9. **❌ Zombie mutations preserved in Crypt** (line 1318)
   - **Blocker**: Mutation system not implemented (Zombie type has no `mutations` field)
   - **Future Farm Agent Action**: When mutations exist, verify they're preserved (should already work since entire Zombie object is preserved)

10. **❌ Zombie equipment preserved in Crypt** (line 1330)
    - **Blocker**: Equipment system not implemented (Zombie type has `equipment` field but not used)
    - **Future Farm Agent Action**: When equipment system exists, verify preservation (should already work)

---

## Combat Agent Integration Points

### Required Changes for Combat Module

**File**: `/src/features/combat/services/raidSelection.ts` (or equivalent)

**Task**: Ensure raid squad selection only uses active zombies.

```typescript
// CORRECT: Only active zombies
function getAvailableZombiesForRaid(farmState: FarmState): Zombie[] {
  return farmState.activeZombies; // ✅ Correct
}

// INCORRECT: Don't include Crypt zombies
function getAvailableZombiesForRaid(farmState: FarmState): Zombie[] {
  return [...farmState.activeZombies, ...farmState.cryptZombies]; // ❌ Wrong
}
```

**Combat State Tracking**:

Option 1 - Add to FarmState:

```typescript
interface FarmState {
  // ... existing fields
  combatActive: boolean; // True when in combat/raid
}
```

Option 2 - Add to Zombie:

```typescript
interface Zombie {
  // ... existing fields
  inCombat?: boolean; // True if zombie is currently in battle
}
```

**Recommended**: Option 1 (farm-level flag) is simpler. Combat module sets `farmState.combatActive = true` when battle starts, `false` when it ends.

**Farm Agent will then add validation**:

```typescript
export function moveZombieToCrypt(zombieId, farmState): Result<...> {
  // ... existing validation ...

  // NEW: Check combat state
  if (farmState.combatActive) {
    return {
      success: false,
      error: 'Cannot store zombies while combat is active'
    };
  }

  // ... rest of implementation ...
}
```

---

## Architecture Notes

### State Structure (Already Implemented)

```typescript
interface FarmState {
  activeZombies: Zombie[]; // Zombies on farm (count against capacity)
  cryptZombies: Zombie[]; // Zombies in Crypt (unlimited, no decay)
  activeZombieCapacity: number; // Max active zombies (default: 10, max: ~100)

  // Future additions for combat integration:
  combatActive?: boolean; // True during battles
}
```

### Key Design Decisions

1. **Separate Arrays**: Active and Crypt zombies stored in separate arrays (not flags)
   - **Rationale**: Simpler queries, clearer separation of concerns
   - **Alternative considered**: Single `zombies[]` array with `isInCrypt` flag
   - **Why rejected**: More complex filtering, harder to ensure data integrity

2. **Unlimited Crypt Capacity**: No maximum storage limit
   - **Rationale**: Per DOMAIN-FARM.md, Crypt is unlimited storage
   - **Implementation**: No validation check for Crypt size

3. **Preservation Strategy**: Entire Zombie object moved (not cloned)
   - **Rationale**: Preserves all properties automatically (stats, happiness, equipment, mutations)
   - **Implementation**: Array filter + array append (no deep clone needed)

4. **Capacity Enforcement**: Only active zombies count toward capacity
   - **Rationale**: Allows strategic zombie management (rotate in/out of Crypt)
   - **Implementation**: `isAtCapacity()` only checks `activeZombies.length`

### Integration Events (Future)

When event system is implemented, emit these events:

```typescript
// moveZombieToCrypt success
emit('zombie.stored_in_crypt', { zombieId, timestamp });

// removeZombieFromCrypt success
emit('zombie.deployed_from_crypt', { zombieId, timestamp });

// Batch operations
emit('zombies.batch_stored', { count, zombieIds });
emit('zombies.batch_deployed', { count, zombieIds });
```

---

## Testing Strategy

### Current Test Coverage

- **Phase 5.1-5.3**: 50 tests passing (100% coverage of core logic)
- **Phase 5.4**: 0 tests passing (awaiting UI implementation)
- **Phase 5.5**: 3 tests passing (farm-scoped edge cases)

### Test File Location

`/src/features/farm/services/__tests__/cryptStorage.test.ts`

### Running Tests

```bash
# All Crypt tests
npm test -- cryptStorage.test.ts

# Specific phase
npm test -- cryptStorage.test.ts -t "Phase 5.1"
npm test -- cryptStorage.test.ts -t "Phase 5.4"
npm test -- cryptStorage.test.ts -t "Phase 5.5"

# Verbose output
npm test -- cryptStorage.test.ts --verbose
```

### Adding New Tests

When implementing UI (Phase 5.4):

- Use React Testing Library
- Follow TESTING.md standards (AAA pattern)
- Mock farmState using `createTestFarmState()` factory
- Mock zombies using `createTestZombie()` factory
- Test user interactions (clicks, inputs, selections)
- Verify UI updates after state changes

---

## Dependencies & Prerequisites

### For UI Agent

**Required**:

- React 18+
- React Testing Library
- Tailwind CSS (for styling)
- Service functions from `/src/features/farm/services/cryptStorage.ts`

**Optional (Reference)**:

- Sunflowerland UI components: `/Sunflowerland-ref/src/components/ui/Modal.tsx`
- LAYOUT-FARM.md lines 516-549 for detailed UI spec

**Testing Utilities**:

- `createTestFarmState()` - Generate test farm state
- `createTestZombie()` - Generate test zombies
- All utility functions in `/src/lib/test-utils/`

### For Combat Agent

**Required**:

- Add `combatActive` flag to FarmState OR `inCombat` flag to Zombie
- Ensure raid selection only queries `farmState.activeZombies`
- Notify Farm Agent when combat state tracking is ready

**Coordination**:

- Farm Agent will add validation once combat state is available
- No changes needed to Crypt service API

---

## Files Modified

### Implemented

- ✅ `/src/features/farm/services/cryptStorage.ts` - Core service (452 lines)
- ✅ `/src/features/farm/services/__tests__/cryptStorage.test.ts` - Tests (1394 lines, 53/80 passing)

### To Be Created (UI Agent)

- ❌ `/src/features/farm/components/CryptManagementModal.tsx`
- ❌ `/src/features/farm/components/CryptManagementModal.test.tsx`
- ❌ `/src/features/farm/components/ZombieInfoPanel.tsx` (or update if exists)
- ❌ `/src/features/farm/components/FarmHUD.tsx` (or update HUD component)

### To Be Updated (Combat Agent)

- ❌ `/src/features/combat/services/raidSelection.ts` (or equivalent)
- ❌ FarmState type definition (add `combatActive?: boolean`)

---

## Success Criteria (80/80 Tests)

To reach 80/80 tests passing:

1. **UI Agent**: Implement 20 UI tests (Phase 5.4)
   - CryptManagementModal component
   - HUD Crypt icon
   - ZombieInfoPanel "Store in Crypt" button
   - All interactions, filtering, sorting, batch operations

2. **Combat Agent**: Enable 3 combat tests (Phase 5.5 tests 4-6)
   - Add combat state tracking
   - Notify Farm Agent when ready
   - Farm Agent adds validation

3. **Deferred**: 4 tests require future features (Phase 5.5 tests 7-10)
   - Growth system (2 tests)
   - Mutations (1 test)
   - Equipment (1 test)
   - These can be implemented when those systems exist

**Minimum Viable**: 73/80 tests (91%)

- All 53 current tests (logic complete)
- 20 UI tests (UI Agent)
- 3 combat tests may be deferred if combat module not ready
- 4 feature tests deferred until systems implemented

---

## Next Steps

### Immediate Actions

**For UI Agent**:

1. Read LAYOUT-FARM.md lines 516-549 (Crypt UI spec)
2. Create `<CryptManagementModal>` component
3. Implement all 20 Phase 5.4 tests
4. Follow existing Sunflowerland UI patterns for consistency

**For Combat Agent**:

1. Decide on combat state tracking approach (farmState.combatActive vs zombie.inCombat)
2. Implement combat state in combat module
3. Notify Farm Agent when ready
4. Farm Agent will add validation and enable 3 tests

**For Farm Agent** (me):

1. ✅ DONE: Complete farm-scoped edge cases (3 tests)
2. ✅ DONE: Create handoff documentation (this file)
3. Await UI Agent completion
4. Await Combat Agent coordination
5. Add combat validation when combat state ready

### Timeline Estimate

- UI Agent (Phase 5.4): 2-3 days (20 tests, complex modal)
- Combat Agent (Phase 5.5 combat tests): 1 day (simple state + validation)
- Farm Agent (combat validation): <1 hour (after combat state ready)

**Total estimated time to 73/80 tests: 3-4 days**

---

## Contact & Questions

**Farm Agent (farm-module-dev)**:

- Core Crypt logic: Complete ✅
- Integration support: Available for questions

**UI Agent**: Ping when starting Phase 5.4 implementation
**Combat Agent**: Ping when combat state tracking ready

**Reference Documents**:

- DOMAIN-FARM.md: Farm mechanics authority
- LAYOUT-FARM.md: UI/UX specification
- TESTING.md: Testing standards
- ARCHITECTURE.md: System architecture

---

**End of Handoff Document**
**Generated**: 2025-11-14
**Agent**: farm-module-dev (Claude)
**Status**: 53/80 tests passing, 27 pending (20 UI + 3 combat + 4 deferred)

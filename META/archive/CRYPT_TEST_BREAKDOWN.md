---
title: 'Crypt Storage Test Breakdown by Owner'
date: 2025-11-14
---

# Crypt Storage: Test Ownership Matrix

## Summary: 53/80 Tests Passing (66%)

| Phase                     | Total  | Passing | Failing | Owner      | Status           |
| ------------------------- | ------ | ------- | ------- | ---------- | ---------------- |
| 5.1 - Crypt Storage Logic | 15     | 15      | 0       | Farm Agent | ✅ COMPLETE      |
| 5.2 - No Decay in Crypt   | 20     | 20      | 0       | Farm Agent | ✅ COMPLETE      |
| 5.3 - Capacity Management | 15     | 15      | 0       | Farm Agent | ✅ COMPLETE      |
| 5.4 - UI Interactions     | 20     | 0       | 20      | UI Agent   | ⏳ PENDING       |
| 5.5 - Edge Cases          | 10     | 3       | 7       | Mixed      | 🟡 PARTIAL       |
| **TOTAL**                 | **80** | **53**  | **27**  | -          | **66% COMPLETE** |

---

## Phase 5.1: Crypt Storage Logic ✅ (15/15)

**Owner**: Farm Agent
**Status**: ✅ COMPLETE
**File**: `/src/features/farm/services/cryptStorage.ts`

| #   | Test Name                                       | Status  |
| --- | ----------------------------------------------- | ------- |
| 1   | moveZombieToCrypt() stores zombie in Crypt      | ✅ PASS |
| 2   | Zombie in Crypt has zombieInCrypt=true flag     | ✅ PASS |
| 3   | removeZombieFromCrypt() removes from Crypt      | ✅ PASS |
| 4   | getCryptZombies() returns all stored zombies    | ✅ PASS |
| 5   | Zombie stats preserved when stored in Crypt     | ✅ PASS |
| 6   | Cannot store zombie that does not exist         | ✅ PASS |
| 7   | Cannot store zombie already in Crypt            | ✅ PASS |
| 8   | Cannot remove zombie not in Crypt               | ✅ PASS |
| 9   | Storing zombie removes from active farm count   | ✅ PASS |
| 10  | Removing zombie adds to active farm count       | ✅ PASS |
| 11  | Crypt storage emits zombie.stored event         | ✅ PASS |
| 12  | Crypt removal emits zombie.removed event        | ✅ PASS |
| 13  | Multiple zombies can be stored simultaneously   | ✅ PASS |
| 14  | Crypt zombies not counted in active zombie list | ✅ PASS |
| 15  | Crypt zombies not counted in farm capacity      | ✅ PASS |

---

## Phase 5.2: No Decay in Crypt ✅ (20/20)

**Owner**: Farm Agent
**Status**: ✅ COMPLETE
**Integration**: Decay service correctly skips Crypt zombies

| #   | Test Name                                                | Status  |
| --- | -------------------------------------------------------- | ------- |
| 16  | Zombie in Crypt does not lose HP over time               | ✅ PASS |
| 17  | Zombie in Crypt does not lose Attack over time           | ✅ PASS |
| 18  | Zombie in Crypt does not lose Defense over time          | ✅ PASS |
| 19  | Zombie in Crypt does not lose Speed over time            | ✅ PASS |
| 20  | Daily decay does not apply to Crypt zombies              | ✅ PASS |
| 21  | Decay system skips zombies with zombieInCrypt=true       | ✅ PASS |
| 22  | Happiness does not decay in Crypt                        | ✅ PASS |
| 23  | XP does not decay in Crypt                               | ✅ PASS |
| 24  | Zombie stats remain unchanged after 1 day in Crypt       | ✅ PASS |
| 25  | Zombie stats remain unchanged after 7 days in Crypt      | ✅ PASS |
| 26  | Zombie stats remain unchanged after 30 days in Crypt     | ✅ PASS |
| 27  | Offline progress does not apply decay to Crypt zombies   | ✅ PASS |
| 28  | Feeding not required for Crypt zombies                   | ✅ PASS |
| 29  | lastFed timestamp irrelevant for Crypt zombies           | ✅ PASS |
| 30  | Zombie removed from Crypt has same stats as when stored  | ✅ PASS |
| 31  | Multiple zombies in Crypt all avoid decay                | ✅ PASS |
| 32  | Crypt acts as "pause" for zombie progression             | ✅ PASS |
| 33  | Decay resumes when zombie removed from Crypt             | ✅ PASS |
| 34  | Active zombies decay normally while Crypt zombies do not | ✅ PASS |
| 35  | Crypt prevents stat floor decay                          | ✅ PASS |

---

## Phase 5.3: Capacity Management ✅ (15/15)

**Owner**: Farm Agent
**Status**: ✅ COMPLETE
**File**: `/src/features/farm/services/cryptStorage.ts`

| #   | Test Name                                                 | Status  |
| --- | --------------------------------------------------------- | ------- |
| 36  | Crypt has unlimited capacity                              | ✅ PASS |
| 37  | Can store 10 zombies in Crypt                             | ✅ PASS |
| 38  | Can store 50 zombies in Crypt                             | ✅ PASS |
| 39  | Can store 100+ zombies in Crypt                           | ✅ PASS |
| 40  | Active zombie cap (10) not affected by Crypt zombies      | ✅ PASS |
| 41  | Farm with 10 active + 20 Crypt = capacity not exceeded    | ✅ PASS |
| 42  | Moving zombie to Crypt frees active slot                  | ✅ PASS |
| 43  | Can plant new zombie after storing one in Crypt           | ✅ PASS |
| 44  | Removing zombie from Crypt requires active slot available | ✅ PASS |
| 45  | Cannot remove from Crypt if farm at max capacity          | ✅ PASS |
| 46  | Crypt count displayed separately from active count        | ✅ PASS |
| 47  | Total zombie count = active + Crypt                       | ✅ PASS |
| 48  | Farm expansion increases active cap, not Crypt cap        | ✅ PASS |
| 49  | Crypt capacity never decreases                            | ✅ PASS |
| 50  | Crypt zombies do not consume resources                    | ✅ PASS |

---

## Phase 5.4: UI Interactions ⏳ (0/20)

**Owner**: UI Agent
**Status**: ⏳ PENDING
**Components to Create**:

- `/src/features/farm/components/CryptManagementModal.tsx`
- `/src/features/farm/components/CryptIcon.tsx` (HUD)
- `/src/features/farm/components/ZombieInfoPanel.tsx` (update)

**Handoff Doc**: `/Users/victor/work/ZombieFarm/META/TODOs/CRYPT_PHASE5_HANDOFF.md`

### CryptModal Display Tests (5 tests)

| #   | Test Name                                        | Owner    | Status     | Component            |
| --- | ------------------------------------------------ | -------- | ---------- | -------------------- |
| 51  | CryptModal displays all stored zombies           | UI Agent | ❌ PENDING | CryptManagementModal |
| 52  | CryptModal shows zombie name, level, stats       | UI Agent | ❌ PENDING | CryptManagementModal |
| 53  | CryptModal shows how long zombie has been stored | UI Agent | ❌ PENDING | CryptManagementModal |
| 54  | Crypt icon shows number of stored zombies        | UI Agent | ❌ PENDING | CryptIcon (HUD)      |
| 55  | Crypt icon clickable to open CryptModal          | UI Agent | ❌ PENDING | CryptIcon (HUD)      |

### CryptModal Interaction Tests (9 tests)

| #   | Test Name                                            | Owner    | Status     | Component            |
| --- | ---------------------------------------------------- | -------- | ---------- | -------------------- |
| 56  | "Store in Crypt" button appears on active zombie     | UI Agent | ❌ PENDING | ZombieInfoPanel      |
| 57  | "Remove from Crypt" button appears in CryptModal     | UI Agent | ❌ PENDING | CryptManagementModal |
| 58  | Click "Store in Crypt" moves zombie to Crypt         | UI Agent | ❌ PENDING | ZombieInfoPanel      |
| 59  | Click "Remove from Crypt" returns zombie to farm     | UI Agent | ❌ PENDING | CryptManagementModal |
| 60  | CryptModal updates count when zombie stored          | UI Agent | ❌ PENDING | CryptManagementModal |
| 61  | CryptModal updates count when zombie removed         | UI Agent | ❌ PENDING | CryptManagementModal |
| 62  | Tooltip shows "No decay in Crypt" message            | UI Agent | ❌ PENDING | CryptIcon (HUD)      |
| 63  | "Store in Crypt" disabled if zombie already in Crypt | UI Agent | ❌ PENDING | ZombieInfoPanel      |
| 64  | "Remove from Crypt" disabled if farm at capacity     | UI Agent | ❌ PENDING | CryptManagementModal |

### CryptModal Feature Tests (6 tests)

| #   | Test Name                                              | Owner    | Status     | Feature                     |
| --- | ------------------------------------------------------ | -------- | ---------- | --------------------------- |
| 65  | CryptModal sortable by name, level, stats, date stored | UI Agent | ❌ PENDING | Sorting dropdown            |
| 66  | CryptModal filterable by zombie type                   | UI Agent | ❌ PENDING | Filter dropdown             |
| 67  | CryptModal search by zombie name                       | UI Agent | ❌ PENDING | Search input                |
| 68  | Batch store multiple zombies at once                   | UI Agent | ❌ PENDING | Multi-select + batch button |
| 69  | Batch remove multiple zombies at once                  | UI Agent | ❌ PENDING | Multi-select + batch deploy |
| 70  | CryptModal shows storage date for each zombie          | UI Agent | ❌ PENDING | Date display                |

**UI Agent Actions**:

1. Read LAYOUT-FARM.md lines 516-549 for UI spec
2. Read CRYPT_PHASE5_HANDOFF.md for integration guide
3. Use service functions from `cryptStorage.ts`
4. Follow React Testing Library patterns
5. Estimated time: 2-3 days

---

## Phase 5.5: Edge Cases 🟡 (3/10)

**Owner**: Mixed (Farm Agent, Combat Agent, Deferred)
**Status**: 🟡 PARTIAL (3 complete, 7 pending)

### Combat Integration Tests ⏳ (0/3) - Combat Agent

| #   | Test Name                                            | Owner        | Status     | Blocker                  |
| --- | ---------------------------------------------------- | ------------ | ---------- | ------------------------ |
| 71  | Cannot store zombie during combat                    | Combat Agent | ❌ PENDING | Need `combatActive` flag |
| 72  | Cannot remove zombie to deploy in combat if in Crypt | Combat Agent | ❌ PENDING | Need `combatActive` flag |
| 73  | Zombie in Crypt not available for raid selection     | Combat Agent | ❌ PENDING | Combat UI integration    |

**Combat Agent Actions**:

1. Add `combatActive: boolean` to FarmState
2. Set flag when combat starts/ends
3. Notify Farm Agent when ready
4. Farm Agent will add validation to `moveZombieToCrypt()` and `removeZombieFromCrypt()`
5. Estimated time: 1 day

### Growth System Tests 🚫 (0/2) - Deferred

| #   | Test Name                                 | Owner  | Status      | Blocker                       |
| --- | ----------------------------------------- | ------ | ----------- | ----------------------------- |
| 74  | Storing zombie mid-growth stops growth    | Future | 🚫 DEFERRED | Growth system not implemented |
| 75  | Removing zombie mid-growth resumes growth | Future | 🚫 DEFERRED | Growth system not implemented |

**Future Actions**: When growth system implemented, verify Crypt zombies don't process growth timers.

### Farm Logic Tests ✅ (3/3) - Farm Agent COMPLETE

| #   | Test Name                                            | Owner      | Status  |
| --- | ---------------------------------------------------- | ---------- | ------- |
| 76  | Zombie happiness preserved in Crypt                  | Farm Agent | ✅ PASS |
| 77  | Storing last active zombie allows farm to be "empty" | Farm Agent | ✅ PASS |
| 78  | Crypt state persists across save/load                | Farm Agent | ✅ PASS |

### Feature System Tests 🚫 (0/2) - Deferred

| #   | Test Name                           | Owner  | Status      | Blocker                         |
| --- | ----------------------------------- | ------ | ----------- | ------------------------------- |
| 79  | Zombie mutations preserved in Crypt | Future | 🚫 DEFERRED | Mutation system not implemented |
| 80  | Zombie equipment preserved in Crypt | Future | 🚫 DEFERRED | Equipment system not used yet   |

**Future Actions**: When systems implemented, verify preservation (likely auto-pass since entire Zombie object preserved).

---

## Roadmap to 80/80 Tests

### Step 1: UI Agent (20 tests) → 73/80 (91%)

**Timeline**: 2-3 days
**Owner**: UI Agent
**Dependencies**: None (farm logic complete)
**Deliverable**: All Phase 5.4 tests passing

### Step 2: Combat Agent (3 tests) → 76/80 (95%)

**Timeline**: 1 day
**Owner**: Combat Agent + Farm Agent coordination
**Dependencies**: Combat state tracking
**Deliverable**: Tests 71-73 passing

### Step 3: Future Systems (4 tests) → 80/80 (100%)

**Timeline**: When features implemented
**Owner**: Farm Agent (when systems ready)
**Dependencies**: Growth, Mutation, Equipment systems
**Deliverable**: Tests 74-75, 79-80 passing

**Realistic Near-Term Goal**: 73/80 (91%) after UI Agent completes work

---

## Quick Reference

### Service Functions (All Implemented)

```typescript
// Located: /src/features/farm/services/cryptStorage.ts

// Queries
getCryptZombies(farmState): Zombie[]
getActiveZombieCount(farmState): number
getCryptZombieCount(farmState): number
getTotalZombieCount(farmState): number
getActiveCapacity(farmState): number
getRemainingCapacity(farmState): number
isAtCapacity(farmState): boolean
canDeployFromCrypt(farmState): boolean
getCryptStats(farmState): CryptStats

// Operations
moveZombieToCrypt(zombieId, farmState): Result<...>
removeZombieFromCrypt(zombieId, farmState): Result<...>

// Batch
batchMoveZombiesToCrypt(zombieIds[], farmState): Result<...>
batchRemoveZombiesFromCrypt(zombieIds[], farmState): Result<...>

// Utilities
isZombieInCrypt(zombieId, farmState): boolean
isZombieActive(zombieId, farmState): boolean
findZombie(zombieId, farmState): Zombie | null
```

### Test File

`/src/features/farm/services/__tests__/cryptStorage.test.ts` (1394 lines, 80 tests)

### Documentation

- **Handoff**: `/Users/victor/work/ZombieFarm/META/TODOs/CRYPT_PHASE5_HANDOFF.md`
- **Summary**: `/Users/victor/work/ZombieFarm/FARM_PHASE5_SUMMARY.md`
- **Breakdown**: `/Users/victor/work/ZombieFarm/META/TODOs/CRYPT_TEST_BREAKDOWN.md` (this file)

---

**Last Updated**: 2025-11-14
**Status**: 53/80 tests passing (66%)
**Next Owner**: UI Agent (20 tests pending)

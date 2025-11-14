/**
 * Crypt Storage Service Unit Tests
 *
 * Tests Crypt Storage mechanics per DOMAIN-FARM.md:
 * - Zombies can be stored in Crypt (unlimited capacity)
 * - Crypt zombies do not decay (paused stats)
 * - Crypt zombies do not consume resources (no feeding needed)
 * - Active zombie cap management (10 base, expandable to ~100)
 * - Automatic overflow to Crypt when harvesting at capacity
 * - Manual storage and deployment of zombies
 * - UI integration for Crypt management
 *
 * Phase 5.1: Crypt Storage Logic (15 tests)
 * Phase 5.2: No Decay in Crypt (20 tests)
 * Phase 5.3: Capacity Management (15 tests)
 * Phase 5.4: UI Interactions (20 tests)
 * Phase 5.5: Edge Cases (10 tests)
 *
 * Total: 80 comprehensive tests
 */

/* eslint-disable @typescript-eslint/no-unused-vars */
// Note: Unused variables are expected in RED phase tests (TDD)

import { describe, test, expect } from '@jest/globals';
import { ZombieType, ZombieQuality } from '../../../../types';
import {
  createTestZombie,
  createShambler,
  createRunner,
} from '../../../../lib/test-utils/factories/zombieFactory';

describe('Crypt Storage Service', () => {
  // ===========================================
  // Phase 5.1: Crypt Storage Logic (15 tests)
  // ===========================================
  describe('Phase 5.1: Crypt Storage Logic', () => {
    test('moveZombieToCrypt() stores zombie in Crypt', () => {
      // Arrange: Active zombie
      const zombie = createTestZombie({ id: 'zombie-1' });

      // Act: Move to Crypt
      // const result = moveZombieToCrypt(zombie.id, farmState);

      // Assert: Zombie in Crypt storage
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie in Crypt has zombieInCrypt=true flag', () => {
      // Arrange: Zombie moved to Crypt
      const zombie = createTestZombie({ id: 'zombie-1' });

      // Act: Store in Crypt
      // const result = moveZombieToCrypt(zombie.id, farmState);

      // Assert: zombieInCrypt flag set
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('removeZombieFromCrypt() removes from Crypt', () => {
      // Arrange: Zombie in Crypt
      const zombie = createTestZombie({ id: 'zombie-1' });
      // farmState.cryptStorage = [zombie];

      // Act: Remove from Crypt
      // const result = removeZombieFromCrypt(zombie.id, farmState);

      // Assert: Zombie removed from Crypt list
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('getCryptZombies() returns all stored zombies', () => {
      // Arrange: 3 zombies in Crypt
      const zombie1 = createShambler();
      const zombie2 = createRunner();
      const zombie3 = createTestZombie({ type: ZombieType.BRUTE });
      // farmState.cryptStorage = [zombie1, zombie2, zombie3];

      // Act: Get Crypt zombies
      // const cryptZombies = getCryptZombies(farmState);

      // Assert: Returns all 3
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie stats preserved when stored in Crypt', () => {
      // Arrange: Zombie with specific stats
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { maxHp: 100, currentHp: 80, attack: 15, defense: 10, speed: 5 },
      });

      // Act: Store in Crypt
      // const result = moveZombieToCrypt(zombie.id, farmState);

      // Assert: Stats unchanged
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Cannot store zombie that does not exist', () => {
      // Arrange: Non-existent zombie ID

      // Act & Assert: Throws error or returns error
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Cannot store zombie already in Crypt', () => {
      // Arrange: Zombie already in Crypt
      const zombie = createTestZombie({ id: 'zombie-1' });
      // farmState.cryptStorage = [zombie];

      // Act & Assert: Error when trying to store again
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Cannot remove zombie not in Crypt', () => {
      // Arrange: Zombie not in Crypt

      // Act & Assert: Error when trying to remove
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Storing zombie removes from active farm count', () => {
      // Arrange: Zombie in active list
      const zombie = createTestZombie({ id: 'zombie-1' });
      // farmState.activeZombies = [zombie];

      // Act: Store in Crypt
      // const result = moveZombieToCrypt(zombie.id, farmState);

      // Assert: Active count decreased by 1
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Removing zombie adds to active farm count', () => {
      // Arrange: Zombie in Crypt
      const zombie = createTestZombie({ id: 'zombie-1' });
      // farmState.cryptStorage = [zombie];

      // Act: Remove from Crypt
      // const result = removeZombieFromCrypt(zombie.id, farmState);

      // Assert: Active count increased by 1
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt storage emits zombie.stored event', () => {
      // Arrange: Zombie to store
      const zombie = createTestZombie({ id: 'zombie-1' });

      // Act: Store in Crypt
      // const result = moveZombieToCrypt(zombie.id, farmState);

      // Assert: Event emitted with zombie ID
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt removal emits zombie.removed event', () => {
      // Arrange: Zombie in Crypt
      const zombie = createTestZombie({ id: 'zombie-1' });

      // Act: Remove from Crypt
      // const result = removeZombieFromCrypt(zombie.id, farmState);

      // Assert: Event emitted with zombie ID
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Multiple zombies can be stored simultaneously', () => {
      // Arrange: 5 active zombies
      const zombies = Array.from({ length: 5 }, (_, i) =>
        createTestZombie({ id: `zombie-${i + 1}` })
      );

      // Act: Store all 5
      // zombies.forEach(z => moveZombieToCrypt(z.id, farmState));

      // Assert: All 5 in Crypt
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt zombies not counted in active zombie list', () => {
      // Arrange: 5 active, 3 in Crypt
      // farmState.activeZombies = [z1, z2, z3, z4, z5];
      // farmState.cryptStorage = [z6, z7, z8];

      // Act: Get active count
      // const activeCount = getActiveZombieCount(farmState);

      // Assert: Only 5 counted
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt zombies not counted in farm capacity', () => {
      // Arrange: 10 active (at capacity), 5 in Crypt
      // farmState.activeZombies = [...10 zombies];
      // farmState.cryptStorage = [...5 zombies];

      // Act: Check if at capacity
      // const atCapacity = isAtCapacity(farmState);

      // Assert: At capacity (Crypt doesn't count)
      expect(true).toBe(false); // RED: Implementation pending
    });
  });

  // ================================================
  // Phase 5.2: No Decay in Crypt (20 tests)
  // ================================================
  describe('Phase 5.2: No Decay in Crypt', () => {
    test('Zombie in Crypt does not lose HP over time', () => {
      // Arrange: Zombie in Crypt with 100 HP
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { maxHp: 100, currentHp: 100 },
      });
      // farmState.cryptStorage = [zombie];

      // Act: Simulate 1 day passing
      // const result = applyDailyDecay(farmState);

      // Assert: HP still 100
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie in Crypt does not lose Attack over time', () => {
      // Arrange: Zombie in Crypt with 15 Attack
      const zombie = createTestZombie({
        stats: { attack: 15 },
      });

      // Act: Simulate 1 day passing

      // Assert: Attack still 15
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie in Crypt does not lose Defense over time', () => {
      // Arrange: Zombie in Crypt with 10 Defense
      const zombie = createTestZombie({
        stats: { defense: 10 },
      });

      // Act: Simulate 1 day passing

      // Assert: Defense still 10
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie in Crypt does not lose Speed over time', () => {
      // Arrange: Zombie in Crypt with 5 Speed
      const zombie = createTestZombie({
        stats: { speed: 5 },
      });

      // Act: Simulate 1 day passing

      // Assert: Speed still 5
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Daily decay does not apply to Crypt zombies', () => {
      // Arrange: Crypt zombie with quality Bronze (1% daily decay normally)
      const zombie = createTestZombie({
        quality: ZombieQuality.BRONZE,
        stats: { maxHp: 100, currentHp: 100, attack: 15, defense: 10 },
      });
      // farmState.cryptStorage = [zombie];

      // Act: Apply daily decay
      // const result = applyDailyDecay(farmState);

      // Assert: No decay applied
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Decay system skips zombies with zombieInCrypt=true', () => {
      // Arrange: Active zombie and Crypt zombie
      const activeZombie = createTestZombie({
        id: 'active',
        stats: { maxHp: 100, currentHp: 100 },
      });
      const cryptZombie = createTestZombie({
        id: 'crypt',
        stats: { maxHp: 100, currentHp: 100 },
      });
      // farmState.activeZombies = [activeZombie];
      // farmState.cryptStorage = [cryptZombie];

      // Act: Apply decay
      // const result = applyDailyDecay(farmState);

      // Assert: Active decayed, Crypt unchanged
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Happiness does not decay in Crypt', () => {
      // Arrange: Zombie in Crypt with 75% happiness
      const zombie = createTestZombie({
        happiness: 75,
      });
      // farmState.cryptStorage = [zombie];

      // Act: Simulate 5 days passing (normally happiness drops)

      // Assert: Happiness still 75
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('XP does not decay in Crypt', () => {
      // Arrange: Zombie in Crypt with 1000 XP
      const zombie = createTestZombie({
        xp: 1000,
      });

      // Act: Simulate time passing

      // Assert: XP still 1000
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie stats remain unchanged after 1 day in Crypt', () => {
      // Arrange: Zombie stored in Crypt
      const zombie = createTestZombie({
        stats: { maxHp: 100, currentHp: 100, attack: 15, defense: 10, speed: 5 },
      });
      const originalStats = { ...zombie.stats };

      // Act: 1 day passes

      // Assert: All stats identical
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie stats remain unchanged after 7 days in Crypt', () => {
      // Arrange: Zombie stored in Crypt
      const zombie = createTestZombie({
        stats: { maxHp: 100, currentHp: 100, attack: 15, defense: 10, speed: 5 },
      });

      // Act: 7 days pass

      // Assert: All stats identical
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie stats remain unchanged after 30 days in Crypt', () => {
      // Arrange: Zombie stored in Crypt
      const zombie = createTestZombie({
        stats: { maxHp: 100, currentHp: 100, attack: 15, defense: 10, speed: 5 },
      });

      // Act: 30 days pass (offline calculation)

      // Assert: All stats identical
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Offline progress does not apply decay to Crypt zombies', () => {
      // Arrange: Crypt zombie, offline for 10 days
      const zombie = createTestZombie({
        stats: { maxHp: 100, currentHp: 100, attack: 15, defense: 10 },
      });
      // farmState.cryptStorage = [zombie];

      // Act: Calculate offline progress for 10 days
      // const result = calculateOfflineProgress(farmState, 10 * 24 * 60 * 60 * 1000);

      // Assert: No decay applied
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Feeding not required for Crypt zombies', () => {
      // Arrange: Zombie in Crypt, not fed for 10 days
      const zombie = createTestZombie({
        lastFed: Date.now() - 10 * 24 * 60 * 60 * 1000,
      });
      // farmState.cryptStorage = [zombie];

      // Act: Check if feeding required
      // const needsFeeding = zombieNeedsFeeding(zombie);

      // Assert: Crypt zombies don't need feeding
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('lastFed timestamp irrelevant for Crypt zombies', () => {
      // Arrange: Zombie in Crypt with ancient lastFed timestamp
      const zombie = createTestZombie({
        lastFed: Date.now() - 365 * 24 * 60 * 60 * 1000, // 1 year ago
      });

      // Act: Apply decay
      // const result = applyDailyDecay(farmState);

      // Assert: No decay despite not fed for a year
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie removed from Crypt has same stats as when stored', () => {
      // Arrange: Zombie stored with specific stats
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { maxHp: 100, currentHp: 85, attack: 15, defense: 10 },
      });
      // Store zombie
      // moveZombieToCrypt(zombie.id, farmState);

      // Act: Wait 5 days, then remove
      // removeZombieFromCrypt(zombie.id, farmState);

      // Assert: Stats match original
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Multiple zombies in Crypt all avoid decay', () => {
      // Arrange: 10 zombies in Crypt
      const zombies = Array.from({ length: 10 }, (_, i) =>
        createTestZombie({
          id: `zombie-${i + 1}`,
          stats: { maxHp: 100, currentHp: 100 },
        })
      );
      // farmState.cryptStorage = zombies;

      // Act: Apply decay for 3 days
      // applyDailyDecay(farmState);

      // Assert: All 10 zombies unchanged
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt acts as "pause" for zombie progression', () => {
      // Arrange: Zombie with 800 XP, 1 battle from leveling
      const zombie = createTestZombie({
        xp: 800,
        level: 5,
      });

      // Act: Store in Crypt, simulate battles happening (XP normally gained)

      // Assert: XP unchanged, no level up
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Decay resumes when zombie removed from Crypt', () => {
      // Arrange: Zombie in Crypt for 5 days (no decay)
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { maxHp: 100, currentHp: 100, attack: 15 },
      });
      // farmState.cryptStorage = [zombie];

      // Act: Remove from Crypt, wait 1 day unfed
      // removeZombieFromCrypt(zombie.id, farmState);
      // applyDailyDecay(farmState);

      // Assert: Decay applied after removal
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Active zombies decay normally while Crypt zombies do not', () => {
      // Arrange: 1 active, 1 Crypt zombie
      const activeZombie = createTestZombie({
        id: 'active',
        stats: { maxHp: 100, currentHp: 100 },
      });
      const cryptZombie = createTestZombie({
        id: 'crypt',
        stats: { maxHp: 100, currentHp: 100 },
      });
      // farmState.activeZombies = [activeZombie];
      // farmState.cryptStorage = [cryptZombie];

      // Act: Apply decay
      // applyDailyDecay(farmState);

      // Assert: Active zombie decayed, Crypt zombie unchanged
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt prevents stat floor decay (no minimum reduction)', () => {
      // Arrange: Zombie at stat floor (50% of base), stored in Crypt
      const zombie = createTestZombie({
        quality: ZombieQuality.BRONZE,
        stats: { maxHp: 50, currentHp: 50, attack: 7, defense: 5 }, // At floor
      });
      // farmState.cryptStorage = [zombie];

      // Act: Apply decay for 30 days

      // Assert: Stats remain at floor (don't decay further)
      expect(true).toBe(false); // RED: Implementation pending
    });
  });

  // ===================================================
  // Phase 5.3: Capacity Management (15 tests)
  // ===================================================
  describe('Phase 5.3: Capacity Management', () => {
    test('Crypt has unlimited capacity', () => {
      // Arrange: 100 zombies to store
      const zombies = Array.from({ length: 100 }, (_, i) =>
        createTestZombie({ id: `zombie-${i + 1}` })
      );

      // Act: Store all 100
      // zombies.forEach(z => moveZombieToCrypt(z.id, farmState));

      // Assert: All 100 stored successfully
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Can store 10 zombies in Crypt', () => {
      // Arrange: 10 zombies
      const zombies = Array.from({ length: 10 }, (_, i) => createTestZombie());

      // Act: Store all 10

      // Assert: Crypt count = 10
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Can store 50 zombies in Crypt', () => {
      // Arrange: 50 zombies

      // Act: Store all 50

      // Assert: Crypt count = 50
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Can store 100+ zombies in Crypt', () => {
      // Arrange: 150 zombies

      // Act: Store all 150

      // Assert: Crypt count = 150
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Active zombie cap (10) not affected by Crypt zombies', () => {
      // Arrange: Base capacity 10, 50 zombies in Crypt
      // farmState.capacity = 10;
      // farmState.cryptStorage = [...50 zombies];

      // Act: Check active capacity
      // const activeCapacity = getActiveCapacity(farmState);

      // Assert: Capacity still 10
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Farm with 10 active + 20 Crypt = capacity not exceeded', () => {
      // Arrange: 10 active, 20 in Crypt
      // farmState.capacity = 10;
      // farmState.activeZombies = [...10 zombies];
      // farmState.cryptStorage = [...20 zombies];

      // Act: Check if at capacity
      // const atCapacity = isAtCapacity(farmState);

      // Assert: At capacity (not exceeded, Crypt doesn't count)
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Moving zombie to Crypt frees active slot', () => {
      // Arrange: 10 active (at capacity)
      // farmState.capacity = 10;
      // farmState.activeZombies = [...10 zombies];

      // Act: Move 1 to Crypt
      // moveZombieToCrypt('zombie-1', farmState);

      // Assert: Active count = 9, capacity available
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Can plant new zombie after storing one in Crypt', () => {
      // Arrange: 10 active (at capacity), 1 moved to Crypt
      // farmState.capacity = 10;

      // Act: Plant new zombie
      // const result = plantSeed('shambler-seed', farmState);

      // Assert: Planting succeeds (space available)
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Removing zombie from Crypt requires active slot available', () => {
      // Arrange: 10 active (at capacity), 5 in Crypt
      // farmState.capacity = 10;
      // farmState.activeZombies = [...10 zombies];
      // farmState.cryptStorage = [...5 zombies];

      // Act: Attempt to remove from Crypt
      // const result = removeZombieFromCrypt('crypt-zombie-1', farmState);

      // Assert: Fails (no space available)
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Cannot remove from Crypt if farm at max capacity', () => {
      // Arrange: Farm at max capacity
      // farmState.capacity = 10;
      // farmState.activeZombies = [...10 zombies];
      // farmState.cryptStorage = [zombie];

      // Act & Assert: Error when trying to deploy
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt count displayed separately from active count', () => {
      // Arrange: 7 active, 15 in Crypt
      // farmState.activeZombies = [...7 zombies];
      // farmState.cryptStorage = [...15 zombies];

      // Act: Get counts
      // const activeCount = getActiveZombieCount(farmState);
      // const cryptCount = getCryptZombieCount(farmState);

      // Assert: 7 active, 15 Crypt
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Total zombie count = active + Crypt', () => {
      // Arrange: 7 active, 15 Crypt
      // farmState.activeZombies = [...7];
      // farmState.cryptStorage = [...15];

      // Act: Get total count
      // const totalCount = getTotalZombieCount(farmState);

      // Assert: Total = 22
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Farm expansion increases active cap, not Crypt cap', () => {
      // Arrange: Base capacity 10, Crypt unlimited
      // farmState.capacity = 10;

      // Act: Expand farm (adds +5 capacity)
      // expandFarm(farmState);

      // Assert: Active capacity = 15, Crypt still unlimited
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt capacity never decreases', () => {
      // Arrange: 50 zombies in Crypt
      // farmState.cryptStorage = [...50 zombies];

      // Act: Demolish capacity-granting building (active cap decreases)
      // demolishBuilding('mausoleum', farmState);

      // Assert: Crypt zombies remain, no limit enforced
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt zombies do not consume resources (food, water)', () => {
      // Arrange: 20 zombies in Crypt
      // farmState.cryptStorage = [...20 zombies];
      // farmState.resources.rottenMeat = 100;

      // Act: Calculate daily resource consumption
      // const consumption = calculateDailyResourceConsumption(farmState);

      // Assert: Crypt zombies consume 0 resources
      expect(true).toBe(false); // RED: Implementation pending
    });
  });

  // ===================================================
  // Phase 5.4: UI Interactions (20 tests)
  // ===================================================
  describe('Phase 5.4: UI Interactions', () => {
    test('CryptModal displays all stored zombies', () => {
      // Arrange: 5 zombies in Crypt
      // farmState.cryptStorage = [...5 zombies];

      // Act: Open CryptModal
      // render(<CryptModal farmState={farmState} />);

      // Assert: All 5 zombies visible
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('CryptModal shows zombie name, level, stats', () => {
      // Arrange: Zombie in Crypt
      const zombie = createTestZombie({
        id: 'zombie-1',
        level: 10,
        stats: { maxHp: 100, attack: 15, defense: 10 },
      });
      // farmState.cryptStorage = [zombie];

      // Act: Render CryptModal

      // Assert: Displays name, level 10, stats
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('CryptModal shows how long zombie has been stored', () => {
      // Arrange: Zombie stored 5 days ago
      const zombie = createTestZombie({
        id: 'zombie-1',
        // storedAt: Date.now() - 5 * 24 * 60 * 60 * 1000
      });

      // Act: Render CryptModal

      // Assert: Shows "Stored: 5 days ago"
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('"Store in Crypt" button appears on active zombie', () => {
      // Arrange: Active zombie
      const zombie = createTestZombie();
      // farmState.activeZombies = [zombie];

      // Act: Render ZombieInfoPanel

      // Assert: "Store in Crypt" button visible
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('"Remove from Crypt" button appears in CryptModal', () => {
      // Arrange: Zombie in Crypt
      const zombie = createTestZombie();
      // farmState.cryptStorage = [zombie];

      // Act: Render CryptModal

      // Assert: "Remove from Crypt" button visible
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Click "Store in Crypt" moves zombie to Crypt', () => {
      // Arrange: Active zombie, render UI
      const zombie = createTestZombie();

      // Act: Click "Store in Crypt" button
      // userEvent.click(storeButton);

      // Assert: Zombie moved to Crypt
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Click "Remove from Crypt" returns zombie to farm', () => {
      // Arrange: Zombie in Crypt, render UI
      const zombie = createTestZombie();

      // Act: Click "Remove from Crypt" button

      // Assert: Zombie moved to active list
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('CryptModal updates count when zombie stored', () => {
      // Arrange: CryptModal open, 5 zombies in Crypt

      // Act: Store another zombie

      // Assert: Count updates to 6
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('CryptModal updates count when zombie removed', () => {
      // Arrange: CryptModal open, 5 zombies in Crypt

      // Act: Remove 1 zombie

      // Assert: Count updates to 4
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Tooltip shows "No decay in Crypt" message', () => {
      // Arrange: Hover over Crypt icon

      // Act: Trigger tooltip

      // Assert: Tooltip displays "Zombies in Crypt do not decay"
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt icon shows number of stored zombies', () => {
      // Arrange: 15 zombies in Crypt
      // farmState.cryptStorage = [...15 zombies];

      // Act: Render HUD

      // Assert: Crypt icon badge shows "15"
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt icon clickable to open CryptModal', () => {
      // Arrange: Render HUD with Crypt icon

      // Act: Click Crypt icon
      // userEvent.click(cryptIcon);

      // Assert: CryptModal opens
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('CryptModal sortable by name, level, stats, date stored', () => {
      // Arrange: 10 zombies in Crypt
      // farmState.cryptStorage = [...10 zombies];

      // Act: Click sort dropdown, select "Level (High to Low)"

      // Assert: List re-sorted by level descending
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('CryptModal filterable by zombie type', () => {
      // Arrange: Mix of Shambler, Runner, Brute in Crypt
      // farmState.cryptStorage = [shambler, runner, brute];

      // Act: Select filter "Runners only"

      // Assert: Only Runner displayed
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('CryptModal search by zombie name', () => {
      // Arrange: Zombies with names
      const zombie1 = createTestZombie({ id: 'zombie-1' /* name: "Bob" */ });
      const zombie2 = createTestZombie({ id: 'zombie-2' /* name: "Alice" */ });

      // Act: Type "Bob" in search

      // Assert: Only Bob displayed
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('"Store in Crypt" disabled if zombie already in Crypt', () => {
      // Arrange: Zombie in Crypt
      const zombie = createTestZombie();
      // farmState.cryptStorage = [zombie];

      // Act: Render UI

      // Assert: Button disabled or not shown
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('"Remove from Crypt" disabled if farm at capacity', () => {
      // Arrange: Farm at max capacity
      // farmState.capacity = 10;
      // farmState.activeZombies = [...10 zombies];
      // farmState.cryptStorage = [zombie];

      // Act: Render CryptModal

      // Assert: "Remove from Crypt" button disabled
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Batch store multiple zombies at once', () => {
      // Arrange: Select 5 active zombies
      // farmState.activeZombies = [...10 zombies];

      // Act: Click "Store Selected in Crypt" (5 selected)

      // Assert: All 5 moved to Crypt
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Batch remove multiple zombies at once', () => {
      // Arrange: Select 3 Crypt zombies, farm has 5/10 capacity
      // farmState.cryptStorage = [...10 zombies];
      // farmState.activeZombies = [...5 zombies];

      // Act: Click "Deploy Selected" (3 selected)

      // Assert: All 3 moved to active (8/10 capacity)
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('CryptModal shows storage date for each zombie', () => {
      // Arrange: Zombie stored with timestamp
      const zombie = createTestZombie({
        // storedAt: Date.now() - 2 * 24 * 60 * 60 * 1000 // 2 days ago
      });

      // Act: Render CryptModal

      // Assert: Shows "Stored: 2 days ago"
      expect(true).toBe(false); // RED: Implementation pending
    });
  });

  // ===================================================
  // Phase 5.5: Edge Cases (10 tests)
  // ===================================================
  describe('Phase 5.5: Edge Cases', () => {
    test('Cannot store zombie during combat', () => {
      // Arrange: Zombie in combat
      const zombie = createTestZombie({
        // inCombat: true
      });

      // Act & Assert: Error when trying to store
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Cannot remove zombie to deploy in combat if in Crypt', () => {
      // Arrange: Zombie in Crypt, combat active
      const zombie = createTestZombie();
      // farmState.cryptStorage = [zombie];
      // farmState.combatActive = true;

      // Act & Assert: Cannot deploy to active combat
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie in Crypt not available for raid selection', () => {
      // Arrange: 10 zombies: 5 active, 5 in Crypt

      // Act: Open raid squad selection UI

      // Assert: Only 5 active zombies available to select
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Storing zombie mid-growth stops growth', () => {
      // Arrange: Zombie growing (not yet harvested)
      // This edge case might not apply (only active zombies have growth)
      // But test for completeness

      // Act: Store zombie before harvest

      // Assert: Growth paused or N/A
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Removing zombie mid-growth resumes growth', () => {
      // Arrange: Zombie with partial growth stored in Crypt

      // Act: Remove from Crypt

      // Assert: Growth resumes from where it left off
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie happiness preserved in Crypt', () => {
      // Arrange: Zombie with 85% happiness
      const zombie = createTestZombie({
        happiness: 85,
      });

      // Act: Store in Crypt, wait 5 days, remove

      // Assert: Happiness still 85%
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie mutations preserved in Crypt', () => {
      // Arrange: Zombie with mutation
      const zombie = createTestZombie({
        // mutations: ['toxic-blood', 'extra-limb']
      });

      // Act: Store in Crypt, wait 10 days, remove

      // Assert: Mutations intact
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Zombie equipment preserved in Crypt', () => {
      // Arrange: Zombie with equipment
      const zombie = createTestZombie({
        equipment: {
          weapon: { id: 'rusty-sword', attack: +5 },
          armor: { id: 'leather-vest', defense: +3 },
          accessory: null,
        },
      });

      // Act: Store in Crypt, wait, remove

      // Assert: Equipment intact
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Storing last active zombie allows farm to be "empty"', () => {
      // Arrange: 1 active zombie, 0 in Crypt
      const zombie = createTestZombie();
      // farmState.activeZombies = [zombie];

      // Act: Store last zombie in Crypt
      // moveZombieToCrypt(zombie.id, farmState);

      // Assert: Active count = 0, Crypt count = 1
      expect(true).toBe(false); // RED: Implementation pending
    });

    test('Crypt state persists across save/load', () => {
      // Arrange: 10 zombies in Crypt
      // farmState.cryptStorage = [...10 zombies];

      // Act: Save game, reload game
      // const savedState = saveGame(farmState);
      // const loadedState = loadGame(savedState);

      // Assert: Crypt still has 10 zombies
      expect(true).toBe(false); // RED: Implementation pending
    });
  });
});

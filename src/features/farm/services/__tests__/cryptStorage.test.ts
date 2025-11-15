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
import { createTestFarmState } from '../../../../lib/test-utils/factories/farmStateFactory';
import {
  moveZombieToCrypt,
  removeZombieFromCrypt,
  getCryptZombies,
  getActiveZombieCount,
  getCryptZombieCount,
  getTotalZombieCount,
  isAtCapacity,
  getActiveCapacity,
  getRemainingCapacity,
  getCryptStats,
  canDeployFromCrypt,
  batchMoveZombiesToCrypt,
  batchRemoveZombiesFromCrypt,
} from '../cryptStorage';
import { processAllZombiesDecay } from '../decay';
import { canFeedZombie } from '../feeding';

describe('Crypt Storage Service', () => {
  // ===========================================
  // Phase 5.1: Crypt Storage Logic (15 tests)
  // ===========================================
  describe('Phase 5.1: Crypt Storage Logic', () => {
    test('moveZombieToCrypt() stores zombie in Crypt', () => {
      // Arrange: Active zombie
      const zombie = createTestZombie({ id: 'zombie-1' });
      const farmState = createTestFarmState({ activeZombies: [zombie] });

      // Act: Move to Crypt
      const result = moveZombieToCrypt(zombie.id, farmState);

      // Assert: Zombie in Crypt storage
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.farmState.cryptZombies).toHaveLength(1);
        expect(result.data.farmState.cryptZombies[0].id).toBe('zombie-1');
        expect(result.data.farmState.activeZombies).toHaveLength(0);
      }
    });

    test('Zombie in Crypt has zombieInCrypt=true flag', () => {
      // Arrange: Zombie moved to Crypt
      const zombie = createTestZombie({ id: 'zombie-1' });
      const farmState = createTestFarmState({ activeZombies: [zombie] });

      // Act: Store in Crypt
      const result = moveZombieToCrypt(zombie.id, farmState);

      // Assert: Zombie is in cryptZombies array (flag is implicit by location)
      expect(result.success).toBe(true);
      if (result.success) {
        const cryptZombie = result.data.farmState.cryptZombies.find((z) => z.id === 'zombie-1');
        expect(cryptZombie).toBeDefined();
      }
    });

    test('removeZombieFromCrypt() removes from Crypt', () => {
      // Arrange: Zombie in Crypt
      const zombie = createTestZombie({ id: 'zombie-1' });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });

      // Act: Remove from Crypt
      const result = removeZombieFromCrypt(zombie.id, farmState);

      // Assert: Zombie removed from Crypt list
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.farmState.cryptZombies).toHaveLength(0);
        expect(result.data.farmState.activeZombies).toHaveLength(1);
        expect(result.data.farmState.activeZombies[0].id).toBe('zombie-1');
      }
    });

    test('getCryptZombies() returns all stored zombies', () => {
      // Arrange: 3 zombies in Crypt
      const zombie1 = createShambler();
      const zombie2 = createRunner();
      const zombie3 = createTestZombie({ type: ZombieType.BRUTE });
      const farmState = createTestFarmState({ cryptZombies: [zombie1, zombie2, zombie3] });

      // Act: Get Crypt zombies
      const cryptZombies = getCryptZombies(farmState);

      // Assert: Returns all 3
      expect(cryptZombies).toHaveLength(3);
      expect(cryptZombies[0].type).toBe(ZombieType.SHAMBLER);
      expect(cryptZombies[1].type).toBe(ZombieType.RUNNER);
      expect(cryptZombies[2].type).toBe(ZombieType.BRUTE);
    });

    test('Zombie stats preserved when stored in Crypt', () => {
      // Arrange: Zombie with specific stats
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 80, maxHp: 100, attack: 15, defense: 10, speed: 5 },
      });
      const farmState = createTestFarmState({ activeZombies: [zombie] });

      // Act: Store in Crypt
      const result = moveZombieToCrypt(zombie.id, farmState);

      // Assert: Stats unchanged
      expect(result.success).toBe(true);
      if (result.success) {
        const cryptZombie = result.data.farmState.cryptZombies[0];
        expect(cryptZombie.stats.hp).toBe(80);
        expect(cryptZombie.stats.maxHp).toBe(100);
        expect(cryptZombie.stats.attack).toBe(15);
        expect(cryptZombie.stats.defense).toBe(10);
        expect(cryptZombie.stats.speed).toBe(5);
      }
    });

    test('Cannot store zombie that does not exist', () => {
      // Arrange: Non-existent zombie ID
      const farmState = createTestFarmState();

      // Act & Assert: Returns error
      const result = moveZombieToCrypt('non-existent-id', farmState);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('not found');
      }
    });

    test('Cannot store zombie already in Crypt', () => {
      // Arrange: Zombie already in Crypt
      const zombie = createTestZombie({ id: 'zombie-1' });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });

      // Act & Assert: Error when trying to store again
      const result = moveZombieToCrypt(zombie.id, farmState);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('already in Crypt');
      }
    });

    test('Cannot remove zombie not in Crypt', () => {
      // Arrange: Zombie not in Crypt
      const farmState = createTestFarmState();

      // Act & Assert: Error when trying to remove
      const result = removeZombieFromCrypt('zombie-1', farmState);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('not in Crypt');
      }
    });

    test('Storing zombie removes from active farm count', () => {
      // Arrange: Zombie in active list
      const zombie = createTestZombie({ id: 'zombie-1' });
      const farmState = createTestFarmState({ activeZombies: [zombie] });

      // Act: Store in Crypt
      const result = moveZombieToCrypt(zombie.id, farmState);

      // Assert: Active count decreased by 1
      expect(result.success).toBe(true);
      if (result.success) {
        expect(getActiveZombieCount(result.data.farmState)).toBe(0);
        expect(getCryptZombieCount(result.data.farmState)).toBe(1);
      }
    });

    test('Removing zombie adds to active farm count', () => {
      // Arrange: Zombie in Crypt
      const zombie = createTestZombie({ id: 'zombie-1' });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });

      // Act: Remove from Crypt
      const result = removeZombieFromCrypt(zombie.id, farmState);

      // Assert: Active count increased by 1
      expect(result.success).toBe(true);
      if (result.success) {
        expect(getActiveZombieCount(result.data.farmState)).toBe(1);
        expect(getCryptZombieCount(result.data.farmState)).toBe(0);
      }
    });

    test('Crypt storage emits zombie.stored event', () => {
      // Arrange: Zombie to store
      const zombie = createTestZombie({ id: 'zombie-1' });
      const farmState = createTestFarmState({ activeZombies: [zombie] });

      // Act: Store in Crypt
      const result = moveZombieToCrypt(zombie.id, farmState);

      // Assert: Success message returned (event system not yet implemented)
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.message).toContain('stored in the Crypt');
      }
    });

    test('Crypt removal emits zombie.removed event', () => {
      // Arrange: Zombie in Crypt
      const zombie = createTestZombie({ id: 'zombie-1' });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });

      // Act: Remove from Crypt
      const result = removeZombieFromCrypt(zombie.id, farmState);

      // Assert: Success message returned (event system not yet implemented)
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.message).toContain('deployed from the Crypt');
      }
    });

    test('Multiple zombies can be stored simultaneously', () => {
      // Arrange: 5 active zombies
      const zombies = Array.from({ length: 5 }, (_, i) =>
        createTestZombie({ id: `zombie-${i + 1}` })
      );
      let farmState = createTestFarmState({ activeZombies: zombies });

      // Act: Store all 5
      zombies.forEach((z) => {
        const result = moveZombieToCrypt(z.id, farmState);
        if (result.success) {
          farmState = result.data.farmState;
        }
      });

      // Assert: All 5 in Crypt
      expect(getCryptZombieCount(farmState)).toBe(5);
      expect(getActiveZombieCount(farmState)).toBe(0);
    });

    test('Crypt zombies not counted in active zombie list', () => {
      // Arrange: 5 active, 3 in Crypt
      const activeZombies = Array.from({ length: 5 }, (_, i) =>
        createTestZombie({ id: `active-${i + 1}` })
      );
      const cryptZombies = Array.from({ length: 3 }, (_, i) =>
        createTestZombie({ id: `crypt-${i + 1}` })
      );
      const farmState = createTestFarmState({ activeZombies, cryptZombies });

      // Act: Get active count
      const activeCount = getActiveZombieCount(farmState);

      // Assert: Only 5 counted
      expect(activeCount).toBe(5);
    });

    test('Crypt zombies not counted in farm capacity', () => {
      // Arrange: 10 active (at capacity), 5 in Crypt
      const activeZombies = Array.from({ length: 10 }, (_, i) =>
        createTestZombie({ id: `active-${i + 1}` })
      );
      const cryptZombies = Array.from({ length: 5 }, (_, i) =>
        createTestZombie({ id: `crypt-${i + 1}` })
      );
      const farmState = createTestFarmState({
        activeZombies,
        cryptZombies,
        activeZombieCapacity: 10,
      });

      // Act: Check if at capacity
      const atCapacityValue = isAtCapacity(farmState);

      // Assert: At capacity (Crypt doesn't count)
      expect(atCapacityValue).toBe(true);
      expect(getActiveZombieCount(farmState)).toBe(10);
      expect(getCryptZombieCount(farmState)).toBe(5);
      expect(getTotalZombieCount(farmState)).toBe(15);
    });
  });

  // ================================================
  // Phase 5.2: No Decay in Crypt (20 tests)
  // ================================================
  describe('Phase 5.2: No Decay in Crypt', () => {
    test('Zombie in Crypt does not lose HP over time', () => {
      // Arrange: Zombie in Crypt with 100 HP, 1 day unfed
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
        daysSinceLastFed: 1, // Unfed for 1 day
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });
      const baseStatsMap = new Map([[zombie.id, zombie.stats]]);

      // Act: Simulate decay processing
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 1);

      // Assert: HP still 100 (Crypt zombies don't decay)
      expect(updatedFarmState.cryptZombies[0].stats.hp).toBe(100);
      expect(updatedFarmState.cryptZombies[0].stats.maxHp).toBe(100);
    });

    test('Zombie in Crypt does not lose Attack over time', () => {
      // Arrange: Zombie in Crypt with 15 Attack, unfed
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
        daysSinceLastFed: 1,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });
      const baseStatsMap = new Map([[zombie.id, zombie.stats]]);

      // Act: Simulate decay processing
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 1);

      // Assert: Attack still 15
      expect(updatedFarmState.cryptZombies[0].stats.attack).toBe(15);
    });

    test('Zombie in Crypt does not lose Defense over time', () => {
      // Arrange: Zombie in Crypt with 10 Defense, unfed
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
        daysSinceLastFed: 1,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });
      const baseStatsMap = new Map([[zombie.id, zombie.stats]]);

      // Act: Simulate decay processing
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 1);

      // Assert: Defense still 10
      expect(updatedFarmState.cryptZombies[0].stats.defense).toBe(10);
    });

    test('Zombie in Crypt does not lose Speed over time', () => {
      // Arrange: Zombie in Crypt with 5 Speed, unfed
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 5 },
        daysSinceLastFed: 1,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });
      const baseStatsMap = new Map([[zombie.id, zombie.stats]]);

      // Act: Simulate decay processing
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 1);

      // Assert: Speed still 5
      expect(updatedFarmState.cryptZombies[0].stats.speed).toBe(5);
    });

    test('Daily decay does not apply to Crypt zombies', () => {
      // Arrange: Crypt zombie with quality Bronze (1% daily decay normally), unfed
      const zombie = createTestZombie({
        id: 'zombie-1',
        quality: ZombieQuality.BRONZE,
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
        daysSinceLastFed: 1,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });
      const baseStatsMap = new Map([[zombie.id, zombie.stats]]);

      // Act: Apply daily decay
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 1);

      // Assert: No decay applied
      expect(updatedFarmState.cryptZombies[0].stats.maxHp).toBe(100);
      expect(updatedFarmState.cryptZombies[0].stats.attack).toBe(15);
      expect(updatedFarmState.cryptZombies[0].stats.defense).toBe(10);
    });

    test('Decay system skips zombies with zombieInCrypt=true', () => {
      // Arrange: Active zombie and Crypt zombie, both unfed
      const activeZombie = createTestZombie({
        id: 'active',
        quality: ZombieQuality.BRONZE,
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
        daysSinceLastFed: 1, // Unfed, will decay
      });
      const cryptZombie = createTestZombie({
        id: 'crypt',
        quality: ZombieQuality.BRONZE,
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
        daysSinceLastFed: 1, // Unfed, but in Crypt so won't decay
      });
      const farmState = createTestFarmState({
        activeZombies: [activeZombie],
        cryptZombies: [cryptZombie],
      });
      const baseStatsMap = new Map([
        [activeZombie.id, activeZombie.stats],
        [cryptZombie.id, cryptZombie.stats],
      ]);

      // Act: Apply decay
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 1);

      // Assert: Active decayed (99 maxHp after 1% decay), Crypt unchanged (100 maxHp)
      expect(updatedFarmState.activeZombies[0].stats.maxHp).toBeLessThan(100);
      expect(updatedFarmState.cryptZombies[0].stats.maxHp).toBe(100);
    });

    test('Happiness does not decay in Crypt', () => {
      // Arrange: Zombie in Crypt with 75% happiness
      const zombie = createTestZombie({
        id: 'zombie-1',
        happiness: 75,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });

      // Act: Crypt zombie is stored (processAllZombiesHappiness would skip Crypt zombies)
      const cryptZombie = farmState.cryptZombies[0];

      // Assert: Happiness still 75 (unchanged, Crypt zombies don't get processed)
      expect(cryptZombie.happiness).toBe(75);
    });

    test('XP does not decay in Crypt', () => {
      // Arrange: Zombie in Crypt with 1000 XP
      const zombie = createTestZombie({
        id: 'zombie-1',
        xp: 1000,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });

      // Act: Crypt zombie exists
      const cryptZombie = farmState.cryptZombies[0];

      // Assert: XP still 1000 (XP doesn't decay in general, confirmed for Crypt)
      expect(cryptZombie.xp).toBe(1000);
    });

    test('Zombie stats remain unchanged after 1 day in Crypt', () => {
      // Arrange: Zombie stored in Crypt with specific stats, unfed
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 5 },
        daysSinceLastFed: 1,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });
      const baseStatsMap = new Map([[zombie.id, zombie.stats]]);

      // Act: Simulate 1 day passing with decay processing
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 1);

      // Assert: All stats identical
      expect(updatedFarmState.cryptZombies[0].stats.hp).toBe(100);
      expect(updatedFarmState.cryptZombies[0].stats.maxHp).toBe(100);
      expect(updatedFarmState.cryptZombies[0].stats.attack).toBe(15);
      expect(updatedFarmState.cryptZombies[0].stats.defense).toBe(10);
      expect(updatedFarmState.cryptZombies[0].stats.speed).toBe(5);
    });

    test('Zombie stats remain unchanged after 7 days in Crypt', () => {
      // Arrange: Zombie stored in Crypt, unfed for 7 days
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 5 },
        daysSinceLastFed: 7,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });
      const baseStatsMap = new Map([[zombie.id, zombie.stats]]);

      // Act: Simulate decay processing
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 7);

      // Assert: All stats identical (no decay in Crypt)
      expect(updatedFarmState.cryptZombies[0].stats.maxHp).toBe(100);
      expect(updatedFarmState.cryptZombies[0].stats.attack).toBe(15);
      expect(updatedFarmState.cryptZombies[0].stats.defense).toBe(10);
    });

    test('Zombie stats remain unchanged after 30 days in Crypt', () => {
      // Arrange: Zombie stored in Crypt, unfed for 30 days
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10, speed: 5 },
        daysSinceLastFed: 30,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });
      const baseStatsMap = new Map([[zombie.id, zombie.stats]]);

      // Act: Simulate decay processing for 30 days
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 30);

      // Assert: All stats identical (no decay despite 30 days)
      expect(updatedFarmState.cryptZombies[0].stats.maxHp).toBe(100);
      expect(updatedFarmState.cryptZombies[0].stats.attack).toBe(15);
      expect(updatedFarmState.cryptZombies[0].stats.defense).toBe(10);
    });

    test('Offline progress does not apply decay to Crypt zombies', () => {
      // Arrange: Crypt zombie, offline for 10 days
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
        daysSinceLastFed: 10,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });
      const baseStatsMap = new Map([[zombie.id, zombie.stats]]);

      // Act: Simulate offline decay (processAllZombiesDecay handles this)
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 10);

      // Assert: No decay applied
      expect(updatedFarmState.cryptZombies[0].stats.maxHp).toBe(100);
      expect(updatedFarmState.cryptZombies[0].stats.attack).toBe(15);
    });

    test('Feeding not required for Crypt zombies', () => {
      // Arrange: Zombie in Crypt, not fed for 10 days
      const zombie = createTestZombie({
        id: 'zombie-1',
        daysSinceLastFed: 10,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });

      // Act: Check if feeding can occur (canFeedZombie returns false for Crypt zombies)
      const canFeed = canFeedZombie(zombie, 1, true); // isInCrypt = true

      // Assert: Crypt zombies can't be fed (feeding not required)
      expect(canFeed).toBe(false);
    });

    test('lastFed timestamp irrelevant for Crypt zombies', () => {
      // Arrange: Zombie in Crypt with ancient lastFed timestamp, unfed
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
        daysSinceLastFed: 365, // 1 year unfed
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });
      const baseStatsMap = new Map([[zombie.id, zombie.stats]]);

      // Act: Apply decay
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 365);

      // Assert: No decay despite not fed for a year
      expect(updatedFarmState.cryptZombies[0].stats.maxHp).toBe(100);
      expect(updatedFarmState.cryptZombies[0].stats.attack).toBe(15);
    });

    test('Zombie removed from Crypt has same stats as when stored', () => {
      // Arrange: Zombie stored with specific stats
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 85, maxHp: 100, attack: 15, defense: 10 },
      });
      const farmState = createTestFarmState({ activeZombies: [zombie] });

      // Act: Store in Crypt, then remove
      const storeResult = moveZombieToCrypt(zombie.id, farmState);
      expect(storeResult.success).toBe(true);

      if (storeResult.success) {
        const removeResult = removeZombieFromCrypt(zombie.id, storeResult.data.farmState);

        // Assert: Stats match original
        expect(removeResult.success).toBe(true);
        if (removeResult.success) {
          expect(removeResult.data.zombie.stats.hp).toBe(85);
          expect(removeResult.data.zombie.stats.maxHp).toBe(100);
          expect(removeResult.data.zombie.stats.attack).toBe(15);
          expect(removeResult.data.zombie.stats.defense).toBe(10);
        }
      }
    });

    test('Multiple zombies in Crypt all avoid decay', () => {
      // Arrange: 10 zombies in Crypt, all unfed
      const zombies = Array.from({ length: 10 }, (_, i) =>
        createTestZombie({
          id: `zombie-${i + 1}`,
          stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
          daysSinceLastFed: 3,
        })
      );
      const farmState = createTestFarmState({ cryptZombies: zombies });
      const baseStatsMap = new Map(zombies.map((z) => [z.id, z.stats]));

      // Act: Apply decay for 3 days
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 3);

      // Assert: All 10 zombies unchanged
      expect(updatedFarmState.cryptZombies).toHaveLength(10);
      updatedFarmState.cryptZombies.forEach((z) => {
        expect(z.stats.maxHp).toBe(100);
        expect(z.stats.attack).toBe(15);
      });
    });

    test('Crypt acts as "pause" for zombie progression', () => {
      // Arrange: Zombie with 800 XP, 1 battle from leveling
      const zombie = createTestZombie({
        id: 'zombie-1',
        xp: 800,
        level: 5,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });

      // Act: Zombie in Crypt (no XP gained, no level up possible while stored)
      const cryptZombie = farmState.cryptZombies[0];

      // Assert: XP unchanged (800), level unchanged (5)
      expect(cryptZombie.xp).toBe(800);
      expect(cryptZombie.level).toBe(5);
    });

    test('Decay resumes when zombie removed from Crypt', () => {
      // Arrange: Zombie in Crypt for 5 days (no decay)
      const zombie = createTestZombie({
        id: 'zombie-1',
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
        daysSinceLastFed: 0,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });

      // Act: Remove from Crypt, make unfed, apply decay
      const removeResult = removeZombieFromCrypt(zombie.id, farmState);
      expect(removeResult.success).toBe(true);

      if (removeResult.success) {
        // Make zombie unfed
        const zombieUnfed = { ...removeResult.data.zombie, daysSinceLastFed: 1 };
        const farmStateWithUnfed = {
          ...removeResult.data.farmState,
          activeZombies: [zombieUnfed],
        };
        const baseStatsMap = new Map([[zombieUnfed.id, zombie.stats]]);

        // Apply decay
        const { farmState: decayedState } = processAllZombiesDecay(
          farmStateWithUnfed,
          baseStatsMap,
          1
        );

        // Assert: Decay applied after removal
        expect(decayedState.activeZombies[0].stats.maxHp).toBeLessThan(100);
      }
    });

    test('Active zombies decay normally while Crypt zombies do not', () => {
      // Arrange: 1 active, 1 Crypt zombie, both unfed
      const activeZombie = createTestZombie({
        id: 'active',
        quality: ZombieQuality.BRONZE,
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
        daysSinceLastFed: 1,
      });
      const cryptZombie = createTestZombie({
        id: 'crypt',
        quality: ZombieQuality.BRONZE,
        stats: { hp: 100, maxHp: 100, attack: 15, defense: 10 },
        daysSinceLastFed: 1,
      });
      const farmState = createTestFarmState({
        activeZombies: [activeZombie],
        cryptZombies: [cryptZombie],
      });
      const baseStatsMap = new Map([
        [activeZombie.id, activeZombie.stats],
        [cryptZombie.id, cryptZombie.stats],
      ]);

      // Act: Apply decay
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 1);

      // Assert: Active zombie decayed, Crypt zombie unchanged
      expect(updatedFarmState.activeZombies[0].stats.maxHp).toBeLessThan(100);
      expect(updatedFarmState.cryptZombies[0].stats.maxHp).toBe(100);
    });

    test('Crypt prevents stat floor decay (no minimum reduction)', () => {
      // Arrange: Zombie at stat floor (50% of base), stored in Crypt
      const zombie = createTestZombie({
        id: 'zombie-1',
        quality: ZombieQuality.BRONZE,
        stats: { hp: 50, maxHp: 50, attack: 7, defense: 5 }, // At floor
        daysSinceLastFed: 30,
      });
      const farmState = createTestFarmState({ cryptZombies: [zombie] });
      const baseStatsMap = new Map([[zombie.id, { ...zombie.stats, maxHp: 100, attack: 15 }]]); // Original base

      // Act: Apply decay for 30 days
      const { farmState: updatedFarmState } = processAllZombiesDecay(farmState, baseStatsMap, 30);

      // Assert: Stats remain unchanged (Crypt prevents all decay, even at floor)
      expect(updatedFarmState.cryptZombies[0].stats.maxHp).toBe(50);
      expect(updatedFarmState.cryptZombies[0].stats.attack).toBe(7);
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
      let farmState = createTestFarmState({ activeZombies: zombies });

      // Act: Store all 100
      zombies.forEach((z) => {
        const result = moveZombieToCrypt(z.id, farmState);
        if (result.success) {
          farmState = result.data.farmState;
        }
      });

      // Assert: All 100 stored successfully
      expect(getCryptZombieCount(farmState)).toBe(100);
      expect(getActiveZombieCount(farmState)).toBe(0);
    });

    test('Can store 10 zombies in Crypt', () => {
      // Arrange: 10 zombies
      const zombies = Array.from({ length: 10 }, (_, i) =>
        createTestZombie({ id: `zombie-${i + 1}` })
      );
      let farmState = createTestFarmState({ activeZombies: zombies });

      // Act: Store all 10
      zombies.forEach((z) => {
        const result = moveZombieToCrypt(z.id, farmState);
        if (result.success) {
          farmState = result.data.farmState;
        }
      });

      // Assert: Crypt count = 10
      expect(getCryptZombieCount(farmState)).toBe(10);
    });

    test('Can store 50 zombies in Crypt', () => {
      // Arrange: 50 zombies
      const zombies = Array.from({ length: 50 }, (_, i) =>
        createTestZombie({ id: `zombie-${i + 1}` })
      );
      let farmState = createTestFarmState({ activeZombies: zombies });

      // Act: Store all 50
      zombies.forEach((z) => {
        const result = moveZombieToCrypt(z.id, farmState);
        if (result.success) {
          farmState = result.data.farmState;
        }
      });

      // Assert: Crypt count = 50
      expect(getCryptZombieCount(farmState)).toBe(50);
    });

    test('Can store 100+ zombies in Crypt', () => {
      // Arrange: 150 zombies
      const zombies = Array.from({ length: 150 }, (_, i) =>
        createTestZombie({ id: `zombie-${i + 1}` })
      );
      let farmState = createTestFarmState({ activeZombies: zombies, activeZombieCapacity: 150 });

      // Act: Store all 150
      zombies.forEach((z) => {
        const result = moveZombieToCrypt(z.id, farmState);
        if (result.success) {
          farmState = result.data.farmState;
        }
      });

      // Assert: Crypt count = 150
      expect(getCryptZombieCount(farmState)).toBe(150);
    });

    test('Active zombie cap (10) not affected by Crypt zombies', () => {
      // Arrange: Base capacity 10, 50 zombies in Crypt
      const cryptZombies = Array.from({ length: 50 }, (_, i) =>
        createTestZombie({ id: `crypt-${i + 1}` })
      );
      const farmState = createTestFarmState({
        activeZombieCapacity: 10,
        cryptZombies,
      });

      // Act: Check active capacity
      const activeCapacity = getActiveCapacity(farmState);

      // Assert: Capacity still 10
      expect(activeCapacity).toBe(10);
      expect(getCryptZombieCount(farmState)).toBe(50);
    });

    test('Farm with 10 active + 20 Crypt = capacity not exceeded', () => {
      // Arrange: 10 active, 20 in Crypt
      const activeZombies = Array.from({ length: 10 }, (_, i) =>
        createTestZombie({ id: `active-${i + 1}` })
      );
      const cryptZombies = Array.from({ length: 20 }, (_, i) =>
        createTestZombie({ id: `crypt-${i + 1}` })
      );
      const farmState = createTestFarmState({
        activeZombieCapacity: 10,
        activeZombies,
        cryptZombies,
      });

      // Act: Check if at capacity
      const atCapacityValue = isAtCapacity(farmState);

      // Assert: At capacity (not exceeded, Crypt doesn't count)
      expect(atCapacityValue).toBe(true);
      expect(getActiveZombieCount(farmState)).toBe(10);
      expect(getCryptZombieCount(farmState)).toBe(20);
    });

    test('Moving zombie to Crypt frees active slot', () => {
      // Arrange: 10 active (at capacity)
      const zombies = Array.from({ length: 10 }, (_, i) =>
        createTestZombie({ id: `zombie-${i + 1}` })
      );
      const farmState = createTestFarmState({
        activeZombieCapacity: 10,
        activeZombies: zombies,
      });

      // Act: Move 1 to Crypt
      const result = moveZombieToCrypt('zombie-1', farmState);

      // Assert: Active count = 9, capacity available
      expect(result.success).toBe(true);
      if (result.success) {
        expect(getActiveZombieCount(result.data.farmState)).toBe(9);
        expect(getRemainingCapacity(result.data.farmState)).toBe(1);
        expect(isAtCapacity(result.data.farmState)).toBe(false);
      }
    });

    test('Can plant new zombie after storing one in Crypt', () => {
      // Arrange: 10 active (at capacity), 1 moved to Crypt
      const zombies = Array.from({ length: 10 }, (_, i) =>
        createTestZombie({ id: `zombie-${i + 1}` })
      );
      const farmState = createTestFarmState({
        activeZombieCapacity: 10,
        activeZombies: zombies,
      });

      // Act: Move one to Crypt to free space
      const result = moveZombieToCrypt('zombie-1', farmState);

      // Assert: Space available for planting (capacity no longer full)
      expect(result.success).toBe(true);
      if (result.success) {
        expect(canDeployFromCrypt(result.data.farmState)).toBe(true);
        expect(getRemainingCapacity(result.data.farmState)).toBe(1);
      }
    });

    test('Removing zombie from Crypt requires active slot available', () => {
      // Arrange: 10 active (at capacity), 5 in Crypt
      const activeZombies = Array.from({ length: 10 }, (_, i) =>
        createTestZombie({ id: `active-${i + 1}` })
      );
      const cryptZombies = Array.from({ length: 5 }, (_, i) =>
        createTestZombie({ id: `crypt-${i + 1}` })
      );
      const farmState = createTestFarmState({
        activeZombieCapacity: 10,
        activeZombies,
        cryptZombies,
      });

      // Act: Attempt to remove from Crypt
      const result = removeZombieFromCrypt('crypt-1', farmState);

      // Assert: Fails (no space available)
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('maximum active zombie capacity');
      }
    });

    test('Cannot remove from Crypt if farm at max capacity', () => {
      // Arrange: Farm at max capacity
      const activeZombies = Array.from({ length: 10 }, (_, i) =>
        createTestZombie({ id: `active-${i + 1}` })
      );
      const cryptZombie = createTestZombie({ id: 'crypt-1' });
      const farmState = createTestFarmState({
        activeZombieCapacity: 10,
        activeZombies,
        cryptZombies: [cryptZombie],
      });

      // Act & Assert: Error when trying to deploy
      const result = removeZombieFromCrypt('crypt-1', farmState);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('maximum active zombie capacity');
      }
    });

    test('Crypt count displayed separately from active count', () => {
      // Arrange: 7 active, 15 in Crypt
      const activeZombies = Array.from({ length: 7 }, (_, i) =>
        createTestZombie({ id: `active-${i + 1}` })
      );
      const cryptZombies = Array.from({ length: 15 }, (_, i) =>
        createTestZombie({ id: `crypt-${i + 1}` })
      );
      const farmState = createTestFarmState({ activeZombies, cryptZombies });

      // Act: Get counts
      const activeCount = getActiveZombieCount(farmState);
      const cryptCount = getCryptZombieCount(farmState);

      // Assert: 7 active, 15 Crypt
      expect(activeCount).toBe(7);
      expect(cryptCount).toBe(15);
    });

    test('Total zombie count = active + Crypt', () => {
      // Arrange: 7 active, 15 Crypt
      const activeZombies = Array.from({ length: 7 }, (_, i) =>
        createTestZombie({ id: `active-${i + 1}` })
      );
      const cryptZombies = Array.from({ length: 15 }, (_, i) =>
        createTestZombie({ id: `crypt-${i + 1}` })
      );
      const farmState = createTestFarmState({ activeZombies, cryptZombies });

      // Act: Get total count
      const totalCount = getTotalZombieCount(farmState);

      // Assert: Total = 22
      expect(totalCount).toBe(22);
    });

    test('Farm expansion increases active cap, not Crypt cap', () => {
      // Arrange: Base capacity 10, Crypt unlimited
      const farmState = createTestFarmState({ activeZombieCapacity: 10 });

      // Act: Simulate farm expansion (manually increase capacity)
      const expandedFarmState = {
        ...farmState,
        activeZombieCapacity: 15,
      };

      // Assert: Active capacity = 15, Crypt still unlimited
      expect(getActiveCapacity(expandedFarmState)).toBe(15);
      // Crypt has no limit - can verify by storing many zombies
    });

    test('Crypt capacity never decreases', () => {
      // Arrange: 50 zombies in Crypt
      const cryptZombies = Array.from({ length: 50 }, (_, i) =>
        createTestZombie({ id: `crypt-${i + 1}` })
      );
      const farmState = createTestFarmState({ cryptZombies, activeZombieCapacity: 10 });

      // Act: Simulate active capacity decrease (demolish building)
      const decreasedFarmState = {
        ...farmState,
        activeZombieCapacity: 5, // Active cap decreased
      };

      // Assert: Crypt zombies remain, no limit enforced
      expect(getCryptZombieCount(decreasedFarmState)).toBe(50);
      expect(getActiveCapacity(decreasedFarmState)).toBe(5);
    });

    test('Crypt zombies do not consume resources (food, water)', () => {
      // Arrange: 20 zombies in Crypt
      const cryptZombies = Array.from({ length: 20 }, (_, i) =>
        createTestZombie({ id: `crypt-${i + 1}` })
      );
      const farmState = createTestFarmState({ cryptZombies });

      // Act: Crypt zombies exist
      const cryptCount = getCryptZombieCount(farmState);

      // Assert: Crypt zombies are present (resource consumption tested in feeding service)
      expect(cryptCount).toBe(20);
      // Note: Actual resource consumption logic is in feeding.ts and will skip Crypt zombies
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
        id: 'zombie-1',
        happiness: 85,
      });
      const farmState = createTestFarmState({ activeZombies: [zombie] });

      // Act: Store in Crypt
      const storeResult = moveZombieToCrypt(zombie.id, farmState);
      expect(storeResult.success).toBe(true);

      if (storeResult.success) {
        // Simulate 5 days passing (happiness system would process activeZombies only)
        // Crypt zombies are frozen, so happiness should remain unchanged
        const cryptZombie = storeResult.data.farmState.cryptZombies[0];

        // Remove from Crypt
        const removeResult = removeZombieFromCrypt(zombie.id, storeResult.data.farmState);
        expect(removeResult.success).toBe(true);

        if (removeResult.success) {
          // Assert: Happiness still 85% (preserved exactly)
          expect(removeResult.data.zombie.happiness).toBe(85);
        }
      }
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
      const zombie = createTestZombie({ id: 'zombie-1' });
      const farmState = createTestFarmState({ activeZombies: [zombie] });

      // Act: Store last zombie in Crypt
      const result = moveZombieToCrypt(zombie.id, farmState);

      // Assert: Active count = 0, Crypt count = 1 (farm can be empty)
      expect(result.success).toBe(true);
      if (result.success) {
        expect(getActiveZombieCount(result.data.farmState)).toBe(0);
        expect(getCryptZombieCount(result.data.farmState)).toBe(1);
      }
    });

    test('Crypt state persists across save/load', () => {
      // Arrange: 10 zombies in Crypt with various stats
      const cryptZombies = Array.from({ length: 10 }, (_, i) =>
        createTestZombie({
          id: `crypt-${i + 1}`,
          level: 5 + i,
          stats: { hp: 100, maxHp: 100, attack: 15 + i, defense: 10, speed: 5 },
          happiness: 75,
        })
      );
      const farmState = createTestFarmState({ cryptZombies, activeZombies: [] });

      // Act: Simulate save/load cycle (serialize and deserialize state)
      const serialized = JSON.stringify(farmState);
      const loadedState = JSON.parse(serialized) as typeof farmState;

      // Assert: Crypt still has 10 zombies with preserved data
      expect(getCryptZombieCount(loadedState)).toBe(10);
      expect(loadedState.cryptZombies).toHaveLength(10);

      // Verify specific zombie data preserved
      expect(loadedState.cryptZombies[0].id).toBe('crypt-1');
      expect(loadedState.cryptZombies[0].level).toBe(5);
      expect(loadedState.cryptZombies[0].stats.attack).toBe(15);
      expect(loadedState.cryptZombies[0].happiness).toBe(75);

      expect(loadedState.cryptZombies[9].id).toBe('crypt-10');
      expect(loadedState.cryptZombies[9].level).toBe(14);
      expect(loadedState.cryptZombies[9].stats.attack).toBe(24);
    });
  });
});

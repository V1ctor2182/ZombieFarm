/**
 * Crypt Storage Service
 *
 * Implements Crypt Storage mechanics per DOMAIN-FARM.md:
 * - Unlimited zombie storage capacity
 * - Zombies in Crypt do not decay (stats frozen)
 * - Zombies in Crypt do not consume resources
 * - Manual storage and deployment of zombies
 * - Active zombie capacity management (separate from Crypt)
 * - Automatic overflow handling during harvest
 *
 * Authority: DOMAIN-FARM.md Section "Capacity Management"
 */

import type { Zombie, ZombieId, FarmState } from '../../../types/farm';

/**
 * Result type for service operations
 */
export type Result<T, E = string> = { success: true; data: T } | { success: false; error: E };

/**
 * Move Zombie To Crypt Result
 */
export interface MoveZombieToCryptResult {
  farmState: FarmState;
  zombie: Zombie;
  message: string;
}

/**
 * Remove Zombie From Crypt Result
 */
export interface RemoveZombieFromCryptResult {
  farmState: FarmState;
  zombie: Zombie;
  message: string;
}

/**
 * Crypt Stats
 */
export interface CryptStats {
  activeCount: number;
  cryptCount: number;
  totalCount: number;
  activeCapacity: number;
  remainingCapacity: number;
  isAtCapacity: boolean;
}

// ============================================================================
// ZOMBIE LOCATION CHECKS
// ============================================================================

/**
 * Is Zombie In Crypt
 *
 * Checks if a zombie is in the Crypt storage.
 *
 * @param zombieId - Zombie ID to check
 * @param farmState - Current farm state
 * @returns True if zombie is in Crypt
 */
export function isZombieInCrypt(zombieId: ZombieId, farmState: FarmState): boolean {
  return farmState.cryptZombies.some((zombie) => zombie.id === zombieId);
}

/**
 * Is Zombie Active
 *
 * Checks if a zombie is in the active roster.
 *
 * @param zombieId - Zombie ID to check
 * @param farmState - Current farm state
 * @returns True if zombie is active
 */
export function isZombieActive(zombieId: ZombieId, farmState: FarmState): boolean {
  return farmState.activeZombies.some((zombie) => zombie.id === zombieId);
}

/**
 * Find Zombie
 *
 * Finds a zombie in either active roster or Crypt.
 *
 * @param zombieId - Zombie ID to find
 * @param farmState - Current farm state
 * @returns Zombie if found, null otherwise
 */
export function findZombie(zombieId: ZombieId, farmState: FarmState): Zombie | null {
  // Check active zombies
  const activeZombie = farmState.activeZombies.find((z) => z.id === zombieId);
  if (activeZombie) {
    return activeZombie;
  }

  // Check Crypt zombies
  const cryptZombie = farmState.cryptZombies.find((z) => z.id === zombieId);
  if (cryptZombie) {
    return cryptZombie;
  }

  return null;
}

// ============================================================================
// CAPACITY MANAGEMENT
// ============================================================================

/**
 * Get Active Zombie Count
 *
 * Returns the number of active zombies (not in Crypt).
 *
 * @param farmState - Current farm state
 * @returns Number of active zombies
 */
export function getActiveZombieCount(farmState: FarmState): number {
  return farmState.activeZombies.length;
}

/**
 * Get Crypt Zombie Count
 *
 * Returns the number of zombies in Crypt storage.
 *
 * @param farmState - Current farm state
 * @returns Number of Crypt zombies
 */
export function getCryptZombieCount(farmState: FarmState): number {
  return farmState.cryptZombies.length;
}

/**
 * Get Total Zombie Count
 *
 * Returns total zombie count (active + Crypt).
 *
 * @param farmState - Current farm state
 * @returns Total zombie count
 */
export function getTotalZombieCount(farmState: FarmState): number {
  return getActiveZombieCount(farmState) + getCryptZombieCount(farmState);
}

/**
 * Get Active Capacity
 *
 * Returns the maximum active zombie capacity.
 *
 * @param farmState - Current farm state
 * @returns Active zombie capacity
 */
export function getActiveCapacity(farmState: FarmState): number {
  return farmState.activeZombieCapacity;
}

/**
 * Get Remaining Capacity
 *
 * Returns the number of remaining active zombie slots.
 *
 * @param farmState - Current farm state
 * @returns Remaining capacity
 */
export function getRemainingCapacity(farmState: FarmState): number {
  return farmState.activeZombieCapacity - getActiveZombieCount(farmState);
}

/**
 * Is At Capacity
 *
 * Checks if the farm is at maximum active zombie capacity.
 *
 * @param farmState - Current farm state
 * @returns True if at capacity
 */
export function isAtCapacity(farmState: FarmState): boolean {
  return getActiveZombieCount(farmState) >= farmState.activeZombieCapacity;
}

/**
 * Can Deploy From Crypt
 *
 * Checks if there is space to deploy a zombie from Crypt.
 *
 * @param farmState - Current farm state
 * @returns True if deployment is possible
 */
export function canDeployFromCrypt(farmState: FarmState): boolean {
  return !isAtCapacity(farmState);
}

/**
 * Get Crypt Stats
 *
 * Returns comprehensive statistics about Crypt and active zombies.
 *
 * @param farmState - Current farm state
 * @returns Crypt statistics
 */
export function getCryptStats(farmState: FarmState): CryptStats {
  const activeCount = getActiveZombieCount(farmState);
  const cryptCount = getCryptZombieCount(farmState);
  const totalCount = activeCount + cryptCount;
  const activeCapacity = getActiveCapacity(farmState);
  const remainingCapacity = getRemainingCapacity(farmState);
  const isAtCapacityValue = isAtCapacity(farmState);

  return {
    activeCount,
    cryptCount,
    totalCount,
    activeCapacity,
    remainingCapacity,
    isAtCapacity: isAtCapacityValue,
  };
}

// ============================================================================
// CRYPT STORAGE OPERATIONS
// ============================================================================

/**
 * Get Crypt Zombies
 *
 * Returns all zombies currently in Crypt storage.
 *
 * @param farmState - Current farm state
 * @returns Array of Crypt zombies
 */
export function getCryptZombies(farmState: FarmState): ReadonlyArray<Zombie> {
  return farmState.cryptZombies;
}

/**
 * Move Zombie To Crypt
 *
 * Moves a zombie from active roster to Crypt storage.
 * - Removes from active roster
 * - Adds to Crypt storage
 * - Stats are frozen (no decay in Crypt)
 * - No resource consumption in Crypt
 *
 * @param zombieId - ID of zombie to move to Crypt
 * @param farmState - Current farm state
 * @returns Result with updated farm state or error
 */
export function moveZombieToCrypt(
  zombieId: ZombieId,
  farmState: FarmState
): Result<MoveZombieToCryptResult> {
  // Check if zombie exists
  const zombie = findZombie(zombieId, farmState);
  if (!zombie) {
    return {
      success: false,
      error: `Zombie with ID ${zombieId} not found`,
    };
  }

  // Check if zombie is already in Crypt
  if (isZombieInCrypt(zombieId, farmState)) {
    return {
      success: false,
      error: 'Zombie is already in Crypt storage',
    };
  }

  // Check if zombie is in active roster
  if (!isZombieActive(zombieId, farmState)) {
    return {
      success: false,
      error: 'Zombie is not in active roster',
    };
  }

  // Remove from active roster
  const updatedActiveZombies = farmState.activeZombies.filter((z) => z.id !== zombieId);

  // Add to Crypt storage (preserve all stats exactly as they are)
  const updatedCryptZombies = [...farmState.cryptZombies, zombie];

  // Create updated farm state
  const updatedFarmState: FarmState = {
    ...farmState,
    activeZombies: updatedActiveZombies,
    cryptZombies: updatedCryptZombies,
  };

  return {
    success: true,
    data: {
      farmState: updatedFarmState,
      zombie,
      message: `${zombie.name} has been stored in the Crypt`,
    },
  };
}

/**
 * Remove Zombie From Crypt
 *
 * Removes a zombie from Crypt storage and adds to active roster.
 * - Requires available active capacity
 * - Stats are restored exactly as stored
 * - Decay resumes after removal
 *
 * @param zombieId - ID of zombie to remove from Crypt
 * @param farmState - Current farm state
 * @returns Result with updated farm state or error
 */
export function removeZombieFromCrypt(
  zombieId: ZombieId,
  farmState: FarmState
): Result<RemoveZombieFromCryptResult> {
  // Check if zombie exists in Crypt
  if (!isZombieInCrypt(zombieId, farmState)) {
    return {
      success: false,
      error: 'Zombie is not in Crypt storage',
    };
  }

  // Check if farm has capacity
  if (isAtCapacity(farmState)) {
    return {
      success: false,
      error: 'Farm is at maximum active zombie capacity. Store a zombie in Crypt first.',
    };
  }

  // Find zombie in Crypt
  const zombie = farmState.cryptZombies.find((z) => z.id === zombieId);
  if (!zombie) {
    return {
      success: false,
      error: `Zombie with ID ${zombieId} not found in Crypt`,
    };
  }

  // Remove from Crypt
  const updatedCryptZombies = farmState.cryptZombies.filter((z) => z.id !== zombieId);

  // Add to active roster (stats preserved exactly)
  const updatedActiveZombies = [...farmState.activeZombies, zombie];

  // Create updated farm state
  const updatedFarmState: FarmState = {
    ...farmState,
    activeZombies: updatedActiveZombies,
    cryptZombies: updatedCryptZombies,
  };

  return {
    success: true,
    data: {
      farmState: updatedFarmState,
      zombie,
      message: `${zombie.name} has been deployed from the Crypt`,
    },
  };
}

/**
 * Batch Move To Crypt
 *
 * Moves multiple zombies to Crypt storage at once.
 *
 * @param zombieIds - IDs of zombies to move
 * @param farmState - Current farm state
 * @returns Result with updated farm state and success/failure counts
 */
export function batchMoveZombiesToCrypt(
  zombieIds: ZombieId[],
  farmState: FarmState
): Result<{
  farmState: FarmState;
  successCount: number;
  failedZombies: Array<{ zombieId: ZombieId; reason: string }>;
}> {
  let currentFarmState = farmState;
  let successCount = 0;
  const failedZombies: Array<{ zombieId: ZombieId; reason: string }> = [];

  for (const zombieId of zombieIds) {
    const result = moveZombieToCrypt(zombieId, currentFarmState);

    if (result.success) {
      currentFarmState = result.data.farmState;
      successCount++;
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      failedZombies.push({ zombieId, reason: result.error });
    }
  }

  return {
    success: true,
    data: {
      farmState: currentFarmState,
      successCount,
      failedZombies,
    },
  };
}

/**
 * Batch Remove From Crypt
 *
 * Removes multiple zombies from Crypt storage at once.
 * Stops if farm reaches capacity.
 *
 * @param zombieIds - IDs of zombies to remove
 * @param farmState - Current farm state
 * @returns Result with updated farm state and success/failure counts
 */
export function batchRemoveZombiesFromCrypt(
  zombieIds: ZombieId[],
  farmState: FarmState
): Result<{
  farmState: FarmState;
  successCount: number;
  failedZombies: Array<{ zombieId: ZombieId; reason: string }>;
}> {
  let currentFarmState = farmState;
  let successCount = 0;
  const failedZombies: Array<{ zombieId: ZombieId; reason: string }> = [];

  for (const zombieId of zombieIds) {
    const result = removeZombieFromCrypt(zombieId, currentFarmState);

    if (result.success) {
      currentFarmState = result.data.farmState;
      successCount++;
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      failedZombies.push({ zombieId, reason: result.error });
    }
  }

  return {
    success: true,
    data: {
      farmState: currentFarmState,
      successCount,
      failedZombies,
    },
  };
}

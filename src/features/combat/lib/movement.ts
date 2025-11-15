/**
 * Movement System
 *
 * Handles unit movement, collision detection, pathfinding, and formation maintenance.
 * Implements Phase 3.3-3.4 specifications from DOMAIN-COMBAT.md.
 *
 * Per DOMAIN-COMBAT.md: Movement and Formation section
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-redundant-type-constituents */

import type { CombatUnit, Enemy, Obstacle, Position } from '../../../types/combat';
import { UnitAIState } from '../../../types/combat';

// ============================================================================
// CONSTANTS
// ============================================================================

/** Battlefield dimensions (pixels) */
export const BATTLEFIELD_WIDTH = 1920;
export const BATTLEFIELD_HEIGHT = 1080;

/** Movement constants */
const PIXELS_PER_TILE = 32;
const MIN_UNIT_SPACING = 40; // Minimum distance between units (px)
const COLLISION_RADIUS = 20; // Unit collision radius (px)
const FORMATION_SPACING = 100; // Desired spacing in formation (px)

/** Speed multiplier (pixels per second per speed point) */
const SPEED_MULTIPLIER = 10; // Speed 1.0 = 10px/sec, Speed 6.0 = 60px/sec

// ============================================================================
// TYPES
// ============================================================================

export interface MovementResult {
  /** New position after movement */
  readonly newPosition: Position;

  /** Did movement actually occur? */
  readonly moved: boolean;

  /** Was movement blocked by collision? */
  readonly blocked: boolean;

  /** Distance moved this tick */
  readonly distanceMoved: number;
}

export interface MovementTick {
  /** Delta time in seconds */
  readonly deltaTime: number;

  /** All units on battlefield */
  readonly allUnits: ReadonlyArray<CombatUnit | Enemy>;

  /** All obstacles */
  readonly obstacles: ReadonlyArray<Obstacle>;
}

// ============================================================================
// MOVEMENT MECHANICS
// ============================================================================

/**
 * Updates unit position for one movement tick
 *
 * Per DOMAIN-COMBAT.md:
 * - Zombies advance rightward (toward enemies)
 * - Melee enemies advance leftward (toward zombies)
 * - Ranged enemies maintain distance
 * - Movement speed differs by unit type
 * - Units stop when in range of target
 * - Collision prevents overlap
 *
 * @param unit - Unit to move
 * @param targetPosition - Position to move toward (or null if advancing generally)
 * @param tick - Movement tick data
 * @returns Movement result with new position
 */
export function updateUnitMovement(
  unit: CombatUnit | Enemy,
  targetPosition: Position | null,
  tick: MovementTick
): MovementResult {
  // Dead or stunned units don't move
  if (unit.isDead || unit.aiState === UnitAIState.STUNNED) {
    return {
      newPosition: unit.position,
      moved: false,
      blocked: false,
      distanceMoved: 0,
    };
  }

  // Calculate movement direction and distance
  const direction = calculateMovementDirection(unit, targetPosition);
  const speed = getEffectiveSpeed(unit);
  const maxDistance = speed * SPEED_MULTIPLIER * tick.deltaTime;

  // Calculate new position
  const tentativePosition = {
    x: unit.position.x + direction.x * maxDistance,
    y: unit.position.y + direction.y * maxDistance,
  };

  // Check for collisions
  const collision = checkCollision(unit, tentativePosition, tick.allUnits, tick.obstacles);

  if (collision.hasCollision) {
    // Stop before collision
    return {
      newPosition: unit.position,
      moved: false,
      blocked: true,
      distanceMoved: 0,
    };
  }

  // Clamp to battlefield bounds
  const clampedPosition = clampToBattlefield(tentativePosition);

  // Calculate actual distance moved
  const distanceMoved = calculateDistance(unit.position, clampedPosition);

  return {
    newPosition: clampedPosition,
    moved: distanceMoved > 0.1,
    blocked: false,
    distanceMoved,
  };
}

/**
 * Calculates movement direction for a unit
 *
 * @param unit - Unit to calculate direction for
 * @param targetPosition - Target position (or null for default advance)
 * @returns Normalized direction vector
 */
function calculateMovementDirection(
  unit: CombatUnit | Enemy,
  targetPosition: Position | null
): { x: number; y: number } {
  // If unit is engaging or has a specific target, move toward it
  if (targetPosition) {
    const dx = targetPosition.x - unit.position.x;
    const dy = targetPosition.y - unit.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 0.1) {
      return { x: 0, y: 0 }; // Already at target
    }

    // Normalize
    return {
      x: dx / distance,
      y: dy / distance,
    };
  }

  // Default advancement direction based on unit type
  // Zombies (CombatUnit) advance right, Enemies advance left
  const isZombie = !('aiProfile' in unit);

  return {
    x: isZombie ? 1 : -1, // Zombies go right, enemies go left
    y: 0, // Straight horizontal movement by default
  };
}

/**
 * Gets effective movement speed accounting for status effects
 *
 * @param unit - Unit to get speed for
 * @returns Effective speed value
 */
function getEffectiveSpeed(unit: CombatUnit | Enemy): number {
  let speed = unit.stats.speed;

  // Apply status effect modifiers
  for (const effect of unit.statusEffects) {
    switch (effect.type) {
      case 'slowed':
        speed *= 0.5; // 50% speed reduction
        break;
      case 'stunned':
        speed = 0; // Cannot move
        break;
      case 'fear':
        speed *= 1.5; // Flee faster
        break;
    }
  }

  return Math.max(0, speed);
}

/**
 * Calculates distance between two positions
 *
 * @param pos1 - First position
 * @param pos2 - Second position
 * @returns Distance in pixels
 */
export function calculateDistance(pos1: Position, pos2: Position): number {
  const dx = pos2.x - pos1.x;
  const dy = pos2.y - pos1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

// ============================================================================
// COLLISION DETECTION
// ============================================================================

export interface CollisionResult {
  /** Does collision exist? */
  readonly hasCollision: boolean;

  /** What was collided with (if any) */
  readonly collidedWith: string | null;

  /** Type of collision */
  readonly type: 'unit' | 'obstacle' | 'boundary' | null;
}

/**
 * Checks for collisions at proposed position
 *
 * @param unit - Unit attempting to move
 * @param newPosition - Proposed new position
 * @param allUnits - All units on battlefield
 * @param obstacles - All obstacles
 * @returns Collision result
 */
function checkCollision(
  unit: CombatUnit | Enemy,
  newPosition: Position,
  allUnits: ReadonlyArray<CombatUnit | Enemy>,
  obstacles: ReadonlyArray<Obstacle>
): CollisionResult {
  // Check unit collisions
  for (const other of allUnits) {
    if (other.id === unit.id || other.isDead) continue;

    const distance = calculateDistance(newPosition, other.position);
    if (distance < MIN_UNIT_SPACING) {
      return {
        hasCollision: true,
        collidedWith: other.id,
        type: 'unit',
      };
    }
  }

  // Check obstacle collisions
  for (const obstacle of obstacles) {
    if (obstacle.isDestroyed) continue;

    const distance = calculateDistance(newPosition, obstacle.position);
    if (distance < COLLISION_RADIUS + 40) {
      // Obstacles have larger radius
      return {
        hasCollision: true,
        collidedWith: obstacle.id,
        type: 'obstacle',
      };
    }
  }

  return {
    hasCollision: false,
    collidedWith: null,
    type: null,
  };
}

/**
 * Clamps position to battlefield boundaries
 *
 * @param position - Position to clamp
 * @returns Clamped position
 */
function clampToBattlefield(position: Position): Position {
  return {
    x: Math.max(50, Math.min(BATTLEFIELD_WIDTH - 50, position.x)),
    y: Math.max(150, Math.min(BATTLEFIELD_HEIGHT - 150, position.y)),
  };
}

// ============================================================================
// RANGE CHECKING
// ============================================================================

/**
 * Checks if unit should stop moving (in range of target)
 *
 * Per DOMAIN-COMBAT.md:
 * - Melee units stop at range ~1 tile (50px)
 * - Ranged units stop at max range (400-500px)
 * - Units begin attacking when in range
 *
 * @param unit - Unit to check
 * @param targetPosition - Target position
 * @returns True if unit is in range and should stop
 */
export function isInRangeOfTarget(unit: CombatUnit | Enemy, targetPosition: Position): boolean {
  const distance = calculateDistance(unit.position, targetPosition);
  const rangeInPixels = unit.stats.range * PIXELS_PER_TILE;

  return distance <= rangeInPixels;
}

/**
 * Checks if ranged unit should retreat (target too close)
 *
 * Per DOMAIN-COMBAT.md:
 * - Ranged enemies retreat if zombies get too close (<300px)
 *
 * @param unit - Ranged unit to check
 * @param targetPosition - Threat position
 * @returns True if unit should retreat
 */
export function shouldRetreat(unit: CombatUnit | Enemy, targetPosition: Position): boolean {
  // Only ranged units retreat
  if (unit.stats.range <= 1) return false;

  // Check if enemy has retreat capability
  if ('aiProfile' in unit && !unit.aiProfile.canRetreat) {
    return false;
  }

  const distance = calculateDistance(unit.position, targetPosition);
  const retreatThreshold = 300; // pixels

  return distance < retreatThreshold;
}

// ============================================================================
// FORMATION MAINTENANCE
// ============================================================================

/**
 * Calculates desired position to maintain formation
 *
 * Per DOMAIN-COMBAT.md:
 * - Formation spacing maintained during movement (~100px)
 * - Units don't clump into single point
 * - Fast units may surge ahead if not managed
 *
 * @param unit - Unit to calculate formation position for
 * @param formationIndex - Unit's index in formation (0-based)
 * @param formationType - Type of formation
 * @returns Desired formation position
 */
export function calculateFormationPosition(
  unit: CombatUnit | Enemy,
  formationIndex: number,
  formationType: 'line' | 'staggered' | 'wedge'
): Position {
  const isZombie = !('aiProfile' in unit);
  const baseX = unit.position.x; // Maintain current X (formation is vertical)
  const centerY = BATTLEFIELD_HEIGHT / 2;

  switch (formationType) {
    case 'line': {
      // Vertical line
      return {
        x: baseX,
        y: centerY + (formationIndex - 2) * FORMATION_SPACING,
      };
    }

    case 'staggered': {
      // Alternating vertical positions
      const offsetX = (formationIndex % 2) * 50 * (isZombie ? 1 : -1);
      return {
        x: baseX + offsetX,
        y: centerY + (formationIndex - 2) * FORMATION_SPACING,
      };
    }

    case 'wedge': {
      // V-formation
      const spread = Math.abs(formationIndex - 2) * 60;
      return {
        x: baseX,
        y: centerY + spread * (formationIndex < 2 ? -1 : 1),
      };
    }

    default:
      return unit.position;
  }
}

// ============================================================================
// PATHFINDING (BASIC)
// ============================================================================

/**
 * Finds path around obstacles (basic implementation)
 *
 * Per DOMAIN-COMBAT.md:
 * - Obstacles funnel units through chokepoints
 * - Zombies queue behind gaps
 * - Runners attempt to flank around obstacles
 *
 * @param from - Starting position
 * @param to - Target position
 * @param obstacles - Obstacles to avoid
 * @returns Next waypoint to move toward
 */
export function findNextWaypoint(
  from: Position,
  to: Position,
  obstacles: ReadonlyArray<Obstacle>
): Position {
  // Simple pathfinding: check if direct path is blocked
  const directPathBlocked = isPathBlocked(from, to, obstacles);

  if (!directPathBlocked) {
    return to; // Direct path is clear
  }

  // Path is blocked - find alternate route
  // Try moving up or down to go around
  const alternateUp = { x: to.x, y: from.y - 100 };
  const alternateDown = { x: to.x, y: from.y + 100 };

  const upBlocked = isPathBlocked(from, alternateUp, obstacles);
  const downBlocked = isPathBlocked(from, alternateDown, obstacles);

  if (!upBlocked) return alternateUp;
  if (!downBlocked) return alternateDown;

  // Both blocked - advance cautiously
  return {
    x: from.x + (to.x > from.x ? 10 : -10),
    y: from.y,
  };
}

/**
 * Checks if path between two points is blocked by obstacles
 *
 * @param from - Start position
 * @param to - End position
 * @param obstacles - Obstacles to check
 * @returns True if path is blocked
 */
function isPathBlocked(from: Position, to: Position, obstacles: ReadonlyArray<Obstacle>): boolean {
  for (const obstacle of obstacles) {
    if (obstacle.isDestroyed) continue;

    // Check if line segment intersects obstacle
    const distance = distanceToLineSegment(obstacle.position, from, to);
    if (distance < 60) {
      // Obstacle radius
      return true;
    }
  }

  return false;
}

/**
 * Calculates distance from point to line segment
 *
 * @param point - Point to check
 * @param lineStart - Line segment start
 * @param lineEnd - Line segment end
 * @returns Distance from point to line
 */
function distanceToLineSegment(point: Position, lineStart: Position, lineEnd: Position): number {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;
  const length = Math.sqrt(dx * dx + dy * dy);

  if (length < 0.1) {
    // Line segment is a point
    return calculateDistance(point, lineStart);
  }

  // Calculate projection onto line
  const t = Math.max(
    0,
    Math.min(1, ((point.x - lineStart.x) * dx + (point.y - lineStart.y) * dy) / (length * length))
  );

  const projection = {
    x: lineStart.x + t * dx,
    y: lineStart.y + t * dy,
  };

  return calculateDistance(point, projection);
}

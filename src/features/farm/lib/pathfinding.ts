/**
 * Pathfinding System
 *
 * Implements Phase 11.6 - Pathfinding System (A* Algorithm)
 *
 * Provides pathfinding for zombie movement on the farm:
 * - A* algorithm with grid-based walkability
 * - Obstacle avoidance (buildings, plots, resources, water, rocks)
 * - Path preferences (player-placed walkways)
 * - Path caching with invalidation
 * - Manhattan distance heuristic
 * - Smooth sprite movement with interpolation
 *
 * Authority: LAYOUT-FARM.md Section "Farm Grid System"
 */

import type { Position } from '../../../types/global';
import type { Grid, Tile } from './gridSystem';
import { getTile, isWalkable } from './gridSystem';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Path - sequence of positions
 */
export type Path = Position[];

/**
 * Pathfinding node (for A* algorithm)
 */
interface PathNode {
  /** Position */
  x: number;
  y: number;

  /** Cost from start to this node */
  g: number;

  /** Estimated cost from this node to goal (heuristic) */
  h: number;

  /** Total cost (g + h) */
  f: number;

  /** Parent node (for path reconstruction) */
  parent: PathNode | null;
}

/**
 * Path cache entry
 */
interface CachedPath {
  /** Start position */
  start: Position;

  /** End position */
  end: Position;

  /** Computed path */
  path: Path;

  /** Cache timestamp */
  timestamp: number;
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Movement cost for different tile types
 */
const TILE_COSTS = {
  empty: 1.0, // Normal cost
  path: 0.8, // Prefer paths (20% faster)
  default: 1.0,
} as const;

/**
 * Maximum path length (prevent infinite loops)
 */
const MAX_PATH_LENGTH = 1000;

/**
 * Path cache TTL (milliseconds)
 */
const CACHE_TTL = 5000; // 5 seconds

// ============================================================================
// A* PATHFINDING
// ============================================================================

/**
 * Find path using A* algorithm
 *
 * @param grid - Farm grid
 * @param start - Start position
 * @param end - End position
 * @returns Path from start to end, or empty array if no path found
 */
export function findPath(grid: Grid, start: Position, end: Position): Path {
  // Validate start and end positions
  if (!isWalkable(grid, start.x, start.y) || !isWalkable(grid, end.x, end.y)) {
    return [];
  }

  // Initialize open and closed sets
  const openSet: PathNode[] = [];
  const closedSet: Set<string> = new Set();

  // Create start node
  const startNode: PathNode = {
    x: start.x,
    y: start.y,
    g: 0,
    h: manhattanDistance(start, end),
    f: 0,
    parent: null,
  };
  startNode.f = startNode.g + startNode.h;

  openSet.push(startNode);

  let iterations = 0;

  while (openSet.length > 0 && iterations < MAX_PATH_LENGTH) {
    iterations++;

    // Get node with lowest f score
    openSet.sort((a, b) => a.f - b.f);
    const current = openSet.shift()!;

    // Reached goal?
    if (current.x === end.x && current.y === end.y) {
      return reconstructPath(current);
    }

    // Add to closed set
    const currentKey = positionKey(current.x, current.y);
    closedSet.add(currentKey);

    // Check neighbors
    const neighbors = getNeighbors(grid, current.x, current.y);

    for (const neighbor of neighbors) {
      const neighborKey = positionKey(neighbor.x, neighbor.y);

      // Skip if already evaluated
      if (closedSet.has(neighborKey)) {
        continue;
      }

      // Calculate cost
      const movementCost = getTileCost(grid, neighbor.x, neighbor.y);
      const tentativeG = current.g + movementCost;

      // Check if neighbor is in open set
      const existingNode = openSet.find(
        (node) => node.x === neighbor.x && node.y === neighbor.y
      );

      if (existingNode) {
        // Update if this path is better
        if (tentativeG < existingNode.g) {
          existingNode.g = tentativeG;
          existingNode.f = existingNode.g + existingNode.h;
          existingNode.parent = current;
        }
      } else {
        // Add new node to open set
        const newNode: PathNode = {
          x: neighbor.x,
          y: neighbor.y,
          g: tentativeG,
          h: manhattanDistance(neighbor, end),
          f: 0,
          parent: current,
        };
        newNode.f = newNode.g + newNode.h;

        openSet.push(newNode);
      }
    }
  }

  // No path found
  return [];
}

/**
 * Reconstruct path from goal node
 */
function reconstructPath(goalNode: PathNode): Path {
  const path: Path = [];
  let current: PathNode | null = goalNode;

  while (current !== null) {
    path.unshift({ x: current.x, y: current.y });
    current = current.parent;
  }

  return path;
}

/**
 * Get walkable neighbors of a position
 */
function getNeighbors(grid: Grid, x: number, y: number): Position[] {
  const neighbors: Position[] = [];

  // Four cardinal directions (no diagonals for simpler movement)
  const directions = [
    { x: 0, y: -1 }, // North
    { x: 1, y: 0 }, // East
    { x: 0, y: 1 }, // South
    { x: -1, y: 0 }, // West
  ];

  for (const dir of directions) {
    const nx = x + dir.x;
    const ny = y + dir.y;

    if (isWalkable(grid, nx, ny)) {
      neighbors.push({ x: nx, y: ny });
    }
  }

  return neighbors;
}

/**
 * Get tile movement cost
 */
function getTileCost(grid: Grid, x: number, y: number): number {
  const tile = getTile(grid, x, y);
  if (!tile) return TILE_COSTS.default;

  // Prefer paths
  if (tile.type === 'path') {
    return TILE_COSTS.path;
  }

  // Empty tiles
  if (tile.type === 'empty') {
    return TILE_COSTS.empty;
  }

  return TILE_COSTS.default;
}

/**
 * Manhattan distance heuristic
 */
export function manhattanDistance(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/**
 * Euclidean distance
 */
export function euclideanDistance(a: Position, b: Position): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Create position key for set/map lookups
 */
function positionKey(x: number, y: number): string {
  return `${x},${y}`;
}

// ============================================================================
// PATH CACHING
// ============================================================================

/**
 * Path cache (improves performance for repeated pathfinding)
 */
class PathCache {
  private cache: Map<string, CachedPath> = new Map();

  /**
   * Generate cache key
   */
  private getCacheKey(start: Position, end: Position): string {
    return `${positionKey(start.x, start.y)}->${positionKey(end.x, end.y)}`;
  }

  /**
   * Get cached path
   */
  get(start: Position, end: Position): Path | null {
    const key = this.getCacheKey(start, end);
    const cached = this.cache.get(key);

    if (!cached) return null;

    // Check if cache is stale
    const age = Date.now() - cached.timestamp;
    if (age > CACHE_TTL) {
      this.cache.delete(key);
      return null;
    }

    return cached.path;
  }

  /**
   * Set cached path
   */
  set(start: Position, end: Position, path: Path): void {
    const key = this.getCacheKey(start, end);
    this.cache.set(key, {
      start,
      end,
      path,
      timestamp: Date.now(),
    });
  }

  /**
   * Clear entire cache (called when grid changes)
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Remove stale entries
   */
  cleanup(): void {
    const now = Date.now();
    for (const [key, cached] of this.cache.entries()) {
      const age = now - cached.timestamp;
      if (age > CACHE_TTL) {
        this.cache.delete(key);
      }
    }
  }
}

/**
 * Global path cache instance
 */
const pathCache = new PathCache();

/**
 * Find path with caching
 *
 * @param grid - Farm grid
 * @param start - Start position
 * @param end - End position
 * @param useCache - Use cached paths if available
 * @returns Path from start to end
 */
export function findPathCached(
  grid: Grid,
  start: Position,
  end: Position,
  useCache: boolean = true
): Path {
  // Check cache
  if (useCache) {
    const cached = pathCache.get(start, end);
    if (cached) {
      return cached;
    }
  }

  // Compute path
  const path = findPath(grid, start, end);

  // Cache result
  if (path.length > 0) {
    pathCache.set(start, end, path);
  }

  return path;
}

/**
 * Invalidate path cache (call when grid changes)
 */
export function invalidatePathCache(): void {
  pathCache.clear();
}

/**
 * Cleanup stale cache entries
 */
export function cleanupPathCache(): void {
  pathCache.cleanup();
}

// ============================================================================
// SMOOTH MOVEMENT
// ============================================================================

/**
 * Smooth movement state
 */
export interface MovementState {
  /** Current position (exact, may be between tiles) */
  currentPosition: { x: number; y: number };

  /** Target position (next waypoint in path) */
  targetPosition: Position;

  /** Movement speed (tiles per second) */
  speed: number;

  /** Path to follow */
  path: Path;

  /** Current path index */
  pathIndex: number;
}

/**
 * Create movement state
 */
export function createMovementState(
  startPosition: Position,
  targetPosition: Position,
  speed: number,
  path: Path
): MovementState {
  return {
    currentPosition: { x: startPosition.x, y: startPosition.y },
    targetPosition,
    speed,
    path,
    pathIndex: 0,
  };
}

/**
 * Update smooth movement
 *
 * Interpolates position along path based on speed.
 *
 * @param state - Movement state
 * @param deltaTime - Time elapsed since last update (seconds)
 * @returns Updated movement state and whether destination reached
 */
export function updateMovement(
  state: MovementState,
  deltaTime: number
): { state: MovementState; reachedDestination: boolean } {
  if (state.pathIndex >= state.path.length) {
    return { state, reachedDestination: true };
  }

  const target = state.path[state.pathIndex];

  // Calculate movement delta
  const dx = target.x - state.currentPosition.x;
  const dy = target.y - state.currentPosition.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance < 0.01) {
    // Reached current waypoint, advance to next
    state.pathIndex++;

    if (state.pathIndex >= state.path.length) {
      return { state, reachedDestination: true };
    }

    state.targetPosition = state.path[state.pathIndex];
    return updateMovement(state, deltaTime);
  }

  // Move toward target
  const moveDistance = state.speed * deltaTime;
  const moveRatio = Math.min(moveDistance / distance, 1);

  state.currentPosition.x += dx * moveRatio;
  state.currentPosition.y += dy * moveRatio;

  return { state, reachedDestination: false };
}

/**
 * Get movement direction (for animation)
 *
 * @param state - Movement state
 * @returns Direction string: 'up', 'down', 'left', 'right', or 'idle'
 */
export function getMovementDirection(state: MovementState): string {
  if (state.pathIndex >= state.path.length) {
    return 'idle';
  }

  const target = state.path[state.pathIndex];
  const dx = target.x - state.currentPosition.x;
  const dy = target.y - state.currentPosition.y;

  // Determine primary direction
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 'right' : 'left';
  } else {
    return dy > 0 ? 'down' : 'up';
  }
}

// ============================================================================
// SOFT COLLISION (ZOMBIE PUSHING)
// ============================================================================

/**
 * Apply soft collision between zombies
 *
 * Zombies push each other slightly when too close.
 *
 * @param zombiePositions - Array of zombie positions
 * @param zombieIndex - Index of zombie to update
 * @param pushStrength - How strong the push (0-1)
 * @returns Adjusted position
 */
export function applySoftCollision(
  zombiePositions: { x: number; y: number }[],
  zombieIndex: number,
  pushStrength: number = 0.1
): { x: number; y: number } {
  const zombie = zombiePositions[zombieIndex];
  const minDistance = 0.5; // tiles

  let pushX = 0;
  let pushY = 0;

  // Check all other zombies
  for (let i = 0; i < zombiePositions.length; i++) {
    if (i === zombieIndex) continue;

    const other = zombiePositions[i];
    const dx = zombie.x - other.x;
    const dy = zombie.y - other.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < minDistance && distance > 0) {
      // Push away
      const pushFactor = (minDistance - distance) / distance;
      pushX += dx * pushFactor * pushStrength;
      pushY += dy * pushFactor * pushStrength;
    }
  }

  return {
    x: zombie.x + pushX,
    y: zombie.y + pushY,
  };
}

// ============================================================================
// PERFORMANCE OPTIMIZATION
// ============================================================================

/**
 * Stagger zombie updates to avoid updating all at once
 *
 * Distributes zombie pathfinding/movement updates across frames.
 *
 * @param zombieCount - Total number of zombies
 * @param maxPerFrame - Maximum zombies to update per frame
 * @param currentFrame - Current frame number
 * @returns Array of zombie indices to update this frame
 */
export function getZombiesToUpdateThisFrame(
  zombieCount: number,
  maxPerFrame: number,
  currentFrame: number
): number[] {
  const indices: number[] = [];
  const frameOffset = currentFrame % Math.ceil(zombieCount / maxPerFrame);

  for (let i = 0; i < maxPerFrame; i++) {
    const index = frameOffset * maxPerFrame + i;
    if (index < zombieCount) {
      indices.push(index);
    }
  }

  return indices;
}

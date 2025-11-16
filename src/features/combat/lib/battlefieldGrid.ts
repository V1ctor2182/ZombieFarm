/**
 * Battlefield Grid System
 *
 * Implements Phase 9.2 - Battlefield Grid System
 *
 * Provides grid-based coordinate system for the combat battlefield:
 * - Zone boundaries (zombie spawn, combat, enemy spawn)
 * - Coordinate conversion utilities (pixel ↔ grid)
 * - Pathfinding integration
 * - Obstacle placement and collision detection
 *
 * Authority: META/LAYOUTS/LAYOUT-COMBAT.md Section "Battlefield Layout"
 */

import type { Position } from '../../../types/global';
import type { Obstacle } from '../../../types/combat';

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Battlefield dimensions (pixels)
 */
export const BATTLEFIELD_DIMENSIONS = {
  WIDTH: 1920,
  HEIGHT: 1080,
} as const;

/**
 * Grid tile size (for pathfinding and positioning)
 */
export const TILE_SIZE = 64;

/**
 * Grid dimensions (tiles)
 */
export const GRID_DIMENSIONS = {
  WIDTH: Math.floor(BATTLEFIELD_DIMENSIONS.WIDTH / TILE_SIZE), // 30 tiles
  HEIGHT: Math.floor(BATTLEFIELD_DIMENSIONS.HEIGHT / TILE_SIZE), // 16 tiles
} as const;

/**
 * Zone boundaries (pixel coordinates)
 */
export const ZONE_BOUNDARIES = {
  ZOMBIE_SPAWN: {
    minX: 0,
    maxX: 200,
    minY: 0,
    maxY: BATTLEFIELD_DIMENSIONS.HEIGHT,
  },
  COMBAT: {
    minX: 200,
    maxX: 1700,
    minY: 0,
    maxY: BATTLEFIELD_DIMENSIONS.HEIGHT,
  },
  ENEMY_SPAWN: {
    minX: 1700,
    maxX: BATTLEFIELD_DIMENSIONS.WIDTH,
    minY: 0,
    maxY: BATTLEFIELD_DIMENSIONS.HEIGHT,
  },
} as const;

/**
 * Lane configuration (Y positions for different unit types)
 */
export const LANE_CONFIG = {
  GROUND_MELEE: { minY: 600, maxY: 800 }, // Ground-based melee units
  RANGED: { minY: 650, maxY: 650 }, // Ranged units (slightly elevated perspective)
  FLYING: { minY: 300, maxY: 500 }, // Flying units (if implemented)
} as const;

// ============================================================================
// TYPES
// ============================================================================

/**
 * Zone type
 */
export type ZoneType = 'zombie_spawn' | 'combat' | 'enemy_spawn';

/**
 * Grid cell
 */
export interface GridCell {
  /** Grid coordinates */
  readonly x: number;
  readonly y: number;

  /** Is this cell walkable? */
  walkable: boolean;

  /** Obstacle ID occupying this cell (if any) */
  obstacleId: string | null;

  /** Cost for pathfinding (default: 1) */
  cost: number;
}

/**
 * Pathfinding result
 */
export interface PathfindingResult {
  /** Path exists? */
  found: boolean;

  /** Waypoints (pixel coordinates) */
  path: Position[];

  /** Total path distance */
  distance: number;
}

// ============================================================================
// BATTLEFIELD GRID CLASS
// ============================================================================

/**
 * BattlefieldGrid
 *
 * Manages the battlefield grid system for combat positioning and pathfinding.
 */
export class BattlefieldGrid {
  /** Grid cells (2D array) */
  private cells: GridCell[][] = [];

  /** Obstacle positions */
  private obstacles: Map<string, Obstacle> = new Map();

  constructor() {
    this.initializeGrid();
  }

  // ==========================================================================
  // INITIALIZATION
  // ==========================================================================

  /**
   * Initialize grid with default walkable cells
   */
  private initializeGrid(): void {
    this.cells = [];

    for (let y = 0; y < GRID_DIMENSIONS.HEIGHT; y++) {
      this.cells[y] = [];
      for (let x = 0; x < GRID_DIMENSIONS.WIDTH; x++) {
        this.cells[y][x] = {
          x,
          y,
          walkable: true,
          obstacleId: null,
          cost: 1,
        };
      }
    }
  }

  /**
   * Place obstacles on grid
   */
  public placeObstacles(obstacles: readonly Obstacle[]): void {
    // Clear existing obstacles
    this.obstacles.clear();
    this.cells.forEach((row) => {
      row.forEach((cell) => {
        cell.walkable = true;
        cell.obstacleId = null;
      });
    });

    // Place new obstacles
    obstacles.forEach((obstacle) => {
      if (obstacle.isDestroyed) return;

      this.obstacles.set(obstacle.id, obstacle);

      // Mark grid cells as unwalkable
      const gridPos = this.pixelToGrid(obstacle.position.x, obstacle.position.y);

      // Assume obstacles occupy 2x2 grid cells (can be adjusted per obstacle type)
      const obstacleSize = this.getObstacleSize(obstacle.type);

      for (let dy = 0; dy < obstacleSize.height; dy++) {
        for (let dx = 0; dx < obstacleSize.width; dx++) {
          const cellX = gridPos.x + dx;
          const cellY = gridPos.y + dy;

          if (this.isValidGridPosition(cellX, cellY)) {
            this.cells[cellY][cellX].walkable = false;
            this.cells[cellY][cellX].obstacleId = obstacle.id;
          }
        }
      }
    });
  }

  /**
   * Get obstacle size in grid cells
   */
  private getObstacleSize(obstacleType: string): { width: number; height: number } {
    switch (obstacleType) {
      case 'wall':
        return { width: 4, height: 2 }; // 4x2 cells
      case 'gate':
        return { width: 3, height: 2 }; // 3x2 cells
      case 'tower':
        return { width: 2, height: 3 }; // 2x3 cells
      default:
        return { width: 2, height: 2 }; // Default 2x2
    }
  }

  // ==========================================================================
  // COORDINATE CONVERSION
  // ==========================================================================

  /**
   * Convert pixel coordinates to grid coordinates
   */
  public pixelToGrid(pixelX: number, pixelY: number): Position {
    return {
      x: Math.floor(pixelX / TILE_SIZE),
      y: Math.floor(pixelY / TILE_SIZE),
    };
  }

  /**
   * Convert grid coordinates to pixel coordinates (center of tile)
   */
  public gridToPixel(gridX: number, gridY: number): Position {
    return {
      x: gridX * TILE_SIZE + TILE_SIZE / 2,
      y: gridY * TILE_SIZE + TILE_SIZE / 2,
    };
  }

  /**
   * Snap pixel position to nearest grid cell
   */
  public snapToGrid(pixelX: number, pixelY: number): Position {
    const gridPos = this.pixelToGrid(pixelX, pixelY);
    return this.gridToPixel(gridPos.x, gridPos.y);
  }

  // ==========================================================================
  // ZONE UTILITIES
  // ==========================================================================

  /**
   * Check if position is in specific zone
   */
  public isInZone(position: Position, zone: ZoneType): boolean {
    const boundaries = ZONE_BOUNDARIES[zone.toUpperCase() as keyof typeof ZONE_BOUNDARIES];

    return (
      position.x >= boundaries.minX &&
      position.x <= boundaries.maxX &&
      position.y >= boundaries.minY &&
      position.y <= boundaries.maxY
    );
  }

  /**
   * Get zone type for position
   */
  public getZone(position: Position): ZoneType {
    if (this.isInZone(position, 'zombie_spawn')) return 'zombie_spawn';
    if (this.isInZone(position, 'enemy_spawn')) return 'enemy_spawn';
    return 'combat';
  }

  /**
   * Get spawn position for zombie at deployment index
   */
  public getZombieSpawnPosition(deploymentIndex: number): Position {
    // Zombies spawn on left edge, staggered vertically
    const baseY = BATTLEFIELD_DIMENSIONS.HEIGHT / 2;
    const spacing = 60; // pixels between zombies

    return {
      x: 100, // Left spawn zone
      y: baseY + (deploymentIndex - 2) * spacing, // Center around middle
    };
  }

  /**
   * Get spawn position for enemy
   */
  public getEnemySpawnPosition(enemyType: string, index: number): Position {
    // Enemies spawn on right edge based on type
    const baseY = BATTLEFIELD_DIMENSIONS.HEIGHT / 2;
    const spacing = 60;

    let x = 1800; // Default right spawn

    if (enemyType === 'melee' || enemyType === 'peasant' || enemyType === 'soldier') {
      x = 1600; // Front line
    } else if (enemyType === 'ranged' || enemyType === 'archer') {
      x = 1750; // Back line
    } else if (enemyType === 'boss' || enemyType === 'elite') {
      x = 1850; // Very back
    }

    return {
      x,
      y: baseY + (index - 2) * spacing,
    };
  }

  // ==========================================================================
  // PATHFINDING
  // ==========================================================================

  /**
   * Check if grid position is valid (within bounds)
   */
  public isValidGridPosition(x: number, y: number): boolean {
    return x >= 0 && x < GRID_DIMENSIONS.WIDTH && y >= 0 && y < GRID_DIMENSIONS.HEIGHT;
  }

  /**
   * Check if grid cell is walkable
   */
  public isWalkable(gridX: number, gridY: number): boolean {
    if (!this.isValidGridPosition(gridX, gridY)) return false;
    return this.cells[gridY][gridX].walkable;
  }

  /**
   * Check if pixel position is walkable
   */
  public isWalkablePixel(pixelX: number, pixelY: number): boolean {
    const gridPos = this.pixelToGrid(pixelX, pixelY);
    return this.isWalkable(gridPos.x, gridPos.y);
  }

  /**
   * Find path between two positions using A* pathfinding
   */
  public findPath(start: Position, end: Position): PathfindingResult {
    const startGrid = this.pixelToGrid(start.x, start.y);
    const endGrid = this.pixelToGrid(end.x, end.y);

    // Simple A* implementation
    const openSet: PathNode[] = [];
    const closedSet: Set<string> = new Set();
    const cameFrom: Map<string, PathNode> = new Map();

    const startNode: PathNode = {
      x: startGrid.x,
      y: startGrid.y,
      g: 0,
      h: this.heuristic(startGrid, endGrid),
      f: 0,
    };
    startNode.f = startNode.g + startNode.h;

    openSet.push(startNode);

    while (openSet.length > 0) {
      // Get node with lowest f score
      openSet.sort((a, b) => a.f - b.f);
      const current = openSet.shift()!;

      const currentKey = `${current.x},${current.y}`;

      // Reached goal?
      if (current.x === endGrid.x && current.y === endGrid.y) {
        return this.reconstructPath(cameFrom, current, start, end);
      }

      closedSet.add(currentKey);

      // Check neighbors
      const neighbors = this.getNeighbors(current.x, current.y);

      for (const neighbor of neighbors) {
        const neighborKey = `${neighbor.x},${neighbor.y}`;

        if (closedSet.has(neighborKey)) continue;
        if (!this.isWalkable(neighbor.x, neighbor.y)) continue;

        const tentativeG = current.g + this.cells[neighbor.y][neighbor.x].cost;

        const existingNode = openSet.find((n) => n.x === neighbor.x && n.y === neighbor.y);

        if (!existingNode) {
          const newNode: PathNode = {
            x: neighbor.x,
            y: neighbor.y,
            g: tentativeG,
            h: this.heuristic(neighbor, endGrid),
            f: 0,
          };
          newNode.f = newNode.g + newNode.h;

          openSet.push(newNode);
          cameFrom.set(neighborKey, current);
        } else if (tentativeG < existingNode.g) {
          existingNode.g = tentativeG;
          existingNode.f = existingNode.g + existingNode.h;
          cameFrom.set(neighborKey, current);
        }
      }
    }

    // No path found
    return {
      found: false,
      path: [],
      distance: Infinity,
    };
  }

  /**
   * Get neighbor cells (4-directional)
   */
  private getNeighbors(x: number, y: number): Position[] {
    const neighbors: Position[] = [];

    const directions = [
      { x: 1, y: 0 }, // Right
      { x: -1, y: 0 }, // Left
      { x: 0, y: 1 }, // Down
      { x: 0, y: -1 }, // Up
    ];

    directions.forEach((dir) => {
      const nx = x + dir.x;
      const ny = y + dir.y;

      if (this.isValidGridPosition(nx, ny)) {
        neighbors.push({ x: nx, y: ny });
      }
    });

    return neighbors;
  }

  /**
   * Heuristic function (Manhattan distance)
   */
  private heuristic(a: Position, b: Position): number {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  /**
   * Reconstruct path from A* search
   */
  private reconstructPath(
    cameFrom: Map<string, PathNode>,
    current: PathNode,
    startPixel: Position,
    endPixel: Position
  ): PathfindingResult {
    const pathGrid: PathNode[] = [current];

    let currentKey = `${current.x},${current.y}`;

    while (cameFrom.has(currentKey)) {
      const prev = cameFrom.get(currentKey)!;
      pathGrid.unshift(prev);
      currentKey = `${prev.x},${prev.y}`;
    }

    // Convert grid path to pixel path
    const pathPixel: Position[] = pathGrid.map((node) => this.gridToPixel(node.x, node.y));

    // Add start and end positions
    pathPixel[0] = startPixel;
    pathPixel[pathPixel.length - 1] = endPixel;

    // Calculate total distance
    let totalDistance = 0;
    for (let i = 0; i < pathPixel.length - 1; i++) {
      const dx = pathPixel[i + 1].x - pathPixel[i].x;
      const dy = pathPixel[i + 1].y - pathPixel[i].y;
      totalDistance += Math.sqrt(dx * dx + dy * dy);
    }

    return {
      found: true,
      path: pathPixel,
      distance: totalDistance,
    };
  }

  /**
   * Check if straight-line path exists (no obstacles)
   */
  public hasDirectPath(start: Position, end: Position): boolean {
    // Simplified Bresenham's line algorithm
    const startGrid = this.pixelToGrid(start.x, start.y);
    const endGrid = this.pixelToGrid(end.x, end.y);

    const dx = Math.abs(endGrid.x - startGrid.x);
    const dy = Math.abs(endGrid.y - startGrid.y);

    const sx = startGrid.x < endGrid.x ? 1 : -1;
    const sy = startGrid.y < endGrid.y ? 1 : -1;

    let err = dx - dy;
    let x = startGrid.x;
    let y = startGrid.y;

    while (true) {
      // Check if current cell is walkable
      if (!this.isWalkable(x, y)) {
        return false;
      }

      // Reached end?
      if (x === endGrid.x && y === endGrid.y) {
        return true;
      }

      const e2 = 2 * err;

      if (e2 > -dy) {
        err -= dy;
        x += sx;
      }

      if (e2 < dx) {
        err += dx;
        y += sy;
      }
    }
  }

  // ==========================================================================
  // COLLISION DETECTION
  // ==========================================================================

  /**
   * Get obstacle at grid position
   */
  public getObstacleAt(gridX: number, gridY: number): Obstacle | null {
    if (!this.isValidGridPosition(gridX, gridY)) return null;

    const cell = this.cells[gridY][gridX];
    if (cell.obstacleId) {
      return this.obstacles.get(cell.obstacleId) || null;
    }

    return null;
  }

  /**
   * Get obstacle at pixel position
   */
  public getObstacleAtPixel(pixelX: number, pixelY: number): Obstacle | null {
    const gridPos = this.pixelToGrid(pixelX, pixelY);
    return this.getObstacleAt(gridPos.x, gridPos.y);
  }

  /**
   * Check if position collides with any obstacle
   */
  public hasObstacle(pixelX: number, pixelY: number): boolean {
    return this.getObstacleAtPixel(pixelX, pixelY) !== null;
  }

  // ==========================================================================
  // GRID QUERIES
  // ==========================================================================

  /**
   * Get all walkable cells in zone
   */
  public getWalkableCellsInZone(zone: ZoneType): Position[] {
    const boundaries = ZONE_BOUNDARIES[zone.toUpperCase() as keyof typeof ZONE_BOUNDARIES];
    const walkableCells: Position[] = [];

    const minGridX = Math.floor(boundaries.minX / TILE_SIZE);
    const maxGridX = Math.floor(boundaries.maxX / TILE_SIZE);
    const minGridY = Math.floor(boundaries.minY / TILE_SIZE);
    const maxGridY = Math.floor(boundaries.maxY / TILE_SIZE);

    for (let y = minGridY; y <= maxGridY; y++) {
      for (let x = minGridX; x <= maxGridX; x++) {
        if (this.isValidGridPosition(x, y) && this.isWalkable(x, y)) {
          walkableCells.push({ x, y });
        }
      }
    }

    return walkableCells;
  }

  /**
   * Get nearest walkable position to target
   */
  public getNearestWalkablePosition(target: Position): Position {
    const gridPos = this.pixelToGrid(target.x, target.y);

    // If already walkable, return as-is
    if (this.isWalkable(gridPos.x, gridPos.y)) {
      return this.gridToPixel(gridPos.x, gridPos.y);
    }

    // Search in expanding rings
    for (let radius = 1; radius <= 5; radius++) {
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (Math.abs(dx) === radius || Math.abs(dy) === radius) {
            const nx = gridPos.x + dx;
            const ny = gridPos.y + dy;

            if (this.isValidGridPosition(nx, ny) && this.isWalkable(nx, ny)) {
              return this.gridToPixel(nx, ny);
            }
          }
        }
      }
    }

    // Fallback: return original position
    return target;
  }
}

// ============================================================================
// HELPER TYPES
// ============================================================================

/**
 * Path node for A* pathfinding
 */
interface PathNode {
  x: number;
  y: number;
  g: number; // Cost from start
  h: number; // Heuristic to end
  f: number; // Total cost (g + h)
}

/**
 * Collision Grid Utility
 *
 * Implements spatial partitioning using a grid-based system.
 * Reduces collision detection complexity from O(n²) to O(n) by only checking
 * nearby objects within the same or adjacent grid cells.
 *
 * Use cases:
 * - Proximity detection (player near zombies, buildings, etc.)
 * - Building placement validation (check if location is occupied)
 * - Zombie avoidance AI (zombies avoid each other)
 * - Resource gathering (find nearby resource nodes)
 *
 * Usage:
 * ```typescript
 * const grid = new CollisionGrid(64); // 64px cell size
 *
 * // Insert objects
 * zombies.forEach(zombie => grid.insert(zombie));
 *
 * // Find nearby objects
 * const nearby = grid.getNearby(playerX, playerY);
 *
 * // Clear and rebuild every frame
 * grid.clear();
 * ```
 *
 * @module features/game/lib
 */

/**
 * CollisionGrid
 *
 * Spatial partitioning grid for efficient proximity detection.
 */
export class CollisionGrid {
  private cellSize: number;
  private grid: Map<string, Set<Phaser.GameObjects.GameObject>> = new Map();

  /**
   * Create collision grid
   *
   * @param cellSize Size of each grid cell in pixels (larger = fewer cells, less precise)
   */
  constructor(cellSize: number = 64) {
    this.cellSize = cellSize;
  }

  /**
   * Get cell key for position
   */
  private getCellKey(x: number, y: number): string {
    const cellX = Math.floor(x / this.cellSize);
    const cellY = Math.floor(y / this.cellSize);
    return `${cellX},${cellY}`;
  }

  /**
   * Parse cell key back to coordinates
   */
  private parseCellKey(key: string): { cellX: number; cellY: number } {
    const [cellX, cellY] = key.split(',').map(Number);
    return { cellX, cellY };
  }

  /**
   * Insert object into grid
   */
  public insert(obj: Phaser.GameObjects.GameObject): void {
    const key = this.getCellKey(obj.x, obj.y);

    if (!this.grid.has(key)) {
      this.grid.set(key, new Set());
    }

    this.grid.get(key)!.add(obj);
  }

  /**
   * Remove object from grid
   */
  public remove(obj: Phaser.GameObjects.GameObject): void {
    const key = this.getCellKey(obj.x, obj.y);
    const cell = this.grid.get(key);

    if (cell) {
      cell.delete(obj);

      // Remove empty cells
      if (cell.size === 0) {
        this.grid.delete(key);
      }
    }
  }

  /**
   * Update object position in grid
   *
   * Call this when an object moves to a different cell.
   */
  public update(obj: Phaser.GameObjects.GameObject, oldX: number, oldY: number): void {
    const oldKey = this.getCellKey(oldX, oldY);
    const newKey = this.getCellKey(obj.x, obj.y);

    // Only update if cell changed
    if (oldKey !== newKey) {
      // Remove from old cell
      const oldCell = this.grid.get(oldKey);
      if (oldCell) {
        oldCell.delete(obj);
        if (oldCell.size === 0) {
          this.grid.delete(oldKey);
        }
      }

      // Add to new cell
      if (!this.grid.has(newKey)) {
        this.grid.set(newKey, new Set());
      }
      this.grid.get(newKey)!.add(obj);
    }
  }

  /**
   * Get all objects near a position
   *
   * Returns objects in the same cell and all 8 adjacent cells.
   */
  public getNearby(x: number, y: number, radius?: number): Phaser.GameObjects.GameObject[] {
    const nearby: Phaser.GameObjects.GameObject[] = [];
    const cellX = Math.floor(x / this.cellSize);
    const cellY = Math.floor(y / this.cellSize);

    // Determine search range (default: 3x3 grid of cells)
    const cellRadius = radius ? Math.ceil(radius / this.cellSize) : 1;

    // Check all cells within radius
    for (let dx = -cellRadius; dx <= cellRadius; dx++) {
      for (let dy = -cellRadius; dy <= cellRadius; dy++) {
        const key = `${cellX + dx},${cellY + dy}`;
        const cell = this.grid.get(key);

        if (cell) {
          nearby.push(...Array.from(cell));
        }
      }
    }

    // If radius specified, filter by actual distance
    if (radius !== undefined) {
      return nearby.filter((obj) => {
        const dx = obj.x - x;
        const dy = obj.y - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance <= radius;
      });
    }

    return nearby;
  }

  /**
   * Get objects in specific cell
   */
  public getCell(x: number, y: number): Phaser.GameObjects.GameObject[] {
    const key = this.getCellKey(x, y);
    const cell = this.grid.get(key);
    return cell ? Array.from(cell) : [];
  }

  /**
   * Check if position is occupied
   */
  public isOccupied(x: number, y: number, threshold: number = 1): boolean {
    const nearby = this.getNearby(x, y);
    return nearby.length >= threshold;
  }

  /**
   * Find nearest object to position
   */
  public findNearest(
    x: number,
    y: number,
    radius?: number
  ): Phaser.GameObjects.GameObject | null {
    const nearby = this.getNearby(x, y, radius);

    if (nearby.length === 0) return null;

    let nearest: Phaser.GameObjects.GameObject | null = null;
    let minDistance = Infinity;

    nearby.forEach((obj) => {
      const dx = obj.x - x;
      const dy = obj.y - y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < minDistance) {
        minDistance = distance;
        nearest = obj;
      }
    });

    return nearest;
  }

  /**
   * Get all objects in grid
   */
  public getAll(): Phaser.GameObjects.GameObject[] {
    const all: Phaser.GameObjects.GameObject[] = [];

    this.grid.forEach((cell) => {
      all.push(...Array.from(cell));
    });

    return all;
  }

  /**
   * Get count of objects in grid
   */
  public getCount(): number {
    let count = 0;

    this.grid.forEach((cell) => {
      count += cell.size;
    });

    return count;
  }

  /**
   * Get count of cells
   */
  public getCellCount(): number {
    return this.grid.size;
  }

  /**
   * Clear all objects from grid
   */
  public clear(): void {
    this.grid.clear();
  }

  /**
   * Debug: Get grid statistics
   */
  public getStats(): {
    totalObjects: number;
    totalCells: number;
    averageObjectsPerCell: number;
    maxObjectsInCell: number;
  } {
    const totalObjects = this.getCount();
    const totalCells = this.grid.size;

    let maxObjectsInCell = 0;

    this.grid.forEach((cell) => {
      maxObjectsInCell = Math.max(maxObjectsInCell, cell.size);
    });

    const averageObjectsPerCell = totalCells > 0 ? totalObjects / totalCells : 0;

    return {
      totalObjects,
      totalCells,
      averageObjectsPerCell: Math.round(averageObjectsPerCell * 10) / 10,
      maxObjectsInCell,
    };
  }

  /**
   * Debug: Visualize grid in console
   */
  public debugPrint(worldWidth: number, worldHeight: number): void {
    const gridWidth = Math.ceil(worldWidth / this.cellSize);
    const gridHeight = Math.ceil(worldHeight / this.cellSize);

    console.log('[CollisionGrid] Grid visualization:');
    console.log(`Cell size: ${this.cellSize}px, Grid dimensions: ${gridWidth}x${gridHeight}`);

    const stats = this.getStats();
    console.log(
      `Objects: ${stats.totalObjects}, Cells: ${stats.totalCells}, ` +
        `Avg per cell: ${stats.averageObjectsPerCell}, Max in cell: ${stats.maxObjectsInCell}`
    );

    // Print occupied cells
    const occupiedCells: string[] = [];
    this.grid.forEach((cell, key) => {
      if (cell.size > 0) {
        occupiedCells.push(`${key} (${cell.size})`);
      }
    });

    if (occupiedCells.length > 0) {
      console.log('Occupied cells:', occupiedCells.join(', '));
    }
  }
}

/**
 * Specialized grid for tracking different object types
 */
export class LayeredCollisionGrid {
  private layers: Map<string, CollisionGrid> = new Map();
  private cellSize: number;

  constructor(cellSize: number = 64) {
    this.cellSize = cellSize;
  }

  /**
   * Get or create layer
   */
  private getLayer(layerName: string): CollisionGrid {
    if (!this.layers.has(layerName)) {
      this.layers.set(layerName, new CollisionGrid(this.cellSize));
    }
    return this.layers.get(layerName)!;
  }

  /**
   * Insert object into specific layer
   */
  public insert(obj: Phaser.GameObjects.GameObject, layerName: string): void {
    this.getLayer(layerName).insert(obj);
  }

  /**
   * Get nearby objects from specific layer
   */
  public getNearby(
    x: number,
    y: number,
    layerName: string,
    radius?: number
  ): Phaser.GameObjects.GameObject[] {
    return this.getLayer(layerName).getNearby(x, y, radius);
  }

  /**
   * Get nearby objects from multiple layers
   */
  public getNearbyMultiLayer(
    x: number,
    y: number,
    layerNames: string[],
    radius?: number
  ): Phaser.GameObjects.GameObject[] {
    const all: Phaser.GameObjects.GameObject[] = [];

    layerNames.forEach((layerName) => {
      all.push(...this.getLayer(layerName).getNearby(x, y, radius));
    });

    return all;
  }

  /**
   * Clear specific layer
   */
  public clearLayer(layerName: string): void {
    this.getLayer(layerName).clear();
  }

  /**
   * Clear all layers
   */
  public clearAll(): void {
    this.layers.forEach((grid) => grid.clear());
  }

  /**
   * Get stats for all layers
   */
  public getAllStats(): Record<string, any> {
    const stats: Record<string, any> = {};

    this.layers.forEach((grid, layerName) => {
      stats[layerName] = grid.getStats();
    });

    return stats;
  }
}

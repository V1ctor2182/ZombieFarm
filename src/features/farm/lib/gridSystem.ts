/**
 * Grid System
 *
 * Implements Phase 11.2 - Grid System
 *
 * Provides grid-based coordinate system for the farm:
 * - Tile interface with type, walkability, buildability
 * - Grid initialization with obstacles
 * - Coordinate conversion utilities
 * - Grid expansion support
 * - Grid overlay for build mode
 *
 * Authority: META/LAYOUTS/LAYOUT-FARM.md Section "Farm Grid System"
 */

import type { Position } from '../../../types/global';

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Tile size in pixels (per LAYOUT-FARM.md)
 */
export const TILE_SIZE = 32;

/**
 * Initial grid dimensions (per LAYOUT-FARM.md)
 */
export const INITIAL_GRID_SIZE = {
  width: 20,
  height: 20,
} as const;

/**
 * Maximum grid dimensions (endgame expansion)
 */
export const MAX_GRID_SIZE = {
  width: 50,
  height: 50,
} as const;

// ============================================================================
// TYPES
// ============================================================================

/**
 * Tile Type
 *
 * Defines different types of tiles on the farm grid.
 */
export enum TileType {
  EMPTY = 'empty', // Default grass/dirt, nothing placed
  PLOT = 'plot', // Occupied by zombie plot
  BUILDING = 'building', // Occupied by structure
  PATH = 'path', // Player-placed walkway
  DECORATION = 'decoration', // Decorative item
  OBSTACLE = 'obstacle', // Natural obstacle (tree, rock)
  RESOURCE_NODE = 'resource_node', // Harvestable resource
  WATER = 'water', // Water tile (non-walkable)
}

/**
 * Biome Type
 *
 * Different biomes on the farm (unlocked via expansion).
 */
export enum BiomeType {
  GRAVEYARD = 'graveyard', // Starting area
  HAUNTED_FOREST = 'haunted_forest', // North expansion
  BONE_DESERT = 'bone_desert', // East expansion
  TOXIC_SWAMP = 'toxic_swamp', // South expansion
  RUINS = 'ruins', // West expansion
}

/**
 * Tile
 *
 * Represents a single tile on the farm grid.
 */
export interface Tile {
  /** Grid position */
  readonly x: number;
  readonly y: number;

  /** Tile type */
  type: TileType;

  /** Can units walk on this tile? */
  walkable: boolean;

  /** Can buildings be placed on this tile? */
  buildable: boolean;

  /** Biome this tile belongs to */
  biome: BiomeType;

  /** Occupant ID (if any) - plot, building, or resource node ID */
  occupantId: string | null;
}

/**
 * Grid
 *
 * Complete farm grid state.
 */
export interface Grid {
  /** Grid dimensions */
  readonly width: number;
  readonly height: number;

  /** All tiles (row-major order: tiles[y][x]) */
  readonly tiles: Tile[][];
}

// ============================================================================
// GRID INITIALIZATION
// ============================================================================

/**
 * Create empty grid
 *
 * Initializes a grid with all empty, walkable, buildable tiles.
 *
 * @param width - Grid width in tiles
 * @param height - Grid height in tiles
 * @param biome - Default biome for all tiles
 * @returns Initialized grid
 */
export function createEmptyGrid(
  width: number = INITIAL_GRID_SIZE.width,
  height: number = INITIAL_GRID_SIZE.height,
  biome: BiomeType = BiomeType.GRAVEYARD
): Grid {
  const tiles: Tile[][] = [];

  for (let y = 0; y < height; y++) {
    const row: Tile[] = [];
    for (let x = 0; x < width; x++) {
      row.push({
        x,
        y,
        type: TileType.EMPTY,
        walkable: true,
        buildable: true,
        biome,
        occupantId: null,
      });
    }
    tiles.push(row);
  }

  return { width, height, tiles };
}

/**
 * Create starting grid with obstacles
 *
 * Per LAYOUT-FARM.md: Starting area has dead trees, grave mounds, and rubble.
 *
 * @returns Grid with initial obstacles placed
 */
export function createStartingGrid(): Grid {
  const grid = createEmptyGrid();

  // Add edge obstacles (border the farm)
  for (let x = 0; x < grid.width; x++) {
    setTile(grid, x, 0, TileType.OBSTACLE); // Top edge
    setTile(grid, x, grid.height - 1, TileType.OBSTACLE); // Bottom edge
  }
  for (let y = 0; y < grid.height; y++) {
    setTile(grid, 0, y, TileType.OBSTACLE); // Left edge
    setTile(grid, grid.width - 1, y, TileType.OBSTACLE); // Right edge
  }

  // Add random obstacles (dead trees, rocks)
  // Per LAYOUT-FARM.md: 8-12 dead trees
  const treeCount = 8 + Math.floor(Math.random() * 5);
  for (let i = 0; i < treeCount; i++) {
    const x = 2 + Math.floor(Math.random() * (grid.width - 4));
    const y = 2 + Math.floor(Math.random() * (grid.height - 4));
    setTile(grid, x, y, TileType.OBSTACLE);
  }

  // Add resource nodes (grave mounds)
  // Per LAYOUT-FARM.md: 5-8 grave mounds
  const graveCount = 5 + Math.floor(Math.random() * 4);
  for (let i = 0; i < graveCount; i++) {
    const x = 2 + Math.floor(Math.random() * (grid.width - 4));
    const y = 2 + Math.floor(Math.random() * (grid.height - 4));
    if (getTile(grid, x, y)?.type === TileType.EMPTY) {
      setTile(grid, x, y, TileType.RESOURCE_NODE);
    }
  }

  return grid;
}

// ============================================================================
// GRID ACCESSORS
// ============================================================================

/**
 * Get tile at position
 *
 * @param grid - Grid to query
 * @param x - Grid X coordinate
 * @param y - Grid Y coordinate
 * @returns Tile at position, or null if out of bounds
 */
export function getTile(grid: Grid, x: number, y: number): Tile | null {
  if (x < 0 || x >= grid.width || y < 0 || y >= grid.height) {
    return null;
  }
  return grid.tiles[y][x];
}

/**
 * Set tile type at position
 *
 * @param grid - Grid to modify
 * @param x - Grid X coordinate
 * @param y - Grid Y coordinate
 * @param type - New tile type
 */
export function setTile(grid: Grid, x: number, y: number, type: TileType): void {
  const tile = getTile(grid, x, y);
  if (!tile) return;

  tile.type = type;

  // Update walkable/buildable based on type
  switch (type) {
    case TileType.EMPTY:
    case TileType.PATH:
      tile.walkable = true;
      tile.buildable = type === TileType.EMPTY;
      break;
    case TileType.DECORATION:
      tile.walkable = true;
      tile.buildable = false;
      break;
    case TileType.PLOT:
    case TileType.BUILDING:
    case TileType.OBSTACLE:
    case TileType.RESOURCE_NODE:
    case TileType.WATER:
      tile.walkable = false;
      tile.buildable = false;
      break;
  }
}

/**
 * Set tile occupant
 *
 * @param grid - Grid to modify
 * @param x - Grid X coordinate
 * @param y - Grid Y coordinate
 * @param occupantId - ID of occupant (plot, building, resource)
 */
export function setTileOccupant(
  grid: Grid,
  x: number,
  y: number,
  occupantId: string | null
): void {
  const tile = getTile(grid, x, y);
  if (tile) {
    tile.occupantId = occupantId;
  }
}

/**
 * Check if tile is walkable
 *
 * @param grid - Grid to query
 * @param x - Grid X coordinate
 * @param y - Grid Y coordinate
 * @returns True if tile exists and is walkable
 */
export function isWalkable(grid: Grid, x: number, y: number): boolean {
  const tile = getTile(grid, x, y);
  return tile?.walkable ?? false;
}

/**
 * Check if tile is buildable
 *
 * @param grid - Grid to query
 * @param x - Grid X coordinate
 * @param y - Grid Y coordinate
 * @returns True if tile exists and is buildable
 */
export function isBuildable(grid: Grid, x: number, y: number): boolean {
  const tile = getTile(grid, x, y);
  return tile?.buildable ?? false;
}

/**
 * Check if rectangular area is buildable
 *
 * @param grid - Grid to query
 * @param x - Top-left X coordinate
 * @param y - Top-left Y coordinate
 * @param width - Width in tiles
 * @param height - Height in tiles
 * @returns True if all tiles in area are buildable
 */
export function isAreaBuildable(
  grid: Grid,
  x: number,
  y: number,
  width: number,
  height: number
): boolean {
  for (let dy = 0; dy < height; dy++) {
    for (let dx = 0; dx < width; dx++) {
      if (!isBuildable(grid, x + dx, y + dy)) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Occupy rectangular area (for building placement)
 *
 * @param grid - Grid to modify
 * @param x - Top-left X coordinate
 * @param y - Top-left Y coordinate
 * @param width - Width in tiles
 * @param height - Height in tiles
 * @param occupantId - ID of building
 */
export function occupyArea(
  grid: Grid,
  x: number,
  y: number,
  width: number,
  height: number,
  occupantId: string
): void {
  for (let dy = 0; dy < height; dy++) {
    for (let dx = 0; dx < width; dx++) {
      setTile(grid, x + dx, y + dy, TileType.BUILDING);
      setTileOccupant(grid, x + dx, y + dy, occupantId);
    }
  }
}

/**
 * Clear rectangular area (remove building)
 *
 * @param grid - Grid to modify
 * @param x - Top-left X coordinate
 * @param y - Top-left Y coordinate
 * @param width - Width in tiles
 * @param height - Height in tiles
 */
export function clearArea(
  grid: Grid,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  for (let dy = 0; dy < height; dy++) {
    for (let dx = 0; dx < width; dx++) {
      setTile(grid, x + dx, y + dy, TileType.EMPTY);
      setTileOccupant(grid, x + dx, y + dy, null);
    }
  }
}

// ============================================================================
// COORDINATE CONVERSION
// ============================================================================

/**
 * Convert grid coordinates to pixel coordinates (center of tile)
 *
 * @param gridX - Grid X coordinate
 * @param gridY - Grid Y coordinate
 * @returns Pixel position at center of tile
 */
export function gridToPixel(gridX: number, gridY: number): Position {
  return {
    x: gridX * TILE_SIZE + TILE_SIZE / 2,
    y: gridY * TILE_SIZE + TILE_SIZE / 2,
  };
}

/**
 * Convert grid coordinates to pixel coordinates (top-left of tile)
 *
 * @param gridX - Grid X coordinate
 * @param gridY - Grid Y coordinate
 * @returns Pixel position at top-left corner of tile
 */
export function gridToPixelTopLeft(gridX: number, gridY: number): Position {
  return {
    x: gridX * TILE_SIZE,
    y: gridY * TILE_SIZE,
  };
}

/**
 * Convert pixel coordinates to grid coordinates
 *
 * @param pixelX - Pixel X coordinate
 * @param pixelY - Pixel Y coordinate
 * @returns Grid position (rounded down)
 */
export function pixelToGrid(pixelX: number, pixelY: number): Position {
  return {
    x: Math.floor(pixelX / TILE_SIZE),
    y: Math.floor(pixelY / TILE_SIZE),
  };
}

/**
 * Get grid bounds in pixels
 *
 * @param grid - Grid to query
 * @returns { width, height } in pixels
 */
export function getGridBoundsPixels(grid: Grid): { width: number; height: number } {
  return {
    width: grid.width * TILE_SIZE,
    height: grid.height * TILE_SIZE,
  };
}

// ============================================================================
// GRID EXPANSION
// ============================================================================

/**
 * Expand grid in a direction
 *
 * Per LAYOUT-FARM.md: Expansions add tiles in specific directions with new biomes.
 *
 * @param grid - Grid to expand
 * @param direction - Direction to expand ('north', 'south', 'east', 'west')
 * @param amount - Number of tiles to add
 * @param biome - Biome for new tiles
 * @returns Expanded grid
 */
export function expandGrid(
  grid: Grid,
  direction: 'north' | 'south' | 'east' | 'west',
  amount: number,
  biome: BiomeType
): Grid {
  let newWidth = grid.width;
  let newHeight = grid.height;
  let newTiles: Tile[][];

  switch (direction) {
    case 'north':
      // Add rows at top
      newHeight += amount;
      newTiles = [];
      for (let y = 0; y < amount; y++) {
        const row: Tile[] = [];
        for (let x = 0; x < grid.width; x++) {
          row.push({
            x,
            y,
            type: TileType.EMPTY,
            walkable: true,
            buildable: true,
            biome,
            occupantId: null,
          });
        }
        newTiles.push(row);
      }
      // Append existing tiles (adjust Y coordinates)
      grid.tiles.forEach((row, y) => {
        const newRow = row.map((tile) => ({ ...tile, y: y + amount }));
        newTiles.push(newRow);
      });
      break;

    case 'south':
      // Add rows at bottom
      newHeight += amount;
      newTiles = grid.tiles.map((row) => [...row]);
      for (let y = grid.height; y < newHeight; y++) {
        const row: Tile[] = [];
        for (let x = 0; x < grid.width; x++) {
          row.push({
            x,
            y,
            type: TileType.EMPTY,
            walkable: true,
            buildable: true,
            biome,
            occupantId: null,
          });
        }
        newTiles.push(row);
      }
      break;

    case 'east':
      // Add columns at right
      newWidth += amount;
      newTiles = grid.tiles.map((row, y) => {
        const newRow = [...row];
        for (let x = grid.width; x < newWidth; x++) {
          newRow.push({
            x,
            y,
            type: TileType.EMPTY,
            walkable: true,
            buildable: true,
            biome,
            occupantId: null,
          });
        }
        return newRow;
      });
      break;

    case 'west':
      // Add columns at left
      newWidth += amount;
      newTiles = grid.tiles.map((row, y) => {
        const newRow: Tile[] = [];
        for (let x = 0; x < amount; x++) {
          newRow.push({
            x,
            y,
            type: TileType.EMPTY,
            walkable: true,
            buildable: true,
            biome,
            occupantId: null,
          });
        }
        // Append existing tiles (adjust X coordinates)
        row.forEach((tile) => {
          newRow.push({ ...tile, x: tile.x + amount });
        });
        return newRow;
      });
      break;
  }

  return { width: newWidth, height: newHeight, tiles: newTiles };
}

// ============================================================================
// GRID OVERLAY (Build Mode)
// ============================================================================

/**
 * Grid overlay configuration
 */
export const GRID_OVERLAY_CONFIG = {
  /** Line color (semi-transparent white) */
  lineColor: 0xffffff,
  lineAlpha: 0.3,

  /** Line width */
  lineWidth: 1,

  /** Buildable tile highlight */
  buildableColor: 0x00ff00,
  buildableAlpha: 0.2,

  /** Non-buildable tile highlight */
  nonBuildableColor: 0xff0000,
  nonBuildableAlpha: 0.2,
} as const;

/**
 * Render grid overlay
 *
 * Draws semi-transparent grid lines for build mode.
 *
 * @param graphics - Phaser Graphics object to draw on
 * @param grid - Grid to render
 * @param showBuildable - Highlight buildable/non-buildable tiles
 */
export function renderGridOverlay(
  graphics: Phaser.GameObjects.Graphics,
  grid: Grid,
  showBuildable: boolean = false
): void {
  graphics.clear();

  const bounds = getGridBoundsPixels(grid);

  // Draw grid lines
  graphics.lineStyle(
    GRID_OVERLAY_CONFIG.lineWidth,
    GRID_OVERLAY_CONFIG.lineColor,
    GRID_OVERLAY_CONFIG.lineAlpha
  );

  // Vertical lines
  for (let x = 0; x <= grid.width; x++) {
    const pixelX = x * TILE_SIZE;
    graphics.lineBetween(pixelX, 0, pixelX, bounds.height);
  }

  // Horizontal lines
  for (let y = 0; y <= grid.height; y++) {
    const pixelY = y * TILE_SIZE;
    graphics.lineBetween(0, pixelY, bounds.width, pixelY);
  }

  // Highlight buildable/non-buildable tiles
  if (showBuildable) {
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        const tile = getTile(grid, x, y);
        if (!tile) continue;

        const color = tile.buildable
          ? GRID_OVERLAY_CONFIG.buildableColor
          : GRID_OVERLAY_CONFIG.nonBuildableColor;
        const alpha = tile.buildable
          ? GRID_OVERLAY_CONFIG.buildableAlpha
          : GRID_OVERLAY_CONFIG.nonBuildableAlpha;

        graphics.fillStyle(color, alpha);
        graphics.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
  }
}

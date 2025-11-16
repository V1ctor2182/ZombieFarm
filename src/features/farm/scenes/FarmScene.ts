/**
 * FarmScene - Main Phaser Scene for Farm Rendering
 *
 * Implements Phase 11.1 - FarmScene Implementation (Phaser Core)
 *
 * Responsibilities:
 * - Scene lifecycle (preload, create, update)
 * - Grid-based coordinate system (20x20 tiles, 32x32px)
 * - Camera controls (WASD/drag panning, zoom 0.5x-2.0x)
 * - Sprite rendering with proper layering
 * - Input handling (click detection, multi-select, keyboard shortcuts)
 * - Event bridge (Phaser ↔ React state)
 *
 * Authority: META/LAYOUTS/LAYOUT-FARM.md
 */

import Phaser from 'phaser';
import type { FarmState, Zombie, Plot, Building } from '../../../types/farm';
import type { Position } from '../../../types/global';
import { ResourceNode } from '../../../types/resources';

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Grid system constants per LAYOUT-FARM.md
 */
export const GRID_CONFIG = {
  /** Initial grid dimensions */
  INITIAL_WIDTH: 20,
  INITIAL_HEIGHT: 20,

  /** Maximum grid size (endgame expansion) */
  MAX_WIDTH: 50,
  MAX_HEIGHT: 50,

  /** Tile size in pixels */
  TILE_SIZE: 32,
} as const;

/**
 * Camera configuration per LAYOUT-FARM.md
 */
export const CAMERA_CONFIG = {
  /** Zoom levels */
  MIN_ZOOM: 0.5,
  MAX_ZOOM: 2.0,
  DEFAULT_ZOOM: 1.0,

  /** Zoom transition speed */
  ZOOM_SPEED: 0.05,

  /** Pan speed (pixels per frame) */
  PAN_SPEED: 5,

  /** Edge scrolling activation zone (pixels from edge) */
  EDGE_SCROLL_ZONE: 50,

  /** Camera follow lerp factor */
  FOLLOW_LERP: 0.2,
} as const;

/**
 * Asset paths (placeholder assets for now)
 */
export const ASSET_PATHS = {
  // Tiles
  FARM_TILES: 'assets/farm/tiles.png',

  // Spritesheets
  PLOTS: 'assets/farm/plots.png',
  ZOMBIES: 'assets/farm/zombies.png',

  // Buildings
  NECROMANCER_HUT: 'assets/farm/buildings/necromancer-hut.png',
  CRYPT: 'assets/farm/buildings/crypt.png',
  BLOOD_WELL: 'assets/farm/buildings/blood-well.png',
  CORPSE_COMPOSTER: 'assets/farm/buildings/corpse-composter.png',
  MAUSOLEUM: 'assets/farm/buildings/mausoleum.png',
  BONE_MILL: 'assets/farm/buildings/bone-mill.png',
  MUTATION_LAB: 'assets/farm/buildings/mutation-lab.png',

  // Resource nodes
  BONE_PILE: 'assets/farm/resources/bone-pile.png',
  GRAVE_MOUND: 'assets/farm/resources/grave-mound.png',
  DEAD_TREE: 'assets/farm/resources/dead-tree.png',
  BLOOD_POOL: 'assets/farm/resources/blood-pool.png',
} as const;

/**
 * Sprite rendering layer names (proper Z-order)
 */
export const LAYER_NAMES = [
  'background',
  'plots',
  'buildings',
  'resourceNodes',
  'zombies',
  'particles',
  'ui',
] as const;

// ============================================================================
// TYPES
// ============================================================================

/**
 * Farm scene events emitted to React
 */
export type FarmSceneEvent =
  | { type: 'plot.clicked'; plotId: string }
  | { type: 'zombie.selected'; zombieId: string }
  | { type: 'zombies.multiselected'; zombieIds: string[] }
  | { type: 'building.clicked'; buildingType: string }
  | { type: 'resource.clicked'; resourceType: string }
  | { type: 'contextmenu.open'; position: Position; target?: { type: string; id: string } }
  | { type: 'buildmode.toggle' }
  | { type: 'crypt.open' }
  | { type: 'minimap.toggle' };

/**
 * Selection rectangle state
 */
interface SelectionRect {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  graphics: Phaser.GameObjects.Graphics;
}

// ============================================================================
// FARM SCENE CLASS
// ============================================================================

/**
 * FarmScene
 *
 * Main Phaser scene for rendering the farm grid, zombies, buildings, and plots.
 */
export class FarmScene extends Phaser.Scene {
  // Grid system
  private gridWidth: number = GRID_CONFIG.INITIAL_WIDTH;
  private gridHeight: number = GRID_CONFIG.INITIAL_HEIGHT;
  private readonly tileSize: number = GRID_CONFIG.TILE_SIZE;

  // Sprite groups (Z-ordered)
  private spriteGroups: Map<string, Phaser.GameObjects.Group> = new Map();

  // Sprite maps for quick lookup
  private plotSprites: Phaser.GameObjects.Sprite[] = [];
  private plotSpriteMap: Map<string, Phaser.GameObjects.Sprite> = new Map();
  private zombieSprites: Map<string, Phaser.GameObjects.Sprite> = new Map();
  private buildingSprites: Phaser.GameObjects.Sprite[] = [];
  private buildingSpriteMap: Map<string, Phaser.GameObjects.Sprite> = new Map();
  private resourceSprites: Phaser.GameObjects.Sprite[] = [];
  private resourceSpriteMap: Map<string, Phaser.GameObjects.Sprite> = new Map();

  // Input state
  private cursors?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };

  // Camera state
  private targetZoom: number = CAMERA_CONFIG.DEFAULT_ZOOM;
  private isDragging: boolean = false;
  private dragStartPointer: { x: number; y: number } | null = null;

  // Selection state
  private selectionRect: SelectionRect | null = null;

  // Farm state (synced from React)
  private farmState: Partial<FarmState> = {};

  // Event callback (bridge to React)
  private eventCallback?: (event: FarmSceneEvent) => void;

  constructor() {
    super({ key: 'FarmScene' });
  }

  // ==========================================================================
  // SCENE LIFECYCLE
  // ==========================================================================

  /**
   * Preload assets
   *
   * Loads all sprite sheets, images, and textures needed for farm rendering.
   */
  preload(): void {
    // Set asset path base
    this.load.setPath('public/');

    // Load tilemap (background)
    this.load.image('farm-tiles', ASSET_PATHS.FARM_TILES);

    // Load plot spritesheet
    // Frame layout: 0=empty, 1-4=growth stages, 5=ready
    this.load.spritesheet('plots', ASSET_PATHS.PLOTS, {
      frameWidth: 32,
      frameHeight: 32,
    });

    // Load zombie spritesheet
    // Different zombie types with walk/idle animations
    this.load.spritesheet('zombies', ASSET_PATHS.ZOMBIES, {
      frameWidth: 32,
      frameHeight: 48,
    });

    // Load building sprites
    this.load.image('necromancer-hut', ASSET_PATHS.NECROMANCER_HUT);
    this.load.image('crypt', ASSET_PATHS.CRYPT);
    this.load.image('blood-well', ASSET_PATHS.BLOOD_WELL);
    this.load.image('corpse-composter', ASSET_PATHS.CORPSE_COMPOSTER);
    this.load.image('mausoleum', ASSET_PATHS.MAUSOLEUM);
    this.load.image('bone-mill', ASSET_PATHS.BONE_MILL);
    this.load.image('mutation-lab', ASSET_PATHS.MUTATION_LAB);

    // Load resource node sprites
    this.load.image('bone-pile', ASSET_PATHS.BONE_PILE);
    this.load.image('grave-mound', ASSET_PATHS.GRAVE_MOUND);
    this.load.image('dead-tree', ASSET_PATHS.DEAD_TREE);
    this.load.image('blood-pool', ASSET_PATHS.BLOOD_POOL);

    // Handle loading errors gracefully
    this.load.on('loaderror', (file: any) => {
      console.warn(`[FarmScene] Failed to load asset: ${file.key}`);
    });
  }

  /**
   * Create scene
   *
   * Initializes the farm grid, camera, input handlers, and sprite groups.
   */
  create(): void {
    // Calculate farm bounds in pixels
    const farmWidth = this.gridWidth * this.tileSize;
    const farmHeight = this.gridHeight * this.tileSize;

    // Create sprite rendering groups (proper Z-order)
    LAYER_NAMES.forEach((layerName) => {
      const group = this.add.group({ name: layerName });
      this.spriteGroups.set(layerName, group);
    });

    // Set up camera
    this.cameras.main.setBounds(0, 0, farmWidth, farmHeight);
    this.cameras.main.setZoom(CAMERA_CONFIG.DEFAULT_ZOOM);
    this.cameras.main.centerOn(farmWidth / 2, farmHeight / 2);

    // Set up input
    this.setupInputHandlers();

    // Create keyboard controls
    this.cursors = this.input.keyboard?.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
    }) as any;

    // Disable right-click context menu
    this.input.mouse?.disableContextMenu();

    console.log('[FarmScene] Scene created successfully');
  }

  /**
   * Update loop
   *
   * Called every frame to update camera, sprites, and input.
   */
  update(time: number, delta: number): void {
    // Handle camera panning with keyboard
    this.updateCameraPanning();

    // Handle edge scrolling
    this.updateEdgeScrolling();

    // Smooth zoom transition
    this.updateZoomTransition();

    // Update sprite positions from farm state
    this.updateSpritesFromState();
  }

  // ==========================================================================
  // INPUT HANDLERS
  // ==========================================================================

  /**
   * Set up all input event handlers
   */
  private setupInputHandlers(): void {
    // Pointer events
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);

    // Keyboard events
    this.input.keyboard?.on('keydown', this.handleKeyPress, this);

    // Mouse wheel for zoom
    this.input.on('wheel', this.handleMouseWheel, this);
  }

  /**
   * Handle pointer down (click or drag start)
   */
  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    // Right-click: context menu
    if (pointer.rightButtonDown()) {
      this.handleRightClick(pointer);
      return;
    }

    // Shift+click: start multi-select rectangle
    if (pointer.event.shiftKey) {
      this.startSelectionRectangle(pointer);
      return;
    }

    // Middle mouse: start drag panning
    if (pointer.middleButtonDown()) {
      this.isDragging = true;
      this.dragStartPointer = { x: pointer.x, y: pointer.y };
      return;
    }

    // Left-click: check for object selection
    const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

    // Priority order: zombies > buildings > resource nodes > plots
    const clickedZombie = this.findZombieAtPosition(worldPoint.x, worldPoint.y);
    if (clickedZombie) {
      this.emitEvent({ type: 'zombie.selected', zombieId: clickedZombie });
      return;
    }

    const clickedBuilding = this.findBuildingAtPosition(worldPoint.x, worldPoint.y);
    if (clickedBuilding) {
      this.emitEvent({ type: 'building.clicked', buildingType: clickedBuilding });
      return;
    }

    const clickedResource = this.findResourceAtPosition(worldPoint.x, worldPoint.y);
    if (clickedResource) {
      this.emitEvent({ type: 'resource.clicked', resourceType: clickedResource });
      return;
    }

    const clickedPlot = this.findPlotAtPosition(worldPoint.x, worldPoint.y);
    if (clickedPlot) {
      this.emitEvent({ type: 'plot.clicked', plotId: clickedPlot });
      return;
    }
  }

  /**
   * Handle pointer move (drag or multi-select)
   */
  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    // Update selection rectangle if active
    if (this.selectionRect) {
      const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.updateSelectionRectangle(worldPoint.x, worldPoint.y);
      return;
    }

    // Handle drag panning
    if (this.isDragging && this.dragStartPointer) {
      const deltaX = pointer.x - this.dragStartPointer.x;
      const deltaY = pointer.y - this.dragStartPointer.y;

      this.cameras.main.scrollX -= deltaX / this.cameras.main.zoom;
      this.cameras.main.scrollY -= deltaY / this.cameras.main.zoom;

      this.dragStartPointer = { x: pointer.x, y: pointer.y };
    }
  }

  /**
   * Handle pointer up (click or drag end)
   */
  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    // End drag panning
    if (this.isDragging) {
      this.isDragging = false;
      this.dragStartPointer = null;
    }

    // Complete multi-select
    if (this.selectionRect) {
      this.completeMultiSelect();
    }
  }

  /**
   * Handle right-click context menu
   */
  private handleRightClick(pointer: Phaser.Input.Pointer): void {
    const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const gridPos = this.pixelToGrid(worldPoint.x, worldPoint.y);

    // Check what was right-clicked
    const clickedZombie = this.findZombieAtPosition(worldPoint.x, worldPoint.y);

    if (clickedZombie) {
      this.emitEvent({
        type: 'contextmenu.open',
        position: gridPos,
        target: { type: 'zombie', id: clickedZombie },
      });
    } else {
      this.emitEvent({
        type: 'contextmenu.open',
        position: gridPos,
      });
    }
  }

  /**
   * Handle keyboard shortcuts
   */
  private handleKeyPress(event: KeyboardEvent): void {
    switch (event.key.toLowerCase()) {
      case 'b':
        this.emitEvent({ type: 'buildmode.toggle' });
        break;
      case 'v':
        this.emitEvent({ type: 'crypt.open' });
        break;
      case 'm':
        this.emitEvent({ type: 'minimap.toggle' });
        break;
    }
  }

  /**
   * Handle mouse wheel zoom
   */
  private handleMouseWheel(
    pointer: Phaser.Input.Pointer,
    gameObjects: any[],
    deltaX: number,
    deltaY: number,
    deltaZ: number
  ): void {
    // Zoom in/out based on wheel direction
    const zoomDelta = deltaY > 0 ? -0.1 : 0.1;
    this.targetZoom = Phaser.Math.Clamp(
      this.targetZoom + zoomDelta,
      CAMERA_CONFIG.MIN_ZOOM,
      CAMERA_CONFIG.MAX_ZOOM
    );
  }

  // ==========================================================================
  // CAMERA CONTROLS
  // ==========================================================================

  /**
   * Update camera panning with WASD/Arrow keys
   */
  private updateCameraPanning(): void {
    if (!this.cursors) return;

    const panSpeed = CAMERA_CONFIG.PAN_SPEED;

    if (this.cursors.W.isDown || this.cursors.up.isDown) {
      this.cameras.main.scrollY -= panSpeed;
    }
    if (this.cursors.S.isDown || this.cursors.down.isDown) {
      this.cameras.main.scrollY += panSpeed;
    }
    if (this.cursors.A.isDown || this.cursors.left.isDown) {
      this.cameras.main.scrollX -= panSpeed;
    }
    if (this.cursors.D.isDown || this.cursors.right.isDown) {
      this.cameras.main.scrollX += panSpeed;
    }
  }

  /**
   * Update edge scrolling when mouse near screen edges
   */
  private updateEdgeScrolling(): void {
    const pointer = this.input.activePointer;
    const edgeZone = CAMERA_CONFIG.EDGE_SCROLL_ZONE;
    const panSpeed = CAMERA_CONFIG.PAN_SPEED * 0.5; // Slower for edge scroll

    if (pointer.x < edgeZone) {
      this.cameras.main.scrollX -= panSpeed;
    } else if (pointer.x > this.cameras.main.width - edgeZone) {
      this.cameras.main.scrollX += panSpeed;
    }

    if (pointer.y < edgeZone) {
      this.cameras.main.scrollY -= panSpeed;
    } else if (pointer.y > this.cameras.main.height - edgeZone) {
      this.cameras.main.scrollY += panSpeed;
    }
  }

  /**
   * Smoothly transition zoom to target
   */
  private updateZoomTransition(): void {
    const currentZoom = this.cameras.main.zoom;
    const zoomDiff = this.targetZoom - currentZoom;

    if (Math.abs(zoomDiff) > 0.01) {
      const newZoom = currentZoom + zoomDiff * CAMERA_CONFIG.ZOOM_SPEED;
      this.cameras.main.setZoom(newZoom);
    }
  }

  /**
   * Manually trigger zoom in
   */
  public handleZoomIn(): void {
    this.targetZoom = Phaser.Math.Clamp(
      this.targetZoom + 0.25,
      CAMERA_CONFIG.MIN_ZOOM,
      CAMERA_CONFIG.MAX_ZOOM
    );
  }

  /**
   * Manually trigger zoom out
   */
  public handleZoomOut(): void {
    this.targetZoom = Phaser.Math.Clamp(
      this.targetZoom - 0.25,
      CAMERA_CONFIG.MIN_ZOOM,
      CAMERA_CONFIG.MAX_ZOOM
    );
  }

  /**
   * Enable camera follow on player sprite
   */
  public enableCameraFollow(): void {
    // TODO: Implement when player sprite is added
  }

  /**
   * Disable camera follow
   */
  public disableCameraFollow(): void {
    this.cameras.main.stopFollow();
  }

  /**
   * Handle double-click to center camera
   */
  public handleDoubleClick(): void {
    // TODO: Center on player sprite when implemented
    const farmWidth = this.gridWidth * this.tileSize;
    const farmHeight = this.gridHeight * this.tileSize;
    this.cameras.main.centerOn(farmWidth / 2, farmHeight / 2);
  }

  // ==========================================================================
  // MULTI-SELECT
  // ==========================================================================

  /**
   * Start selection rectangle
   */
  private startSelectionRectangle(pointer: Phaser.Input.Pointer): void {
    const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

    const graphics = this.add.graphics();
    graphics.lineStyle(2, 0x00ff00, 0.8);
    graphics.fillStyle(0x00ff00, 0.2);

    this.selectionRect = {
      startX: worldPoint.x,
      startY: worldPoint.y,
      endX: worldPoint.x,
      endY: worldPoint.y,
      graphics,
    };
  }

  /**
   * Update selection rectangle as mouse moves
   */
  private updateSelectionRectangle(endX: number, endY: number): void {
    if (!this.selectionRect) return;

    this.selectionRect.endX = endX;
    this.selectionRect.endY = endY;

    const { startX, startY, graphics } = this.selectionRect;
    const width = endX - startX;
    const height = endY - startY;

    graphics.clear();
    graphics.lineStyle(2, 0x00ff00, 0.8);
    graphics.fillStyle(0x00ff00, 0.2);
    graphics.fillRect(startX, startY, width, height);
    graphics.strokeRect(startX, startY, width, height);
  }

  /**
   * Complete multi-select and emit selected zombies
   */
  private completeMultiSelect(): void {
    if (!this.selectionRect) return;

    const { startX, startY, endX, endY, graphics } = this.selectionRect;

    // Find all zombies within rectangle
    const selectedZombies: string[] = [];
    const minX = Math.min(startX, endX);
    const maxX = Math.max(startX, endX);
    const minY = Math.min(startY, endY);
    const maxY = Math.max(startY, endY);

    this.zombieSprites.forEach((sprite, zombieId) => {
      if (
        sprite.x >= minX &&
        sprite.x <= maxX &&
        sprite.y >= minY &&
        sprite.y <= maxY
      ) {
        selectedZombies.push(zombieId);
      }
    });

    if (selectedZombies.length > 0) {
      this.emitEvent({ type: 'zombies.multiselected', zombieIds: selectedZombies });
    }

    // Clean up
    graphics.destroy();
    this.selectionRect = null;
  }

  // ==========================================================================
  // SPRITE MANAGEMENT
  // ==========================================================================

  /**
   * Create plot sprite
   */
  private createPlotSprite(plotId: string, position: Position, state: string): void {
    const { x, y } = this.gridToPixel(position.x, position.y);

    // Frame based on state: 0=empty, 1-4=growth, 5=ready
    const frame = state === 'ready' ? 5 : state === 'planted' ? 1 : 0;

    const sprite = this.add.sprite(x, y, 'plots', frame);
    sprite.setData('plotId', plotId);

    this.plotSprites.push(sprite);
    this.plotSpriteMap.set(plotId, sprite);
    this.spriteGroups.get('plots')?.add(sprite);
  }

  /**
   * Update plot sprite when state changes
   */
  private updatePlotSprite(plotId: string, state: string): void {
    const sprite = this.plotSpriteMap.get(plotId);
    if (!sprite) return;

    const frame = state === 'ready' ? 5 : state === 'planted' ? 1 : 0;
    sprite.setFrame(frame);
  }

  /**
   * Create zombie sprite
   */
  private createZombieSprite(zombieId: string, zombieData: Partial<Zombie>): void {
    if (!zombieData.position) return;

    const { x, y } = this.gridToPixel(zombieData.position.x, zombieData.position.y);

    const sprite = this.add.sprite(x, y, 'zombies', 0);
    sprite.setData('zombieId', zombieId);

    this.zombieSprites.set(zombieId, sprite);
    this.spriteGroups.get('zombies')?.add(sprite);
  }

  /**
   * Update zombie sprite position
   */
  private updateZombiePosition(zombieId: string, position: Position): void {
    const sprite = this.zombieSprites.get(zombieId);
    if (!sprite) return;

    const { x, y } = this.gridToPixel(position.x, position.y);
    sprite.setPosition(x, y);

    // Play walk animation if position changed
    // TODO: Implement animation system
  }

  /**
   * Create building sprite
   */
  private createBuildingSprite(buildingId: string, buildingData: Partial<Building>): void {
    // TODO: Implement building sprite creation
  }

  /**
   * Create resource node sprite
   */
  private createResourceSprite(resourceId: string, resourceData: Partial<ResourceNode>): void {
    // TODO: Implement resource sprite creation
  }

  // ==========================================================================
  // OBJECT DETECTION (Click/Select)
  // ==========================================================================

  /**
   * Find zombie at pixel position
   */
  private findZombieAtPosition(x: number, y: number): string | null {
    for (const [zombieId, sprite] of this.zombieSprites.entries()) {
      const bounds = sprite.getBounds();
      if (bounds.contains(x, y)) {
        return zombieId;
      }
    }
    return null;
  }

  /**
   * Find plot at pixel position
   */
  private findPlotAtPosition(x: number, y: number): string | null {
    for (const sprite of this.plotSprites) {
      const bounds = sprite.getBounds();
      if (bounds.contains(x, y)) {
        return sprite.getData('plotId');
      }
    }
    return null;
  }

  /**
   * Find building at pixel position
   */
  private findBuildingAtPosition(x: number, y: number): string | null {
    for (const sprite of this.buildingSprites) {
      const bounds = sprite.getBounds();
      if (bounds.contains(x, y)) {
        return sprite.getData('buildingType');
      }
    }
    return null;
  }

  /**
   * Find resource node at pixel position
   */
  private findResourceAtPosition(x: number, y: number): string | null {
    for (const sprite of this.resourceSprites) {
      const bounds = sprite.getBounds();
      if (bounds.contains(x, y)) {
        return sprite.getData('resourceType');
      }
    }
    return null;
  }

  // ==========================================================================
  // GRID COORDINATE CONVERSION
  // ==========================================================================

  /**
   * Convert grid coordinates to pixel coordinates (center of tile)
   */
  private gridToPixel(gridX: number, gridY: number): { x: number; y: number } {
    return {
      x: gridX * this.tileSize + this.tileSize / 2,
      y: gridY * this.tileSize + this.tileSize / 2,
    };
  }

  /**
   * Convert pixel coordinates to grid coordinates
   */
  private pixelToGrid(pixelX: number, pixelY: number): Position {
    return {
      x: Math.floor(pixelX / this.tileSize),
      y: Math.floor(pixelY / this.tileSize),
    };
  }

  // ==========================================================================
  // STATE SYNCHRONIZATION (React ↔ Phaser)
  // ==========================================================================

  /**
   * Update sprites from farm state
   *
   * Called every frame to sync Phaser sprites with React state.
   */
  private updateSpritesFromState(): void {
    if (!this.farmState.activeZombies) return;

    // Update zombie positions
    for (const zombie of this.farmState.activeZombies) {
      if (zombie.position) {
        this.updateZombiePosition(zombie.id, zombie.position);
      }
    }
  }

  /**
   * Update from external state (called by React)
   */
  public updateFromState(newState: Partial<FarmState>): void {
    this.farmState = newState;

    // Recreate plot sprites if plots changed
    if (newState.plots) {
      this.recreatePlotSprites(newState.plots);
    }

    // Recreate zombie sprites if zombies changed
    if (newState.activeZombies) {
      this.recreateZombieSprites(newState.activeZombies);
    }
  }

  /**
   * Recreate plot sprites from state
   */
  private recreatePlotSprites(plots: readonly Plot[]): void {
    // Clear existing sprites
    this.plotSprites.forEach((sprite) => sprite.destroy());
    this.plotSprites = [];
    this.plotSpriteMap.clear();

    // Create new sprites
    plots.forEach((plot) => {
      this.createPlotSprite(plot.id, plot.position, plot.state);
    });
  }

  /**
   * Recreate zombie sprites from state
   */
  private recreateZombieSprites(zombies: readonly Zombie[]): void {
    // Clear existing sprites
    this.zombieSprites.forEach((sprite) => sprite.destroy());
    this.zombieSprites.clear();

    // Create new sprites
    zombies.forEach((zombie) => {
      if (zombie.position) {
        this.createZombieSprite(zombie.id, zombie);
      }
    });
  }

  /**
   * Handle zombie created event
   */
  public onZombieCreated(zombieData: Partial<Zombie>): void {
    if (zombieData.id && zombieData.position) {
      this.createZombieSprite(zombieData.id, zombieData);
    }
  }

  /**
   * Handle zombie died event
   */
  public onZombieDied(zombieId: string): void {
    const sprite = this.zombieSprites.get(zombieId);
    if (sprite) {
      sprite.destroy();
      this.zombieSprites.delete(zombieId);
    }
  }

  /**
   * Handle plot state changed event
   */
  public onPlotStateChanged(plotId: string, newState: string): void {
    this.updatePlotSprite(plotId, newState);
  }

  /**
   * Handle resource depleted event
   */
  public onResourceDepleted(resourceId: string): void {
    const sprite = this.resourceSpriteMap.get(resourceId);
    if (sprite) {
      sprite.setAlpha(0.5); // Fade out depleted resources
    }
  }

  // ==========================================================================
  // EVENT BRIDGE (Phaser → React)
  // ==========================================================================

  /**
   * Set event callback for Phaser → React communication
   */
  public setEventCallback(callback: (event: FarmSceneEvent) => void): void {
    this.eventCallback = callback;
  }

  /**
   * Emit event to React
   */
  private emitEvent(event: FarmSceneEvent): void {
    if (this.eventCallback) {
      this.eventCallback(event);
    }

    // Also emit as Phaser scene event
    this.events.emit(event.type, event);
  }

  // ==========================================================================
  // CLEANUP
  // ==========================================================================

  /**
   * Clean up scene resources
   */
  shutdown(): void {
    // Clear all sprite maps
    this.plotSprites = [];
    this.plotSpriteMap.clear();
    this.zombieSprites.clear();
    this.buildingSprites = [];
    this.buildingSpriteMap.clear();
    this.resourceSprites = [];
    this.resourceSpriteMap.clear();
    this.spriteGroups.clear();

    // Clear selection state
    if (this.selectionRect) {
      this.selectionRect.graphics.destroy();
      this.selectionRect = null;
    }

    super.shutdown();
  }
}

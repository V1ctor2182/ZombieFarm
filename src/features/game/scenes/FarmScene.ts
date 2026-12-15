/**
 * FarmScene
 *
 * Main farm scene where player tends to zombies, plants seeds, and manages farm.
 * Extends BaseScene for character movement and interaction.
 *
 * Phase 1: Basic scene with placeholder player (no NecromancerContainer yet)
 * Phase 2: Add NecromancerContainer, plots, zombies, buildings
 *
 * @module features/game/scenes
 */

import Phaser from 'phaser';
import { BaseScene, Interactable } from './BaseScene';
import { NecromancerContainer } from '../containers/NecromancerContainer';
import { PlotContainer } from '../containers/PlotContainer';
import { ActiveZombieContainer } from '../containers/ActiveZombieContainer';
import { BuildingContainer } from '../containers/BuildingContainer';
import { ResourceNodeContainer } from '../containers/ResourceNodeContainer';
import { Plot, Zombie, Building } from '../../../types/farm';
import { ResourceNode } from '../../../types/resources';
import { IslandType } from '../../../types/global';
import { ISLAND_CONFIG } from '../../../lib/config/islands';

/**
 * FarmScene Class
 *
 * Renders farm with Phaser, handles player movement and interactions.
 */
export class FarmScene extends BaseScene {
  // Farm-specific properties
  private gridWidth: number = 20;
  private gridHeight: number = 15;
  private tileSize: number = 32;

  // Containers
  private necromancer?: NecromancerContainer;
  private plotContainers: Map<string, PlotContainer> = new Map();
  private zombieContainers: Map<string, ActiveZombieContainer> = new Map();
  private buildingContainers: Map<string, BuildingContainer> = new Map();
  private resourceNodeContainers: Map<string, ResourceNodeContainer> = new Map();

  // Building placement mode
  private buildingPlacementMode: boolean = false;
  private buildingPreview?: BuildingContainer;

  constructor() {
    super('FarmScene');
  }

  create(): void {
    // Call parent create() to set up input, proximity, camera
    super.create();

    // Apply island theme
    this.applyIslandTheme();

    // Set camera bounds
    const worldWidth = this.gridWidth * this.tileSize;
    const worldHeight = this.gridHeight * this.tileSize;
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);

    // Create farm background
    this.createFarmBackground();

    // Create necromancer player (Phase 2 - NecromancerContainer)
    this.createNecromancer();

    // Create plots from game state
    this.createPlots();

    // Create active zombies from game state
    this.createActiveZombies();

    // Create buildings from game state
    this.createBuildings();

    // Create resource nodes from game state
    this.createResourceNodes();

    // Set camera to follow player
    if (this.player) {
      this.setCameraFollow(this.player);
    }

    // Add UI text for instructions
    this.createInstructionsText();

    // Debug: Log interactables
    console.log('[FarmScene] Created scene with', this.interactables.length, 'interactables:', this.interactables);
  }

  /**
   * Apply island theme (background color, fog, etc.)
   */
  private applyIslandTheme(): void {
    // Get current island from game state
    const currentIsland =
      this.gameState?.context?.world?.currentIsland || IslandType.GRAVEYARD_FARM;
    const islandConfig = ISLAND_CONFIG[currentIsland];

    // Apply background color
    this.cameras.main.setBackgroundColor(islandConfig.themeConfig.backgroundColor);

    // TODO Phase 4: Add fog overlay, ambient sound, music
    // TODO Phase 4: Load island-specific tileset
    // this.load.image(islandConfig.themeConfig.tileset, ...);
  }

  /**
   * Create farm background (grid)
   */
  private createFarmBackground(): void {
    const graphics = this.add.graphics();

    // Dark soil background
    graphics.fillStyle(0x2d1b00, 1);
    graphics.fillRect(0, 0, this.gridWidth * this.tileSize, this.gridHeight * this.tileSize);

    // Grid lines
    graphics.lineStyle(1, 0x4a3520, 0.3);
    for (let x = 0; x <= this.gridWidth; x++) {
      graphics.lineBetween(x * this.tileSize, 0, x * this.tileSize, this.gridHeight * this.tileSize);
    }
    for (let y = 0; y <= this.gridHeight; y++) {
      graphics.lineBetween(0, y * this.tileSize, this.gridWidth * this.tileSize, y * this.tileSize);
    }
  }

  /**
   * Create necromancer player (Phase 2 - NecromancerContainer)
   */
  private createNecromancer(): void {
    const startX = (this.gridWidth * this.tileSize) / 2;
    const startY = (this.gridHeight * this.tileSize) / 2;

    this.necromancer = new NecromancerContainer(this, startX, startY);
    this.player = this.necromancer;
  }

  /**
   * Create plots from game state
   */
  private createPlots(): void {
    // Get plots from game state
    const farmState = this.gameState?.context?.farm;

    if (!farmState || !farmState.plots) {
      // No farm state, create test plots as fallback
      this.createTestPlots();
      return;
    }

    // Create PlotContainer for each plot in state
    farmState.plots.forEach((plot: Plot) => {
      const plotContainer = new PlotContainer(this, plot, this.tileSize);
      this.plotContainers.set(plot.id, plotContainer);

      // Register as interactable
      this.registerInteractable({
        id: plot.id,
        type: 'plot',
        x: plotContainer.x,
        y: plotContainer.y,
        sprite: plotContainer,
      });
    });
  }

  /**
   * Create test plots (fallback when no game state)
   */
  private createTestPlots(): void {
    // Create a few test plots at specific positions
    const testPlotData: Plot[] = [
      {
        id: 'plot_0',
        position: { x: 3, y: 5 },
        state: 0, // EMPTY
        plantedSeed: null,
        plantedAt: null,
        baseGrowthTime: null,
        growthTimeRemaining: null,
        isWatered: false,
        isFertilized: false,
        zombieId: null,
      },
      {
        id: 'plot_1',
        position: { x: 5, y: 5 },
        state: 0, // EMPTY
        plantedSeed: null,
        plantedAt: null,
        baseGrowthTime: null,
        growthTimeRemaining: null,
        isWatered: false,
        isFertilized: false,
        zombieId: null,
      },
      {
        id: 'plot_2',
        position: { x: 7, y: 5 },
        state: 1, // PLANTED (for testing)
        plantedSeed: 'shambler',
        plantedAt: Date.now() - 60000,
        baseGrowthTime: 120000,
        growthTimeRemaining: 60000,
        isWatered: false,
        isFertilized: false,
        zombieId: null,
      },
      {
        id: 'plot_3',
        position: { x: 3, y: 7 },
        state: 0, // EMPTY
        plantedSeed: null,
        plantedAt: null,
        baseGrowthTime: null,
        growthTimeRemaining: null,
        isWatered: false,
        isFertilized: false,
        zombieId: null,
      },
      {
        id: 'plot_4',
        position: { x: 5, y: 7 },
        state: 2, // READY (for testing)
        plantedSeed: 'runner',
        plantedAt: Date.now() - 120000,
        baseGrowthTime: 120000,
        growthTimeRemaining: 0,
        isWatered: true,
        isFertilized: false,
        zombieId: 'zombie_test_1',
      },
      {
        id: 'plot_5',
        position: { x: 7, y: 7 },
        state: 0, // EMPTY
        plantedSeed: null,
        plantedAt: null,
        baseGrowthTime: null,
        growthTimeRemaining: null,
        isWatered: false,
        isFertilized: false,
        zombieId: null,
      },
    ];

    testPlotData.forEach((plot) => {
      const plotContainer = new PlotContainer(this, plot, this.tileSize);
      this.plotContainers.set(plot.id, plotContainer);

      this.registerInteractable({
        id: plot.id,
        type: 'plot',
        x: plotContainer.x,
        y: plotContainer.y,
        sprite: plotContainer,
      });
    });
  }

  /**
   * Create active zombies from game state
   */
  private createActiveZombies(): void {
    // Get active zombies from game state
    const farmState = this.gameState?.context?.farm;

    if (!farmState || !farmState.activeZombies) {
      // No zombies in state
      return;
    }

    const farmBounds = {
      width: this.gridWidth,
      height: this.gridHeight,
      tileSize: this.tileSize,
    };

    // Create ActiveZombieContainer for each zombie
    farmState.activeZombies.forEach((zombie: Zombie) => {
      const zombieContainer = new ActiveZombieContainer(this, zombie, farmBounds);
      this.zombieContainers.set(zombie.id, zombieContainer);

      // Register as interactable
      this.registerInteractable({
        id: zombie.id,
        type: 'zombie',
        x: zombieContainer.x,
        y: zombieContainer.y,
        sprite: zombieContainer,
      });
    });
  }

  /**
   * Create buildings from game state
   */
  private createBuildings(): void {
    const farmState = this.gameState?.context?.farm;

    if (!farmState || !farmState.buildings) {
      return;
    }

    // Create BuildingContainer for each building
    farmState.buildings.forEach((building: Building) => {
      const buildingContainer = new BuildingContainer(this, building, this.tileSize);
      this.buildingContainers.set(building.id, buildingContainer);

      // Register as interactable
      this.registerInteractable({
        id: building.id,
        type: 'building',
        x: buildingContainer.x,
        y: buildingContainer.y,
        sprite: buildingContainer,
      });
    });
  }

  /**
   * Create resource nodes from game state
   */
  private createResourceNodes(): void {
    const farmState = this.gameState?.context?.farm;

    if (!farmState || !farmState.resourceNodes) {
      return;
    }

    // Create ResourceNodeContainer for each node
    farmState.resourceNodes.forEach((resourceNode: ResourceNode) => {
      const nodeContainer = new ResourceNodeContainer(this, resourceNode, this.tileSize);
      this.resourceNodeContainers.set(resourceNode.id, nodeContainer);

      // Register as interactable
      this.registerInteractable({
        id: resourceNode.id,
        type: 'resource',
        x: nodeContainer.x,
        y: nodeContainer.y,
        sprite: nodeContainer,
      });
    });
  }

  /**
   * Create instructions text
   */
  private createInstructionsText(): void {
    const instructions = this.add.text(10, 10, 'WASD/Arrows to move\nE/Space to interact', {
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 8, y: 4 },
    });
    instructions.setScrollFactor(0); // Fixed to camera
    instructions.setDepth(1000);
  }

  /**
   * Handle interaction with objects (override from BaseScene)
   */
  protected onInteract(interactable: Interactable): void {
    console.log(`Interacting with ${interactable.type}: ${interactable.id}`);

    // Clear action pressed state
    this.inputManager.clearActionPressed();

    // Dispatch to React layer to open modal based on type
    switch (interactable.type) {
      case 'plot':
        this.openPlantModal(interactable.id);
        break;
      case 'building':
        this.openBuildingModal(interactable.id);
        break;
      case 'resource':
        this.startResourceGathering(interactable.id);
        break;
      case 'zombie':
        this.openZombieModal(interactable.id);
        break;
    }
  }

  /**
   * Open plant modal (dispatch to React)
   */
  private openPlantModal(plotId: string): void {
    const gameService = this.registry.get('gameService');
    console.log('[FarmScene] openPlantModal - gameService:', gameService);

    if (!gameService) {
      console.warn('[FarmScene] No gameService found in registry!');
      return;
    }

    // Dispatch event to open modal
    console.log('[FarmScene] Sending modal.opened event for plot:', plotId);
    gameService.send({
      type: 'modal.opened',
      payload: {
        modalType: 'plant',
        data: { plotId },
      },
    });
  }

  /**
   * Open building modal (dispatch to React)
   */
  private openBuildingModal(buildingId: string): void {
    const buildingContainer = this.buildingContainers.get(buildingId);
    if (!buildingContainer) return;

    buildingContainer.openBuildingUI();
  }

  /**
   * Open zombie modal (dispatch to React)
   */
  private openZombieModal(zombieId: string): void {
    const gameService = this.registry.get('gameService');
    if (!gameService) return;

    gameService.send({
      type: 'modal.opened',
      payload: {
        modalType: 'zombie',
        data: { zombieId },
      },
    });
  }

  /**
   * Start resource gathering (trigger animation)
   */
  private startResourceGathering(resourceNodeId: string): void {
    const nodeContainer = this.resourceNodeContainers.get(resourceNodeId);
    if (!nodeContainer) return;

    // Start gathering animation
    nodeContainer.startGathering();

    console.log(`Started gathering from resource node: ${resourceNodeId}`);

    // TODO: Dispatch to game state to actually gather resource
    // For now, just play animation
  }

  /**
   * Update loop (override from BaseScene)
   */
  update(time: number, delta: number): void {
    // Call parent update (handles movement and proximity)
    super.update(time, delta);

    // Update necromancer animations
    if (this.necromancer) {
      this.necromancer.updateAnimation(delta);
    }

    // Update zombie roaming AI
    this.zombieContainers.forEach((zombieContainer) => {
      zombieContainer.updateRoaming(delta);
    });

    // Update resource node gathering animations
    this.resourceNodeContainers.forEach((nodeContainer) => {
      nodeContainer.updateGathering(delta);
    });

    // Update building preview position if in placement mode
    if (this.buildingPlacementMode && this.buildingPreview) {
      this.updateBuildingPreview();
    }
  }

  /**
   * Update building preview (follows cursor, snaps to grid, validates placement)
   */
  private updateBuildingPreview(): void {
    if (!this.buildingPreview) return;

    // Get cursor position in world coordinates
    const pointer = this.input.activePointer;
    const worldX = pointer.worldX;
    const worldY = pointer.worldY;

    // Update preview position
    this.buildingPreview.x = worldX;
    this.buildingPreview.y = worldY;

    // Snap to grid
    this.buildingPreview.snapToGrid(this.tileSize);

    // Check placement validity
    const isValid = this.isBuildingPlacementValid(this.buildingPreview);
    this.buildingPreview.setValid(isValid);
  }

  /**
   * Check if building placement is valid
   */
  private isBuildingPlacementValid(building: BuildingContainer): boolean {
    // Check farm bounds
    const maxX = this.gridWidth * this.tileSize;
    const maxY = this.gridHeight * this.tileSize;
    const margin = this.tileSize;

    if (
      building.x < margin ||
      building.x > maxX - margin ||
      building.y < margin ||
      building.y > maxY - margin
    ) {
      return false; // Out of bounds
    }

    // Check collision with plots
    for (const plotContainer of this.plotContainers.values()) {
      if (building.checkCollision([plotContainer])) {
        return false; // Collision with plot
      }
    }

    // Check collision with other buildings
    for (const otherBuilding of this.buildingContainers.values()) {
      if (building.checkCollision([otherBuilding])) {
        return false; // Collision with building
      }
    }

    // Check collision with resource nodes
    for (const nodeContainer of this.resourceNodeContainers.values()) {
      if (building.checkCollision([nodeContainer])) {
        return false; // Collision with resource node
      }
    }

    return true; // Valid placement
  }

  /**
   * Enter building placement mode
   */
  public enterBuildingPlacementMode(buildingType: string): void {
    console.log(`Entering building placement mode: ${buildingType}`);

    // TODO: Create preview building based on buildingType
    // For now, this is a placeholder
    this.buildingPlacementMode = true;
  }

  /**
   * Exit building placement mode
   */
  public exitBuildingPlacementMode(): void {
    console.log('Exiting building placement mode');

    this.buildingPlacementMode = false;

    if (this.buildingPreview) {
      this.buildingPreview.destroy();
      this.buildingPreview = undefined;
    }
  }

  /**
   * Place building (finalize placement)
   */
  public placeBuilding(): void {
    if (!this.buildingPreview) return;

    const isValid = this.isBuildingPlacementValid(this.buildingPreview);

    if (isValid) {
      // Finalize placement
      this.buildingPreview.place();

      // Add to containers map
      this.buildingContainers.set(this.buildingPreview.getBuildingId(), this.buildingPreview);

      // Register as interactable
      this.registerInteractable({
        id: this.buildingPreview.getBuildingId(),
        type: 'building',
        x: this.buildingPreview.x,
        y: this.buildingPreview.y,
        sprite: this.buildingPreview,
      });

      // TODO: Dispatch to game state to actually place building

      console.log('Building placed successfully');

      // Clear preview
      this.buildingPreview = undefined;
      this.buildingPlacementMode = false;
    } else {
      console.log('Invalid building placement');
    }
  }

  /**
   * Show interaction prompt (override from BaseScene)
   */
  protected showInteractionPrompt(interactable: Interactable): void {
    // Highlight the interactable container
    switch (interactable.type) {
      case 'plot':
        const plotContainer = this.plotContainers.get(interactable.id);
        if (plotContainer) {
          plotContainer.highlight();
        }
        break;
      case 'zombie':
        const zombieContainer = this.zombieContainers.get(interactable.id);
        if (zombieContainer) {
          zombieContainer.highlight();
        }
        break;
      case 'building':
        const buildingContainer = this.buildingContainers.get(interactable.id);
        if (buildingContainer) {
          buildingContainer.highlight();
        }
        break;
      case 'resource':
        const nodeContainer = this.resourceNodeContainers.get(interactable.id);
        if (nodeContainer) {
          nodeContainer.highlight();
        }
        break;
    }
  }

  /**
   * Hide interaction prompt (override from BaseScene)
   */
  protected hideInteractionPrompt(): void {
    // Unhighlight all containers
    this.plotContainers.forEach((plotContainer) => {
      plotContainer.unhighlight();
    });
    this.zombieContainers.forEach((zombieContainer) => {
      zombieContainer.unhighlight();
    });
    this.buildingContainers.forEach((buildingContainer) => {
      buildingContainer.unhighlight();
    });
    this.resourceNodeContainers.forEach((nodeContainer) => {
      nodeContainer.unhighlight();
    });
  }
}

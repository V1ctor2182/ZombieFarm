/**
 * BuildingContainer
 *
 * Phaser container for farm buildings with drag-and-drop placement.
 * Supports preview mode, placement validation, and building interactions.
 *
 * Features:
 * - Drag-and-drop placement with grid snapping
 * - Placement validation (collision detection, bounds checking)
 * - Preview mode with green/red glow
 * - Building-specific interactions (open Crypt UI, Altar UI, etc.)
 * - Visual states: constructing, active, damaged
 *
 * @module features/game/containers
 */

import Phaser from 'phaser';
import { Building, BuildingType, BuildingState } from '../../../types/farm';

export class BuildingContainer extends Phaser.GameObjects.Container {
  private building: Building;
  private sprite: Phaser.GameObjects.Graphics;
  private shadow: Phaser.GameObjects.Graphics;
  private nameLabel: Phaser.GameObjects.Text;
  private progressBar?: Phaser.GameObjects.Graphics;
  private progressBarBackground?: Phaser.GameObjects.Graphics;

  // Placement state
  private isPreview: boolean = false;
  private isValidPlacement: boolean = true;
  private glowGraphic?: Phaser.GameObjects.Graphics;

  // Visual constants
  private readonly BUILDING_SIZE = 48; // Buildings are larger than plots (1.5x tiles)
  private readonly PROGRESS_BAR_WIDTH = 40;
  private readonly PROGRESS_BAR_HEIGHT = 4;

  // Hover effect
  private hoverTween?: Phaser.Tweens.Tween;
  private isHovered: boolean = false;

  constructor(scene: Phaser.Scene, building: Building, tileSize: number = 32) {
    const x = building.position.x * tileSize + tileSize / 2;
    const y = building.position.y * tileSize + tileSize / 2;

    super(scene, x, y);

    this.building = building;

    // Create shadow
    this.shadow = this.createShadow();
    this.add(this.shadow);

    // Create building sprite (placeholder graphics)
    this.sprite = this.createBuildingSprite();
    this.add(this.sprite);

    // Create name label
    this.nameLabel = scene.add.text(0, -this.BUILDING_SIZE / 2 - 12, this.getBuildingName(), {
      fontSize: '10px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 4, y: 2 },
    });
    this.nameLabel.setOrigin(0.5);
    this.add(this.nameLabel);

    // Render initial state
    this.updateVisuals();

    // Add to scene
    scene.add.existing(this);

    // Set depth for proper layering
    this.setDepth(6);
  }

  /**
   * Create shadow graphic
   */
  private createShadow(): Phaser.GameObjects.Graphics {
    const shadow = this.scene.add.graphics();
    shadow.fillStyle(0x000000, 0.4);
    shadow.fillEllipse(0, this.BUILDING_SIZE / 2 - 5, this.BUILDING_SIZE * 0.7, 12);
    return shadow;
  }

  /**
   * Create building sprite (placeholder)
   * Shape and color vary by building type
   */
  private createBuildingSprite(): Phaser.GameObjects.Graphics {
    const sprite = this.scene.add.graphics();
    const halfSize = this.BUILDING_SIZE / 2;

    // Get color based on building type
    const color = this.getBuildingColor();

    // Draw building shape based on type
    switch (this.building.type) {
      case BuildingType.CRYPT:
        // Crypt: Arched doorway
        sprite.fillStyle(color, 1);
        sprite.fillRect(-halfSize, -halfSize, this.BUILDING_SIZE, this.BUILDING_SIZE);
        sprite.fillStyle(0x000000, 1);
        sprite.fillRect(-halfSize + 10, 0, this.BUILDING_SIZE - 20, halfSize);
        sprite.lineStyle(2, 0x3e2723, 1);
        sprite.strokeRect(-halfSize, -halfSize, this.BUILDING_SIZE, this.BUILDING_SIZE);
        break;

      case BuildingType.BLOOD_WELL:
        // Well: Circle with bucket
        sprite.fillStyle(color, 1);
        sprite.fillCircle(0, 0, halfSize);
        sprite.fillStyle(0x1a0000, 1);
        sprite.fillCircle(0, 0, halfSize - 8);
        sprite.lineStyle(2, 0x3e2723, 1);
        sprite.strokeCircle(0, 0, halfSize);
        break;

      case BuildingType.TRAINING_DUMMY:
        // Dummy: Vertical pole with crossbar
        sprite.fillStyle(color, 1);
        sprite.fillRect(-4, -halfSize, 8, this.BUILDING_SIZE);
        sprite.fillRect(-halfSize / 2, -halfSize / 2, halfSize, 6);
        break;

      case BuildingType.GUARD_TOWER:
        // Tower: Tall rectangle with crenellations
        sprite.fillStyle(color, 1);
        sprite.fillRect(-halfSize / 2, -halfSize, halfSize, this.BUILDING_SIZE);
        sprite.fillRect(-halfSize / 2 - 4, -halfSize, 4, 8);
        sprite.fillRect(halfSize / 2, -halfSize, 4, 8);
        sprite.lineStyle(2, 0x3e2723, 1);
        sprite.strokeRect(-halfSize / 2, -halfSize, halfSize, this.BUILDING_SIZE);
        break;

      case BuildingType.BONFIRE:
        // Bonfire: Triangle with flames
        sprite.fillStyle(0xff6f00, 1);
        sprite.fillTriangle(0, -halfSize, -halfSize, halfSize, halfSize, halfSize);
        sprite.fillStyle(0xffc107, 0.7);
        sprite.fillTriangle(0, -halfSize / 2, -halfSize / 2, halfSize / 2, halfSize / 2, halfSize / 2);
        break;

      default:
        // Default: Rectangle
        sprite.fillStyle(color, 1);
        sprite.fillRect(-halfSize, -halfSize, this.BUILDING_SIZE, this.BUILDING_SIZE);
        sprite.lineStyle(2, 0x3e2723, 1);
        sprite.strokeRect(-halfSize, -halfSize, this.BUILDING_SIZE, this.BUILDING_SIZE);
        break;
    }

    return sprite;
  }

  /**
   * Get building color based on type
   */
  private getBuildingColor(): number {
    switch (this.building.type) {
      case BuildingType.CRYPT:
        return 0x424242; // Dark gray
      case BuildingType.BLOOD_WELL:
        return 0x8b0000; // Dark red
      case BuildingType.CORPSE_COMPOSTER:
        return 0x3e2723; // Brown
      case BuildingType.TRAINING_DUMMY:
        return 0xd7ccc8; // Light brown
      case BuildingType.GUARD_TOWER:
        return 0x5d4037; // Brown
      case BuildingType.MAUSOLEUM:
        return 0x616161; // Gray
      case BuildingType.BONFIRE:
        return 0xff6f00; // Orange
      case BuildingType.WOODEN_SPIKES:
        return 0x795548; // Brown
      default:
        return 0x6d4c41; // Default brown
    }
  }

  /**
   * Get building display name
   */
  private getBuildingName(): string {
    const names: Record<BuildingType, string> = {
      [BuildingType.COMMAND_CENTER]: 'Command Center',
      [BuildingType.CRYPT]: 'Crypt',
      [BuildingType.ZOMBIE_PLOT]: 'Zombie Plot',
      [BuildingType.BLOOD_WELL]: 'Blood Well',
      [BuildingType.CORPSE_COMPOSTER]: 'Composter',
      [BuildingType.BONE_MILL]: 'Bone Mill',
      [BuildingType.MAUSOLEUM]: 'Mausoleum',
      [BuildingType.CRYPT_EXPANSION]: 'Crypt Expansion',
      [BuildingType.TRAINING_DUMMY]: 'Training Dummy',
      [BuildingType.STITCHING_STATION]: 'Stitching Station',
      [BuildingType.GUARD_TOWER]: 'Guard Tower',
      [BuildingType.MUTATION_LAB]: 'Mutation Lab',
      [BuildingType.NECROMANCER_HUT]: 'Necromancer Hut',
      [BuildingType.BONFIRE]: 'Bonfire',
      [BuildingType.PUMPKIN_SCARECROW]: 'Scarecrow',
      [BuildingType.GALLOWS]: 'Gallows',
      [BuildingType.WOODEN_SPIKES]: 'Spikes',
      [BuildingType.STONE_WALL]: 'Stone Wall',
      [BuildingType.TRAP]: 'Trap',
    };

    return names[this.building.type] || 'Building';
  }

  /**
   * Update visuals based on building state
   */
  private updateVisuals(): void {
    if (this.isPreview) {
      this.renderPreview();
      return;
    }

    switch (this.building.state) {
      case BuildingState.BUILDING:
      case BuildingState.CONSTRUCTING:
        this.renderConstructing();
        break;

      case BuildingState.ACTIVE:
      case BuildingState.OPERATIONAL:
        this.renderActive();
        break;

      case BuildingState.DAMAGED:
        this.renderDamaged();
        break;
    }
  }

  /**
   * Render preview mode (semi-transparent with glow)
   */
  private renderPreview(): void {
    this.sprite.alpha = 0.6;
    this.shadow.alpha = 0.3;
    this.nameLabel.alpha = 0.7;

    // Add glow based on validity
    if (this.glowGraphic) {
      this.glowGraphic.destroy();
    }

    this.glowGraphic = this.scene.add.graphics();
    const halfSize = this.BUILDING_SIZE / 2;
    const glowColor = this.isValidPlacement ? 0x00ff00 : 0xff0000;
    const glowAlpha = this.isValidPlacement ? 0.4 : 0.6;

    this.glowGraphic.lineStyle(4, glowColor, glowAlpha);
    this.glowGraphic.strokeRect(-halfSize - 2, -halfSize - 2, this.BUILDING_SIZE + 4, this.BUILDING_SIZE + 4);
    this.add(this.glowGraphic);

    // Pulse animation
    this.scene.tweens.add({
      targets: this.glowGraphic,
      alpha: { from: glowAlpha, to: glowAlpha * 0.5 },
      duration: 800,
      yoyo: true,
      repeat: -1,
    });
  }

  /**
   * Render constructing state (with progress bar)
   */
  private renderConstructing(): void {
    this.sprite.alpha = 0.7;
    this.shadow.alpha = 0.4;

    // Calculate construction progress
    const progress = this.calculateConstructionProgress();
    this.updateProgressBar(progress);
  }

  /**
   * Render active state
   */
  private renderActive(): void {
    this.sprite.alpha = 1.0;
    this.shadow.alpha = 0.4;
    this.removeProgressBar();
  }

  /**
   * Render damaged state (red tint)
   */
  private renderDamaged(): void {
    this.sprite.alpha = 0.8;
    this.shadow.alpha = 0.4;
    this.removeProgressBar();

    // Add red overlay to indicate damage
    const halfSize = this.BUILDING_SIZE / 2;
    this.sprite.fillStyle(0xff0000, 0.3);
    this.sprite.fillRect(-halfSize, -halfSize, this.BUILDING_SIZE, this.BUILDING_SIZE);
  }

  /**
   * Calculate construction progress (0.0 to 1.0)
   */
  private calculateConstructionProgress(): number {
    if (
      this.building.state !== BuildingState.BUILDING &&
      this.building.state !== BuildingState.CONSTRUCTING
    ) {
      return 1.0;
    }

    if (!this.building.constructionTimeRemaining || !this.building.constructionStartedAt) {
      return 0;
    }

    const totalTime = Date.now() - this.building.constructionStartedAt + this.building.constructionTimeRemaining;
    const elapsed = Date.now() - this.building.constructionStartedAt;
    return Math.max(0, Math.min(1, elapsed / totalTime));
  }

  /**
   * Create or update progress bar
   */
  private updateProgressBar(progress: number): void {
    // Remove old progress bars if they exist
    if (this.progressBar) {
      this.progressBar.destroy();
    }
    if (this.progressBarBackground) {
      this.progressBarBackground.destroy();
    }

    // Create progress bar background
    this.progressBarBackground = this.scene.add.graphics();
    this.progressBarBackground.fillStyle(0x000000, 0.5);
    this.progressBarBackground.fillRect(
      -this.PROGRESS_BAR_WIDTH / 2,
      this.BUILDING_SIZE / 2 + 4,
      this.PROGRESS_BAR_WIDTH,
      this.PROGRESS_BAR_HEIGHT
    );
    this.add(this.progressBarBackground);

    // Create progress bar fill
    this.progressBar = this.scene.add.graphics();
    const fillWidth = (this.PROGRESS_BAR_WIDTH - 2) * progress;

    // Color based on progress
    let barColor = 0x8bc34a; // Green for > 66%
    if (progress < 0.33) {
      barColor = 0xf44336; // Red for < 33%
    } else if (progress < 0.66) {
      barColor = 0xffc107; // Yellow for 33-66%
    }

    this.progressBar.fillStyle(barColor, 1);
    this.progressBar.fillRect(
      -this.PROGRESS_BAR_WIDTH / 2 + 1,
      this.BUILDING_SIZE / 2 + 5,
      fillWidth,
      this.PROGRESS_BAR_HEIGHT - 2
    );
    this.add(this.progressBar);
  }

  /**
   * Remove progress bar
   */
  private removeProgressBar(): void {
    if (this.progressBar) {
      this.progressBar.destroy();
      this.progressBar = undefined;
    }
    if (this.progressBarBackground) {
      this.progressBarBackground.destroy();
      this.progressBarBackground = undefined;
    }
  }

  /**
   * Set preview mode
   */
  public setPreviewMode(isPreview: boolean): void {
    this.isPreview = isPreview;
    this.updateVisuals();
  }

  /**
   * Set placement validity (green or red glow)
   */
  public setValid(isValid: boolean): void {
    this.isValidPlacement = isValid;
    if (this.isPreview) {
      this.updateVisuals();
    }
  }

  /**
   * Snap to grid (32px tiles)
   */
  public snapToGrid(tileSize: number = 32): void {
    const gridX = Math.round(this.x / tileSize);
    const gridY = Math.round(this.y / tileSize);
    this.x = gridX * tileSize;
    this.y = gridY * tileSize;
  }

  /**
   * Check collision with other objects
   */
  public checkCollision(otherObjects: Phaser.GameObjects.Container[]): boolean {
    const bounds = this.getBounds();

    for (const obj of otherObjects) {
      const objBounds = obj.getBounds();
      if (Phaser.Geom.Rectangle.Overlaps(bounds, objBounds)) {
        return true; // Collision detected
      }
    }

    return false; // No collision
  }

  /**
   * Finalize placement (convert from preview to active building)
   */
  public place(): void {
    this.isPreview = false;
    this.building = {
      ...this.building,
      state: BuildingState.ACTIVE,
    };

    if (this.glowGraphic) {
      this.glowGraphic.destroy();
      this.glowGraphic = undefined;
    }

    this.updateVisuals();
  }

  /**
   * Remove building (delete from farm)
   */
  public remove(): void {
    this.destroy();
  }

  /**
   * Open building UI (dispatch to React)
   */
  public openBuildingUI(): void {
    console.log(`Opening UI for ${this.building.type}: ${this.building.id}`);

    // Dispatch event to open building-specific modal
    const gameService = this.scene.registry.get('gameService');
    if (!gameService) return;

    gameService.send({
      type: 'modal.opened',
      payload: {
        modalType: this.getBuildingModalType(),
        data: { buildingId: this.building.id },
      },
    });
  }

  /**
   * Get modal type for this building
   */
  private getBuildingModalType(): string {
    switch (this.building.type) {
      case BuildingType.CRYPT:
        return 'crypt';
      case BuildingType.BLOOD_WELL:
        return 'bloodWell';
      case BuildingType.TRAINING_DUMMY:
        return 'training';
      case BuildingType.MUTATION_LAB:
        return 'mutationLab';
      default:
        return 'building';
    }
  }

  /**
   * Update building data and refresh visuals
   */
  public updateBuilding(building: Building): void {
    this.building = building;
    this.updateVisuals();
  }

  /**
   * Get building ID
   */
  public getBuildingId(): string {
    return this.building.id;
  }

  /**
   * Get building type (for interactable registration)
   */
  public getBuildingType(): 'building' {
    return 'building';
  }

  /**
   * Highlight building (when player is nearby)
   */
  public highlight(): void {
    if (this.isHovered) return;
    this.isHovered = true;

    this.nameLabel.setBackgroundColor('#333333');

    // Add hover effect
    this.startHoverEffect();
  }

  /**
   * Remove highlight
   */
  public unhighlight(): void {
    this.isHovered = false;
    this.nameLabel.setBackgroundColor('#000000');

    // Stop hover effect
    this.stopHoverEffect();
  }

  /**
   * Start hover effect (scale pulse)
   */
  private startHoverEffect(): void {
    if (this.hoverTween) {
      this.hoverTween.stop();
    }

    this.hoverTween = this.scene.tweens.add({
      targets: this,
      scale: 1.08,
      duration: 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  /**
   * Stop hover effect
   */
  private stopHoverEffect(): void {
    if (this.hoverTween) {
      this.hoverTween.stop();
      this.hoverTween = undefined;
    }

    this.setScale(1);
  }

  /**
   * Clean up on destroy
   */
  public destroy(fromScene?: boolean): void {
    this.stopHoverEffect();
    this.removeProgressBar();

    if (this.sprite) {
      this.sprite.destroy();
    }
    if (this.shadow) {
      this.shadow.destroy();
    }
    if (this.nameLabel) {
      this.nameLabel.destroy();
    }
    if (this.glowGraphic) {
      this.glowGraphic.destroy();
    }

    super.destroy(fromScene);
  }
}

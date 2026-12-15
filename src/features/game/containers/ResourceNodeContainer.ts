/**
 * ResourceNodeContainer
 *
 * Phaser container for resource nodes (trees, graves, wells, etc.)
 * Supports gathering animations, depletion states, and respawn timers.
 *
 * Features:
 * - Visual states: available, gathering, depleted, regenerating
 * - Gathering animation (player digs/chops)
 * - Particle effects (dust, wood chips, water splash)
 * - Resource flies to HUD after gathering
 * - Visual depletion and regeneration
 *
 * @module features/game/containers
 */

import Phaser from 'phaser';
import { ResourceNode, ResourceNodeType, ResourceNodeState } from '../../../types/resources';

export class ResourceNodeContainer extends Phaser.GameObjects.Container {
  private resourceNode: ResourceNode;
  private sprite: Phaser.GameObjects.Graphics;
  private shadow: Phaser.GameObjects.Graphics;
  private nameLabel: Phaser.GameObjects.Text;
  private progressBar?: Phaser.GameObjects.Graphics;
  private progressBarBackground?: Phaser.GameObjects.Graphics;

  // Gathering state
  private gatheringProgress: number = 0;
  private isGathering: boolean = false;

  // Visual constants
  private readonly NODE_SIZE = 40;
  private readonly PROGRESS_BAR_WIDTH = 36;
  private readonly PROGRESS_BAR_HEIGHT = 4;

  // Hover effect
  private hoverTween?: Phaser.Tweens.Tween;
  private isHovered: boolean = false;

  // Particles
  private particleEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene, resourceNode: ResourceNode, tileSize: number = 32) {
    const x = resourceNode.position.x * tileSize + tileSize / 2;
    const y = resourceNode.position.y * tileSize + tileSize / 2;

    super(scene, x, y);

    this.resourceNode = resourceNode;

    // Create shadow
    this.shadow = this.createShadow();
    this.add(this.shadow);

    // Create resource node sprite (placeholder)
    this.sprite = this.createNodeSprite();
    this.add(this.sprite);

    // Create name label
    this.nameLabel = scene.add.text(0, -this.NODE_SIZE / 2 - 10, this.getNodeName(), {
      fontSize: '9px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 3, y: 1 },
    });
    this.nameLabel.setOrigin(0.5);
    this.nameLabel.setVisible(false); // Only show on hover
    this.add(this.nameLabel);

    // Render initial state
    this.updateVisuals();

    // Add to scene
    scene.add.existing(this);

    // Set depth
    this.setDepth(4);
  }

  /**
   * Create shadow graphic
   */
  private createShadow(): Phaser.GameObjects.Graphics {
    const shadow = this.scene.add.graphics();
    shadow.fillStyle(0x000000, 0.3);
    shadow.fillEllipse(0, this.NODE_SIZE / 2 - 3, this.NODE_SIZE * 0.6, 8);
    return shadow;
  }

  /**
   * Create node sprite (placeholder)
   * Shape and color vary by node type
   */
  private createNodeSprite(): Phaser.GameObjects.Graphics {
    const sprite = this.scene.add.graphics();
    const halfSize = this.NODE_SIZE / 2;

    // Get color based on node type
    const color = this.getNodeColor();

    // Draw node shape based on type
    switch (this.resourceNode.type) {
      case ResourceNodeType.DEAD_TREE:
        // Tree: Brown trunk with bare branches
        sprite.fillStyle(color, 1);
        sprite.fillRect(-4, -halfSize / 2, 8, halfSize * 1.5);
        sprite.lineStyle(2, color, 1);
        sprite.lineBetween(-4, -halfSize, -halfSize, -halfSize / 2);
        sprite.lineBetween(4, -halfSize, halfSize, -halfSize / 2);
        sprite.lineBetween(0, -halfSize / 2, -halfSize / 2, 0);
        sprite.lineBetween(0, -halfSize / 2, halfSize / 2, 0);
        break;

      case ResourceNodeType.GRAVE_MOUND:
        // Grave: Rounded mound with cross
        sprite.fillStyle(color, 1);
        sprite.fillEllipse(0, 2, this.NODE_SIZE, halfSize);
        sprite.lineStyle(2, 0x888888, 1);
        sprite.lineBetween(0, -halfSize, 0, 0); // Vertical
        sprite.lineBetween(-8, -halfSize / 2, 8, -halfSize / 2); // Horizontal
        break;

      case ResourceNodeType.BLOOD_WELL:
        // Well: Circle with dark center
        sprite.fillStyle(color, 1);
        sprite.fillCircle(0, 0, halfSize);
        sprite.fillStyle(0x1a0000, 1);
        sprite.fillCircle(0, 0, halfSize - 6);
        sprite.lineStyle(2, 0x3e2723, 1);
        sprite.strokeCircle(0, 0, halfSize);
        break;

      case ResourceNodeType.BONE_PILE:
        // Pile: Irregular shape with bone pieces
        sprite.fillStyle(color, 1);
        sprite.fillEllipse(0, 0, this.NODE_SIZE, halfSize);
        sprite.lineStyle(2, 0xffffff, 1);
        sprite.lineBetween(-8, -4, -4, 4);
        sprite.lineBetween(2, -6, 6, 2);
        sprite.lineBetween(-6, 2, -2, -4);
        break;

      case ResourceNodeType.RUIN:
        // Ruin: Broken rectangle
        sprite.fillStyle(color, 1);
        sprite.fillRect(-halfSize, -halfSize / 2, this.NODE_SIZE, halfSize * 1.2);
        sprite.fillStyle(0x000000, 0.3);
        sprite.fillRect(-halfSize + 8, -halfSize / 2 + 4, 8, 8);
        sprite.lineStyle(2, 0x3e2723, 1);
        sprite.strokeRect(-halfSize, -halfSize / 2, this.NODE_SIZE, halfSize * 1.2);
        break;

      default:
        // Default: Rectangle
        sprite.fillStyle(color, 1);
        sprite.fillRect(-halfSize, -halfSize, this.NODE_SIZE, this.NODE_SIZE);
        sprite.lineStyle(2, 0x3e2723, 1);
        sprite.strokeRect(-halfSize, -halfSize, this.NODE_SIZE, this.NODE_SIZE);
        break;
    }

    return sprite;
  }

  /**
   * Get node color based on type and state
   */
  private getNodeColor(): number {
    // Depleted nodes are grayer
    if (this.resourceNode.state === ResourceNodeState.DEPLETED) {
      return 0x666666;
    }

    switch (this.resourceNode.type) {
      case ResourceNodeType.DEAD_TREE:
        return 0x5d4037; // Brown
      case ResourceNodeType.GRAVE_MOUND:
        return 0x3e2723; // Dark brown
      case ResourceNodeType.BLOOD_WELL:
        return 0x8b0000; // Dark red
      case ResourceNodeType.BONE_PILE:
        return 0xe0e0e0; // Light gray
      case ResourceNodeType.RUIN:
        return 0x757575; // Gray
      case ResourceNodeType.DEBRIS:
      case ResourceNodeType.DEBRIS_PILE:
        return 0x9e9e9e; // Medium gray
      default:
        return 0x795548; // Default brown
    }
  }

  /**
   * Get node display name
   */
  private getNodeName(): string {
    const names: Record<ResourceNodeType, string> = {
      [ResourceNodeType.DEAD_TREE]: 'Dead Tree',
      [ResourceNodeType.GRAVE_MOUND]: 'Grave',
      [ResourceNodeType.BLOOD_WELL]: 'Blood Well',
      [ResourceNodeType.BONE_PILE]: 'Bones',
      [ResourceNodeType.RUIN]: 'Ruin',
      [ResourceNodeType.DEBRIS]: 'Debris',
      [ResourceNodeType.DEBRIS_PILE]: 'Debris',
      [ResourceNodeType.SWAMP_TAR]: 'Tar Pit',
    };

    return names[this.resourceNode.type] || 'Resource';
  }

  /**
   * Update visuals based on node state
   */
  private updateVisuals(): void {
    switch (this.resourceNode.state) {
      case ResourceNodeState.AVAILABLE:
      case ResourceNodeState.READY:
        this.renderAvailable();
        break;

      case ResourceNodeState.GATHERING:
        this.renderGathering();
        break;

      case ResourceNodeState.DEPLETED:
        this.renderDepleted();
        break;

      case ResourceNodeState.PERMANENT:
        this.renderPermanent();
        break;
    }
  }

  /**
   * Render available state (can be gathered)
   */
  private renderAvailable(): void {
    this.sprite.alpha = 1.0;
    this.shadow.alpha = 0.3;
    this.removeProgressBar();
  }

  /**
   * Render gathering state (with progress bar)
   */
  private renderGathering(): void {
    this.sprite.alpha = 1.0;
    this.shadow.alpha = 0.3;

    // Show progress bar
    this.updateProgressBar(this.gatheringProgress);

    // Shake animation while gathering
    this.scene.tweens.add({
      targets: this.sprite,
      x: { from: -1, to: 1 },
      duration: 100,
      yoyo: true,
      repeat: 0,
    });
  }

  /**
   * Render depleted state (grayed out, waiting to respawn)
   */
  private renderDepleted(): void {
    this.sprite.alpha = 0.5;
    this.shadow.alpha = 0.2;
    this.removeProgressBar();

    // Show respawn timer if available
    if (this.resourceNode.cooldownRemaining) {
      const minutes = Math.ceil(this.resourceNode.cooldownRemaining / 60000);
      this.nameLabel.setText(`${this.getNodeName()} (${minutes}m)`);
      this.nameLabel.setVisible(true);
    }
  }

  /**
   * Render permanent state (built structure, always available)
   */
  private renderPermanent(): void {
    this.sprite.alpha = 1.0;
    this.shadow.alpha = 0.3;
    this.removeProgressBar();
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
      this.NODE_SIZE / 2 + 2,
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
      this.NODE_SIZE / 2 + 3,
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
   * Start gathering animation
   */
  public startGathering(): void {
    this.isGathering = true;
    this.gatheringProgress = 0;
    this.resourceNode = {
      ...this.resourceNode,
      state: ResourceNodeState.GATHERING,
    };
    this.updateVisuals();

    // Create particle emitter based on node type
    this.createGatheringParticles();
  }

  /**
   * Update gathering progress (called from scene update)
   */
  public updateGathering(delta: number, gatherDuration: number = 2000): void {
    if (!this.isGathering) return;

    this.gatheringProgress += delta / gatherDuration;

    if (this.gatheringProgress >= 1.0) {
      this.completeGathering();
    } else {
      this.updateProgressBar(this.gatheringProgress);
      this.updateVisuals();
    }
  }

  /**
   * Complete gathering (trigger particle effect and resource fly to HUD)
   */
  public completeGathering(): void {
    this.isGathering = false;
    this.gatheringProgress = 0;

    // Change to depleted state
    this.resourceNode = {
      ...this.resourceNode,
      state: ResourceNodeState.DEPLETED,
    };

    // Burst particles
    this.createGatheringBurst();

    // Create resource icon that flies to HUD
    this.createResourceFlyAnimation();

    // Update visuals
    this.updateVisuals();

    // Clean up particle emitter
    if (this.particleEmitter) {
      this.particleEmitter.stop();
      this.particleEmitter = undefined;
    }
  }

  /**
   * Create gathering particles (dust, wood chips, water splash)
   */
  private createGatheringParticles(): void {
    const particleColor = this.getParticleColor();

    // Create simple particle effect (placeholder - would use Phaser particle system in full impl)
    const particle = this.scene.add.graphics();
    particle.fillStyle(particleColor, 0.7);
    particle.fillCircle(0, 0, 2);

    this.scene.tweens.add({
      targets: particle,
      x: { from: 0, to: Phaser.Math.Between(-10, 10) },
      y: { from: 0, to: Phaser.Math.Between(-15, -5) },
      alpha: { from: 0.7, to: 0 },
      duration: 500,
      repeat: 3,
      onComplete: () => particle.destroy(),
    });
  }

  /**
   * Create gathering burst (when completed)
   */
  private createGatheringBurst(): void {
    const particleColor = this.getParticleColor();

    // Create 8 particles in a burst pattern
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const distance = 20;

      const particle = this.scene.add.graphics();
      particle.fillStyle(particleColor, 0.8);
      particle.fillCircle(this.x, this.y, 3);

      this.scene.tweens.add({
        targets: particle,
        x: this.x + Math.cos(angle) * distance,
        y: this.y + Math.sin(angle) * distance,
        alpha: { from: 0.8, to: 0 },
        scale: { from: 1, to: 0.3 },
        duration: 600,
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }

  /**
   * Get particle color based on node type
   */
  private getParticleColor(): number {
    switch (this.resourceNode.type) {
      case ResourceNodeType.DEAD_TREE:
        return 0xa0826d; // Wood chips
      case ResourceNodeType.GRAVE_MOUND:
        return 0x8d6e63; // Dirt
      case ResourceNodeType.BLOOD_WELL:
        return 0xff1744; // Blood water
      case ResourceNodeType.BONE_PILE:
        return 0xeeeeee; // Bone dust
      case ResourceNodeType.RUIN:
        return 0x9e9e9e; // Stone dust
      default:
        return 0xbdbdbd; // Generic dust
    }
  }

  /**
   * Create resource icon that flies to HUD
   */
  private createResourceFlyAnimation(): void {
    // Get resource icon (simplified - would use actual resource icons)
    const resourceIcon = this.scene.add.text(this.x, this.y, this.getResourceIcon(), {
      fontSize: '16px',
    });

    // Fly to top-right HUD (approximate position)
    const hudX = this.scene.cameras.main.width - 50;
    const hudY = 30;

    this.scene.tweens.add({
      targets: resourceIcon,
      x: hudX,
      y: hudY,
      scale: { from: 1, to: 0.5 },
      alpha: { from: 1, to: 0 },
      duration: 800,
      ease: 'Cubic.easeInOut',
      onComplete: () => resourceIcon.destroy(),
    });
  }

  /**
   * Get resource icon emoji based on node type
   */
  private getResourceIcon(): string {
    switch (this.resourceNode.type) {
      case ResourceNodeType.DEAD_TREE:
        return '🪵'; // Wood
      case ResourceNodeType.GRAVE_MOUND:
        return '🦴'; // Bones
      case ResourceNodeType.BLOOD_WELL:
        return '💉'; // Blood
      case ResourceNodeType.BONE_PILE:
        return '🦴'; // Bones
      case ResourceNodeType.RUIN:
        return '⚙️'; // Iron
      default:
        return '📦'; // Generic
    }
  }

  /**
   * Update resource node data and refresh visuals
   */
  public updateResourceNode(resourceNode: ResourceNode): void {
    this.resourceNode = resourceNode;
    this.updateVisuals();
  }

  /**
   * Get resource node ID
   */
  public getResourceNodeId(): string {
    return this.resourceNode.id;
  }

  /**
   * Get resource node type (for interactable registration)
   */
  public getResourceNodeType(): 'resource' {
    return 'resource';
  }

  /**
   * Highlight node (when player is nearby)
   */
  public highlight(): void {
    if (this.isHovered) return;
    this.isHovered = true;

    this.nameLabel.setVisible(true);
    this.nameLabel.setBackgroundColor('#333333');

    // Add hover effect
    this.startHoverEffect();
  }

  /**
   * Remove highlight
   */
  public unhighlight(): void {
    this.isHovered = false;

    // Hide label unless depleted (showing timer)
    if (this.resourceNode.state !== ResourceNodeState.DEPLETED) {
      this.nameLabel.setVisible(false);
    }
    this.nameLabel.setBackgroundColor('#000000');

    // Stop hover effect
    this.stopHoverEffect();
  }

  /**
   * Start hover effect (scale pulse + bounce)
   */
  private startHoverEffect(): void {
    if (this.hoverTween) {
      this.hoverTween.stop();
    }

    this.hoverTween = this.scene.tweens.add({
      targets: this,
      y: this.y - 4,
      scale: 1.05,
      duration: 300,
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

    // Reset position
    const originalY = this.resourceNode.position.y * 32 + 16;
    this.y = originalY;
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
    if (this.particleEmitter) {
      this.particleEmitter.stop();
    }

    super.destroy(fromScene);
  }
}

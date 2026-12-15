/**
 * PlotContainer
 *
 * Phaser container for a farming plot where zombie seeds are planted.
 * Renders plot states: empty, planted (with progress), ready for harvest.
 *
 * Phase 2: Uses placeholder graphics until sprites ready
 * Connects to farm state data and registers as interactable.
 *
 * Features:
 * - Visual states: empty, planted, ready
 * - Progress bar for growing zombies
 * - Interactable (can be clicked/activated)
 * - Updates when plot state changes
 *
 * @module features/game/containers
 */

import Phaser from 'phaser';
import { Plot, PlotState } from '../../../types/farm';

export class PlotContainer extends Phaser.GameObjects.Container {
  private plot: Plot;
  private plotGraphic: Phaser.GameObjects.Graphics;
  private stateIcon: Phaser.GameObjects.Text;
  private progressBar?: Phaser.GameObjects.Graphics;
  private progressBarBackground?: Phaser.GameObjects.Graphics;

  // Visual constants
  private readonly PLOT_SIZE = 28; // Fits in 32px tile with padding
  private readonly PROGRESS_BAR_WIDTH = 24;
  private readonly PROGRESS_BAR_HEIGHT = 4;

  // Hover effect
  private hoverTween?: Phaser.Tweens.Tween;
  private isHovered: boolean = false;

  constructor(scene: Phaser.Scene, plot: Plot, tileSize: number = 32) {
    const x = plot.position.x * tileSize + tileSize / 2;
    const y = plot.position.y * tileSize + tileSize / 2;

    super(scene, x, y);

    this.plot = plot;

    // Create plot base graphic
    this.plotGraphic = this.createPlotGraphic();
    this.add(this.plotGraphic);

    // Create state icon (shows +, seed, or zombie indicator)
    this.stateIcon = scene.add.text(0, 0, '', {
      fontSize: '16px',
      color: '#ffffff',
    });
    this.stateIcon.setOrigin(0.5);
    this.add(this.stateIcon);

    // Render initial state
    this.updateVisuals();

    // Add to scene
    scene.add.existing(this);

    // Set depth for proper layering
    this.setDepth(5);
  }

  /**
   * Create plot base graphic (soil rectangle)
   */
  private createPlotGraphic(): Phaser.GameObjects.Graphics {
    const graphic = this.scene.add.graphics();
    const halfSize = this.PLOT_SIZE / 2;

    // Plot background (dark soil)
    graphic.fillStyle(0x3e2723, 1); // Dark brown soil
    graphic.fillRect(-halfSize, -halfSize, this.PLOT_SIZE, this.PLOT_SIZE);

    // Plot border
    graphic.lineStyle(1, 0x5d4037, 1);
    graphic.strokeRect(-halfSize, -halfSize, this.PLOT_SIZE, this.PLOT_SIZE);

    return graphic;
  }

  /**
   * Create or update progress bar for growing zombies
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
      this.PLOT_SIZE / 2 + 2,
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
      this.PLOT_SIZE / 2 + 3,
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
   * Update visuals based on plot state
   */
  private updateVisuals(): void {
    switch (this.plot.state) {
      case PlotState.EMPTY:
        this.renderEmpty();
        break;

      case PlotState.PLANTED:
        this.renderPlanted();
        break;

      case PlotState.READY:
        this.renderReady();
        break;
    }
  }

  /**
   * Render empty plot state
   */
  private renderEmpty(): void {
    this.stateIcon.setText('+');
    this.stateIcon.setColor('#888888');
    this.removeProgressBar();

    // Slightly darker plot when empty
    this.plotGraphic.clear();
    const halfSize = this.PLOT_SIZE / 2;
    this.plotGraphic.fillStyle(0x2e1a15, 1);
    this.plotGraphic.fillRect(-halfSize, -halfSize, this.PLOT_SIZE, this.PLOT_SIZE);
    this.plotGraphic.lineStyle(1, 0x5d4037, 1);
    this.plotGraphic.strokeRect(-halfSize, -halfSize, this.PLOT_SIZE, this.PLOT_SIZE);
  }

  /**
   * Render planted plot state (with progress bar)
   */
  private renderPlanted(): void {
    // Show seed icon
    this.stateIcon.setText('🌱'); // Seedling emoji
    this.stateIcon.setColor('#76ff03');

    // Calculate growth progress
    const progress = this.calculateGrowthProgress();
    this.updateProgressBar(progress);

    // Lighter soil when planted
    this.plotGraphic.clear();
    const halfSize = this.PLOT_SIZE / 2;
    this.plotGraphic.fillStyle(0x4e342e, 1); // Lighter brown
    this.plotGraphic.fillRect(-halfSize, -halfSize, this.PLOT_SIZE, this.PLOT_SIZE);
    this.plotGraphic.lineStyle(1, 0x6d4c41, 1);
    this.plotGraphic.strokeRect(-halfSize, -halfSize, this.PLOT_SIZE, this.PLOT_SIZE);
  }

  /**
   * Render ready plot state (zombie ready to harvest)
   */
  private renderReady(): void {
    this.stateIcon.setText('⚡'); // Lightning bolt (harvest ready!)
    this.stateIcon.setColor('#ffeb3b');
    this.removeProgressBar();

    // Glowing effect for ready plots
    this.plotGraphic.clear();
    const halfSize = this.PLOT_SIZE / 2;
    this.plotGraphic.fillStyle(0x558b2f, 1); // Green tint
    this.plotGraphic.fillRect(-halfSize, -halfSize, this.PLOT_SIZE, this.PLOT_SIZE);
    this.plotGraphic.lineStyle(2, 0x76ff03, 1); // Bright green border
    this.plotGraphic.strokeRect(-halfSize, -halfSize, this.PLOT_SIZE, this.PLOT_SIZE);

    // Add pulsing glow animation
    this.scene.tweens.add({
      targets: this.stateIcon,
      alpha: 0.5,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });
  }

  /**
   * Calculate growth progress (0.0 to 1.0)
   */
  private calculateGrowthProgress(): number {
    if (
      this.plot.state !== PlotState.PLANTED ||
      this.plot.baseGrowthTime === null ||
      this.plot.growthTimeRemaining === null
    ) {
      return 0;
    }

    const elapsed = this.plot.baseGrowthTime - this.plot.growthTimeRemaining;
    return Math.max(0, Math.min(1, elapsed / this.plot.baseGrowthTime));
  }

  /**
   * Update plot data and refresh visuals
   */
  public updatePlot(plot: Plot): void {
    this.plot = plot;
    this.updateVisuals();
  }

  /**
   * Get plot ID
   */
  public getPlotId(): string {
    return this.plot.id;
  }

  /**
   * Get plot type (for interactable registration)
   */
  public getPlotType(): 'plot' {
    return 'plot';
  }

  /**
   * Highlight plot (when player is nearby)
   */
  public highlight(): void {
    if (this.isHovered) return; // Don't re-highlight if already highlighted
    this.isHovered = true;

    this.plotGraphic.clear();
    const halfSize = this.PLOT_SIZE / 2;

    // Determine highlight color based on state
    let fillColor = 0x2e1a15;
    if (this.plot.state === PlotState.PLANTED) {
      fillColor = 0x4e342e;
    } else if (this.plot.state === PlotState.READY) {
      fillColor = 0x558b2f;
    }

    this.plotGraphic.fillStyle(fillColor, 1);
    this.plotGraphic.fillRect(-halfSize, -halfSize, this.PLOT_SIZE, this.PLOT_SIZE);

    // Bright highlight border
    this.plotGraphic.lineStyle(2, 0x88ff88, 1);
    this.plotGraphic.strokeRect(-halfSize, -halfSize, this.PLOT_SIZE, this.PLOT_SIZE);

    // Add scale pulse hover effect
    this.startHoverEffect();
  }

  /**
   * Remove highlight (reset to normal appearance)
   */
  public unhighlight(): void {
    this.isHovered = false;
    this.stopHoverEffect();
    this.updateVisuals();
  }

  /**
   * Start hover effect (scale pulse)
   */
  private startHoverEffect(): void {
    // Stop existing tween if any
    if (this.hoverTween) {
      this.hoverTween.stop();
    }

    // Create pulsing scale tween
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

    // Reset scale
    this.setScale(1);
  }

  /**
   * Animate planting (seed falls from hand, soil disturbed)
   */
  public animatePlanting(): void {
    // Create seed particle that falls into plot
    const seed = this.scene.add.graphics();
    seed.fillStyle(0x76ff03, 1);
    seed.fillCircle(0, -20, 3);
    this.add(seed);

    // Seed falls animation
    this.scene.tweens.add({
      targets: seed,
      y: 0,
      alpha: { from: 1, to: 0 },
      duration: 400,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        seed.destroy();
        // Dust puff after landing
        this.createDustPuff();
        // Update to planted state
        this.updateVisuals();
      },
    });

    // Disturb soil animation
    this.scene.tweens.add({
      targets: this.plotGraphic,
      scaleY: { from: 1, to: 1.05 },
      duration: 200,
      yoyo: true,
      ease: 'Sine.easeInOut',
    });
  }

  /**
   * Animate watering (water particles spray onto plot)
   */
  public animateWatering(): void {
    // Create water particles
    for (let i = 0; i < 8; i++) {
      const waterDrop = this.scene.add.graphics();
      waterDrop.fillStyle(0x1976d2, 0.7);
      waterDrop.fillCircle(0, 0, 2);
      waterDrop.setPosition(this.x + Phaser.Math.Between(-10, 10), this.y - 15);

      this.scene.tweens.add({
        targets: waterDrop,
        y: this.y,
        alpha: { from: 0.7, to: 0 },
        duration: 400,
        delay: i * 50,
        ease: 'Cubic.easeIn',
        onComplete: () => waterDrop.destroy(),
      });
    }

    // Darken plot (wet soil)
    this.scene.tweens.add({
      targets: this.plotGraphic,
      alpha: { from: 1, to: 0.8 },
      duration: 300,
      yoyo: true,
      ease: 'Sine.easeInOut',
    });

    // Show water splash effect
    this.createWaterSplash();
  }

  /**
   * Animate harvesting (zombie emerges, ground shakes, dust particles)
   */
  public animateHarvesting(): void {
    // Ground shake
    this.scene.tweens.add({
      targets: this,
      x: { from: this.x - 2, to: this.x + 2 },
      duration: 100,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        // Reset position
        const originalX = this.plot.position.x * 32 + 16;
        this.x = originalX;
      },
    });

    // Dust particles burst
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const distance = 15;

      const dust = this.scene.add.graphics();
      dust.fillStyle(0x8d6e63, 0.6);
      dust.fillCircle(this.x, this.y, 3);

      this.scene.tweens.add({
        targets: dust,
        x: this.x + Math.cos(angle) * distance,
        y: this.y + Math.sin(angle) * distance,
        alpha: { from: 0.6, to: 0 },
        scale: { from: 1, to: 0.2 },
        duration: 500,
        ease: 'Cubic.easeOut',
        onComplete: () => dust.destroy(),
      });
    }

    // Zombie hand emerges (placeholder graphic)
    const hand = this.scene.add.graphics();
    hand.fillStyle(0x4caf50, 1);
    hand.fillRect(-3, 0, 6, 12);
    hand.setPosition(this.x, this.y + 10);

    this.scene.tweens.add({
      targets: hand,
      y: this.y - 10,
      duration: 800,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        hand.destroy();
        // Update to empty state
        this.updateVisuals();
      },
    });
  }

  /**
   * Create dust puff effect (for planting)
   */
  private createDustPuff(): void {
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const distance = 10;

      const dust = this.scene.add.graphics();
      dust.fillStyle(0x8d6e63, 0.5);
      dust.fillCircle(this.x, this.y, 2);

      this.scene.tweens.add({
        targets: dust,
        x: this.x + Math.cos(angle) * distance,
        y: this.y + Math.sin(angle) * distance,
        alpha: { from: 0.5, to: 0 },
        duration: 400,
        ease: 'Cubic.easeOut',
        onComplete: () => dust.destroy(),
      });
    }
  }

  /**
   * Create water splash effect (for watering)
   */
  private createWaterSplash(): void {
    // Create splash ripple
    const splash = this.scene.add.graphics();
    splash.lineStyle(2, 0x1976d2, 0.6);
    splash.strokeCircle(this.x, this.y, 5);

    this.scene.tweens.add({
      targets: splash,
      alpha: { from: 0.6, to: 0 },
      scaleX: { from: 1, to: 2 },
      scaleY: { from: 1, to: 2 },
      duration: 400,
      ease: 'Cubic.easeOut',
      onComplete: () => splash.destroy(),
    });
  }

  /**
   * Clean up on destroy
   */
  public destroy(fromScene?: boolean): void {
    this.stopHoverEffect();
    this.removeProgressBar();
    if (this.plotGraphic) {
      this.plotGraphic.destroy();
    }
    if (this.stateIcon) {
      this.stateIcon.destroy();
    }
    super.destroy(fromScene);
  }
}

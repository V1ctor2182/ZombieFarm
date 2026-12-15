/**
 * ActiveZombieContainer
 *
 * Phaser container for an active zombie roaming the farm.
 * Renders zombie with health bar, mood indicator, and name label.
 *
 * Phase 2: Uses placeholder graphics until sprites ready
 * Includes simple roaming AI (random walk within farm bounds)
 *
 * Features:
 * - Zombie sprite (placeholder colored rectangle)
 * - Health bar above zombie
 * - Mood indicator (happy/neutral/sad based on happiness)
 * - Name label
 * - Simple roaming AI
 * - Direction handling (faces movement direction)
 *
 * @module features/game/containers
 */

import Phaser from 'phaser';
import { Zombie, ZombieType } from '../../../types/farm';

export class ActiveZombieContainer extends Phaser.GameObjects.Container {
  private zombie: Zombie;
  private sprite: Phaser.GameObjects.Graphics;
  private shadow: Phaser.GameObjects.Graphics;
  private healthBarBackground: Phaser.GameObjects.Graphics;
  private healthBarFill: Phaser.GameObjects.Graphics;
  private moodIndicator: Phaser.GameObjects.Text;
  private nameLabel: Phaser.GameObjects.Text;

  // AI state
  private roamTarget: { x: number; y: number } | null = null;
  private roamTimer: number = 0;
  private roamInterval: number = 3000; // Pick new target every 3 seconds
  private direction: 'left' | 'right' = 'right';

  // Idle behavior state
  private idleBehaviorTimer: number = 0;
  private idleBehaviorInterval: number = 0; // Randomized interval (5-15 seconds)
  private isPerformingIdleBehavior: boolean = false;

  // Enhanced AI state
  private isIdlePaused: boolean = false;
  private idlePauseTimer: number = 0;
  private idlePauseDuration: number = 0; // Randomized pause duration (5-10 seconds)

  // Farm bounds (set after construction)
  private farmBounds: { width: number; height: number; tileSize: number } = {
    width: 20,
    height: 15,
    tileSize: 32,
  };

  // Visual constants
  private readonly HEALTH_BAR_WIDTH = 24;
  private readonly HEALTH_BAR_HEIGHT = 3;

  // Hover effect
  private hoverTween?: Phaser.Tweens.Tween;
  private glowTween?: Phaser.Tweens.Tween;
  private isHovered: boolean = false;

  constructor(scene: Phaser.Scene, zombie: Zombie, farmBounds?: typeof this.farmBounds) {
    // Use zombie position or spawn at center
    const startX = zombie.position?.x ?? 10;
    const startY = zombie.position?.y ?? 10;

    super(scene, startX * 32 + 16, startY * 32 + 16);

    this.zombie = zombie;

    if (farmBounds) {
      this.farmBounds = farmBounds;
    }

    // Create shadow
    this.shadow = this.createShadow();
    this.add(this.shadow);

    // Create zombie sprite (placeholder)
    this.sprite = this.createZombieSprite();
    this.add(this.sprite);

    // Create health bar
    this.healthBarBackground = scene.add.graphics();
    this.healthBarFill = scene.add.graphics();
    this.add(this.healthBarBackground);
    this.add(this.healthBarFill);
    this.updateHealthBar();

    // Create mood indicator
    this.moodIndicator = scene.add.text(0, -28, this.getMoodEmoji(), {
      fontSize: '12px',
    });
    this.moodIndicator.setOrigin(0.5);
    this.add(this.moodIndicator);

    // Create name label
    this.nameLabel = scene.add.text(0, -35, zombie.name, {
      fontSize: '8px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 3, y: 1 },
    });
    this.nameLabel.setOrigin(0.5);
    this.add(this.nameLabel);

    // Add to scene
    scene.add.existing(this);

    // Set depth
    this.setDepth(8);

    // Initialize roaming AI
    this.pickNewRoamTarget();

    // Initialize idle behavior timer with random interval
    this.pickNewIdleBehaviorInterval();
  }

  /**
   * Create shadow graphic
   */
  private createShadow(): Phaser.GameObjects.Graphics {
    const shadow = this.scene.add.graphics();
    shadow.fillStyle(0x000000, 0.3);
    shadow.fillEllipse(0, 10, 14, 5); // Oval shadow at feet
    return shadow;
  }

  /**
   * Create zombie sprite (placeholder)
   * Color and shape vary by zombie type
   */
  private createZombieSprite(): Phaser.GameObjects.Graphics {
    const sprite = this.scene.add.graphics();

    // Get color based on zombie type
    const color = this.getZombieColor();

    // Body (rectangle)
    sprite.fillStyle(color, 1);
    sprite.fillRect(-6, -10, 12, 20);

    // Head (circle)
    sprite.fillStyle(this.lightenColor(color, 20), 1);
    sprite.fillCircle(0, -16, 5);

    // Eyes (red glow)
    sprite.fillStyle(0xff0000, 1);
    sprite.fillCircle(-2, -16, 1.5);
    sprite.fillCircle(2, -16, 1.5);

    // Arms (small rectangles)
    sprite.fillStyle(color, 1);
    sprite.fillRect(-8, -6, 2, 8); // Left arm
    sprite.fillRect(6, -6, 2, 8); // Right arm

    return sprite;
  }

  /**
   * Get zombie color based on type
   */
  private getZombieColor(): number {
    switch (this.zombie.type) {
      case ZombieType.SHAMBLER:
        return 0x4caf50; // Green
      case ZombieType.RUNNER:
        return 0x8bc34a; // Light green
      case ZombieType.BRUTE:
        return 0x795548; // Brown
      case ZombieType.SPITTER:
        return 0x9ccc65; // Yellow-green
      case ZombieType.GHOUL:
        return 0x689f38; // Dark green
      case ZombieType.ABOMINATION:
        return 0x33691e; // Very dark green
      case ZombieType.LICH:
        return 0x9575cd; // Purple
      case ZombieType.BONE_KNIGHT:
        return 0xbdbdbd; // Gray
      default:
        return 0x66bb6a; // Default green
    }
  }

  /**
   * Lighten a hex color (simple utility)
   */
  private lightenColor(color: number, amount: number): number {
    const r = Math.min(255, ((color >> 16) & 0xff) + amount);
    const g = Math.min(255, ((color >> 8) & 0xff) + amount);
    const b = Math.min(255, (color & 0xff) + amount);
    return (r << 16) | (g << 8) | b;
  }

  /**
   * Update health bar
   */
  private updateHealthBar(): void {
    const hpPercent = this.zombie.stats.hp / this.zombie.stats.maxHp;

    // Clear old graphics
    this.healthBarBackground.clear();
    this.healthBarFill.clear();

    // Background
    this.healthBarBackground.fillStyle(0x000000, 0.5);
    this.healthBarBackground.fillRect(
      -this.HEALTH_BAR_WIDTH / 2,
      -22,
      this.HEALTH_BAR_WIDTH,
      this.HEALTH_BAR_HEIGHT
    );

    // Fill (color based on HP)
    let barColor = 0x4caf50; // Green for > 66%
    if (hpPercent < 0.33) {
      barColor = 0xf44336; // Red for < 33%
    } else if (hpPercent < 0.66) {
      barColor = 0xffc107; // Yellow for 33-66%
    }

    const fillWidth = (this.HEALTH_BAR_WIDTH - 2) * hpPercent;
    this.healthBarFill.fillStyle(barColor, 1);
    this.healthBarFill.fillRect(
      -this.HEALTH_BAR_WIDTH / 2 + 1,
      -21,
      fillWidth,
      this.HEALTH_BAR_HEIGHT - 2
    );
  }

  /**
   * Get mood emoji based on happiness
   */
  private getMoodEmoji(): string {
    if (this.zombie.happiness >= 70) {
      return '😊'; // Happy
    } else if (this.zombie.happiness >= 40) {
      return '😐'; // Neutral
    } else {
      return '😢'; // Sad
    }
  }

  /**
   * Update mood indicator
   */
  private updateMoodIndicator(): void {
    this.moodIndicator.setText(this.getMoodEmoji());
  }

  /**
   * Pick a new random roam target within farm bounds
   * Enhanced: Prefer targets near other zombies (social clustering)
   */
  private pickNewRoamTarget(): void {
    const maxX = this.farmBounds.width * this.farmBounds.tileSize;
    const maxY = this.farmBounds.height * this.farmBounds.tileSize;

    // Random position with 1-tile margin from edges
    const margin = this.farmBounds.tileSize;

    // 70% chance to pick random target, 30% chance to cluster near other zombies
    const shouldCluster = Math.random() < 0.3;

    if (shouldCluster) {
      // TODO: Get nearby zombie positions from scene and bias target toward them
      // For now, just pick random target
      this.roamTarget = {
        x: Phaser.Math.Between(margin, maxX - margin),
        y: Phaser.Math.Between(margin, maxY - margin),
      };
    } else {
      this.roamTarget = {
        x: Phaser.Math.Between(margin, maxX - margin),
        y: Phaser.Math.Between(margin, maxY - margin),
      };
    }

    this.roamTimer = 0;
  }

  /**
   * Update roaming AI (called from scene update)
   * Enhanced: Idle pauses, speed variation, avoidance, boundaries
   */
  public updateRoaming(delta: number): void {
    // Check if zombie is idle (paused at target)
    if (this.isIdlePaused) {
      this.idlePauseTimer -= delta;
      if (this.idlePauseTimer <= 0) {
        this.isIdlePaused = false;
        this.pickNewRoamTarget(); // Pick next destination
      }
      return;
    }

    // Don't move if performing idle behavior
    if (this.isPerformingIdleBehavior) {
      this.updateIdleBehavior(delta);
      return;
    }

    this.roamTimer += delta;
    this.idleBehaviorTimer += delta;

    // Check if it's time to perform idle behavior
    if (this.idleBehaviorTimer >= this.idleBehaviorInterval) {
      this.performRandomIdleBehavior();
      return;
    }

    // Pick new target periodically
    if (this.roamTimer >= this.roamInterval) {
      this.pickNewRoamTarget();
    }

    // Move towards target
    if (this.roamTarget) {
      const dx = this.roamTarget.x - this.x;
      const dy = this.roamTarget.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > 5) {
        // Still moving towards target
        const speed = this.getMovementSpeed(); // Enhanced: Speed based on zombie type
        const moveX = (dx / distance) * speed * (delta / 1000);
        const moveY = (dy / distance) * speed * (delta / 1000);

        // Check boundaries before moving
        const newX = this.x + moveX;
        const newY = this.y + moveY;
        const maxX = this.farmBounds.width * this.farmBounds.tileSize;
        const maxY = this.farmBounds.height * this.farmBounds.tileSize;
        const margin = this.farmBounds.tileSize;

        // Only move if within bounds
        if (newX >= margin && newX <= maxX - margin) {
          this.x = newX;
        }
        if (newY >= margin && newY <= maxY - margin) {
          this.y = newY;
        }

        // Avoid other zombies (simple avoidance)
        this.avoidOtherZombies();

        // Face movement direction
        if (dx < 0) {
          this.faceLeft();
        } else if (dx > 0) {
          this.faceRight();
        }
      } else {
        // Reached target, start idle pause
        this.onReachedTarget();
      }
    }
  }

  /**
   * Get movement speed based on zombie type
   * Shambler: slow (20px/s)
   * Runner: fast (60px/s)
   * Brute: medium (30px/s)
   * Others: based on stats.speed
   */
  private getMovementSpeed(): number {
    switch (this.zombie.type) {
      case ZombieType.SHAMBLER:
        return 20; // Slow
      case ZombieType.RUNNER:
        return 60; // Fast
      case ZombieType.BRUTE:
        return 30; // Medium
      case ZombieType.SPITTER:
        return 40; // Medium-fast
      case ZombieType.GHOUL:
        return 35; // Medium
      default:
        return this.zombie.stats.speed * 10; // Default scaling
    }
  }

  /**
   * Avoid overlapping with other zombies (simple repulsion)
   */
  private avoidOtherZombies(): void {
    // TODO: Get nearby zombie positions from scene
    // For now, this is a placeholder
    // In full implementation, would check distance to other ActiveZombieContainers
    // and apply repulsion force if too close (<20px)
  }

  /**
   * Handle reaching target (start idle pause)
   */
  private onReachedTarget(): void {
    this.isIdlePaused = true;
    this.idlePauseDuration = Phaser.Math.Between(5000, 10000); // 5-10 seconds
    this.idlePauseTimer = this.idlePauseDuration;

    // Random chance to perform idle behavior while paused
    if (Math.random() < 0.3) {
      this.performRandomIdleBehavior();
    }
  }

  /**
   * Pick a new random interval for idle behavior
   */
  private pickNewIdleBehaviorInterval(): void {
    // Random interval between 5-15 seconds
    this.idleBehaviorInterval = Phaser.Math.Between(5000, 15000);
    this.idleBehaviorTimer = 0;
  }

  /**
   * Perform a random idle behavior
   */
  private performRandomIdleBehavior(): void {
    this.isPerformingIdleBehavior = true;
    const behaviors = ['yawn', 'scratch', 'lookAround', 'groan'];
    const randomBehavior = Phaser.Utils.Array.GetRandom(behaviors);

    switch (randomBehavior) {
      case 'yawn':
        this.performYawn();
        break;
      case 'scratch':
        this.performScratch();
        break;
      case 'lookAround':
        this.performLookAround();
        break;
      case 'groan':
        this.performGroan();
        break;
    }
  }

  /**
   * Yawn animation (mouth open, arms raise)
   */
  private performYawn(): void {
    this.scene.tweens.add({
      targets: this.sprite,
      scaleY: 1.1, // Stretch vertically (mouth open)
      y: -3, // Raise slightly
      duration: 500,
      yoyo: true,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.isPerformingIdleBehavior = false;
        this.pickNewIdleBehaviorInterval();
      },
    });
  }

  /**
   * Scratch animation (hand to head)
   */
  private performScratch(): void {
    this.scene.tweens.add({
      targets: this.sprite,
      angle: { from: 0, to: -5 },
      duration: 200,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.sprite.angle = 0;
        this.isPerformingIdleBehavior = false;
        this.pickNewIdleBehaviorInterval();
      },
    });
  }

  /**
   * Look around animation (turn left/right)
   */
  private performLookAround(): void {
    const originalDirection = this.direction;

    // Turn left
    this.scene.time.delayedCall(200, () => {
      this.faceLeft();
    });

    // Turn right
    this.scene.time.delayedCall(800, () => {
      this.faceRight();
    });

    // Return to original direction
    this.scene.time.delayedCall(1400, () => {
      if (originalDirection === 'left') {
        this.faceLeft();
      } else {
        this.faceRight();
      }
      this.isPerformingIdleBehavior = false;
      this.pickNewIdleBehaviorInterval();
    });
  }

  /**
   * Groan animation (subtle shake)
   */
  private performGroan(): void {
    this.scene.tweens.add({
      targets: this.sprite,
      x: { from: 0, to: -2 },
      duration: 100,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.sprite.x = 0;
        this.isPerformingIdleBehavior = false;
        this.pickNewIdleBehaviorInterval();
      },
    });
  }

  /**
   * Update idle behavior (no-op, just waits for behavior to complete)
   */
  private updateIdleBehavior(delta: number): void {
    // Behavior is controlled by tweens, just wait
  }

  /**
   * Face left
   */
  private faceLeft(): void {
    if (this.direction === 'left') return;
    this.direction = 'left';
    this.sprite.scaleX = -1;
  }

  /**
   * Face right
   */
  private faceRight(): void {
    if (this.direction === 'right') return;
    this.direction = 'right';
    this.sprite.scaleX = 1;
  }

  /**
   * Update zombie data and refresh visuals
   */
  public updateZombie(zombie: Zombie): void {
    this.zombie = zombie;
    this.updateHealthBar();
    this.updateMoodIndicator();
    this.nameLabel.setText(zombie.name);
  }

  /**
   * Get zombie ID
   */
  public getZombieId(): string {
    return this.zombie.id;
  }

  /**
   * Get zombie type (for interactable registration)
   */
  public getZombieType(): 'zombie' {
    return 'zombie';
  }

  /**
   * Highlight zombie (when player is nearby)
   */
  public highlight(): void {
    if (this.isHovered) return; // Don't re-highlight if already highlighted
    this.isHovered = true;

    this.nameLabel.setBackgroundColor('#333333');

    // Add hover effects
    this.startHoverEffect();
  }

  /**
   * Remove highlight
   */
  public unhighlight(): void {
    this.isHovered = false;
    this.nameLabel.setBackgroundColor('#000000');

    // Stop hover effects
    this.stopHoverEffect();
  }

  /**
   * Start hover effect (scale pulse + glow)
   */
  private startHoverEffect(): void {
    // Stop existing tweens if any
    if (this.hoverTween) {
      this.hoverTween.stop();
    }
    if (this.glowTween) {
      this.glowTween.stop();
    }

    // Create pulsing scale tween
    this.hoverTween = this.scene.tweens.add({
      targets: this,
      scale: 1.1,
      duration: 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Create glow effect on sprite
    this.glowTween = this.scene.tweens.add({
      targets: this.sprite,
      alpha: { from: 1.0, to: 0.7 },
      duration: 600,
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

    if (this.glowTween) {
      this.glowTween.stop();
      this.glowTween = undefined;
    }

    // Reset transform
    this.setScale(1);
    this.sprite.alpha = 1.0;
  }

  /**
   * Clean up on destroy
   */
  public destroy(fromScene?: boolean): void {
    this.stopHoverEffect();
    if (this.sprite) {
      this.sprite.destroy();
    }
    if (this.shadow) {
      this.shadow.destroy();
    }
    if (this.healthBarBackground) {
      this.healthBarBackground.destroy();
    }
    if (this.healthBarFill) {
      this.healthBarFill.destroy();
    }
    if (this.moodIndicator) {
      this.moodIndicator.destroy();
    }
    if (this.nameLabel) {
      this.nameLabel.destroy();
    }
    super.destroy(fromScene);
  }
}

/**
 * NecromancerContainer
 *
 * Phaser container for the player character (Necromancer).
 * Adapted from Sunflowerland's BumpkinContainer.
 *
 * Phase 2: Uses placeholder graphics (colored shapes) until sprites ready
 * Future: Replace placeholder with sprite sheets without code changes
 *
 * Features:
 * - Sprite with shadow
 * - Animations: idle, walk, dig, cast
 * - Direction handling (faceLeft/faceRight)
 * - Physics body for collisions
 *
 * @module features/game/containers
 */

import Phaser from 'phaser';

export class NecromancerContainer extends Phaser.GameObjects.Container {
  // Visual components
  public sprite: Phaser.GameObjects.Graphics | Phaser.GameObjects.Sprite;
  public shadow: Phaser.GameObjects.Sprite | Phaser.GameObjects.Graphics;
  public nameLabel: Phaser.GameObjects.Text;

  // Animation state
  private currentAnimation: 'idle' | 'walk' | 'dig' | 'cast' = 'idle';
  private direction: 'left' | 'right' = 'right';

  // Animation frame counter for placeholder animations
  private animationFrame: number = 0;
  private animationTimer: number = 0;
  private animationSpeed: number = 100; // ms per frame

  // Walking animation tweens
  private walkTweens: Phaser.Tweens.Tween[] = [];

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    // Add physics body
    scene.physics.add.existing(this);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(24, 32); // Hitbox size
    body.setOffset(-12, -16); // Center hitbox

    // Create shadow (simple gray ellipse)
    this.shadow = this.createShadow();
    this.add(this.shadow);

    // Create placeholder sprite (brown rectangle with eyes)
    this.sprite = this.createPlaceholderSprite();
    this.add(this.sprite);

    // Create name label
    this.nameLabel = scene.add.text(0, -25, 'Necromancer', {
      fontSize: '10px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 4, y: 2 },
    });
    this.nameLabel.setOrigin(0.5);
    this.add(this.nameLabel);

    // Add to scene
    scene.add.existing(this);

    // Set depth for proper layering
    this.setDepth(10);
  }

  /**
   * Create shadow graphic (placeholder)
   */
  private createShadow(): Phaser.GameObjects.Graphics {
    const shadow = this.scene.add.graphics();
    shadow.fillStyle(0x000000, 0.3);
    shadow.fillEllipse(0, 8, 16, 6); // Oval shadow at feet
    return shadow;
  }

  /**
   * Create placeholder necromancer sprite
   * Uses Graphics for simple colored shapes
   */
  private createPlaceholderSprite(): Phaser.GameObjects.Graphics {
    const sprite = this.scene.add.graphics();

    // Body (brown/purple robe)
    sprite.fillStyle(0x4a148c, 1); // Deep purple
    sprite.fillRect(-8, -12, 16, 24); // Body rectangle

    // Head (pale skin)
    sprite.fillStyle(0xd4c4a0, 1); // Pale beige
    sprite.fillCircle(0, -18, 6); // Head circle

    // Hood (darker purple)
    sprite.fillStyle(0x311b92, 1);
    sprite.fillCircle(0, -20, 7); // Hood

    // Eyes (glowing green)
    sprite.fillStyle(0x76ff03, 1);
    sprite.fillCircle(-3, -18, 2); // Left eye
    sprite.fillCircle(3, -18, 2); // Right eye

    // Staff indicator (line)
    sprite.lineStyle(2, 0x6d4c41);
    sprite.lineBetween(8, -10, 8, 10); // Staff on right side

    return sprite;
  }

  /**
   * Update animation frame (called from scene update)
   */
  public updateAnimation(delta: number): void {
    this.animationTimer += delta;

    if (this.animationTimer >= this.animationSpeed) {
      this.animationTimer = 0;
      this.animationFrame = (this.animationFrame + 1) % 4;
    }
  }

  /**
   * Set animation state
   */
  public setAnimation(anim: 'idle' | 'walk' | 'dig' | 'cast'): void {
    if (this.currentAnimation === anim) return;
    this.currentAnimation = anim;
    this.animationFrame = 0;
  }

  /**
   * Play idle animation
   */
  public idle(): void {
    if (this.currentAnimation === 'idle') return;
    this.setAnimation('idle');
    this.stopWalkTweens();
    this.sprite.y = 0;
  }

  /**
   * Play walk animation with enhanced effects
   */
  public walk(): void {
    if (this.currentAnimation === 'walk') return;
    this.setAnimation('walk');
    this.stopWalkTweens();

    // Bob up and down (character bounces as they walk)
    const bobTween = this.scene.tweens.add({
      targets: this.sprite,
      y: -2,
      duration: 200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.walkTweens.push(bobTween);

    // Staff swing animation (rotate slightly)
    // Note: This would work with actual sprite, for Graphics we simulate with subtle movement
    const staffSwingTween = this.scene.tweens.add({
      targets: this.sprite,
      angle: { from: -1, to: 1 },
      duration: 300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.walkTweens.push(staffSwingTween);

    // Robe flutter effect (subtle scale variation)
    const robeFlutterTween = this.scene.tweens.add({
      targets: this.sprite,
      scaleY: { from: 1.0, to: 1.02 },
      duration: 150,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.walkTweens.push(robeFlutterTween);
  }

  /**
   * Stop all walking animation tweens
   */
  private stopWalkTweens(): void {
    this.walkTweens.forEach(tween => tween.stop());
    this.walkTweens = [];

    // Reset sprite transform
    this.sprite.y = 0;
    this.sprite.angle = 0;
    this.sprite.scaleY = 1;
  }

  /**
   * Play dig animation (for planting/harvesting)
   */
  public dig(): void {
    this.setAnimation('dig');
    // Simple dig effect: move sprite down slightly
    this.scene.tweens.add({
      targets: this.sprite,
      y: 3,
      duration: 200,
      yoyo: true,
      repeat: 2,
    });
  }

  /**
   * Play cast animation (for magic actions)
   */
  public cast(): void {
    this.setAnimation('cast');
    // Simple cast effect: brief glow
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0.7,
      duration: 100,
      yoyo: true,
      repeat: 3,
    });
  }

  /**
   * Face left (flip sprite)
   */
  public faceLeft(): void {
    if (this.direction === 'left') return;
    this.direction = 'left';
    this.sprite.scaleX = -1;
  }

  /**
   * Face right (normal orientation)
   */
  public faceRight(): void {
    if (this.direction === 'right') return;
    this.direction = 'right';
    this.sprite.scaleX = 1;
  }

  /**
   * Get current facing direction
   */
  public get directionFacing(): 'left' | 'right' {
    return this.direction;
  }

  /**
   * Teleport to position (instant move)
   */
  public teleport(x: number, y: number): void {
    this.setPosition(x, y);
  }

  /**
   * Clean up on destroy
   */
  public destroy(fromScene?: boolean): void {
    this.stopWalkTweens();
    if (this.sprite) {
      this.sprite.destroy();
    }
    if (this.shadow) {
      this.shadow.destroy();
    }
    if (this.nameLabel) {
      this.nameLabel.destroy();
    }
    super.destroy(fromScene);
  }
}

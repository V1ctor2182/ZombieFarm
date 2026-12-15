/**
 * CombatUnitContainer - Phaser Container for Combat Units
 *
 * Manages a single combat unit (zombie or enemy) including:
 * - Sprite rendering
 * - Health bar
 * - Status effect indicators
 * - Attack animations (melee, ranged, magic)
 * - Damage effects
 * - Death animations
 *
 * Authority: META/LAYOUTS/LAYOUT-COMBAT.md
 */

import Phaser from 'phaser';
import type { CombatUnit, Enemy, DamageType } from '../../../types/combat';
import type { Position } from '../../../types/global';

/**
 * Attack Type
 *
 * Determines animation and effects for attacks
 */
export enum AttackType {
  MELEE = 'melee', // Slash, bite, claw
  RANGED = 'ranged', // Arrow, projectile
  MAGIC = 'magic', // Spell, fireball, dark energy
}

/**
 * CombatUnitContainer
 *
 * Container holding all visual elements for a combat unit
 */
export class CombatUnitContainer extends Phaser.GameObjects.Container {
  // Unit data
  private unitData: CombatUnit | Enemy;
  private unitType: 'zombie' | 'enemy';

  // Visual components
  private sprite: Phaser.GameObjects.Sprite;
  private healthBar: Phaser.GameObjects.Graphics;
  private healthBarBg: Phaser.GameObjects.Graphics;
  private statusIconContainer: Phaser.GameObjects.Container;

  // Animation state
  private isAnimating: boolean = false;
  private isShaking: boolean = false;

  constructor(
    scene: Phaser.Scene,
    unit: CombatUnit | Enemy,
    unitType: 'zombie' | 'enemy'
  ) {
    super(scene, unit.position.x, unit.position.y);

    this.unitData = unit;
    this.unitType = unitType;

    // Create sprite
    const textureKey = unitType === 'zombie' ? 'zombies' : 'enemies';
    this.sprite = scene.add.sprite(0, 0, textureKey, 0);
    this.add(this.sprite);

    // Create health bar background
    this.healthBarBg = scene.add.graphics();
    this.healthBarBg.setPosition(0, -40);
    this.add(this.healthBarBg);

    // Create health bar
    this.healthBar = scene.add.graphics();
    this.healthBar.setPosition(0, -40);
    this.add(this.healthBar);

    // Create status icon container
    this.statusIconContainer = scene.add.container(0, -50);
    this.add(this.statusIconContainer);

    // Set depth based on Y position
    this.setDepth(unit.position.y);

    // Initial health bar update
    this.updateHealthBar();

    scene.add.existing(this);
  }

  // ==========================================================================
  // ATTACK ANIMATIONS
  // ==========================================================================

  /**
   * Play attack animation based on attack type
   *
   * @param attackType - Type of attack
   * @param target - Target unit container
   */
  public playAttackAnimation(attackType: AttackType, target: CombatUnitContainer): void {
    if (this.isAnimating) return;

    switch (attackType) {
      case AttackType.MELEE:
        this.playMeleeAttack(target);
        break;
      case AttackType.RANGED:
        this.playRangedAttack(target);
        break;
      case AttackType.MAGIC:
        this.playMagicAttack(target);
        break;
    }
  }

  /**
   * Melee attack animation
   *
   * Unit lunges forward, slash effect, impact flash
   */
  private playMeleeAttack(target: CombatUnitContainer): void {
    this.isAnimating = true;

    const lungeDistance = 30;
    const direction = target.x > this.x ? 1 : -1;

    // Lunge forward
    this.scene.tweens.add({
      targets: this,
      x: this.x + lungeDistance * direction,
      duration: 150,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        // Slash effect at target position
        this.createSlashEffect(target.x, target.y);

        // Impact flash on target
        target.flashDamage();

        // Return to position
        this.scene.tweens.add({
          targets: this,
          x: this.x,
          duration: 200,
          ease: 'Cubic.easeIn',
          onComplete: () => {
            this.isAnimating = false;
          },
        });
      },
    });
  }

  /**
   * Ranged attack animation
   *
   * Lean back (charge), spawn projectile, projectile flies to target
   */
  private playRangedAttack(target: CombatUnitContainer): void {
    this.isAnimating = true;

    // Lean back (charging)
    this.scene.tweens.add({
      targets: this.sprite,
      x: -10,
      duration: 200,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        // Snap back to release
        this.scene.tweens.add({
          targets: this.sprite,
          x: 0,
          duration: 100,
          ease: 'Cubic.easeIn',
          onComplete: () => {
            this.isAnimating = false;
          },
        });

        // Spawn projectile
        this.createProjectile(target, 'arrow');
      },
    });
  }

  /**
   * Magic attack animation
   *
   * Raise arms, glow effect, spell projectile, trail, explosion
   */
  private playMagicAttack(target: CombatUnitContainer): void {
    this.isAnimating = true;

    // Glow effect around unit
    const glow = this.scene.add.circle(0, 0, 40, 0x8b5cf6, 0.3);
    glow.setBlendMode(Phaser.BlendModes.ADD);
    this.add(glow);

    // Pulse glow
    this.scene.tweens.add({
      targets: glow,
      alpha: 0.6,
      scale: 1.2,
      duration: 300,
      yoyo: true,
      onComplete: () => {
        glow.destroy();
        this.isAnimating = false;
      },
    });

    // After brief delay, launch spell
    this.scene.time.delayedCall(200, () => {
      this.createProjectile(target, 'magic');
    });
  }

  // ==========================================================================
  // PROJECTILE SYSTEM
  // ==========================================================================

  /**
   * Create and animate projectile
   *
   * @param target - Target container
   * @param type - Projectile type (arrow, magic, etc.)
   */
  private createProjectile(target: CombatUnitContainer, type: 'arrow' | 'magic'): void {
    // Projectile starting position (offset from unit)
    const startX = this.x + 20;
    const startY = this.y - 10;

    // Choose projectile color/appearance
    let color = 0xffffff; // Arrow (white)
    let size = 6;
    let trailColor = 0xffffff;

    if (type === 'magic') {
      color = 0x8b5cf6; // Purple (dark magic)
      size = 10;
      trailColor = 0x9333ea;
    }

    // Create projectile sprite (simple circle for now)
    const projectile = this.scene.add.circle(startX, startY, size, color);
    projectile.setDepth(60); // Projectiles layer

    // Calculate angle to target
    const angle = Phaser.Math.Angle.Between(startX, startY, target.x, target.y);

    // Create trail effect (particle emitter)
    if (type === 'magic') {
      const trail = this.scene.add.particles(startX, startY, 'particle', {
        speed: 20,
        scale: { start: 0.3, end: 0 },
        alpha: { start: 0.6, end: 0 },
        tint: trailColor,
        lifespan: 300,
        frequency: 30,
        blendMode: Phaser.BlendModes.ADD,
      });

      // Attach trail to projectile
      this.scene.tweens.add({
        targets: projectile,
        x: target.x,
        y: target.y,
        duration: 400,
        ease: 'Linear',
        onUpdate: () => {
          trail.setPosition(projectile.x, projectile.y);
        },
        onComplete: () => {
          // Impact effect
          target.flashDamage();
          this.createMagicImpact(target.x, target.y);

          // Cleanup
          trail.destroy();
          projectile.destroy();
        },
      });
    } else {
      // Arrow projectile (no trail)
      this.scene.tweens.add({
        targets: projectile,
        x: target.x,
        y: target.y,
        duration: 300,
        ease: 'Linear',
        onComplete: () => {
          target.flashDamage();
          projectile.destroy();
        },
      });
    }
  }

  // ==========================================================================
  // VISUAL EFFECTS
  // ==========================================================================

  /**
   * Create slash effect at position
   */
  private createSlashEffect(x: number, y: number): void {
    const slash = this.scene.add.graphics();
    slash.lineStyle(4, 0xffffff, 0.8);
    slash.strokeCircle(x, y, 30);
    slash.setDepth(70);

    // Fade out
    this.scene.tweens.add({
      targets: slash,
      alpha: 0,
      scale: 1.5,
      duration: 200,
      onComplete: () => slash.destroy(),
    });
  }

  /**
   * Create magic impact explosion
   */
  private createMagicImpact(x: number, y: number): void {
    // Explosion ring
    const explosion = this.scene.add.circle(x, y, 10, 0x8b5cf6, 0.6);
    explosion.setBlendMode(Phaser.BlendModes.ADD);
    explosion.setDepth(70);

    this.scene.tweens.add({
      targets: explosion,
      scale: 3,
      alpha: 0,
      duration: 300,
      onComplete: () => explosion.destroy(),
    });

    // Particle burst
    const particles = this.scene.add.particles(x, y, 'particle', {
      speed: { min: 50, max: 100 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.4, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [0x8b5cf6, 0x9333ea, 0xa855f7],
      lifespan: 400,
      quantity: 15,
      blendMode: Phaser.BlendModes.ADD,
    });

    this.scene.time.delayedCall(500, () => particles.destroy());
  }

  /**
   * Flash damage effect on this unit
   */
  public flashDamage(): void {
    this.scene.tweens.add({
      targets: this.sprite,
      tint: 0xff0000,
      duration: 100,
      yoyo: true,
      onComplete: () => {
        this.sprite.clearTint();
      },
    });
  }

  // ==========================================================================
  // DEATH ANIMATIONS
  // ==========================================================================

  /**
   * Play death animation
   *
   * Flash red, skull icon, fade out
   */
  public playDeathAnimation(): void {
    // Flash red
    this.scene.tweens.add({
      targets: this.sprite,
      tint: 0xff0000,
      duration: 200,
      yoyo: true,
    });

    // Skull icon appears and floats up
    const skull = this.scene.add.text(this.x, this.y - 50, '💀', {
      fontSize: '32px',
    });
    skull.setOrigin(0.5);
    skull.setDepth(100);

    this.scene.tweens.add({
      targets: skull,
      y: this.y - 100,
      alpha: 0,
      duration: 1500,
      onComplete: () => skull.destroy(),
    });

    // Gray out and fade unit
    this.scene.tweens.add({
      targets: this.sprite,
      tint: 0x666666,
      duration: 500,
      delay: 300,
    });

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 1000,
      delay: 500,
      onComplete: () => {
        this.destroy();
      },
    });
  }

  /**
   * Play zombie-specific death animation
   *
   * Crumble, dust cloud, bones scatter
   */
  public playZombieDeathAnimation(): void {
    // Dust cloud particles
    const dustCloud = this.scene.add.particles(this.x, this.y, 'particle', {
      speed: { min: 30, max: 80 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 1 },
      alpha: { start: 0.6, end: 0 },
      tint: [0x5d4037, 0x4e342e, 0x3e2723], // Brown dust
      lifespan: 800,
      quantity: 20,
      blendMode: Phaser.BlendModes.NORMAL,
    });

    // Bones scatter
    const bones = this.scene.add.particles(this.x, this.y, 'particle', {
      speed: { min: 50, max: 120 },
      angle: { min: -120, max: -60 },
      scale: { start: 0.3, end: 0.2 },
      alpha: { start: 1, end: 0 },
      tint: 0xf5f5dc, // Bone white
      lifespan: 1000,
      quantity: 12,
      gravityY: 200,
    });

    // Crumble animation
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0,
      scale: 0.5,
      y: this.sprite.y + 20,
      duration: 600,
    });

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 800,
      delay: 200,
      onComplete: () => {
        dustCloud.destroy();
        bones.destroy();
        this.destroy();
      },
    });
  }

  // ==========================================================================
  // HEALTH BAR
  // ==========================================================================

  /**
   * Update health bar visual
   */
  public updateHealthBar(): void {
    this.healthBarBg.clear();
    this.healthBar.clear();

    const barWidth = 50;
    const barHeight = 5;
    const x = -barWidth / 2;
    const y = 0;

    // Background (black)
    this.healthBarBg.fillStyle(0x000000, 0.8);
    this.healthBarBg.fillRect(x, y, barWidth, barHeight);

    // HP fill (color based on HP percentage)
    const hpPercent = this.unitData.stats.hp / this.unitData.stats.maxHp;
    let fillColor = 0x00ff00; // Green

    if (hpPercent < 0.25) {
      fillColor = 0xff0000; // Red
    } else if (hpPercent < 0.5) {
      fillColor = 0xff6600; // Orange
    } else if (hpPercent < 0.75) {
      fillColor = 0xffff00; // Yellow
    }

    this.healthBar.fillStyle(fillColor, 1.0);
    this.healthBar.fillRect(x, y, barWidth * hpPercent, barHeight);
  }

  // ==========================================================================
  // STATUS EFFECTS
  // ==========================================================================

  /**
   * Add status effect icon
   *
   * @param effectType - Status effect type
   * @param duration - Duration in seconds
   */
  public addStatusEffectIcon(effectType: string, duration: number): void {
    // Get icon emoji for effect
    const icon = this.getStatusEffectIcon(effectType);

    // Create icon text
    const iconText = this.scene.add.text(0, 0, icon, {
      fontSize: '20px',
    });
    iconText.setOrigin(0.5);

    // Add to status icon container
    this.statusIconContainer.add(iconText);

    // Position icons horizontally
    const icons = this.statusIconContainer.list as Phaser.GameObjects.Text[];
    icons.forEach((icon, index) => {
      icon.setX(index * 25 - ((icons.length - 1) * 25) / 2);
    });

    // Pulsing animation
    this.scene.tweens.add({
      targets: iconText,
      scale: 1.2,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });

    // Auto-remove after duration
    this.scene.time.delayedCall(duration * 1000, () => {
      iconText.destroy();
    });
  }

  /**
   * Get emoji icon for status effect
   */
  private getStatusEffectIcon(effectType: string): string {
    const iconMap: Record<string, string> = {
      POISONED: '💧', // Green drip
      BURNING: '🔥', // Fire
      STUNNED: '⭐', // Stars
      FEAR: '💀', // Skull
      BLEEDING: '🩸', // Blood drop
      WEAKENED: '⬇️', // Down arrow
      SLOWED: '🐌', // Slow
      BUFFED: '⬆️', // Up arrow
    };

    return iconMap[effectType] || '❓';
  }

  /**
   * Shake unit (for fear effect)
   */
  public startShaking(): void {
    if (this.isShaking) return;
    this.isShaking = true;

    const shakeAmount = 3;

    this.scene.tweens.add({
      targets: this.sprite,
      x: { from: -shakeAmount, to: shakeAmount },
      duration: 100,
      yoyo: true,
      repeat: -1,
    });
  }

  /**
   * Stop shaking
   */
  public stopShaking(): void {
    this.isShaking = false;
    this.scene.tweens.killTweensOf(this.sprite);
    this.sprite.setX(0);
  }

  // ==========================================================================
  // UPDATE
  // ==========================================================================

  /**
   * Update unit data and visuals
   */
  public updateUnit(unitData: CombatUnit | Enemy): void {
    this.unitData = unitData;

    // Update position
    this.setPosition(unitData.position.x, unitData.position.y);
    this.setDepth(unitData.position.y);

    // Update health bar
    this.updateHealthBar();
  }

  /**
   * Get unit ID
   */
  public getUnitId(): string {
    return this.unitData.id;
  }

  /**
   * Get unit data
   */
  public getUnitData(): CombatUnit | Enemy {
    return this.unitData;
  }
}

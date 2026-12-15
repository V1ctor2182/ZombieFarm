/**
 * ParticleEffects Utility
 *
 * Reusable particle effect system for game events.
 * Uses Phaser's particle emitters and tween-based animations.
 *
 * Effects:
 * - Zombie emergence (dirt particles, green mist, hand reaching up)
 * - Resource gathered (sparkle particles, item flying to HUD)
 * - Level up (burst of light, +1 indicator)
 * - Damage numbers (floating damage text, crit colors)
 * - Blood splatter (combat hit effect)
 * - Poison cloud (toxic damage effect)
 *
 * @module features/game/lib
 */

import Phaser from 'phaser';

/**
 * ParticleEffects static utility class
 */
export class ParticleEffects {
  /**
   * Zombie emergence effect
   * Dirt particles fly up, green mist appears, hand reaches from ground
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   */
  static zombieEmergence(scene: Phaser.Scene, x: number, y: number): void {
    // Dirt particles (flying upward)
    const dirtParticles = scene.add.particles(x, y, 'particle', {
      speed: { min: 50, max: 150 },
      angle: { min: -120, max: -60 },
      scale: { start: 0.3, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [0x3e2723, 0x5d4037, 0x4e342e], // Brown dirt colors
      lifespan: 800,
      quantity: 20,
      blendMode: Phaser.BlendModes.NORMAL,
    });

    // Green mist (toxic zombie aura)
    const mistParticles = scene.add.particles(x, y - 10, 'particle', {
      speed: { min: 10, max: 30 },
      angle: { min: -180, max: 0 },
      scale: { start: 0.5, end: 1.2 },
      alpha: { start: 0.6, end: 0 },
      tint: [0x1fbf1f, 0x3a4a2d, 0x76ff03], // Toxic green colors
      lifespan: 1500,
      quantity: 2,
      frequency: 100,
      blendMode: Phaser.BlendModes.ADD,
    });

    // Hand reaching up from ground (Graphics-based animation)
    const hand = scene.add.graphics();
    hand.fillStyle(0x4a5a3d, 1); // Zombie flesh color
    hand.fillRect(-4, -10, 8, 20); // Hand shape (simplified)

    hand.setPosition(x, y + 10); // Start below ground
    hand.setDepth(5);

    // Animate hand reaching up
    scene.tweens.add({
      targets: hand,
      y: y - 5,
      alpha: { from: 0, to: 1 },
      duration: 600,
      ease: 'Sine.easeOut',
      onComplete: () => {
        // Hand sinks back down
        scene.tweens.add({
          targets: hand,
          y: y + 10,
          alpha: 0,
          duration: 400,
          ease: 'Sine.easeIn',
          onComplete: () => {
            hand.destroy();
          },
        });
      },
    });

    // Clean up particle emitters after effects complete
    scene.time.delayedCall(2000, () => {
      dirtParticles.destroy();
      mistParticles.destroy();
    });
  }

  /**
   * Resource gathered effect
   * Sparkle particles at pickup point, item flies to HUD
   *
   * @param scene - Phaser scene
   * @param x - X position (pickup point)
   * @param y - Y position (pickup point)
   * @param resourceType - Resource type for icon/color
   * @param targetX - HUD target X (optional)
   * @param targetY - HUD target Y (optional)
   */
  static resourceGathered(
    scene: Phaser.Scene,
    x: number,
    y: number,
    resourceType: string = 'generic',
    targetX?: number,
    targetY?: number
  ): void {
    // Sparkle particles at pickup point
    const sparkles = scene.add.particles(x, y, 'particle', {
      speed: { min: 20, max: 60 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.2, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xffeb3b, 0xffc107, 0xff9800], // Gold sparkle colors
      lifespan: 500,
      quantity: 10,
      blendMode: Phaser.BlendModes.ADD,
    });

    // Resource icon (simple colored circle) flying to HUD
    const resourceColor = this.getResourceColor(resourceType);
    const resourceIcon = scene.add.circle(x, y, 6, resourceColor);
    resourceIcon.setDepth(100); // Above everything

    // If no target specified, default to top-right HUD area
    const finalTargetX = targetX ?? scene.cameras.main.width - 100;
    const finalTargetY = targetY ?? 30;

    // Animate icon flying to HUD
    scene.tweens.add({
      targets: resourceIcon,
      x: finalTargetX,
      y: finalTargetY,
      scale: 0.3,
      duration: 800,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        // Flash effect at destination
        scene.tweens.add({
          targets: resourceIcon,
          alpha: 0,
          scale: 1.5,
          duration: 200,
          onComplete: () => {
            resourceIcon.destroy();
          },
        });
      },
    });

    // Clean up sparkles
    scene.time.delayedCall(1000, () => {
      sparkles.destroy();
    });
  }

  /**
   * Level up effect
   * Burst of light, +1 indicator
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   * @param levelGained - Number of levels gained (default 1)
   */
  static levelUp(scene: Phaser.Scene, x: number, y: number, levelGained: number = 1): void {
    // Burst of light particles
    const burstParticles = scene.add.particles(x, y, 'particle', {
      speed: { min: 100, max: 200 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xffeb3b, 0x76ff03, 0x0ea5e9], // Gold, toxic green, soul blue
      lifespan: 1000,
      quantity: 30,
      blendMode: Phaser.BlendModes.ADD,
    });

    // Level up text indicator
    const levelText = scene.add.text(x, y, `+${levelGained} Level!`, {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffeb3b',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4,
    });
    levelText.setOrigin(0.5);
    levelText.setDepth(100);

    // Animate text floating upward
    scene.tweens.add({
      targets: levelText,
      y: y - 80,
      alpha: { from: 1, to: 0 },
      scale: { from: 0.5, to: 1.5 },
      duration: 1500,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        levelText.destroy();
      },
    });

    // Clean up particles
    scene.time.delayedCall(1500, () => {
      burstParticles.destroy();
    });
  }

  /**
   * Damage numbers effect
   * Floating damage number with color based on damage type
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   * @param damage - Damage amount
   * @param isCrit - Whether this is a critical hit
   * @param damageType - Type of damage (physical, toxic, fire, etc.)
   */
  static damageNumbers(
    scene: Phaser.Scene,
    x: number,
    y: number,
    damage: number,
    isCrit: boolean = false,
    damageType: 'physical' | 'toxic' | 'fire' | 'dark' | 'holy' = 'physical'
  ): void {
    // Determine color based on damage type
    let color = '#ffffff'; // White for physical
    if (damageType === 'toxic') color = '#1fbf1f'; // Toxic green
    if (damageType === 'fire') color = '#ff6b00'; // Orange
    if (damageType === 'dark') color = '#8b5cf6'; // Purple
    if (damageType === 'holy') color = '#ffeb3b'; // Gold

    // Critical hits are red
    if (isCrit) color = '#ff0000';

    // Damage text
    const damageText = scene.add.text(
      x,
      y,
      isCrit ? `${damage}!` : `${damage}`,
      {
        fontSize: isCrit ? '28px' : '20px',
        fontFamily: 'Arial, sans-serif',
        color: color,
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 3,
      }
    );
    damageText.setOrigin(0.5);
    damageText.setDepth(100);

    // Animate floating upward
    scene.tweens.add({
      targets: damageText,
      y: y - 50,
      alpha: { from: 1, to: 0 },
      scale: isCrit ? { from: 0.8, to: 1.5 } : { from: 1, to: 1.2 },
      duration: 1200,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        damageText.destroy();
      },
    });

    // Critical hit sparkle effect
    if (isCrit) {
      const critSparkles = scene.add.particles(x, y, 'particle', {
        speed: { min: 30, max: 80 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.3, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [0xff0000, 0xff6b00, 0xffeb3b],
        lifespan: 600,
        quantity: 15,
        blendMode: Phaser.BlendModes.ADD,
      });

      scene.time.delayedCall(800, () => {
        critSparkles.destroy();
      });
    }
  }

  /**
   * Blood splatter effect (combat hit)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   * @param direction - Direction of hit (left or right)
   */
  static bloodSplatter(
    scene: Phaser.Scene,
    x: number,
    y: number,
    direction: 'left' | 'right' = 'right'
  ): void {
    const angleMin = direction === 'right' ? -30 : 150;
    const angleMax = direction === 'right' ? 30 : 210;

    const bloodParticles = scene.add.particles(x, y, 'particle', {
      speed: { min: 60, max: 120 },
      angle: { min: angleMin, max: angleMax },
      scale: { start: 0.4, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: [0x3a0303, 0x6a0e0e, 0x8b1f1f], // Blood red colors
      lifespan: 600,
      quantity: 12,
      blendMode: Phaser.BlendModes.NORMAL,
      gravityY: 200, // Blood falls down
    });

    scene.time.delayedCall(1000, () => {
      bloodParticles.destroy();
    });
  }

  /**
   * Poison cloud effect (toxic damage)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   * @param duration - Duration of cloud in ms (default 2000)
   */
  static poisonCloud(scene: Phaser.Scene, x: number, y: number, duration: number = 2000): void {
    const poisonParticles = scene.add.particles(x, y, 'particle', {
      speed: { min: 5, max: 15 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.8, end: 1.5 },
      alpha: { start: 0.5, end: 0 },
      tint: [0x1fbf1f, 0x3a4a2d, 0x76ff03],
      lifespan: 1000,
      quantity: 1,
      frequency: 100,
      blendMode: Phaser.BlendModes.ADD,
    });

    scene.time.delayedCall(duration, () => {
      poisonParticles.destroy();
    });
  }

  /**
   * Get resource color based on type
   */
  private static getResourceColor(resourceType: string): number {
    switch (resourceType.toLowerCase()) {
      case 'wood':
      case 'rotten wood':
        return 0x6d4c41; // Brown
      case 'bone':
      case 'bones':
        return 0xf5f5dc; // Bone white
      case 'blood':
      case 'blood water':
        return 0x6a0e0e; // Dark red
      case 'dust':
      case 'corpse dust':
        return 0x808070; // Gray
      case 'soul':
      case 'soul essence':
      case 'soul fragment':
        return 0x0ea5e9; // Soul blue
      case 'coin':
      case 'dark coin':
      case 'dark coins':
        return 0xffc107; // Gold
      default:
        return 0xffffff; // White (generic)
    }
  }

  /**
   * Create a simple particle texture if not already loaded
   * This should be called in the scene's preload or create method
   *
   * @param scene - Phaser scene
   */
  static createParticleTexture(scene: Phaser.Scene): void {
    // Check if texture already exists
    if (scene.textures.exists('particle')) {
      return;
    }

    // Create a simple 8x8 white circle texture
    const graphics = scene.make.graphics({ x: 0, y: 0, add: false });
    graphics.fillStyle(0xffffff);
    graphics.fillCircle(4, 4, 4);
    graphics.generateTexture('particle', 8, 8);
    graphics.destroy();
  }

  // ==========================================================================
  // COMBAT-SPECIFIC EFFECTS
  // ==========================================================================

  /**
   * Fire explosion effect (burning damage, explosions)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   * @param radius - Explosion radius (default 50)
   */
  static fireExplosion(scene: Phaser.Scene, x: number, y: number, radius: number = 50): void {
    // Explosion ring
    const ring = scene.add.circle(x, y, radius / 2, 0xff6600, 0.8);
    ring.setBlendMode(Phaser.BlendModes.ADD);
    ring.setDepth(70);

    scene.tweens.add({
      targets: ring,
      scale: { from: 1, to: 3 },
      alpha: 0,
      duration: 400,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    // Fire particles
    const fireParticles = scene.add.particles(x, y, 'particle', {
      speed: { min: 100, max: 200 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: [0xff6600, 0xff0000, 0xffff00], // Orange, red, yellow
      lifespan: 800,
      quantity: 30,
      blendMode: Phaser.BlendModes.ADD,
    });

    scene.time.delayedCall(1000, () => fireParticles.destroy());
  }

  /**
   * Holy light burst (holy damage to undead)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   */
  static holyLightBurst(scene: Phaser.Scene, x: number, y: number): void {
    // Bright flash
    const flash = scene.add.circle(x, y, 60, 0xffeb3b, 0.9);
    flash.setBlendMode(Phaser.BlendModes.ADD);
    flash.setDepth(70);

    scene.tweens.add({
      targets: flash,
      scale: { from: 0.5, to: 2.5 },
      alpha: 0,
      duration: 500,
      ease: 'Cubic.easeOut',
      onComplete: () => flash.destroy(),
    });

    // Holy light rays
    const rays = scene.add.particles(x, y, 'particle', {
      speed: { min: 150, max: 250 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xffeb3b, 0xffd700, 0xffffff], // Gold to white
      lifespan: 600,
      quantity: 40,
      blendMode: Phaser.BlendModes.ADD,
    });

    // Cross symbol
    const cross = scene.add.text(x, y, '✝️', {
      fontSize: '48px',
    });
    cross.setOrigin(0.5);
    cross.setDepth(80);

    scene.tweens.add({
      targets: cross,
      y: y - 60,
      alpha: 0,
      scale: { from: 0.5, to: 1.5 },
      duration: 800,
      ease: 'Cubic.easeOut',
      onComplete: () => cross.destroy(),
    });

    scene.time.delayedCall(800, () => rays.destroy());
  }

  /**
   * Dark energy pulse (dark/psychic damage)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   */
  static darkEnergyPulse(scene: Phaser.Scene, x: number, y: number): void {
    // Dark pulse ring
    const pulse = scene.add.circle(x, y, 30, 0x8b5cf6, 0.7);
    pulse.setBlendMode(Phaser.BlendModes.ADD);
    pulse.setDepth(70);

    scene.tweens.add({
      targets: pulse,
      scale: { from: 1, to: 3 },
      alpha: 0,
      duration: 600,
      ease: 'Sine.easeOut',
      onComplete: () => pulse.destroy(),
    });

    // Dark particles
    const darkParticles = scene.add.particles(x, y, 'particle', {
      speed: { min: 50, max: 120 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.6, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [0x8b5cf6, 0x9333ea, 0x6b21a8], // Purple shades
      lifespan: 700,
      quantity: 25,
      blendMode: Phaser.BlendModes.ADD,
    });

    scene.time.delayedCall(900, () => darkParticles.destroy());
  }

  /**
   * Toxic spit impact (poison damage)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   */
  static toxicSplash(scene: Phaser.Scene, x: number, y: number): void {
    // Green splash
    const splash = scene.add.circle(x, y, 20, 0x1fbf1f, 0.8);
    splash.setBlendMode(Phaser.BlendModes.ADD);
    splash.setDepth(70);

    scene.tweens.add({
      targets: splash,
      scale: { from: 0.5, to: 2 },
      alpha: 0,
      duration: 400,
      ease: 'Cubic.easeOut',
      onComplete: () => splash.destroy(),
    });

    // Toxic droplets
    const droplets = scene.add.particles(x, y, 'particle', {
      speed: { min: 40, max: 100 },
      angle: { min: -30, max: 210 }, // Spray forward
      scale: { start: 0.5, end: 0.2 },
      alpha: { start: 0.9, end: 0 },
      tint: [0x1fbf1f, 0x76ff03, 0x3a4a2d], // Toxic greens
      lifespan: 600,
      quantity: 15,
      gravityY: 150, // Drops fall
      blendMode: Phaser.BlendModes.ADD,
    });

    scene.time.delayedCall(800, () => droplets.destroy());
  }

  /**
   * Physical impact slash (melee attacks)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   * @param direction - Direction of slash ('left' or 'right')
   */
  static slashImpact(
    scene: Phaser.Scene,
    x: number,
    y: number,
    direction: 'left' | 'right' = 'right'
  ): void {
    // Slash line effect
    const slash = scene.add.graphics();
    slash.lineStyle(4, 0xffffff, 0.9);

    const slashAngle = direction === 'right' ? -45 : 45;
    const slashLength = 40;
    const startX = x - (slashLength / 2) * Math.cos(Phaser.Math.DegToRad(slashAngle));
    const startY = y - (slashLength / 2) * Math.sin(Phaser.Math.DegToRad(slashAngle));
    const endX = x + (slashLength / 2) * Math.cos(Phaser.Math.DegToRad(slashAngle));
    const endY = y + (slashLength / 2) * Math.sin(Phaser.Math.DegToRad(slashAngle));

    slash.strokeLineShape(new Phaser.Geom.Line(startX, startY, endX, endY));
    slash.setDepth(70);

    // Fade and expand
    scene.tweens.add({
      targets: slash,
      alpha: 0,
      duration: 200,
      onComplete: () => slash.destroy(),
    });

    // Impact particles
    const impactParticles = scene.add.particles(x, y, 'particle', {
      speed: { min: 30, max: 80 },
      angle: direction === 'right' ? { min: -30, max: 30 } : { min: 150, max: 210 },
      scale: { start: 0.4, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [0xffffff, 0xcccccc, 0x999999],
      lifespan: 400,
      quantity: 10,
      blendMode: Phaser.BlendModes.NORMAL,
    });

    scene.time.delayedCall(500, () => impactParticles.destroy());
  }

  /**
   * Arrow impact (ranged physical attack)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   */
  static arrowImpact(scene: Phaser.Scene, x: number, y: number): void {
    // Small impact flash
    const flash = scene.add.circle(x, y, 10, 0xffffff, 0.7);
    flash.setBlendMode(Phaser.BlendModes.ADD);
    flash.setDepth(70);

    scene.tweens.add({
      targets: flash,
      scale: 1.5,
      alpha: 0,
      duration: 200,
      onComplete: () => flash.destroy(),
    });

    // Debris particles
    const debris = scene.add.particles(x, y, 'particle', {
      speed: { min: 20, max: 60 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.3, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [0x666666, 0x999999],
      lifespan: 400,
      quantity: 8,
      gravityY: 100,
    });

    scene.time.delayedCall(500, () => debris.destroy());
  }

  /**
   * Stun stars (stunned status effect)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position (above unit's head)
   */
  static stunStars(scene: Phaser.Scene, x: number, y: number): void {
    const stars: Phaser.GameObjects.Text[] = [];
    const numStars = 3;
    const radius = 25;

    for (let i = 0; i < numStars; i++) {
      const angle = (i / numStars) * 360;
      const starX = x + radius * Math.cos(Phaser.Math.DegToRad(angle));
      const starY = y + radius * Math.sin(Phaser.Math.DegToRad(angle));

      const star = scene.add.text(starX, starY, '⭐', {
        fontSize: '16px',
      });
      star.setOrigin(0.5);
      star.setDepth(80);
      stars.push(star);
    }

    // Rotate stars around head
    let rotation = 0;
    const rotateEvent = scene.time.addEvent({
      delay: 50,
      callback: () => {
        rotation += 10;
        stars.forEach((star, i) => {
          const angle = (i / numStars) * 360 + rotation;
          star.setPosition(
            x + radius * Math.cos(Phaser.Math.DegToRad(angle)),
            y + radius * Math.sin(Phaser.Math.DegToRad(angle))
          );
        });
      },
      loop: true,
    });

    // Remove after 2 seconds
    scene.time.delayedCall(2000, () => {
      rotateEvent.destroy();
      stars.forEach((star) => star.destroy());
    });
  }

  /**
   * Burning flames (burning status effect)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   * @param duration - Duration in ms (default 3000)
   */
  static burningFlames(scene: Phaser.Scene, x: number, y: number, duration: number = 3000): void {
    const flames = scene.add.particles(x, y, 'particle', {
      speed: { min: 20, max: 50 },
      angle: { min: -120, max: -60 }, // Upward
      scale: { start: 0.6, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: [0xff6600, 0xff0000, 0xffff00], // Fire colors
      lifespan: 600,
      quantity: 2,
      frequency: 100,
      blendMode: Phaser.BlendModes.ADD,
    });

    scene.time.delayedCall(duration, () => flames.destroy());
  }
}

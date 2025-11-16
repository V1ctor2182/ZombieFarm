/**
 * Combat Effects System
 *
 * Implements Phase 9.3 - Combat Visual Effects
 *
 * Provides visual effects for combat damage types and status effects:
 * - Damage type effects (physical, toxic, fire, holy, explosive, dark)
 * - Status effect overlays (poisoned, burning, stunned, fear, bleeding)
 * - Particle systems and animations
 * - Effect lifecycle management
 *
 * Authority: META/LAYOUTS/LAYOUT-COMBAT.md Section "Damage Type Visual Effects"
 */

import Phaser from 'phaser';
import type { DamageType } from '../../../types/combat';
import type { Position } from '../../../types/global';

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Effect durations (milliseconds)
 */
export const EFFECT_DURATIONS = {
  PHYSICAL: 400, // Quick slash
  TOXIC: 1000, // Lingering poison cloud
  FIRE: 800, // Burning flames
  HOLY: 600, // Bright flash
  EXPLOSIVE: 700, // Explosion burst
  DARK: 600, // Dark energy
} as const;

/**
 * Effect colors (hex)
 */
export const EFFECT_COLORS = {
  PHYSICAL: 0xffffff, // White
  TOXIC: 0x00ff00, // Green
  FIRE: 0xff4400, // Orange-red
  HOLY: 0xffffaa, // Light yellow
  EXPLOSIVE: 0xff8800, // Bright orange
  DARK: 0x8800ff, // Purple

  // Status effects
  POISONED: 0x00ff00, // Green glow
  BURNING: 0xff4400, // Orange-red glow
  STUNNED: 0xffff00, // Yellow glow
  FEAR: 0xaa00ff, // Purple glow
  BLEEDING: 0xff0000, // Red glow
} as const;

/**
 * Particle configurations
 */
export const PARTICLE_CONFIG = {
  POISON_CLOUD: {
    speed: { min: 10, max: 50 },
    scale: { start: 1, end: 0 },
    alpha: { start: 0.8, end: 0 },
    lifespan: 1000,
    quantity: 20,
  },
  FIRE: {
    speed: { min: 50, max: 150 },
    scale: { start: 0.5, end: 0 },
    alpha: { start: 1, end: 0 },
    lifespan: 600,
    quantity: 15,
  },
  EXPLOSION: {
    speed: { min: 100, max: 300 },
    scale: { start: 1.5, end: 0 },
    alpha: { start: 1, end: 0 },
    lifespan: 500,
    quantity: 30,
  },
  HOLY_LIGHT: {
    speed: { min: 50, max: 100 },
    scale: { start: 1, end: 2 },
    alpha: { start: 1, end: 0 },
    lifespan: 600,
    quantity: 10,
  },
  DARK_ENERGY: {
    speed: { min: 30, max: 80 },
    scale: { start: 0.8, end: 0 },
    alpha: { start: 0.9, end: 0 },
    lifespan: 800,
    quantity: 12,
  },
  BLOOD_DROPLETS: {
    speed: { min: 50, max: 150 },
    scale: { start: 0.3, end: 0 },
    alpha: { start: 1, end: 0 },
    lifespan: 400,
    quantity: 8,
  },
} as const;

// ============================================================================
// TYPES
// ============================================================================

/**
 * Effect configuration
 */
export interface EffectConfig {
  /** Effect type/name */
  type: string;

  /** Position to play effect */
  position: Position;

  /** Duration in milliseconds */
  duration: number;

  /** Scale multiplier (for critical hits, etc.) */
  scale?: number;

  /** Color tint */
  tint?: number;

  /** Should emit particles? */
  particles?: boolean;

  /** Custom animation key */
  animation?: string;
}

/**
 * Active effect instance
 */
export interface ActiveEffect {
  /** Unique ID */
  id: string;

  /** Effect type */
  type: string;

  /** Phaser sprite or particle emitter */
  sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Particles.ParticleEmitter;

  /** Created timestamp */
  createdAt: number;

  /** Duration */
  duration: number;

  /** Is effect complete? */
  isComplete: boolean;
}

/**
 * Status effect overlay configuration
 */
export interface StatusOverlayConfig {
  /** Status effect name */
  effect: string;

  /** Target unit position */
  position: Position;

  /** Duration in seconds */
  duration: number;

  /** Overlay intensity (0-1) */
  intensity?: number;
}

// ============================================================================
// COMBAT EFFECTS MANAGER
// ============================================================================

/**
 * CombatEffectsManager
 *
 * Manages visual effects for combat damage and status effects.
 */
export class CombatEffectsManager {
  private scene: Phaser.Scene;

  /** Active effects */
  private activeEffects: Map<string, ActiveEffect> = new Map();

  /** Effect ID counter */
  private effectIdCounter: number = 0;

  /** Particle emitters pool */
  private particleEmitters: Phaser.GameObjects.Particles.ParticleEmitter[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  // ==========================================================================
  // DAMAGE TYPE EFFECTS
  // ==========================================================================

  /**
   * Play physical damage effect (slash)
   */
  public playPhysicalEffect(position: Position, scale: number = 1): ActiveEffect {
    const sprite = this.scene.add.sprite(position.x, position.y, 'slash');
    sprite.setScale(scale);
    sprite.setDepth(70); // Effects layer

    // Play slash animation if available
    if (sprite.anims && sprite.anims.exists('slash-anim')) {
      sprite.play('slash-anim');
    } else {
      // Fallback: fade out
      this.scene.tweens.add({
        targets: sprite,
        alpha: 0,
        duration: EFFECT_DURATIONS.PHYSICAL,
        onComplete: () => sprite.destroy(),
      });
    }

    return this.trackEffect('physical', sprite, EFFECT_DURATIONS.PHYSICAL);
  }

  /**
   * Play toxic damage effect (poison cloud)
   */
  public playToxicEffect(position: Position, scale: number = 1): ActiveEffect {
    // Create poison cloud sprite
    const sprite = this.scene.add.sprite(position.x, position.y, 'poison-cloud');
    sprite.setScale(scale);
    sprite.setTint(EFFECT_COLORS.TOXIC);
    sprite.setDepth(70);
    sprite.setAlpha(0.8);

    // Emit poison particles
    this.emitParticles(position, PARTICLE_CONFIG.POISON_CLOUD, EFFECT_COLORS.TOXIC);

    // Fade out cloud
    this.scene.tweens.add({
      targets: sprite,
      alpha: 0,
      scale: scale * 1.5,
      duration: EFFECT_DURATIONS.TOXIC,
      ease: 'Cubic.easeOut',
      onComplete: () => sprite.destroy(),
    });

    return this.trackEffect('toxic', sprite, EFFECT_DURATIONS.TOXIC);
  }

  /**
   * Play fire damage effect (burning flames)
   */
  public playFireEffect(position: Position, scale: number = 1): ActiveEffect {
    // Create fire sprite
    const sprite = this.scene.add.sprite(position.x, position.y, 'fire');
    sprite.setScale(scale);
    sprite.setDepth(70);

    // Play fire animation
    if (sprite.anims && sprite.anims.exists('fire-anim')) {
      sprite.play('fire-anim');
    }

    // Emit fire particles
    this.emitParticles(position, PARTICLE_CONFIG.FIRE, EFFECT_COLORS.FIRE);

    // Auto-destroy after duration
    this.scene.time.delayedCall(EFFECT_DURATIONS.FIRE, () => {
      sprite.destroy();
    });

    return this.trackEffect('fire', sprite, EFFECT_DURATIONS.FIRE);
  }

  /**
   * Play holy damage effect (bright light)
   */
  public playHolyEffect(position: Position, scale: number = 1): ActiveEffect {
    // Create holy light sprite
    const sprite = this.scene.add.sprite(position.x, position.y, 'holy-light');
    sprite.setScale(scale * 2); // Holy effects are larger
    sprite.setTint(EFFECT_COLORS.HOLY);
    sprite.setDepth(70);
    sprite.setAlpha(1);

    // Emit light particles
    this.emitParticles(position, PARTICLE_CONFIG.HOLY_LIGHT, EFFECT_COLORS.HOLY);

    // Flash and fade
    this.scene.tweens.add({
      targets: sprite,
      alpha: 0,
      scale: scale * 3,
      duration: EFFECT_DURATIONS.HOLY,
      ease: 'Cubic.easeOut',
      onComplete: () => sprite.destroy(),
    });

    return this.trackEffect('holy', sprite, EFFECT_DURATIONS.HOLY);
  }

  /**
   * Play explosive damage effect (AoE explosion)
   */
  public playExplosiveEffect(position: Position, scale: number = 1): ActiveEffect {
    // Create explosion sprite
    const sprite = this.scene.add.sprite(position.x, position.y, 'explosion');
    sprite.setScale(scale * 1.5);
    sprite.setDepth(70);

    // Play explosion animation
    if (sprite.anims && sprite.anims.exists('explosion-anim')) {
      sprite.play('explosion-anim').once('animationcomplete', () => {
        sprite.destroy();
      });
    } else {
      // Fallback: scale up and fade
      this.scene.tweens.add({
        targets: sprite,
        alpha: 0,
        scale: scale * 2.5,
        duration: EFFECT_DURATIONS.EXPLOSIVE,
        ease: 'Cubic.easeOut',
        onComplete: () => sprite.destroy(),
      });
    }

    // Emit explosion particles
    this.emitParticles(position, PARTICLE_CONFIG.EXPLOSION, EFFECT_COLORS.EXPLOSIVE);

    // Screen shake (handled by CombatScene)

    return this.trackEffect('explosive', sprite, EFFECT_DURATIONS.EXPLOSIVE);
  }

  /**
   * Play dark damage effect (purple energy)
   */
  public playDarkEffect(position: Position, scale: number = 1): ActiveEffect {
    // Create dark energy sprite
    const sprite = this.scene.add.sprite(position.x, position.y, 'dark-energy');
    sprite.setScale(scale);
    sprite.setTint(EFFECT_COLORS.DARK);
    sprite.setDepth(70);
    sprite.setAlpha(0.9);

    // Emit dark particles
    this.emitParticles(position, PARTICLE_CONFIG.DARK_ENERGY, EFFECT_COLORS.DARK);

    // Swirl and fade
    this.scene.tweens.add({
      targets: sprite,
      alpha: 0,
      angle: 360,
      scale: scale * 1.3,
      duration: EFFECT_DURATIONS.DARK,
      ease: 'Cubic.easeInOut',
      onComplete: () => sprite.destroy(),
    });

    return this.trackEffect('dark', sprite, EFFECT_DURATIONS.DARK);
  }

  /**
   * Play damage effect by type
   */
  public playDamageEffect(
    damageType: DamageType,
    position: Position,
    scale: number = 1
  ): ActiveEffect {
    switch (damageType) {
      case 'physical':
        return this.playPhysicalEffect(position, scale);
      case 'toxic':
        return this.playToxicEffect(position, scale);
      case 'fire':
        return this.playFireEffect(position, scale);
      case 'holy':
        return this.playHolyEffect(position, scale);
      case 'explosive':
        return this.playExplosiveEffect(position, scale);
      case 'dark':
        return this.playDarkEffect(position, scale);
      default:
        return this.playPhysicalEffect(position, scale); // Fallback
    }
  }

  // ==========================================================================
  // STATUS EFFECT OVERLAYS
  // ==========================================================================

  /**
   * Create poisoned status overlay (green glow)
   */
  public createPoisonedOverlay(
    config: StatusOverlayConfig
  ): Phaser.GameObjects.Graphics {
    const graphics = this.scene.add.graphics();
    graphics.setDepth(65); // Between units and effects

    // Draw pulsing green circle
    const radius = 30;
    const alpha = config.intensity || 0.5;

    graphics.fillStyle(EFFECT_COLORS.POISONED, alpha);
    graphics.fillCircle(config.position.x, config.position.y, radius);

    // Pulsing animation
    this.scene.tweens.add({
      targets: graphics,
      alpha: { from: alpha, to: alpha * 0.3 },
      duration: 500,
      yoyo: true,
      repeat: Math.floor((config.duration * 1000) / 500),
      onComplete: () => graphics.destroy(),
    });

    return graphics;
  }

  /**
   * Create burning status overlay (fire particles)
   */
  public createBurningOverlay(
    config: StatusOverlayConfig
  ): Phaser.GameObjects.Particles.ParticleEmitter {
    // Continuous fire particles
    const emitter = this.emitContinuousParticles(
      config.position,
      PARTICLE_CONFIG.FIRE,
      EFFECT_COLORS.FIRE,
      config.duration * 1000
    );

    return emitter;
  }

  /**
   * Create stunned status overlay (stars circling)
   */
  public createStunnedOverlay(
    config: StatusOverlayConfig
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(config.position.x, config.position.y);
    container.setDepth(65);

    // Create 3 stars orbiting
    const starCount = 3;
    const radius = 35;

    for (let i = 0; i < starCount; i++) {
      const angle = (i / starCount) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius - 40; // Above head

      const star = this.scene.add.text(x, y, '★', {
        fontSize: '20px',
        color: '#ffff00',
      });
      star.setOrigin(0.5);

      container.add(star);
    }

    // Rotate container
    this.scene.tweens.add({
      targets: container,
      angle: 360,
      duration: 1000,
      repeat: Math.floor(config.duration),
      onComplete: () => container.destroy(),
    });

    return container;
  }

  /**
   * Create fear status overlay (shaking)
   *
   * Note: Shaking is handled by sprite data flag in CombatScene
   */
  public createFearOverlay(config: StatusOverlayConfig): Phaser.GameObjects.Graphics {
    const graphics = this.scene.add.graphics();
    graphics.setDepth(65);

    // Draw purple aura
    graphics.fillStyle(EFFECT_COLORS.FEAR, 0.4);
    graphics.fillCircle(config.position.x, config.position.y, 35);

    // Fade and destroy
    this.scene.time.delayedCall(config.duration * 1000, () => {
      graphics.destroy();
    });

    return graphics;
  }

  /**
   * Create bleeding status overlay (red droplets)
   */
  public createBleedingOverlay(
    config: StatusOverlayConfig
  ): Phaser.GameObjects.Particles.ParticleEmitter {
    // Blood drip particles
    const emitter = this.emitContinuousParticles(
      { x: config.position.x, y: config.position.y - 20 }, // From top of unit
      PARTICLE_CONFIG.BLOOD_DROPLETS,
      EFFECT_COLORS.BLEEDING,
      config.duration * 1000
    );

    // Particles fall downward
    emitter.setGravityY(300);

    return emitter;
  }

  // ==========================================================================
  // PARTICLE SYSTEM
  // ==========================================================================

  /**
   * Emit burst of particles
   */
  private emitParticles(
    position: Position,
    config: any,
    color: number
  ): void {
    // Create temporary particle emitter
    const emitter = this.scene.add.particles(position.x, position.y, 'particle', {
      speed: config.speed,
      scale: config.scale,
      alpha: config.alpha,
      lifespan: config.lifespan,
      tint: color,
      blendMode: 'ADD',
      quantity: config.quantity,
    });

    // Auto-destroy after particles expire
    this.scene.time.delayedCall(config.lifespan + 100, () => {
      emitter.destroy();
    });
  }

  /**
   * Emit continuous particles (for status effects)
   */
  private emitContinuousParticles(
    position: Position,
    config: any,
    color: number,
    duration: number
  ): Phaser.GameObjects.Particles.ParticleEmitter {
    const emitter = this.scene.add.particles(position.x, position.y, 'particle', {
      speed: config.speed,
      scale: config.scale,
      alpha: config.alpha,
      lifespan: config.lifespan,
      tint: color,
      blendMode: 'ADD',
      frequency: 100, // Emit every 100ms
    });

    // Stop after duration
    this.scene.time.delayedCall(duration, () => {
      emitter.stop();

      // Destroy after particles expire
      this.scene.time.delayedCall(config.lifespan, () => {
        emitter.destroy();
      });
    });

    this.particleEmitters.push(emitter);

    return emitter;
  }

  // ==========================================================================
  // EFFECT LIFECYCLE
  // ==========================================================================

  /**
   * Track active effect
   */
  private trackEffect(
    type: string,
    sprite: Phaser.GameObjects.Sprite,
    duration: number
  ): ActiveEffect {
    const effectId = `effect_${this.effectIdCounter++}`;

    const effect: ActiveEffect = {
      id: effectId,
      type,
      sprite,
      createdAt: Date.now(),
      duration,
      isComplete: false,
    };

    this.activeEffects.set(effectId, effect);

    // Mark as complete after duration
    this.scene.time.delayedCall(duration, () => {
      effect.isComplete = true;
    });

    return effect;
  }

  /**
   * Update all active effects (cleanup)
   */
  public update(delta: number): void {
    const now = Date.now();

    this.activeEffects.forEach((effect, effectId) => {
      const elapsed = now - effect.createdAt;

      if (elapsed >= effect.duration || effect.isComplete) {
        // Effect expired, remove
        this.activeEffects.delete(effectId);
      }
    });
  }

  /**
   * Get active effect by ID
   */
  public getEffect(effectId: string): ActiveEffect | undefined {
    return this.activeEffects.get(effectId);
  }

  /**
   * Get all active effects of type
   */
  public getEffectsByType(type: string): ActiveEffect[] {
    const effects: ActiveEffect[] = [];

    this.activeEffects.forEach((effect) => {
      if (effect.type === type) {
        effects.push(effect);
      }
    });

    return effects;
  }

  /**
   * Clear all active effects
   */
  public clearAll(): void {
    this.activeEffects.forEach((effect) => {
      if ('destroy' in effect.sprite && typeof effect.sprite.destroy === 'function') {
        effect.sprite.destroy();
      }
    });

    this.activeEffects.clear();

    // Clear particle emitters
    this.particleEmitters.forEach((emitter) => {
      emitter.destroy();
    });
    this.particleEmitters = [];
  }

  /**
   * Destroy manager
   */
  public destroy(): void {
    this.clearAll();
  }
}

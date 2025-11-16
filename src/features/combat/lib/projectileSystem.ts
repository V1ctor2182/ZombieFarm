/**
 * Projectile System
 *
 * Implements Phase 9.4 - Projectile Rendering System
 *
 * Manages projectile spawning, trajectory calculation, and impact detection:
 * - Arrow projectiles (physical ranged attacks)
 * - Fireballs (fire damage)
 * - Dark energy bolts (dark damage)
 * - Trajectory calculations (straight, arc, homing)
 * - Hit detection and impact effects
 *
 * Authority: META/LAYOUTS/LAYOUT-COMBAT.md Section "Projectile System"
 */

import Phaser from 'phaser';
import type { DamageType } from '../../../types/combat';
import type { Position } from '../../../types/global';

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Projectile speeds (pixels per second)
 */
export const PROJECTILE_SPEEDS = {
  ARROW: 800,
  FIREBALL: 500,
  DARK_ENERGY: 600,
  SPELL: 400,
} as const;

/**
 * Projectile textures by damage type
 */
export const PROJECTILE_TEXTURES: Record<string, string> = {
  physical: 'arrow',
  fire: 'fireball',
  dark: 'dark-energy',
  holy: 'holy-light',
  toxic: 'poison-cloud',
  explosive: 'fireball', // Reuse fireball
};

// ============================================================================
// TYPES
// ============================================================================

/**
 * Projectile configuration
 */
export interface ProjectileConfig {
  /** Source unit ID */
  source: string;

  /** Target unit ID */
  target: string;

  /** Damage type */
  damageType: DamageType;

  /** Start position */
  startPos: Position;

  /** End position */
  endPos: Position;

  /** Trajectory type */
  trajectory?: 'straight' | 'arc' | 'homing';

  /** Speed override (pixels/second) */
  speed?: number;

  /** Impact callback */
  onImpact?: (projectile: Projectile) => void;
}

/**
 * Projectile instance
 */
export interface Projectile {
  /** Unique ID */
  id: string;

  /** Sprite */
  sprite: Phaser.GameObjects.Sprite;

  /** Configuration */
  config: ProjectileConfig;

  /** Current progress (0-1) */
  progress: number;

  /** Speed (pixels/second) */
  speed: number;

  /** Is active? */
  isActive: boolean;

  /** Created timestamp */
  createdAt: number;
}

/**
 * Trajectory calculator
 */
export type TrajectoryFunction = (
  progress: number,
  start: Position,
  end: Position
) => Position;

// ============================================================================
// PROJECTILE SYSTEM MANAGER
// ============================================================================

/**
 * ProjectileSystemManager
 *
 * Manages all projectiles in combat scene.
 */
export class ProjectileSystemManager {
  private scene: Phaser.Scene;

  /** Active projectiles */
  private projectiles: Map<string, Projectile> = new Map();

  /** Projectile ID counter */
  private projectileIdCounter: number = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  // ==========================================================================
  // PROJECTILE SPAWNING
  // ==========================================================================

  /**
   * Spawn projectile
   */
  public spawn(config: ProjectileConfig): string {
    const projectileId = `projectile_${this.projectileIdCounter++}`;

    // Choose texture based on damage type
    const textureKey = PROJECTILE_TEXTURES[config.damageType] || 'arrow';

    // Create sprite
    const sprite = this.scene.add.sprite(config.startPos.x, config.startPos.y, textureKey);
    sprite.setDepth(60); // Projectile layer

    // Calculate rotation toward target
    const angle = Phaser.Math.Angle.Between(
      config.startPos.x,
      config.startPos.y,
      config.endPos.x,
      config.endPos.y
    );
    sprite.setRotation(angle);

    // Determine speed
    let speed = config.speed || PROJECTILE_SPEEDS.ARROW;

    if (config.damageType === 'fire') {
      speed = PROJECTILE_SPEEDS.FIREBALL;
    } else if (config.damageType === 'dark') {
      speed = PROJECTILE_SPEEDS.DARK_ENERGY;
    }

    // Create projectile instance
    const projectile: Projectile = {
      id: projectileId,
      sprite,
      config,
      progress: 0,
      speed,
      isActive: true,
      createdAt: Date.now(),
    };

    this.projectiles.set(projectileId, projectile);

    return projectileId;
  }

  // ==========================================================================
  // PROJECTILE UPDATE
  // ==========================================================================

  /**
   * Update all projectiles
   */
  public update(delta: number): void {
    const deltaSeconds = delta / 1000;

    this.projectiles.forEach((projectile, projectileId) => {
      if (!projectile.isActive) return;

      // Update progress
      const distance = this.getDistance(projectile.config.startPos, projectile.config.endPos);
      const progressDelta = (projectile.speed * deltaSeconds) / distance;
      projectile.progress = Math.min(1, projectile.progress + progressDelta);

      // Calculate position based on trajectory
      const trajectoryFn = this.getTrajectoryFunction(projectile.config.trajectory || 'straight');
      const newPos = trajectoryFn(
        projectile.progress,
        projectile.config.startPos,
        projectile.config.endPos
      );

      projectile.sprite.setPosition(newPos.x, newPos.y);

      // Update rotation
      if (projectile.config.trajectory !== 'arc') {
        const angle = Phaser.Math.Angle.Between(
          projectile.sprite.x,
          projectile.sprite.y,
          projectile.config.endPos.x,
          projectile.config.endPos.y
        );
        projectile.sprite.setRotation(angle);
      }

      // Check if reached target
      if (projectile.progress >= 1) {
        this.onProjectileImpact(projectile);
        this.destroy(projectileId);
      }
    });
  }

  // ==========================================================================
  // TRAJECTORY CALCULATIONS
  // ==========================================================================

  /**
   * Get trajectory calculation function
   */
  private getTrajectoryFunction(type: 'straight' | 'arc' | 'homing'): TrajectoryFunction {
    switch (type) {
      case 'arc':
        return this.arcTrajectory;
      case 'homing':
        return this.homingTrajectory;
      case 'straight':
      default:
        return this.straightTrajectory;
    }
  }

  /**
   * Straight line trajectory
   */
  private straightTrajectory(progress: number, start: Position, end: Position): Position {
    return {
      x: Phaser.Math.Linear(start.x, end.x, progress),
      y: Phaser.Math.Linear(start.y, end.y, progress),
    };
  }

  /**
   * Arc trajectory (parabolic for arrows)
   */
  private arcTrajectory(progress: number, start: Position, end: Position): Position {
    const x = Phaser.Math.Linear(start.x, end.x, progress);

    // Parabolic arc (higher at midpoint)
    const distance = Math.abs(end.x - start.x);
    const arcHeight = distance * 0.3; // Arc height = 30% of horizontal distance

    const y =
      Phaser.Math.Linear(start.y, end.y, progress) -
      arcHeight * Math.sin(progress * Math.PI);

    return { x, y };
  }

  /**
   * Homing trajectory (curves toward target)
   */
  private homingTrajectory(progress: number, start: Position, end: Position): Position {
    // Simplified homing: interpolate with easing
    const easeProgress = Phaser.Math.Easing.Cubic.In(progress);

    return {
      x: Phaser.Math.Linear(start.x, end.x, easeProgress),
      y: Phaser.Math.Linear(start.y, end.y, easeProgress),
    };
  }

  // ==========================================================================
  // COLLISION & IMPACT
  // ==========================================================================

  /**
   * Handle projectile impact
   */
  private onProjectileImpact(projectile: Projectile): void {
    // Trigger impact callback
    if (projectile.config.onImpact) {
      projectile.config.onImpact(projectile);
    }

    // Emit impact event
    this.scene.events.emit('projectile.impact', {
      projectileId: projectile.id,
      target: projectile.config.target,
      damageType: projectile.config.damageType,
      position: projectile.config.endPos,
    });
  }

  /**
   * Check if projectile hit target
   */
  private checkHit(projectile: Projectile, targetPos: Position): boolean {
    const distance = this.getDistance(
      { x: projectile.sprite.x, y: projectile.sprite.y },
      targetPos
    );

    return distance < 20; // Hit radius = 20 pixels
  }

  // ==========================================================================
  // UTILITIES
  // ==========================================================================

  /**
   * Get distance between two positions
   */
  private getDistance(pos1: Position, pos2: Position): number {
    return Phaser.Math.Distance.Between(pos1.x, pos1.y, pos2.x, pos2.y);
  }

  /**
   * Get projectile by ID
   */
  public getProjectile(projectileId: string): Projectile | undefined {
    return this.projectiles.get(projectileId);
  }

  /**
   * Get all active projectiles
   */
  public getActiveProjectiles(): Projectile[] {
    return Array.from(this.projectiles.values()).filter((p) => p.isActive);
  }

  /**
   * Destroy projectile
   */
  public destroy(projectileId: string): void {
    const projectile = this.projectiles.get(projectileId);
    if (!projectile) return;

    projectile.isActive = false;
    projectile.sprite.destroy();
    this.projectiles.delete(projectileId);
  }

  /**
   * Clear all projectiles
   */
  public clearAll(): void {
    this.projectiles.forEach((projectile) => {
      projectile.sprite.destroy();
    });

    this.projectiles.clear();
  }

  /**
   * Destroy manager
   */
  public destroyManager(): void {
    this.clearAll();
  }
}

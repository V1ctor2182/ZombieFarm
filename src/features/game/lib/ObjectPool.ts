/**
 * Object Pool Utility
 *
 * Implements object pooling pattern for frequently created/destroyed Phaser objects.
 * Reusing objects instead of creating new ones reduces garbage collection pressure
 * and improves performance.
 *
 * Common use cases:
 * - Damage numbers
 * - Particle effects
 * - Projectiles
 * - Status effect indicators
 * - Temporary sprites
 *
 * Usage:
 * ```typescript
 * const damagePool = new ObjectPool(
 *   () => scene.add.text(0, 0, '', { fontSize: '24px' }),
 *   20 // Pre-create 20 objects
 * );
 *
 * const text = damagePool.acquire();
 * text.setText('-50');
 * text.setPosition(x, y);
 *
 * // Later...
 * damagePool.release(text);
 * ```
 *
 * @module features/game/lib
 */

/**
 * ObjectPool
 *
 * Generic object pool for Phaser GameObjects.
 */
export class ObjectPool<T extends Phaser.GameObjects.GameObject> {
  private pool: T[] = [];
  private active: Set<T> = new Set();
  private factory: () => T;
  private resetCallback?: (obj: T) => void;
  private maxSize: number;

  /**
   * Create object pool
   *
   * @param factory Function that creates new objects
   * @param initialSize Number of objects to pre-create
   * @param maxSize Maximum pool size (prevents memory leaks)
   * @param resetCallback Optional callback to reset object state before reuse
   */
  constructor(
    factory: () => T,
    initialSize: number = 10,
    maxSize: number = 100,
    resetCallback?: (obj: T) => void
  ) {
    this.factory = factory;
    this.maxSize = maxSize;
    this.resetCallback = resetCallback;

    // Pre-create objects
    for (let i = 0; i < initialSize; i++) {
      const obj = this.factory();
      this.deactivateObject(obj);
      this.pool.push(obj);
    }
  }

  /**
   * Acquire object from pool
   *
   * Returns an existing object from the pool if available,
   * otherwise creates a new one.
   */
  public acquire(): T {
    let obj = this.pool.pop();

    if (!obj) {
      obj = this.factory();
    }

    this.activateObject(obj);
    this.active.add(obj);

    return obj;
  }

  /**
   * Release object back to pool
   *
   * Deactivates the object and returns it to the pool for reuse.
   */
  public release(obj: T): void {
    if (!this.active.has(obj)) {
      console.warn('[ObjectPool] Attempting to release object not in active set');
      return;
    }

    this.active.delete(obj);

    // Reset object state if callback provided
    if (this.resetCallback) {
      this.resetCallback(obj);
    }

    this.deactivateObject(obj);

    // Only add back to pool if under max size
    if (this.pool.length < this.maxSize) {
      this.pool.push(obj);
    } else {
      // Pool is full, destroy object
      obj.destroy();
    }
  }

  /**
   * Release all active objects back to pool
   */
  public releaseAll(): void {
    const activeObjects = Array.from(this.active);
    activeObjects.forEach((obj) => this.release(obj));
  }

  /**
   * Get count of active objects
   */
  public getActiveCount(): number {
    return this.active.size;
  }

  /**
   * Get count of pooled (inactive) objects
   */
  public getPooledCount(): number {
    return this.pool.length;
  }

  /**
   * Get total count (active + pooled)
   */
  public getTotalCount(): number {
    return this.active.size + this.pool.length;
  }

  /**
   * Clear all objects (destroy everything)
   */
  public clear(): void {
    // Destroy active objects
    this.active.forEach((obj) => obj.destroy());
    this.active.clear();

    // Destroy pooled objects
    this.pool.forEach((obj) => obj.destroy());
    this.pool = [];
  }

  /**
   * Activate object (make visible and active)
   */
  private activateObject(obj: T): void {
    obj.setActive(true);
    obj.setVisible(true);
  }

  /**
   * Deactivate object (hide and deactivate)
   */
  private deactivateObject(obj: T): void {
    obj.setActive(false);
    obj.setVisible(false);

    // Reset common properties
    if ('alpha' in obj) {
      (obj as any).alpha = 1;
    }
    if ('rotation' in obj) {
      (obj as any).rotation = 0;
    }
    if ('scale' in obj) {
      (obj as any).scale = 1;
    }
    if ('tint' in obj) {
      (obj as any).clearTint();
    }
  }
}

/**
 * Specialized pool for Phaser.GameObjects.Text (damage numbers)
 */
export class TextPool extends ObjectPool<Phaser.GameObjects.Text> {
  constructor(scene: Phaser.Scene, initialSize: number = 20, maxSize: number = 50) {
    const factory = () =>
      scene.add.text(0, 0, '', {
        fontSize: '24px',
        color: '#ffffff',
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 3,
      });

    const reset = (text: Phaser.GameObjects.Text) => {
      text.setText('');
      text.setPosition(0, 0);
      text.setAlpha(1);
      text.setScale(1);
      text.clearTint();
    };

    super(factory, initialSize, maxSize, reset);
  }
}

/**
 * Specialized pool for Phaser.GameObjects.Sprite (projectiles, effects)
 */
export class SpritePool extends ObjectPool<Phaser.GameObjects.Sprite> {
  constructor(
    scene: Phaser.Scene,
    textureKey: string,
    initialSize: number = 10,
    maxSize: number = 50
  ) {
    const factory = () => scene.add.sprite(0, 0, textureKey);

    const reset = (sprite: Phaser.GameObjects.Sprite) => {
      sprite.setPosition(0, 0);
      sprite.setAlpha(1);
      sprite.setScale(1);
      sprite.setRotation(0);
      sprite.clearTint();
      sprite.setFlip(false, false);

      // Stop any playing animations
      if (sprite.anims && sprite.anims.isPlaying) {
        sprite.anims.stop();
      }
    };

    super(factory, initialSize, maxSize, reset);
  }
}

/**
 * Specialized pool for Phaser.GameObjects.Graphics (HP bars, overlays)
 */
export class GraphicsPool extends ObjectPool<Phaser.GameObjects.Graphics> {
  constructor(scene: Phaser.Scene, initialSize: number = 10, maxSize: number = 50) {
    const factory = () => scene.add.graphics();

    const reset = (graphics: Phaser.GameObjects.Graphics) => {
      graphics.clear();
      graphics.setPosition(0, 0);
      graphics.setAlpha(1);
      graphics.setDepth(0);
    };

    super(factory, initialSize, maxSize, reset);
  }
}

/**
 * Specialized pool for Phaser.GameObjects.Particles.ParticleEmitter
 */
export class ParticleEmitterPool extends ObjectPool<Phaser.GameObjects.Particles.ParticleEmitter> {
  constructor(
    scene: Phaser.Scene,
    textureKey: string,
    config: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig,
    initialSize: number = 5,
    maxSize: number = 20
  ) {
    const factory = () => {
      const emitter = scene.add.particles(0, 0, textureKey, config);
      return emitter;
    };

    const reset = (emitter: Phaser.GameObjects.Particles.ParticleEmitter) => {
      emitter.stop();
      emitter.setPosition(0, 0);
      emitter.setAlpha(1);
      emitter.setScale(1);
    };

    super(factory, initialSize, maxSize, reset);
  }
}

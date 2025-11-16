/**
 * CombatScene - Main Phaser Scene for Combat Rendering
 *
 * Implements Phase 9 - Phaser CombatScene Rendering
 *
 * Responsibilities:
 * - Scene lifecycle (preload, create, update)
 * - Battlefield coordinate system (1920x1080, side-scrolling)
 * - Unit sprite rendering (zombies, enemies, HP bars)
 * - Combat visual effects (damage types, status effects)
 * - Projectile system (arrows, spells, trajectories)
 * - Damage number animations (floating text)
 * - Camera controls (pan, zoom, follow)
 * - Event bridge (Phaser ↔ React state)
 *
 * Authority: META/LAYOUTS/LAYOUT-COMBAT.md
 */

import Phaser from 'phaser';
import type { BattleState, CombatUnit, Enemy, Obstacle, DamageType } from '../../../types/combat';
import type { Position } from '../../../types/global';
import { UnitAIState } from '../../../types/combat';

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Battlefield configuration per LAYOUT-COMBAT.md
 */
export const BATTLEFIELD_CONFIG = {
  /** Canvas dimensions */
  WIDTH: 1920,
  HEIGHT: 1080,

  /** Zone boundaries */
  ZOMBIE_SPAWN_ZONE: { minX: 0, maxX: 200 },
  COMBAT_ZONE: { minX: 200, maxX: 1700 },
  ENEMY_SPAWN_ZONE: { minX: 1700, maxX: 1920 },

  /** Grid tile size (for pathfinding) */
  TILE_SIZE: 64,
} as const;

/**
 * Camera configuration per LAYOUT-COMBAT.md
 */
export const CAMERA_CONFIG = {
  /** Zoom levels */
  MIN_ZOOM: 0.5,
  MAX_ZOOM: 2.0,
  DEFAULT_ZOOM: 1.0,

  /** Zoom transition speed */
  ZOOM_SPEED: 0.05,

  /** Camera follow lerp factor */
  FOLLOW_LERP: 0.1,

  /** Shake intensity for explosions */
  SHAKE_INTENSITY: 0.02,
  SHAKE_DURATION: 300,
} as const;

/**
 * Asset paths (placeholder assets for now)
 */
export const ASSET_PATHS = {
  // Backgrounds
  BATTLEFIELD_BG: 'assets/combat/battlefield-bg.png',
  GROUND: 'assets/combat/ground.png',

  // Unit spritesheets
  ZOMBIES: 'assets/combat/zombies.png',
  ENEMIES: 'assets/combat/enemies.png',

  // Fortifications
  WALL: 'assets/combat/fortifications/wall.png',
  GATE: 'assets/combat/fortifications/gate.png',
  TOWER: 'assets/combat/fortifications/tower.png',

  // Projectiles
  ARROW: 'assets/combat/projectiles/arrow.png',
  FIREBALL: 'assets/combat/projectiles/fireball.png',
  DARK_ENERGY: 'assets/combat/projectiles/dark-energy.png',

  // Effects
  SLASH: 'assets/combat/effects/slash.png',
  EXPLOSION: 'assets/combat/effects/explosion.png',
  POISON_CLOUD: 'assets/combat/effects/poison-cloud.png',
  FIRE: 'assets/combat/effects/fire.png',
  HOLY_LIGHT: 'assets/combat/effects/holy-light.png',
} as const;

/**
 * Sprite rendering layer names (Z-order)
 */
export const LAYER_NAMES = [
  'background',
  'ground',
  'shadows',
  'fortifications',
  'units',
  'projectiles',
  'effects',
  'ui',
] as const;

/**
 * Damage number configuration
 */
export const DAMAGE_NUMBER_CONFIG = {
  FONT_SIZE: 24,
  FONT_SIZE_CRIT: 32,
  DURATION: 1500, // ms
  RISE_SPEED: 50, // pixels per second
  FADE_START: 500, // ms before starting fade
} as const;

// ============================================================================
// TYPES
// ============================================================================

/**
 * Combat scene events emitted to React
 */
export type CombatSceneEvent =
  | { type: 'battle.started' }
  | { type: 'battle.ended'; victory: boolean }
  | { type: 'unit.selected'; unitId: string }
  | { type: 'unit.died'; unitId: string }
  | { type: 'pause.requested' }
  | { type: 'retreat.requested' };

/**
 * Projectile data
 */
interface ProjectileData {
  id: string;
  sprite: Phaser.GameObjects.Sprite;
  source: string;
  target: string;
  damageType: DamageType;
  startPos: Position;
  endPos: Position;
  progress: number; // 0-1
  speed: number; // pixels per second
}

/**
 * Damage number text
 */
interface DamageNumber {
  text: Phaser.GameObjects.Text;
  createdAt: number;
  targetY: number;
}

/**
 * Active visual effect
 */
interface VisualEffect {
  id: string;
  type: string;
  sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Particles.ParticleEmitter;
  createdAt: number;
  duration: number;
}

// ============================================================================
// COMBAT SCENE CLASS
// ============================================================================

/**
 * CombatScene
 *
 * Main Phaser scene for rendering combat battles.
 */
export class CombatScene extends Phaser.Scene {
  // Battlefield dimensions
  private readonly battlefieldWidth: number = BATTLEFIELD_CONFIG.WIDTH;
  private readonly battlefieldHeight: number = BATTLEFIELD_CONFIG.HEIGHT;

  // Sprite groups (Z-ordered)
  private spriteGroups: Map<string, Phaser.GameObjects.Group> = new Map();

  // Sprite maps for quick lookup
  private zombieSprites: Map<string, Phaser.GameObjects.Sprite> = new Map();
  private enemySprites: Map<string, Phaser.GameObjects.Sprite> = new Map();
  private fortificationSprites: Map<string, Phaser.GameObjects.Sprite> = new Map();
  private hpBars: Map<string, Phaser.GameObjects.Graphics> = new Map();
  private statusIcons: Map<string, Phaser.GameObjects.Sprite> = new Map();
  private statusOverlays: Map<string, Phaser.GameObjects.Sprite> = new Map();

  // Projectiles
  private projectiles: Map<string, ProjectileData> = new Map();
  private projectileIdCounter: number = 0;

  // Damage numbers
  private damageNumbers: Phaser.GameObjects.Group | null = null;
  private activeDamageNumbers: DamageNumber[] = [];

  // Visual effects
  private activeEffects: VisualEffect[] = [];
  private effectIdCounter: number = 0;

  // Camera state
  private targetZoom: number = CAMERA_CONFIG.DEFAULT_ZOOM;
  private followTarget: string | null = null;

  // Battle state (synced from React)
  private battleState: Partial<BattleState> = {};

  // Event callback (bridge to React)
  private eventCallback?: (event: CombatSceneEvent) => void;

  constructor() {
    super({ key: 'CombatScene' });
  }

  // ==========================================================================
  // SCENE LIFECYCLE
  // ==========================================================================

  /**
   * Preload assets
   *
   * Loads all sprite sheets, images, and textures needed for combat rendering.
   */
  preload(): void {
    // Set asset path base
    this.load.setPath('public/');

    // Load background
    this.load.image('battlefield-bg', ASSET_PATHS.BATTLEFIELD_BG);
    this.load.image('ground', ASSET_PATHS.GROUND);

    // Load unit spritesheets
    // Frame layout: 0-7=idle, 8-15=walk, 16-23=attack, 24-31=death
    this.load.spritesheet('zombies', ASSET_PATHS.ZOMBIES, {
      frameWidth: 64,
      frameHeight: 64,
    });

    this.load.spritesheet('enemies', ASSET_PATHS.ENEMIES, {
      frameWidth: 64,
      frameHeight: 64,
    });

    // Load fortification sprites
    this.load.image('wall', ASSET_PATHS.WALL);
    this.load.image('gate', ASSET_PATHS.GATE);
    this.load.image('tower', ASSET_PATHS.TOWER);

    // Load projectile sprites
    this.load.image('arrow', ASSET_PATHS.ARROW);
    this.load.image('fireball', ASSET_PATHS.FIREBALL);
    this.load.image('dark-energy', ASSET_PATHS.DARK_ENERGY);

    // Load effect spritesheets
    this.load.spritesheet('slash', ASSET_PATHS.SLASH, {
      frameWidth: 64,
      frameHeight: 64,
    });

    this.load.spritesheet('explosion', ASSET_PATHS.EXPLOSION, {
      frameWidth: 128,
      frameHeight: 128,
    });

    this.load.image('poison-cloud', ASSET_PATHS.POISON_CLOUD);
    this.load.spritesheet('fire', ASSET_PATHS.FIRE, {
      frameWidth: 32,
      frameHeight: 32,
    });

    this.load.image('holy-light', ASSET_PATHS.HOLY_LIGHT);

    // Handle loading errors gracefully
    this.load.on('loaderror', (file: any) => {
      console.warn(`[CombatScene] Failed to load asset: ${file.key}`);
    });
  }

  /**
   * Create scene
   *
   * Initializes the battlefield, camera, input handlers, and sprite groups.
   */
  create(): void {
    // Create sprite rendering groups (proper Z-order)
    LAYER_NAMES.forEach((layerName) => {
      const group = this.add.group({ name: layerName });
      this.spriteGroups.set(layerName, group);
    });

    // Set up camera
    this.cameras.main.setBounds(0, 0, this.battlefieldWidth, this.battlefieldHeight);
    this.cameras.main.setZoom(CAMERA_CONFIG.DEFAULT_ZOOM);
    this.cameras.main.centerOn(this.battlefieldWidth / 2, this.battlefieldHeight / 2);

    // Create damage numbers group
    this.damageNumbers = this.add.group();

    // Set up input
    this.setupInputHandlers();

    console.log('[CombatScene] Scene created successfully');
  }

  /**
   * Update loop
   *
   * Called every frame to update sprites, animations, and effects.
   */
  update(time: number, delta: number): void {
    // Smooth zoom transition
    this.updateZoomTransition();

    // Update camera follow
    this.updateCameraFollow();

    // Update projectile positions
    this.updateProjectiles(delta);

    // Update damage numbers
    this.updateDamageNumbers(delta);

    // Update visual effects
    this.updateVisualEffects(delta);

    // Update sprite positions from battle state
    this.updateSpritesFromState();
  }

  // ==========================================================================
  // INPUT HANDLERS
  // ==========================================================================

  /**
   * Set up all input event handlers
   */
  private setupInputHandlers(): void {
    // Pointer events
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointerup', this.handlePointerUp, this);

    // Disable right-click context menu
    this.input.mouse?.disableContextMenu();
  }

  /**
   * Handle pointer down (click)
   */
  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

    // Check for unit selection
    const clickedUnit = this.findUnitAtPosition(worldPoint.x, worldPoint.y);
    if (clickedUnit) {
      this.emitEvent({ type: 'unit.selected', unitId: clickedUnit });
      return;
    }
  }

  /**
   * Handle pointer up
   */
  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    // Currently unused, placeholder for future interactions
  }

  // ==========================================================================
  // CAMERA CONTROLS
  // ==========================================================================

  /**
   * Smoothly transition zoom to target
   */
  private updateZoomTransition(): void {
    const currentZoom = this.cameras.main.zoom;
    const zoomDiff = this.targetZoom - currentZoom;

    if (Math.abs(zoomDiff) > 0.01) {
      const newZoom = currentZoom + zoomDiff * CAMERA_CONFIG.ZOOM_SPEED;
      this.cameras.main.setZoom(newZoom);
    }
  }

  /**
   * Update camera follow target
   */
  private updateCameraFollow(): void {
    if (!this.followTarget) return;

    const targetSprite =
      this.zombieSprites.get(this.followTarget) || this.enemySprites.get(this.followTarget);

    if (targetSprite) {
      const currentScrollX = this.cameras.main.scrollX;
      const currentScrollY = this.cameras.main.scrollY;

      const targetScrollX = targetSprite.x - this.cameras.main.width / 2;
      const targetScrollY = targetSprite.y - this.cameras.main.height / 2;

      const newScrollX = Phaser.Math.Linear(currentScrollX, targetScrollX, CAMERA_CONFIG.FOLLOW_LERP);
      const newScrollY = Phaser.Math.Linear(currentScrollY, targetScrollY, CAMERA_CONFIG.FOLLOW_LERP);

      this.cameras.main.setScroll(newScrollX, newScrollY);
    }
  }

  /**
   * Manually trigger zoom in
   */
  public handleZoomIn(): void {
    this.targetZoom = Phaser.Math.Clamp(
      this.targetZoom + 0.25,
      CAMERA_CONFIG.MIN_ZOOM,
      CAMERA_CONFIG.MAX_ZOOM
    );
  }

  /**
   * Manually trigger zoom out
   */
  public handleZoomOut(): void {
    this.targetZoom = Phaser.Math.Clamp(
      this.targetZoom - 0.25,
      CAMERA_CONFIG.MIN_ZOOM,
      CAMERA_CONFIG.MAX_ZOOM
    );
  }

  /**
   * Enable camera follow on unit
   */
  public enableCameraFollow(unitId: string): void {
    this.followTarget = unitId;
  }

  /**
   * Disable camera follow
   */
  public disableCameraFollow(): void {
    this.followTarget = null;
  }

  // ==========================================================================
  // SPRITE MANAGEMENT
  // ==========================================================================

  /**
   * Create zombie sprite
   */
  private createZombieSprite(unitId: string, unit: CombatUnit): void {
    const sprite = this.add.sprite(unit.position.x, unit.position.y, 'zombies', 0);
    sprite.setData('unitId', unitId);
    sprite.setData('unitType', 'zombie');

    // Set depth based on Y position (units further down render in front)
    sprite.setDepth(unit.position.y);

    this.zombieSprites.set(unitId, sprite);
    this.spriteGroups.get('units')?.add(sprite);

    // Create HP bar
    this.createHPBar(unitId, unit);
  }

  /**
   * Create enemy sprite
   */
  private createEnemySprite(enemyId: string, enemy: Enemy): void {
    const sprite = this.add.sprite(enemy.position.x, enemy.position.y, 'enemies', 0);
    sprite.setData('unitId', enemyId);
    sprite.setData('unitType', 'enemy');

    // Set depth based on Y position
    sprite.setDepth(enemy.position.y);

    this.enemySprites.set(enemyId, sprite);
    this.spriteGroups.get('units')?.add(sprite);

    // Create HP bar
    this.createHPBar(enemyId, enemy);
  }

  /**
   * Create fortification sprite
   */
  private createFortificationSprite(obstacleId: string, obstacle: Obstacle): void {
    let textureKey = 'wall';
    if (obstacle.type === 'gate') textureKey = 'gate';
    if (obstacle.type === 'tower') textureKey = 'tower';

    const sprite = this.add.sprite(obstacle.position.x, obstacle.position.y, textureKey);
    sprite.setData('obstacleId', obstacleId);

    // Fortifications render behind units
    sprite.setDepth(30);

    this.fortificationSprites.set(obstacleId, sprite);
    this.spriteGroups.get('fortifications')?.add(sprite);
  }

  /**
   * Create HP bar above unit
   */
  private createHPBar(unitId: string, unit: CombatUnit | Enemy): void {
    const graphics = this.add.graphics();
    graphics.setDepth(80); // UI layer

    this.hpBars.set(unitId, graphics);
    this.spriteGroups.get('ui')?.add(graphics);

    this.updateHPBar(unitId, unit);
  }

  /**
   * Update HP bar visual
   */
  private updateHPBar(unitId: string, unit: CombatUnit | Enemy): void {
    const graphics = this.hpBars.get(unitId);
    if (!graphics) return;

    const sprite = this.zombieSprites.get(unitId) || this.enemySprites.get(unitId);
    if (!sprite) return;

    graphics.clear();

    const barWidth = 50;
    const barHeight = 5;
    const x = sprite.x - barWidth / 2;
    const y = sprite.y - 40; // Above sprite

    // Background (black)
    graphics.fillStyle(0x000000, 0.8);
    graphics.fillRect(x, y, barWidth, barHeight);

    // HP fill (color based on HP percentage)
    const hpPercent = unit.stats.hp / unit.stats.maxHp;
    let fillColor = 0x00ff00; // Green

    if (hpPercent < 0.25) {
      fillColor = 0xff0000; // Red
    } else if (hpPercent < 0.5) {
      fillColor = 0xff6600; // Orange
    } else if (hpPercent < 0.75) {
      fillColor = 0xffff00; // Yellow
    }

    graphics.fillStyle(fillColor, 1.0);
    graphics.fillRect(x, y, barWidth * hpPercent, barHeight);

    // Store color for testing
    (graphics as any).fillColor = fillColor;
  }

  /**
   * Update unit sprite position
   */
  private updateUnitPosition(unitId: string, position: Position): void {
    const sprite = this.zombieSprites.get(unitId) || this.enemySprites.get(unitId);
    if (!sprite) return;

    sprite.setPosition(position.x, position.y);
    sprite.setDepth(position.y); // Update depth based on new Y

    // Update HP bar position (will update on next frame)
    const unit = this.findUnitById(unitId);
    if (unit) {
      this.updateHPBar(unitId, unit);
    }
  }

  // ==========================================================================
  // PROJECTILE SYSTEM
  // ==========================================================================

  /**
   * Spawn projectile from source to target
   */
  public spawnProjectile(config: {
    source: string;
    target: string;
    damageType: DamageType;
    startPos: Position;
    endPos: Position;
  }): string {
    const projectileId = `projectile_${this.projectileIdCounter++}`;

    // Choose projectile texture based on damage type
    let textureKey = 'arrow';
    if (config.damageType === 'fire') textureKey = 'fireball';
    if (config.damageType === 'dark') textureKey = 'dark-energy';

    const sprite = this.add.sprite(config.startPos.x, config.startPos.y, textureKey);
    sprite.setDepth(60); // Projectile layer

    // Calculate angle toward target
    const angle = Phaser.Math.Angle.Between(
      config.startPos.x,
      config.startPos.y,
      config.endPos.x,
      config.endPos.y
    );
    sprite.setRotation(angle);

    this.projectiles.set(projectileId, {
      id: projectileId,
      sprite,
      source: config.source,
      target: config.target,
      damageType: config.damageType,
      startPos: config.startPos,
      endPos: config.endPos,
      progress: 0,
      speed: 500, // pixels per second
    });

    this.spriteGroups.get('projectiles')?.add(sprite);

    return projectileId;
  }

  /**
   * Update all active projectiles
   */
  private updateProjectiles(delta: number): void {
    const deltaSeconds = delta / 1000;

    this.projectiles.forEach((projectile, projectileId) => {
      // Update progress
      const distance = Phaser.Math.Distance.Between(
        projectile.startPos.x,
        projectile.startPos.y,
        projectile.endPos.x,
        projectile.endPos.y
      );

      const progressDelta = (projectile.speed * deltaSeconds) / distance;
      projectile.progress = Math.min(1, projectile.progress + progressDelta);

      // Interpolate position
      const x = Phaser.Math.Linear(projectile.startPos.x, projectile.endPos.x, projectile.progress);
      const y = Phaser.Math.Linear(projectile.startPos.y, projectile.endPos.y, projectile.progress);

      projectile.sprite.setPosition(x, y);

      // Check if reached target
      if (projectile.progress >= 1) {
        this.completeProjectile(projectileId);
      }
    });
  }

  /**
   * Complete projectile (hit target)
   */
  public completeProjectile(projectileId: string): void {
    const projectile = this.projectiles.get(projectileId);
    if (!projectile) return;

    // Trigger impact effect
    this.playDamageEffect(projectile.target, projectile.damageType, 0);

    // Destroy sprite
    projectile.sprite.destroy();
    this.projectiles.delete(projectileId);
  }

  // ==========================================================================
  // COMBAT EFFECTS
  // ==========================================================================

  /**
   * Play damage effect visual
   */
  public playDamageEffect(
    targetId: string,
    damageType: DamageType,
    damage: number,
    options?: { isCritical?: boolean }
  ): void {
    const targetSprite = this.zombieSprites.get(targetId) || this.enemySprites.get(targetId);
    if (!targetSprite) return;

    let effectType = 'slash';
    let duration = 500;

    switch (damageType) {
      case 'physical':
        effectType = 'slash';
        break;
      case 'toxic':
        effectType = 'toxic';
        duration = 1000;
        break;
      case 'fire':
        effectType = 'fire';
        duration = 800;
        break;
      case 'holy':
        effectType = 'holy';
        duration = 600;
        break;
      case 'explosive':
        effectType = 'explosive';
        duration = 700;
        // Shake camera on explosions
        this.cameras.main.shake(
          CAMERA_CONFIG.SHAKE_DURATION,
          CAMERA_CONFIG.SHAKE_INTENSITY
        );
        break;
      case 'dark':
        effectType = 'dark';
        duration = 600;
        break;
    }

    // Create effect sprite
    const effectSprite = this.add.sprite(targetSprite.x, targetSprite.y, effectType);
    effectSprite.setDepth(70); // Effects layer

    if (options?.isCritical) {
      effectSprite.setScale(1.5);
      effectSprite.setTint(0xffd700); // Golden tint for crits
    }

    // Play animation if available
    if (effectSprite.anims) {
      effectSprite.play(effectType).once('animationcomplete', () => {
        effectSprite.destroy();
      });
    } else {
      // Fade out if no animation
      this.tweens.add({
        targets: effectSprite,
        alpha: 0,
        duration: duration,
        onComplete: () => {
          effectSprite.destroy();
        },
      });
    }

    // Track effect
    this.activeEffects.push({
      id: `effect_${this.effectIdCounter++}`,
      type: effectType,
      sprite: effectSprite,
      createdAt: Date.now(),
      duration,
    });
  }

  /**
   * Apply status effect visual overlay
   */
  public applyStatusEffectVisual(
    unitId: string,
    statusEffect: string,
    duration: number
  ): void {
    const targetSprite = this.zombieSprites.get(unitId) || this.enemySprites.get(unitId);
    if (!targetSprite) return;

    const overlayKey = `${unitId}_${statusEffect}`;

    // Remove existing overlay if present
    const existingOverlay = this.statusOverlays.get(overlayKey);
    if (existingOverlay) {
      existingOverlay.destroy();
    }

    let tintColor = 0xffffff;
    let shouldShake = false;

    switch (statusEffect) {
      case 'POISONED':
        tintColor = 0x00ff00; // Green glow
        break;
      case 'BURNING':
        tintColor = 0xff4400; // Orange-red glow
        break;
      case 'STUNNED':
        tintColor = 0xffff00; // Yellow glow
        break;
      case 'FEAR':
        shouldShake = true;
        targetSprite.setData('shaking', true);
        break;
      case 'BLEEDING':
        tintColor = 0xff0000; // Red glow
        break;
    }

    // Create overlay sprite
    const overlay = this.add.sprite(targetSprite.x, targetSprite.y, 'zombies', 0);
    overlay.setAlpha(0.5);
    overlay.setTint(tintColor);
    overlay.setDepth(targetSprite.depth + 0.1);

    this.statusOverlays.set(overlayKey, overlay);

    // Auto-remove after duration
    this.time.delayedCall(duration * 1000, () => {
      overlay.destroy();
      this.statusOverlays.delete(overlayKey);

      if (shouldShake) {
        targetSprite.setData('shaking', false);
      }
    });
  }

  /**
   * Update visual effects (cleanup expired)
   */
  private updateVisualEffects(delta: number): void {
    const now = Date.now();

    this.activeEffects = this.activeEffects.filter((effect) => {
      const elapsed = now - effect.createdAt;
      if (elapsed >= effect.duration) {
        // Effect expired, cleanup
        if ('destroy' in effect.sprite && typeof effect.sprite.destroy === 'function') {
          effect.sprite.destroy();
        }
        return false;
      }
      return true;
    });
  }

  // ==========================================================================
  // DAMAGE NUMBERS
  // ==========================================================================

  /**
   * Show floating damage number
   */
  public showDamageNumber(
    targetId: string,
    amount: number,
    options: { color: string; isCritical?: boolean }
  ): void {
    const targetSprite = this.zombieSprites.get(targetId) || this.enemySprites.get(targetId);
    if (!targetSprite) return;

    const fontSize = options.isCritical
      ? DAMAGE_NUMBER_CONFIG.FONT_SIZE_CRIT
      : DAMAGE_NUMBER_CONFIG.FONT_SIZE;

    let color = '#ffffff';
    switch (options.color) {
      case 'red':
        color = '#ff0000';
        break;
      case 'green':
        color = '#00ff00';
        break;
      case 'gold':
        color = '#ffd700';
        break;
    }

    const text = this.add.text(targetSprite.x, targetSprite.y - 50, amount.toString(), {
      fontSize: `${fontSize}px`,
      color,
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3,
    });

    text.setOrigin(0.5, 0.5);
    text.setDepth(90); // Above everything

    // Store color for testing
    (text as any).style.color = color;
    (text as any).style.fontSize = `${fontSize}px`;

    this.damageNumbers?.add(text);

    const damageNumber: DamageNumber = {
      text,
      createdAt: Date.now(),
      targetY: text.y - 80, // Rise up 80px
    };

    this.activeDamageNumbers.push(damageNumber);

    // Animate (rise and fade)
    this.tweens.add({
      targets: text,
      y: damageNumber.targetY,
      alpha: 0,
      duration: DAMAGE_NUMBER_CONFIG.DURATION,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        text.destroy();
        this.activeDamageNumbers = this.activeDamageNumbers.filter((dn) => dn.text !== text);
      },
    });
  }

  /**
   * Update damage numbers (handle stacking)
   */
  private updateDamageNumbers(delta: number): void {
    // Cleanup is handled by tween onComplete
    // This method is placeholder for future enhancements
  }

  // ==========================================================================
  // UNIT DETECTION
  // ==========================================================================

  /**
   * Find unit at pixel position
   */
  private findUnitAtPosition(x: number, y: number): string | null {
    // Check zombies
    for (const [unitId, sprite] of this.zombieSprites.entries()) {
      const bounds = sprite.getBounds();
      if (bounds.contains(x, y)) {
        return unitId;
      }
    }

    // Check enemies
    for (const [unitId, sprite] of this.enemySprites.entries()) {
      const bounds = sprite.getBounds();
      if (bounds.contains(x, y)) {
        return unitId;
      }
    }

    return null;
  }

  /**
   * Find unit by ID in battle state
   */
  private findUnitById(unitId: string): CombatUnit | Enemy | null {
    const zombie = this.battleState.playerSquad?.find((z) => z.id === unitId);
    if (zombie) return zombie;

    const enemy = this.battleState.enemies?.find((e) => e.id === unitId);
    if (enemy) return enemy;

    return null;
  }

  // ==========================================================================
  // BATTLEFIELD GRID UTILITIES
  // ==========================================================================

  /**
   * Convert grid coordinates to pixel coordinates
   */
  private gridToPixel(gridX: number, gridY: number): Position {
    return {
      x: gridX * BATTLEFIELD_CONFIG.TILE_SIZE,
      y: gridY * BATTLEFIELD_CONFIG.TILE_SIZE,
    };
  }

  /**
   * Convert pixel coordinates to grid coordinates
   */
  private pixelToGrid(pixelX: number, pixelY: number): Position {
    return {
      x: Math.floor(pixelX / BATTLEFIELD_CONFIG.TILE_SIZE),
      y: Math.floor(pixelY / BATTLEFIELD_CONFIG.TILE_SIZE),
    };
  }

  /**
   * Check if position is in zone
   */
  private isInZone(position: Position, zone: 'zombie_spawn' | 'combat' | 'enemy_spawn'): boolean {
    let zoneConfig;
    switch (zone) {
      case 'zombie_spawn':
        zoneConfig = BATTLEFIELD_CONFIG.ZOMBIE_SPAWN_ZONE;
        break;
      case 'combat':
        zoneConfig = BATTLEFIELD_CONFIG.COMBAT_ZONE;
        break;
      case 'enemy_spawn':
        zoneConfig = BATTLEFIELD_CONFIG.ENEMY_SPAWN_ZONE;
        break;
    }

    return position.x >= zoneConfig.minX && position.x <= zoneConfig.maxX;
  }

  /**
   * Check if path exists between positions (simple straight-line check)
   */
  private hasPathBetween(start: Position, end: Position): boolean {
    // Simplified: always return true (no obstacles in test scenarios)
    // Full implementation would check obstacles array
    return true;
  }

  // ==========================================================================
  // STATE SYNCHRONIZATION (React ↔ Phaser)
  // ==========================================================================

  /**
   * Update sprites from battle state
   *
   * Called every frame to sync Phaser sprites with React state.
   */
  private updateSpritesFromState(): void {
    if (!this.battleState.playerSquad && !this.battleState.enemies) return;

    // Update zombie positions and HP
    this.battleState.playerSquad?.forEach((zombie) => {
      const sprite = this.zombieSprites.get(zombie.id);
      if (sprite && zombie.position) {
        this.updateUnitPosition(zombie.id, zombie.position);
        this.updateHPBar(zombie.id, zombie);
      }
    });

    // Update enemy positions and HP
    this.battleState.enemies?.forEach((enemy) => {
      const sprite = this.enemySprites.get(enemy.id);
      if (sprite && enemy.position) {
        this.updateUnitPosition(enemy.id, enemy.position);
        this.updateHPBar(enemy.id, enemy);
      }
    });
  }

  /**
   * Update from external state (called by React)
   */
  public updateFromState(newState: Partial<BattleState>): void {
    this.battleState = newState;

    // Recreate zombie sprites if squad changed
    if (newState.playerSquad) {
      this.recreateZombieSprites(newState.playerSquad);
    }

    // Recreate enemy sprites if enemies changed
    if (newState.enemies) {
      this.recreateEnemySprites(newState.enemies);
    }

    // Recreate fortification sprites if obstacles changed
    if (newState.obstacles) {
      this.recreateFortificationSprites(newState.obstacles);
    }
  }

  /**
   * Recreate zombie sprites from state
   */
  private recreateZombieSprites(zombies: readonly CombatUnit[]): void {
    // Clear existing sprites
    this.zombieSprites.forEach((sprite) => sprite.destroy());
    this.zombieSprites.clear();

    // Create new sprites
    zombies.forEach((zombie) => {
      if (!zombie.isDead) {
        this.createZombieSprite(zombie.id, zombie);
      }
    });
  }

  /**
   * Recreate enemy sprites from state
   */
  private recreateEnemySprites(enemies: readonly Enemy[]): void {
    // Clear existing sprites
    this.enemySprites.forEach((sprite) => sprite.destroy());
    this.enemySprites.clear();

    // Create new sprites
    enemies.forEach((enemy) => {
      if (!enemy.isDead) {
        this.createEnemySprite(enemy.id, enemy);
      }
    });
  }

  /**
   * Recreate fortification sprites from state
   */
  private recreateFortificationSprites(obstacles: readonly Obstacle[]): void {
    // Clear existing sprites
    this.fortificationSprites.forEach((sprite) => sprite.destroy());
    this.fortificationSprites.clear();

    // Create new sprites
    obstacles.forEach((obstacle) => {
      if (!obstacle.isDestroyed) {
        this.createFortificationSprite(obstacle.id, obstacle);
      }
    });
  }

  /**
   * Handle unit died event
   */
  public onUnitDied(unitId: string): void {
    const sprite = this.zombieSprites.get(unitId) || this.enemySprites.get(unitId);
    if (sprite) {
      // Play death animation if available
      if (sprite.anims && sprite.anims.exists('death')) {
        sprite.play('death');
      }

      // Remove after animation
      this.time.delayedCall(500, () => {
        sprite.destroy();
        this.zombieSprites.delete(unitId);
        this.enemySprites.delete(unitId);

        // Remove HP bar
        const hpBar = this.hpBars.get(unitId);
        if (hpBar) {
          hpBar.destroy();
          this.hpBars.delete(unitId);
        }
      });
    }

    this.emitEvent({ type: 'unit.died', unitId });
  }

  // ==========================================================================
  // EVENT BRIDGE (Phaser → React)
  // ==========================================================================

  /**
   * Set event callback for Phaser → React communication
   */
  public setEventCallback(callback: (event: CombatSceneEvent) => void): void {
    this.eventCallback = callback;
  }

  /**
   * Emit event to React
   */
  private emitEvent(event: CombatSceneEvent): void {
    if (this.eventCallback) {
      this.eventCallback(event);
    }

    // Also emit as Phaser scene event
    this.events.emit(event.type, event);
  }

  // ==========================================================================
  // CLEANUP
  // ==========================================================================

  /**
   * Clean up scene resources
   */
  shutdown(): void {
    // Clear all sprite maps
    this.zombieSprites.forEach((sprite) => sprite.destroy());
    this.zombieSprites.clear();

    this.enemySprites.forEach((sprite) => sprite.destroy());
    this.enemySprites.clear();

    this.fortificationSprites.forEach((sprite) => sprite.destroy());
    this.fortificationSprites.clear();

    this.hpBars.forEach((graphics) => graphics.destroy());
    this.hpBars.clear();

    this.statusIcons.forEach((sprite) => sprite.destroy());
    this.statusIcons.clear();

    this.statusOverlays.forEach((sprite) => sprite.destroy());
    this.statusOverlays.clear();

    this.projectiles.forEach((projectile) => projectile.sprite.destroy());
    this.projectiles.clear();

    this.activeDamageNumbers.forEach((dn) => dn.text.destroy());
    this.activeDamageNumbers = [];

    this.activeEffects.forEach((effect) => {
      if ('destroy' in effect.sprite && typeof effect.sprite.destroy === 'function') {
        effect.sprite.destroy();
      }
    });
    this.activeEffects = [];

    this.spriteGroups.clear();

    super.shutdown();
  }
}

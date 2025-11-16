/**
 * Damage Numbers System
 *
 * Implements Phase 9.5 - Damage Number Animations
 *
 * Manages floating damage/healing numbers:
 * - Damage dealt (red)
 * - Healing received (green)
 * - Critical hits (gold, larger)
 * - Status effect damage (purple)
 * - Rising and fading animations
 *
 * Authority: META/LAYOUTS/LAYOUT-COMBAT.md Section "Floating Combat Text"
 */

import Phaser from 'phaser';
import type { Position } from '../../../types/global';

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Damage number configuration
 */
export const DAMAGE_NUMBER_CONFIG = {
  /** Font size (normal) */
  FONT_SIZE: 24,

  /** Font size (critical) */
  FONT_SIZE_CRIT: 36,

  /** Animation duration (ms) */
  DURATION: 1500,

  /** Rise distance (pixels) */
  RISE_DISTANCE: 80,

  /** Fade start delay (ms) */
  FADE_START: 500,

  /** Vertical spacing between numbers */
  STACK_SPACING: 30,
} as const;

/**
 * Number colors
 */
export const NUMBER_COLORS = {
  DAMAGE: '#ff0000', // Red
  HEALING: '#00ff00', // Green
  CRITICAL: '#ffd700', // Gold
  STATUS: '#ff00ff', // Purple/magenta
  MISS: '#888888', // Gray
} as const;

// ============================================================================
// TYPES
// ============================================================================

/**
 * Damage number configuration
 */
export interface DamageNumberConfig {
  /** Amount to display */
  amount: number;

  /** Position to spawn at */
  position: Position;

  /** Number color */
  color: 'damage' | 'healing' | 'critical' | 'status' | 'miss';

  /** Is critical hit? */
  isCritical?: boolean;

  /** Custom text (overrides amount) */
  text?: string;
}

/**
 * Active damage number instance
 */
export interface DamageNumber {
  /** Text object */
  text: Phaser.GameObjects.Text;

  /** Created timestamp */
  createdAt: number;

  /** Target Y position */
  targetY: number;

  /** Animation tween */
  tween: Phaser.Tweens.Tween;
}

// ============================================================================
// DAMAGE NUMBERS MANAGER
// ============================================================================

/**
 * DamageNumbersManager
 *
 * Manages floating damage numbers in combat.
 */
export class DamageNumbersManager {
  private scene: Phaser.Scene;

  /** Active damage numbers */
  private activeNumbers: DamageNumber[] = [];

  /** Damage number group */
  private numberGroup: Phaser.GameObjects.Group;

  /** Position stack tracking (for vertical spacing) */
  private positionStacks: Map<string, number> = new Map();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.numberGroup = scene.add.group();
  }

  // ==========================================================================
  // DAMAGE NUMBER SPAWNING
  // ==========================================================================

  /**
   * Show damage number
   */
  public show(config: DamageNumberConfig): void {
    // Determine font size
    const fontSize = config.isCritical
      ? DAMAGE_NUMBER_CONFIG.FONT_SIZE_CRIT
      : DAMAGE_NUMBER_CONFIG.FONT_SIZE;

    // Determine color
    let color = NUMBER_COLORS.DAMAGE;
    switch (config.color) {
      case 'healing':
        color = NUMBER_COLORS.HEALING;
        break;
      case 'critical':
        color = NUMBER_COLORS.CRITICAL;
        break;
      case 'status':
        color = NUMBER_COLORS.STATUS;
        break;
      case 'miss':
        color = NUMBER_COLORS.MISS;
        break;
    }

    // Format text
    const displayText = config.text || this.formatAmount(config.amount);

    // Get stacked position
    const stackedY = this.getStackedYPosition(config.position);

    // Create text
    const text = this.scene.add.text(config.position.x, stackedY, displayText, {
      fontSize: `${fontSize}px`,
      color,
      fontFamily: 'Arial',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4,
    });

    text.setOrigin(0.5, 0.5);
    text.setDepth(90); // UI layer (above everything)

    // Add to group
    this.numberGroup.add(text);

    // Create rise and fade animation
    const targetY = stackedY - DAMAGE_NUMBER_CONFIG.RISE_DISTANCE;

    const tween = this.scene.tweens.add({
      targets: text,
      y: targetY,
      alpha: { from: 1, to: 0 },
      duration: DAMAGE_NUMBER_CONFIG.DURATION,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.removeNumber(text);
      },
    });

    // Track active number
    const damageNumber: DamageNumber = {
      text,
      createdAt: Date.now(),
      targetY,
      tween,
    };

    this.activeNumbers.push(damageNumber);
  }

  /**
   * Show damage dealt
   */
  public showDamage(position: Position, amount: number, isCritical: boolean = false): void {
    this.show({
      amount: -amount,
      position,
      color: isCritical ? 'critical' : 'damage',
      isCritical,
    });
  }

  /**
   * Show healing received
   */
  public showHealing(position: Position, amount: number): void {
    this.show({
      amount,
      position,
      color: 'healing',
      text: `+${amount}`,
    });
  }

  /**
   * Show miss text
   */
  public showMiss(position: Position): void {
    this.show({
      amount: 0,
      position,
      color: 'miss',
      text: 'MISS',
    });
  }

  /**
   * Show status effect damage
   */
  public showStatusDamage(position: Position, amount: number, statusName: string): void {
    this.show({
      amount: -amount,
      position,
      color: 'status',
      text: `${statusName} -${amount}`,
    });
  }

  // ==========================================================================
  // POSITION STACKING
  // ==========================================================================

  /**
   * Get stacked Y position (prevents overlapping numbers)
   */
  private getStackedYPosition(position: Position): number {
    const key = `${Math.floor(position.x / 50)},${Math.floor(position.y / 50)}`; // Grid key

    const stackCount = this.positionStacks.get(key) || 0;
    this.positionStacks.set(key, stackCount + 1);

    // Offset Y based on stack count
    const offsetY = stackCount * DAMAGE_NUMBER_CONFIG.STACK_SPACING;

    // Clear stack after delay
    this.scene.time.delayedCall(DAMAGE_NUMBER_CONFIG.DURATION, () => {
      const currentCount = this.positionStacks.get(key) || 0;
      if (currentCount > 0) {
        this.positionStacks.set(key, currentCount - 1);
      }
    });

    return position.y - 50 - offsetY; // Start above unit, stack upward
  }

  // ==========================================================================
  // FORMATTING
  // ==========================================================================

  /**
   * Format amount for display
   */
  private formatAmount(amount: number): string {
    if (amount > 0) {
      return `+${amount}`;
    } else if (amount < 0) {
      return amount.toString();
    } else {
      return '0';
    }
  }

  // ==========================================================================
  // LIFECYCLE
  // ==========================================================================

  /**
   * Update damage numbers (cleanup)
   */
  public update(delta: number): void {
    const now = Date.now();

    // Remove expired numbers
    this.activeNumbers = this.activeNumbers.filter((number) => {
      const elapsed = now - number.createdAt;
      return elapsed < DAMAGE_NUMBER_CONFIG.DURATION;
    });
  }

  /**
   * Remove damage number
   */
  private removeNumber(text: Phaser.GameObjects.Text): void {
    text.destroy();

    this.activeNumbers = this.activeNumbers.filter((number) => number.text !== text);
  }

  /**
   * Get active damage numbers
   */
  public getActiveNumbers(): DamageNumber[] {
    return [...this.activeNumbers];
  }

  /**
   * Clear all damage numbers
   */
  public clearAll(): void {
    this.activeNumbers.forEach((number) => {
      number.tween.stop();
      number.text.destroy();
    });

    this.activeNumbers = [];
    this.positionStacks.clear();
  }

  /**
   * Destroy manager
   */
  public destroy(): void {
    this.clearAll();
    this.numberGroup.destroy(true);
  }
}

/**
 * DamageNumber - Floating Damage Text Utility
 *
 * Creates and animates floating damage numbers above combat units.
 * Color-coded by damage type, size scaled by damage amount.
 *
 * Features:
 * - Color-coded damage types (normal, critical, poison, fire, heal)
 * - Font size based on damage magnitude
 * - Floats upward and fades out
 * - Particle effects for critical hits
 *
 * Authority: META/LAYOUTS/LAYOUT-COMBAT.md
 */

import Phaser from 'phaser';
import type { DamageType } from '../../../types/combat';

/**
 * Damage number display type
 */
export type DamageNumberType = 'normal' | 'critical' | 'poison' | 'fire' | 'heal' | 'holy' | 'dark';

/**
 * Damage number configuration
 */
interface DamageNumberConfig {
  /** Damage amount */
  damage: number;

  /** Display type (affects color and effects) */
  type: DamageNumberType;

  /** Is this a critical hit? */
  isCritical?: boolean;

  /** Offset X position (for stacking) */
  offsetX?: number;

  /** Offset Y position (for stacking) */
  offsetY?: number;
}

/**
 * DamageNumber static utility class
 */
export class DamageNumber {
  /**
   * Show floating damage number at position
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   * @param config - Damage number configuration
   */
  static show(
    scene: Phaser.Scene,
    x: number,
    y: number,
    config: DamageNumberConfig
  ): void {
    const { damage, type, isCritical = false, offsetX = 0, offsetY = 0 } = config;

    // Get color and font size
    const color = this.getColor(type, isCritical);
    const fontSize = this.getFontSize(damage, isCritical);

    // Format damage text
    const damageText = this.formatDamageText(damage, type, isCritical);

    // Create text object
    const text = scene.add.text(x + offsetX, y + offsetY - 30, damageText, {
      fontSize: `${fontSize}px`,
      fontFamily: 'Arial, sans-serif',
      color,
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: isCritical ? 5 : 3,
    });
    text.setOrigin(0.5);
    text.setDepth(90); // Above everything except UI

    // Animate floating upward
    scene.tweens.add({
      targets: text,
      y: y + offsetY - 80,
      alpha: 0,
      scale: isCritical ? { from: 0.8, to: 1.5 } : { from: 1, to: 1.2 },
      duration: 1000,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        text.destroy();
      },
    });

    // Critical hit sparkle effect
    if (isCritical) {
      this.showCriticalSparkles(scene, x, y);
    }
  }

  /**
   * Show multiple damage numbers (for DoT or multi-hit)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   * @param damages - Array of damage configurations
   */
  static showMultiple(
    scene: Phaser.Scene,
    x: number,
    y: number,
    damages: DamageNumberConfig[]
  ): void {
    damages.forEach((config, index) => {
      // Stagger positions
      const offsetX = (index - (damages.length - 1) / 2) * 15;
      const offsetY = index * -10;

      // Delay each number slightly
      scene.time.delayedCall(index * 100, () => {
        this.show(scene, x, y, { ...config, offsetX, offsetY });
      });
    });
  }

  /**
   * Show heal number (different animation)
   *
   * @param scene - Phaser scene
   * @param x - X position
   * @param y - Y position
   * @param amount - Heal amount
   */
  static showHeal(scene: Phaser.Scene, x: number, y: number, amount: number): void {
    const fontSize = this.getFontSize(amount, false);

    const text = scene.add.text(x, y - 30, `+${amount}`, {
      fontSize: `${fontSize}px`,
      fontFamily: 'Arial, sans-serif',
      color: '#00ff00', // Green
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3,
    });
    text.setOrigin(0.5);
    text.setDepth(90);

    // Animate upward with green particles
    scene.tweens.add({
      targets: text,
      y: y - 70,
      alpha: 0,
      duration: 1200,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        text.destroy();
      },
    });

    // Heal sparkles
    const sparkles = scene.add.particles(x, y, 'particle', {
      speed: { min: 20, max: 50 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.3, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [0x00ff00, 0x33ff33, 0x66ff66],
      lifespan: 600,
      quantity: 10,
      blendMode: Phaser.BlendModes.ADD,
    });

    scene.time.delayedCall(800, () => sparkles.destroy());
  }

  // ==========================================================================
  // PRIVATE HELPERS
  // ==========================================================================

  /**
   * Get color based on damage type
   */
  private static getColor(type: DamageNumberType, isCritical: boolean): string {
    if (isCritical) {
      return '#ff0000'; // Red for critical hits
    }

    const colorMap: Record<DamageNumberType, string> = {
      normal: '#ffffff', // White
      critical: '#ff0000', // Red
      poison: '#00ff00', // Toxic green
      fire: '#ff6600', // Orange
      heal: '#00ff00', // Green
      holy: '#ffeb3b', // Gold
      dark: '#8b5cf6', // Purple
    };

    return colorMap[type] || '#ffffff';
  }

  /**
   * Get font size based on damage amount
   *
   * Small damage: 16px
   * Medium damage (10-50): 20-24px
   * Large damage (50-100): 28-32px
   * Huge damage (100+): 36px
   * Critical: +4px
   */
  private static getFontSize(damage: number, isCritical: boolean): number {
    let size = 16;

    if (damage >= 100) {
      size = 36;
    } else if (damage >= 50) {
      size = 28 + Math.floor((damage - 50) / 12.5); // 28-32
    } else if (damage >= 10) {
      size = 20 + Math.floor((damage - 10) / 10); // 20-24
    } else {
      size = 16 + Math.floor(damage / 2.5); // 16-20
    }

    // Critical hits get +4px
    if (isCritical) {
      size += 4;
    }

    return Math.min(40, size); // Cap at 40px
  }

  /**
   * Format damage text
   *
   * Normal: "42"
   * Critical: "42!" or "CRIT!"
   * Poison/Fire/etc: "42" (color differentiates)
   */
  private static formatDamageText(
    damage: number,
    type: DamageNumberType,
    isCritical: boolean
  ): string {
    if (isCritical && damage >= 100) {
      return `${damage}!`; // Big crit shows number
    } else if (isCritical) {
      return `${damage}!`;
    }

    return `${damage}`;
  }

  /**
   * Show critical hit sparkle particles
   */
  private static showCriticalSparkles(scene: Phaser.Scene, x: number, y: number): void {
    const sparkles = scene.add.particles(x, y, 'particle', {
      speed: { min: 40, max: 100 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.4, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xff0000, 0xff6600, 0xffeb3b, 0xffffff], // Red to white
      lifespan: 600,
      quantity: 20,
      blendMode: Phaser.BlendModes.ADD,
    });

    scene.time.delayedCall(800, () => sparkles.destroy());
  }

  /**
   * Convert DamageType enum to DamageNumberType
   */
  static damageTypeToNumberType(damageType: DamageType): DamageNumberType {
    const typeMap: Record<DamageType, DamageNumberType> = {
      physical: 'normal',
      toxic: 'poison',
      fire: 'fire',
      dark: 'dark',
      explosive: 'fire', // Use fire color for explosions
      holy: 'holy',
    };

    return typeMap[damageType] || 'normal';
  }
}

/**
 * StatusEffectIndicator - Visual Status Effect Icon Container
 *
 * Displays status effect icons above combat units with:
 * - Icon emoji representation
 * - Duration ring indicator
 * - Pulsing animation
 * - Multiple effects stack horizontally
 *
 * Status Effects:
 * - Poisoned (💧 green drip)
 * - Burning (🔥 fire)
 * - Stunned (⭐ stars)
 * - Fear (💀 skull)
 * - Bleeding (🩸 blood)
 * - Weakened (⬇️ down arrow)
 * - Slowed (🐌 snail)
 * - Buffed (⬆️ up arrow)
 *
 * Authority: META/LAYOUTS/LAYOUT-COMBAT.md
 */

import Phaser from 'phaser';
import type { StatusEffect } from '../../../types/combat';

/**
 * Status effect icon data
 */
interface StatusEffectIconData {
  effect: StatusEffect | string;
  duration: number;
  createdAt: number;
}

/**
 * StatusEffectIndicator
 *
 * Container for a single status effect icon with duration ring
 */
export class StatusEffectIndicator extends Phaser.GameObjects.Container {
  private effectType: StatusEffect | string;
  private duration: number;
  private createdAt: number;

  private background: Phaser.GameObjects.Circle;
  private icon: Phaser.GameObjects.Text;
  private durationRing: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    effectType: StatusEffect | string,
    duration: number
  ) {
    super(scene, x, y);

    this.effectType = effectType;
    this.duration = duration;
    this.createdAt = Date.now();

    // Create background circle
    this.background = scene.add.circle(0, 0, 15, 0x000000, 0.7);
    this.add(this.background);

    // Create icon text
    const iconEmoji = this.getIconForEffect(effectType);
    this.icon = scene.add.text(0, 0, iconEmoji, {
      fontSize: '16px',
    });
    this.icon.setOrigin(0.5);
    this.add(this.icon);

    // Create duration ring
    this.durationRing = scene.add.graphics();
    this.add(this.durationRing);
    this.updateDurationRing(0);

    // Pulsing animation
    scene.tweens.add({
      targets: this.icon,
      scale: { from: 1, to: 1.2 },
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Auto-update duration ring
    const updateInterval = scene.time.addEvent({
      delay: 100, // Update every 100ms
      callback: () => {
        const elapsed = Date.now() - this.createdAt;
        const progress = elapsed / (this.duration * 1000);

        if (progress >= 1) {
          updateInterval.destroy();
          this.destroy();
        } else {
          this.updateDurationRing(progress);
        }
      },
      loop: true,
    });

    scene.add.existing(this);
  }

  /**
   * Update duration ring visual
   *
   * @param progress - Progress from 0 to 1
   */
  private updateDurationRing(progress: number): void {
    this.durationRing.clear();

    const radius = 17;
    const lineWidth = 3;
    const startAngle = -90; // Start at top
    const endAngle = startAngle + 360 * (1 - progress); // Shrink clockwise

    // Get color for effect type
    const color = this.getColorForEffect(this.effectType);

    this.durationRing.lineStyle(lineWidth, color, 0.8);
    this.durationRing.beginPath();
    this.durationRing.arc(
      0,
      0,
      radius,
      Phaser.Math.DegToRad(startAngle),
      Phaser.Math.DegToRad(endAngle),
      false
    );
    this.durationRing.strokePath();
  }

  /**
   * Get emoji icon for status effect
   */
  private getIconForEffect(effectType: StatusEffect | string): string {
    const iconMap: Record<string, string> = {
      // From StatusEffect enum
      POISONED: '💧', // Green drip
      BURNING: '🔥', // Fire
      STUNNED: '⭐', // Stars
      FEAR: '💀', // Skull
      BLEEDING: '🩸', // Blood drop
      WEAKENED: '⬇️', // Down arrow
      SLOWED: '🐌', // Snail
      BUFFED: '⬆️', // Up arrow

      // Lowercase versions (in case string is used)
      poisoned: '💧',
      burning: '🔥',
      stunned: '⭐',
      fear: '💀',
      bleeding: '🩸',
      weakened: '⬇️',
      slowed: '🐌',
      buffed: '⬆️',
    };

    return iconMap[effectType] || '❓';
  }

  /**
   * Get color for status effect ring
   */
  private getColorForEffect(effectType: StatusEffect | string): number {
    const colorMap: Record<string, number> = {
      // From StatusEffect enum
      POISONED: 0x00ff00, // Green
      BURNING: 0xff6600, // Orange
      STUNNED: 0xffeb3b, // Yellow
      FEAR: 0x8b5cf6, // Purple
      BLEEDING: 0xff0000, // Red
      WEAKENED: 0x666666, // Gray
      SLOWED: 0x0ea5e9, // Blue
      BUFFED: 0xffd700, // Gold

      // Lowercase versions
      poisoned: 0x00ff00,
      burning: 0xff6600,
      stunned: 0xffeb3b,
      fear: 0x8b5cf6,
      bleeding: 0xff0000,
      weakened: 0x666666,
      slowed: 0x0ea5e9,
      buffed: 0xffd700,
    };

    return colorMap[effectType] || 0xffffff;
  }

  /**
   * Get effect type
   */
  public getEffectType(): StatusEffect | string {
    return this.effectType;
  }

  /**
   * Get remaining duration (seconds)
   */
  public getRemainingDuration(): number {
    const elapsed = Date.now() - this.createdAt;
    return Math.max(0, this.duration - elapsed / 1000);
  }
}

/**
 * StatusEffectManager
 *
 * Manages multiple status effect indicators for a unit
 */
export class StatusEffectManager extends Phaser.GameObjects.Container {
  private indicators: Map<string, StatusEffectIndicator> = new Map();

  constructor(scene: Phaser.Scene, x: number = 0, y: number = -50) {
    super(scene, x, y);
    scene.add.existing(this);
  }

  /**
   * Add status effect indicator
   *
   * @param effectType - Status effect type
   * @param duration - Duration in seconds
   */
  public addEffect(effectType: StatusEffect | string, duration: number): void {
    // Remove existing indicator for this effect type if present
    this.removeEffect(effectType);

    // Create new indicator
    const indicator = new StatusEffectIndicator(
      this.scene,
      0,
      0,
      effectType,
      duration
    );

    this.indicators.set(effectType, indicator);
    this.add(indicator);

    // Reposition all indicators
    this.repositionIndicators();
  }

  /**
   * Remove status effect indicator
   *
   * @param effectType - Status effect type to remove
   */
  public removeEffect(effectType: StatusEffect | string): void {
    const indicator = this.indicators.get(effectType);
    if (indicator) {
      indicator.destroy();
      this.indicators.delete(effectType);
      this.repositionIndicators();
    }
  }

  /**
   * Check if effect is active
   *
   * @param effectType - Status effect type
   */
  public hasEffect(effectType: StatusEffect | string): boolean {
    return this.indicators.has(effectType);
  }

  /**
   * Clear all status effects
   */
  public clearAll(): void {
    this.indicators.forEach((indicator) => indicator.destroy());
    this.indicators.clear();
  }

  /**
   * Reposition all indicators horizontally
   */
  private repositionIndicators(): void {
    const indicators = Array.from(this.indicators.values());
    const spacing = 25; // Spacing between icons
    const totalWidth = (indicators.length - 1) * spacing;
    const startX = -totalWidth / 2;

    indicators.forEach((indicator, index) => {
      indicator.setX(startX + index * spacing);
    });
  }

  /**
   * Get number of active effects
   */
  public getActiveEffectCount(): number {
    return this.indicators.size;
  }

  /**
   * Get all active effect types
   */
  public getActiveEffects(): (StatusEffect | string)[] {
    return Array.from(this.indicators.keys());
  }
}

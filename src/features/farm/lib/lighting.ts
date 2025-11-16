/**
 * Lighting System
 *
 * Implements Phase 11.4 - Day/Night Cycle Visual Effects
 *
 * Provides dynamic lighting based on time of day:
 * - Global ambient light tints (day, evening, night)
 * - Point lights (bonfires, buildings, player lantern)
 * - Sky gradient backgrounds
 * - Smooth transitions (2 minutes)
 * - Zombie behavior modifiers (slower day, faster night)
 *
 * Authority: LAYOUT-FARM.md Section "Time & Weather Visual Effects"
 */

import Phaser from 'phaser';
import type { TimeOfDay } from '../../../types/farm';

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Transition duration (per LAYOUT-FARM.md: 2 minutes)
 */
export const TRANSITION_DURATION = 2 * 60 * 1000; // milliseconds

/**
 * Ambient light configurations for each time of day
 */
export const AMBIENT_LIGHT_CONFIG = {
  day: {
    brightness: 1.0, // 100%
    tint: 0xffffff, // Neutral white
    zombieSpeedModifier: 0.9, // 10% slower
  },
  evening: {
    brightness: 0.8, // 80%
    tint: 0xff8844, // Orange
    zombieSpeedModifier: 1.0, // Normal
  },
  night: {
    brightness: 0.3, // 30%
    tint: 0x223366, // Blue
    zombieSpeedModifier: 1.1, // 10% faster
  },
} as const;

/**
 * Point light configurations (lights at specific locations)
 */
export const POINT_LIGHT_CONFIG = {
  bonfire: {
    color: 0xff6600, // Orange
    radius: 5, // tiles
    intensity: 0.8,
  },
  necromancerHut: {
    color: 0xffdd88, // Warm yellow
    radius: 4,
    intensity: 0.6,
  },
  bloodWell: {
    color: 0xcc0000, // Faint red
    radius: 3,
    intensity: 0.4,
    onlyAtNight: true, // Only visible at night
  },
  mutationLab: {
    color: 0x00ff66, // Eerie green
    radius: 4,
    intensity: 0.7,
  },
  playerLantern: {
    color: 0xffeeaa, // Warm white
    radius: 3,
    intensity: 0.5,
    onlyAtNight: true,
  },
} as const;

/**
 * Sky gradient configurations (background color)
 */
export const SKY_GRADIENT_CONFIG = {
  dawn: {
    top: 0x1a2344, // Dark blue
    middle: 0xff6633, // Orange
    bottom: 0x87ceeb, // Light blue
  },
  day: {
    top: 0x87ceeb, // Light blue
    middle: 0xadd8e6, // Bright cyan
    bottom: 0xfffacd, // Pale yellow
  },
  dusk: {
    top: 0x87ceeb, // Light blue
    middle: 0xff6633, // Orange
    bottom: 0x4b0082, // Purple
  },
  night: {
    top: 0x0a0a1a, // Very dark blue
    middle: 0x1a1a3a, // Dark blue
    bottom: 0x000000, // Black
  },
} as const;

// ============================================================================
// TYPES
// ============================================================================

/**
 * Point light instance
 */
export interface PointLight {
  /** Unique light ID */
  id: string;

  /** Light type (determines config) */
  type: keyof typeof POINT_LIGHT_CONFIG;

  /** Position on farm (grid coordinates) */
  x: number;
  y: number;

  /** Is light currently active? */
  active: boolean;

  /** Phaser light object (if using Phaser lighting plugin) */
  phaserLight?: Phaser.GameObjects.Light;
}

/**
 * Lighting state
 */
export interface LightingState {
  /** Current time of day */
  currentTimeOfDay: TimeOfDay;

  /** Global ambient brightness (0-1) */
  ambientBrightness: number;

  /** Global ambient tint color */
  ambientTint: number;

  /** Active point lights */
  pointLights: PointLight[];

  /** Sky gradient */
  skyGradient: {
    top: number;
    middle: number;
    bottom: number;
  };

  /** Zombie speed modifier */
  zombieSpeedModifier: number;
}

// ============================================================================
// LIGHTING MANAGER
// ============================================================================

/**
 * LightingManager
 *
 * Manages all farm lighting effects based on time of day.
 */
export class LightingManager {
  private scene: Phaser.Scene;
  private state: LightingState;
  private transitionStartTime: number = 0;
  private transitionDuration: number = 0;
  private targetState: Partial<LightingState> | null = null;

  // Phaser objects
  private skyBackground?: Phaser.GameObjects.Graphics;
  private ambientOverlay?: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // Initialize with day settings
    this.state = {
      currentTimeOfDay: 'day',
      ambientBrightness: AMBIENT_LIGHT_CONFIG.day.brightness,
      ambientTint: AMBIENT_LIGHT_CONFIG.day.tint,
      pointLights: [],
      skyGradient: SKY_GRADIENT_CONFIG.day,
      zombieSpeedModifier: AMBIENT_LIGHT_CONFIG.day.zombieSpeedModifier,
    };
  }

  /**
   * Initialize lighting system
   */
  init(): void {
    // Create sky background (gradient rectangle)
    this.skyBackground = this.scene.add.graphics();
    this.skyBackground.setDepth(-1000); // Behind everything

    // Create ambient overlay (tint layer)
    this.ambientOverlay = this.scene.add.graphics();
    this.ambientOverlay.setDepth(1000); // Above everything except UI

    // Render initial state
    this.renderLighting();
  }

  /**
   * Update lighting (called every frame)
   */
  update(time: number, delta: number): void {
    // Update transitions
    if (this.targetState) {
      this.updateTransition(time);
    }

    // Re-render lighting
    this.renderLighting();
  }

  /**
   * Set time of day (triggers transition)
   */
  setTimeOfDay(timeOfDay: TimeOfDay): void {
    if (timeOfDay === this.state.currentTimeOfDay) return;

    const config = AMBIENT_LIGHT_CONFIG[timeOfDay];
    const skyConfig = this.getSkyGradientForTime(timeOfDay);

    // Start transition
    this.targetState = {
      currentTimeOfDay: timeOfDay,
      ambientBrightness: config.brightness,
      ambientTint: config.tint,
      skyGradient: skyConfig,
      zombieSpeedModifier: config.zombieSpeedModifier,
    };

    this.transitionStartTime = performance.now();
    this.transitionDuration = TRANSITION_DURATION;
  }

  /**
   * Get sky gradient for time of day
   */
  private getSkyGradientForTime(timeOfDay: TimeOfDay) {
    // Map TimeOfDay to sky gradient
    switch (timeOfDay) {
      case 'day':
        return SKY_GRADIENT_CONFIG.day;
      case 'night':
        return SKY_GRADIENT_CONFIG.night;
      default:
        return SKY_GRADIENT_CONFIG.day;
    }
  }

  /**
   * Update transition between lighting states
   */
  private updateTransition(currentTime: number): void {
    if (!this.targetState) return;

    const elapsed = currentTime - this.transitionStartTime;
    const progress = Math.min(elapsed / this.transitionDuration, 1);

    // Lerp brightness
    if (this.targetState.ambientBrightness !== undefined) {
      const startBrightness = this.state.ambientBrightness;
      const targetBrightness = this.targetState.ambientBrightness;
      this.state.ambientBrightness =
        startBrightness + (targetBrightness - startBrightness) * progress;
    }

    // Lerp zombie speed modifier
    if (this.targetState.zombieSpeedModifier !== undefined) {
      const startModifier = this.state.zombieSpeedModifier;
      const targetModifier = this.targetState.zombieSpeedModifier;
      this.state.zombieSpeedModifier =
        startModifier + (targetModifier - startModifier) * progress;
    }

    // Complete transition
    if (progress >= 1) {
      this.state = { ...this.state, ...this.targetState };
      this.targetState = null;
    }
  }

  /**
   * Render lighting to scene
   */
  private renderLighting(): void {
    this.renderSkyGradient();
    this.renderAmbientOverlay();
    this.renderPointLights();
  }

  /**
   * Render sky gradient background
   */
  private renderSkyGradient(): void {
    if (!this.skyBackground) return;

    const { top, middle, bottom } = this.state.skyGradient;
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    this.skyBackground.clear();

    // Top half gradient (top -> middle)
    this.skyBackground.fillGradientStyle(top, top, middle, middle, 1);
    this.skyBackground.fillRect(0, 0, width, height / 2);

    // Bottom half gradient (middle -> bottom)
    this.skyBackground.fillGradientStyle(middle, middle, bottom, bottom, 1);
    this.skyBackground.fillRect(0, height / 2, width, height / 2);

    // Add stars at night
    if (this.state.currentTimeOfDay === 'night') {
      this.renderStars();
    }
  }

  /**
   * Render stars for night sky
   */
  private renderStars(): void {
    if (!this.skyBackground) return;

    // Simple star rendering (random white dots)
    const starCount = 50;
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    this.skyBackground.fillStyle(0xffffff, 0.8);

    for (let i = 0; i < starCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * (height / 2); // Only top half
      const size = 1 + Math.random();
      this.skyBackground.fillCircle(x, y, size);
    }
  }

  /**
   * Render ambient overlay (global tint)
   */
  private renderAmbientOverlay(): void {
    if (!this.ambientOverlay) return;

    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    this.ambientOverlay.clear();

    // Only darken, never lighten (alpha = 1 - brightness)
    const alpha = Math.max(0, 1 - this.state.ambientBrightness);

    if (alpha > 0) {
      this.ambientOverlay.fillStyle(this.state.ambientTint, alpha);
      this.ambientOverlay.fillRect(0, 0, width, height);
    }
  }

  /**
   * Render point lights
   */
  private renderPointLights(): void {
    // Point lights are typically handled by Phaser's lighting pipeline
    // For now, we'll manage them as state
    this.state.pointLights.forEach((light) => {
      if (!light.active) return;

      const config = POINT_LIGHT_CONFIG[light.type];

      // Only render night-only lights at night
      if (config.onlyAtNight && this.state.currentTimeOfDay !== 'night') {
        return;
      }

      // In real implementation, would use Phaser.GameObjects.Light
      // For now, lights are managed as state only
    });
  }

  /**
   * Add point light
   */
  addPointLight(
    id: string,
    type: keyof typeof POINT_LIGHT_CONFIG,
    x: number,
    y: number
  ): void {
    const light: PointLight = {
      id,
      type,
      x,
      y,
      active: true,
    };

    this.state.pointLights.push(light);
  }

  /**
   * Remove point light
   */
  removePointLight(id: string): void {
    this.state.pointLights = this.state.pointLights.filter((light) => light.id !== id);
  }

  /**
   * Get current zombie speed modifier
   */
  getZombieSpeedModifier(): number {
    return this.state.zombieSpeedModifier;
  }

  /**
   * Get current ambient brightness
   */
  getAmbientBrightness(): number {
    return this.state.ambientBrightness;
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.skyBackground?.destroy();
    this.ambientOverlay?.destroy();
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Lerp between two colors
 *
 * @param color1 - Start color (hex)
 * @param color2 - End color (hex)
 * @param progress - Interpolation progress (0-1)
 * @returns Interpolated color (hex)
 */
export function lerpColor(color1: number, color2: number, progress: number): number {
  const r1 = (color1 >> 16) & 0xff;
  const g1 = (color1 >> 8) & 0xff;
  const b1 = color1 & 0xff;

  const r2 = (color2 >> 16) & 0xff;
  const g2 = (color2 >> 8) & 0xff;
  const b2 = color2 & 0xff;

  const r = Math.round(r1 + (r2 - r1) * progress);
  const g = Math.round(g1 + (g2 - g1) * progress);
  const b = Math.round(b1 + (b2 - b1) * progress);

  return (r << 16) | (g << 8) | b;
}

/**
 * Calculate lighting intensity at a position based on point lights
 *
 * @param x - Grid X coordinate
 * @param y - Grid Y coordinate
 * @param lights - Array of point lights
 * @returns Combined intensity (0-1)
 */
export function calculateLightIntensityAt(
  x: number,
  y: number,
  lights: PointLight[]
): number {
  let totalIntensity = 0;

  lights.forEach((light) => {
    if (!light.active) return;

    const config = POINT_LIGHT_CONFIG[light.type];
    const distance = Math.sqrt((x - light.x) ** 2 + (y - light.y) ** 2);

    if (distance <= config.radius) {
      // Linear falloff
      const falloff = 1 - distance / config.radius;
      totalIntensity += config.intensity * falloff;
    }
  });

  return Math.min(totalIntensity, 1);
}

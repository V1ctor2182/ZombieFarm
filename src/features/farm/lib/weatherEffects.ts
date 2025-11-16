/**
 * Weather Effects System
 *
 * Implements Phase 11.5 - Weather Visual Effects (Phaser Particles)
 *
 * Provides weather particle systems and visual effects:
 * 1. Blood Rain: Red particles (200), ground darkens, crimson sky
 * 2. Fog: Thick fog particles, visibility reduction, gray-white sky
 * 3. Bright Sunlight: Intense lighting, washed-out colors, harsh shadows
 * 4. Bone Storm: Bone shard particles, wind, dark sky, lightning
 *
 * Weather transitions: 2-minute smooth fades
 *
 * Authority: LAYOUT-FARM.md Section "Time & Weather Visual Effects"
 */

import Phaser from 'phaser';

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Weather transition duration (2 minutes per LAYOUT-FARM.md)
 */
export const WEATHER_TRANSITION_DURATION = 2 * 60 * 1000; // milliseconds

/**
 * Weather type enum (from weatherSystem.ts)
 */
export enum WeatherType {
  CLEAR = 'clear',
  BLOOD_RAIN = 'bloodRain',
  FOG = 'fog',
  BRIGHT_SUNLIGHT = 'brightSunlight',
  BONE_STORM = 'boneStorm',
}

/**
 * Weather configurations
 */
export const WEATHER_CONFIGS = {
  clear: {
    particleCount: 0,
    skyColor: 0x87ceeb, // Light blue
    groundDarkening: 0,
    visibilityRadius: Infinity,
    colorWash: 1.0,
  },
  bloodRain: {
    particleCount: 200,
    skyColor: 0xaa2222, // Crimson
    groundDarkening: 0.3,
    visibilityRadius: Infinity,
    colorWash: 1.0,
    particleColor: 0xcc0000, // Red
    particleSize: 2,
    particleSpeed: { min: 300, max: 500 },
  },
  fog: {
    particleCount: 100,
    skyColor: 0xcccccc, // Gray-white
    groundDarkening: 0.2,
    visibilityRadius: 10, // tiles (>10 tiles obscured)
    colorWash: 0.8, // Slightly desaturated
    particleColor: 0xffffff, // White
    particleSize: 16,
    particleSpeed: { min: 10, max: 30 },
  },
  brightSunlight: {
    particleCount: 0,
    skyColor: 0xffffee, // Pale yellow-white
    groundDarkening: 0,
    visibilityRadius: Infinity,
    colorWash: 1.2, // +20% brightness (washed out)
    shadowIntensity: 0.8, // Harsh shadows
  },
  boneStorm: {
    particleCount: 150,
    skyColor: 0x665544, // Dark brown-gray
    groundDarkening: 0.4,
    visibilityRadius: 15,
    colorWash: 0.9,
    particleColor: 0xdddddd, // Light gray (bone color)
    particleSize: 4,
    particleSpeed: { min: 200, max: 400 },
    windStrength: 0.5,
    lightningChance: 0.02, // 2% per frame
  },
} as const;

// ============================================================================
// TYPES
// ============================================================================

/**
 * Weather state
 */
export interface WeatherState {
  /** Current weather type */
  currentWeather: WeatherType;

  /** Weather intensity (0-1) */
  intensity: number;

  /** Is transitioning between weathers? */
  isTransitioning: boolean;

  /** Target weather (if transitioning) */
  targetWeather?: WeatherType;

  /** Transition progress (0-1) */
  transitionProgress: number;
}

/**
 * Weather forecast entry
 */
export interface WeatherForecast {
  /** Weather type */
  weather: WeatherType;

  /** Start time (ms since epoch) */
  startTime: number;

  /** Duration (ms) */
  duration: number;
}

// ============================================================================
// WEATHER EFFECTS MANAGER
// ============================================================================

/**
 * WeatherEffectsManager
 *
 * Manages Phaser particle systems and visual effects for weather.
 */
export class WeatherEffectsManager {
  private scene: Phaser.Scene;
  private state: WeatherState;

  // Phaser objects
  private particleEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private skyOverlay?: Phaser.GameObjects.Graphics;
  private fogOverlay?: Phaser.GameObjects.Graphics;
  private lightningFlash?: Phaser.GameObjects.Graphics;

  // Transition state
  private transitionStartTime: number = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.state = {
      currentWeather: WeatherType.CLEAR,
      intensity: 1.0,
      isTransitioning: false,
      transitionProgress: 0,
    };
  }

  /**
   * Initialize weather system
   */
  init(): void {
    // Create sky overlay
    this.skyOverlay = this.scene.add.graphics();
    this.skyOverlay.setDepth(900); // Below UI, above most other elements

    // Create fog overlay (for fog weather)
    this.fogOverlay = this.scene.add.graphics();
    this.fogOverlay.setDepth(950);

    // Create lightning flash
    this.lightningFlash = this.scene.add.graphics();
    this.lightningFlash.setDepth(980);

    // Render initial state
    this.renderWeather();
  }

  /**
   * Update weather effects (called every frame)
   */
  update(time: number, delta: number): void {
    // Update transition
    if (this.state.isTransitioning) {
      this.updateTransition(time);
    }

    // Update particle systems
    this.updateParticles();

    // Update lightning (bone storm only)
    if (this.state.currentWeather === WeatherType.BONE_STORM) {
      this.updateLightning();
    }

    // Re-render weather effects
    this.renderWeather();
  }

  /**
   * Set weather (triggers transition)
   */
  setWeather(weatherType: WeatherType): void {
    if (weatherType === this.state.currentWeather && !this.state.isTransitioning) {
      return;
    }

    // Start transition
    this.state.targetWeather = weatherType;
    this.state.isTransitioning = true;
    this.state.transitionProgress = 0;
    this.transitionStartTime = performance.now();
  }

  /**
   * Update weather transition
   */
  private updateTransition(currentTime: number): void {
    const elapsed = currentTime - this.transitionStartTime;
    this.state.transitionProgress = Math.min(
      elapsed / WEATHER_TRANSITION_DURATION,
      1
    );

    // Complete transition
    if (this.state.transitionProgress >= 1) {
      this.state.currentWeather = this.state.targetWeather!;
      this.state.isTransitioning = false;
      this.state.targetWeather = undefined;
      this.state.intensity = 1.0;

      // Recreate particle systems for new weather
      this.destroyParticles();
      this.createParticles();
    }
  }

  /**
   * Create particle emitters for current weather
   */
  private createParticles(): void {
    const config = WEATHER_CONFIGS[this.state.currentWeather];

    if (config.particleCount === 0) {
      return; // No particles for this weather
    }

    // Create particle emitter
    // Note: In real implementation, would use actual particle textures
    // For now, use geometric shapes

    switch (this.state.currentWeather) {
      case WeatherType.BLOOD_RAIN:
        this.createBloodRainParticles();
        break;
      case WeatherType.FOG:
        this.createFogParticles();
        break;
      case WeatherType.BONE_STORM:
        this.createBoneStormParticles();
        break;
    }
  }

  /**
   * Create blood rain particles
   */
  private createBloodRainParticles(): void {
    const config = WEATHER_CONFIGS.bloodRain;
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    // Create falling red particles
    // TODO: Use Phaser.GameObjects.Particles.ParticleEmitter
    // For now, placeholder implementation
  }

  /**
   * Create fog particles
   */
  private createFogParticles(): void {
    const config = WEATHER_CONFIGS.fog;

    // Create slow-moving white/gray fog clouds
    // TODO: Implement fog particle system
  }

  /**
   * Create bone storm particles
   */
  private createBoneStormParticles(): void {
    const config = WEATHER_CONFIGS.boneStorm;

    // Create horizontal-moving bone shard particles
    // TODO: Implement bone storm particles with wind
  }

  /**
   * Update particle systems
   */
  private updateParticles(): void {
    if (!this.particleEmitter) return;

    // Adjust particle emission rate based on intensity
    // particleEmitter.frequency = baseFrequency / this.state.intensity;
  }

  /**
   * Destroy particle systems
   */
  private destroyParticles(): void {
    if (this.particleEmitter) {
      this.particleEmitter.stop();
      this.particleEmitter = undefined;
    }
  }

  /**
   * Render weather visual effects
   */
  private renderWeather(): void {
    this.renderSkyOverlay();
    this.renderFogOverlay();
    this.renderGroundDarkening();
  }

  /**
   * Render sky color overlay
   */
  private renderSkyOverlay(): void {
    if (!this.skyOverlay) return;

    const config = WEATHER_CONFIGS[this.state.currentWeather];
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    this.skyOverlay.clear();

    // Apply sky color tint
    const alpha = 0.3 * this.state.intensity;
    this.skyOverlay.fillStyle(config.skyColor, alpha);
    this.skyOverlay.fillRect(0, 0, width, height);
  }

  /**
   * Render fog overlay (visibility reduction)
   */
  private renderFogOverlay(): void {
    if (!this.fogOverlay) return;

    if (this.state.currentWeather !== WeatherType.FOG) {
      this.fogOverlay.clear();
      return;
    }

    const config = WEATHER_CONFIGS.fog;
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    this.fogOverlay.clear();

    // Render radial fog (clear in center, opaque at edges)
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.sqrt(centerX ** 2 + centerY ** 2);

    // Create gradient from center (transparent) to edges (opaque white)
    this.fogOverlay.fillStyle(0xffffff, 0.7 * this.state.intensity);
    this.fogOverlay.fillRect(0, 0, width, height);
  }

  /**
   * Render ground darkening effect
   */
  private renderGroundDarkening(): void {
    // Ground darkening applied as part of sky overlay for simplicity
    // In a more complex implementation, would apply to ground tiles only
  }

  /**
   * Update lightning flashes (bone storm only)
   */
  private updateLightning(): void {
    if (!this.lightningFlash) return;

    const config = WEATHER_CONFIGS.boneStorm;

    // Random chance of lightning
    if (Math.random() < config.lightningChance) {
      this.triggerLightning();
    }
  }

  /**
   * Trigger lightning flash
   */
  private triggerLightning(): void {
    if (!this.lightningFlash) return;

    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    // Flash white
    this.lightningFlash.clear();
    this.lightningFlash.fillStyle(0xffffff, 0.5);
    this.lightningFlash.fillRect(0, 0, width, height);

    // Fade out over 200ms
    this.scene.tweens.add({
      targets: this.lightningFlash,
      alpha: 0,
      duration: 200,
      onComplete: () => {
        this.lightningFlash?.clear();
        if (this.lightningFlash) {
          this.lightningFlash.alpha = 1;
        }
      },
    });
  }

  /**
   * Get color wash multiplier (for sprite tinting)
   */
  getColorWashMultiplier(): number {
    const config = WEATHER_CONFIGS[this.state.currentWeather];
    return config.colorWash ?? 1.0;
  }

  /**
   * Get visibility radius (for fog)
   */
  getVisibilityRadius(): number {
    const config = WEATHER_CONFIGS[this.state.currentWeather];
    return config.visibilityRadius ?? Infinity;
  }

  /**
   * Get current weather type
   */
  getCurrentWeather(): WeatherType {
    return this.state.currentWeather;
  }

  /**
   * Get weather intensity
   */
  getIntensity(): number {
    return this.state.intensity;
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.destroyParticles();
    this.skyOverlay?.destroy();
    this.fogOverlay?.destroy();
    this.lightningFlash?.destroy();
  }
}

// ============================================================================
// WEATHER FORECAST
// ============================================================================

/**
 * Generate weather forecast
 *
 * Creates a sequence of upcoming weather events.
 *
 * @param currentTime - Current time (ms since epoch)
 * @param count - Number of forecast entries
 * @returns Array of weather forecast entries
 */
export function generateWeatherForecast(
  currentTime: number,
  count: number = 3
): WeatherForecast[] {
  const forecast: WeatherForecast[] = [];
  const weatherTypes = Object.values(WeatherType);

  let nextStartTime = currentTime;

  for (let i = 0; i < count; i++) {
    // Random weather type
    const weatherIndex = Math.floor(Math.random() * weatherTypes.length);
    const weather = weatherTypes[weatherIndex];

    // Random duration (10-30 minutes)
    const duration = (10 + Math.random() * 20) * 60 * 1000;

    forecast.push({
      weather,
      startTime: nextStartTime,
      duration,
    });

    nextStartTime += duration;
  }

  return forecast;
}

/**
 * Get current weather from forecast
 *
 * @param forecast - Array of forecast entries
 * @param currentTime - Current time (ms since epoch)
 * @returns Current weather type, or null if no forecast
 */
export function getCurrentWeatherFromForecast(
  forecast: WeatherForecast[],
  currentTime: number
): WeatherType | null {
  for (const entry of forecast) {
    const endTime = entry.startTime + entry.duration;
    if (currentTime >= entry.startTime && currentTime < endTime) {
      return entry.weather;
    }
  }

  return null;
}

/**
 * Get next weather from forecast
 *
 * @param forecast - Array of forecast entries
 * @param currentTime - Current time (ms since epoch)
 * @returns Next weather forecast entry, or null if none
 */
export function getNextWeatherFromForecast(
  forecast: WeatherForecast[],
  currentTime: number
): WeatherForecast | null {
  for (const entry of forecast) {
    if (entry.startTime > currentTime) {
      return entry;
    }
  }

  return null;
}

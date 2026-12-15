/**
 * Mobile Optimization Utilities
 *
 * Detects mobile devices and provides optimization settings.
 *
 * Mobile challenges:
 * - Lower GPU performance
 * - Touch input latency
 * - Battery constraints
 * - Smaller screens
 *
 * Optimizations:
 * - Reduced particle counts
 * - Lower FPS targets
 * - Simplified visual effects
 * - Larger touch targets
 *
 * Usage:
 * ```typescript
 * const isMobile = MobileOptimization.isMobileDevice();
 * const config = MobileOptimization.getPhaserConfig();
 *
 * // Use in Phaser
 * const gameConfig = {
 *   fps: config.fps,
 *   // ...
 * };
 * ```
 *
 * @module lib/utils
 */

/**
 * Device type
 */
export type DeviceType = 'desktop' | 'mobile' | 'tablet';

/**
 * Performance tier
 */
export type PerformanceTier = 'high' | 'medium' | 'low';

/**
 * Mobile optimization config
 */
export interface MobileOptimizationConfig {
  /** Target FPS */
  targetFPS: number;

  /** Particle count multiplier (1.0 = full, 0.5 = half) */
  particleMultiplier: number;

  /** Enable screen shake */
  enableScreenShake: boolean;

  /** Enable glow effects */
  enableGlowEffects: boolean;

  /** Enable shadows */
  enableShadows: boolean;

  /** Texture quality (1.0 = full, 0.5 = half) */
  textureQuality: number;

  /** Touch target size multiplier */
  touchTargetMultiplier: number;

  /** Enable haptic feedback (vibration) */
  enableHapticFeedback: boolean;

  /** Debounce touch inputs (ms) */
  touchDebounceMs: number;
}

/**
 * MobileOptimization
 *
 * Static utility class for mobile detection and optimization.
 */
export class MobileOptimization {
  /**
   * Detect if device is mobile
   */
  public static isMobileDevice(): boolean {
    return /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  }

  /**
   * Detect if device is tablet
   */
  public static isTabletDevice(): boolean {
    return /iPad|Android.*Tablet|Tablet.*Android/i.test(navigator.userAgent);
  }

  /**
   * Detect if device is iOS
   */
  public static isIOS(): boolean {
    return /iPhone|iPad|iPod/i.test(navigator.userAgent);
  }

  /**
   * Detect if device is Android
   */
  public static isAndroid(): boolean {
    return /Android/i.test(navigator.userAgent);
  }

  /**
   * Get device type
   */
  public static getDeviceType(): DeviceType {
    if (this.isTabletDevice()) return 'tablet';
    if (this.isMobileDevice()) return 'mobile';
    return 'desktop';
  }

  /**
   * Detect touch support
   */
  public static hasTouchSupport(): boolean {
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      (navigator as any).msMaxTouchPoints > 0
    );
  }

  /**
   * Get screen pixel ratio
   */
  public static getPixelRatio(): number {
    return window.devicePixelRatio || 1;
  }

  /**
   * Estimate performance tier based on device
   */
  public static estimatePerformanceTier(): PerformanceTier {
    const deviceType = this.getDeviceType();

    // Desktop = high performance
    if (deviceType === 'desktop') return 'high';

    // Check hardware concurrency (CPU cores)
    const cores = navigator.hardwareConcurrency || 2;

    // Check memory (if available)
    let memoryGB = 4; // Default assumption
    if ('deviceMemory' in navigator) {
      memoryGB = (navigator as any).deviceMemory || 4;
    }

    // Tablet with good specs
    if (deviceType === 'tablet' && cores >= 4 && memoryGB >= 4) {
      return 'medium';
    }

    // Mobile with good specs
    if (deviceType === 'mobile' && cores >= 4 && memoryGB >= 3) {
      return 'medium';
    }

    // Low-end mobile/tablet
    return 'low';
  }

  /**
   * Get optimization config based on device
   */
  public static getOptimizationConfig(
    override?: Partial<MobileOptimizationConfig>
  ): MobileOptimizationConfig {
    const deviceType = this.getDeviceType();
    const performanceTier = this.estimatePerformanceTier();

    let config: MobileOptimizationConfig;

    // Default configs by performance tier
    switch (performanceTier) {
      case 'high':
        config = {
          targetFPS: 60,
          particleMultiplier: 1.0,
          enableScreenShake: true,
          enableGlowEffects: true,
          enableShadows: true,
          textureQuality: 1.0,
          touchTargetMultiplier: 1.0,
          enableHapticFeedback: this.hasTouchSupport(),
          touchDebounceMs: 0,
        };
        break;

      case 'medium':
        config = {
          targetFPS: 30,
          particleMultiplier: 0.7,
          enableScreenShake: true,
          enableGlowEffects: false,
          enableShadows: false,
          textureQuality: 0.75,
          touchTargetMultiplier: 1.2,
          enableHapticFeedback: this.hasTouchSupport(),
          touchDebounceMs: 50,
        };
        break;

      case 'low':
        config = {
          targetFPS: 30,
          particleMultiplier: 0.4,
          enableScreenShake: false,
          enableGlowEffects: false,
          enableShadows: false,
          textureQuality: 0.5,
          touchTargetMultiplier: 1.5,
          enableHapticFeedback: this.hasTouchSupport(),
          touchDebounceMs: 100,
        };
        break;
    }

    // Apply overrides
    if (override) {
      config = { ...config, ...override };
    }

    return config;
  }

  /**
   * Get Phaser game config optimized for device
   */
  public static getPhaserConfig(): Phaser.Types.Core.GameConfig {
    const config = this.getOptimizationConfig();
    const deviceType = this.getDeviceType();

    return {
      fps: {
        target: config.targetFPS,
        smoothStep: true,
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: deviceType === 'mobile' ? 375 : 800,
        height: deviceType === 'mobile' ? 667 : 600,
      },
      render: {
        pixelArt: true,
        antialias: false,
        roundPixels: true,
        transparent: false,
        clearBeforeRender: true,
        premultipliedAlpha: true,
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: false,
      },
    };
  }

  /**
   * Trigger haptic feedback (vibration)
   */
  public static hapticFeedback(pattern: number | number[] = 50): void {
    const config = this.getOptimizationConfig();

    if (!config.enableHapticFeedback) return;

    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }

  /**
   * Create debounced touch handler
   */
  public static createDebouncedTouchHandler(
    callback: () => void,
    debounceMs?: number
  ): () => void {
    const config = this.getOptimizationConfig();
    const delay = debounceMs !== undefined ? debounceMs : config.touchDebounceMs;

    if (delay === 0) {
      return callback; // No debounce
    }

    let timeout: NodeJS.Timeout | null = null;
    let lastCallTime = 0;

    return () => {
      const now = Date.now();

      // Clear existing timeout
      if (timeout) {
        clearTimeout(timeout);
      }

      // If called too soon, debounce
      if (now - lastCallTime < delay) {
        timeout = setTimeout(() => {
          lastCallTime = Date.now();
          callback();
        }, delay);
      } else {
        lastCallTime = now;
        callback();
      }
    };
  }

  /**
   * Get touch target size for UI elements
   */
  public static getTouchTargetSize(baseSize: number): number {
    const config = this.getOptimizationConfig();
    return Math.round(baseSize * config.touchTargetMultiplier);
  }

  /**
   * Get particle count for effects
   */
  public static getParticleCount(baseCount: number): number {
    const config = this.getOptimizationConfig();
    return Math.round(baseCount * config.particleMultiplier);
  }

  /**
   * Log device info
   */
  public static logDeviceInfo(): void {
    console.log('[MobileOptimization] Device Info:');
    console.log(`  - Device type: ${this.getDeviceType()}`);
    console.log(`  - Performance tier: ${this.estimatePerformanceTier()}`);
    console.log(`  - Touch support: ${this.hasTouchSupport()}`);
    console.log(`  - Pixel ratio: ${this.getPixelRatio()}`);
    console.log(`  - User agent: ${navigator.userAgent}`);

    if (navigator.hardwareConcurrency) {
      console.log(`  - CPU cores: ${navigator.hardwareConcurrency}`);
    }

    if ('deviceMemory' in navigator) {
      console.log(`  - Device memory: ${(navigator as any).deviceMemory} GB`);
    }

    const config = this.getOptimizationConfig();
    console.log('[MobileOptimization] Optimization Config:');
    console.log(`  - Target FPS: ${config.targetFPS}`);
    console.log(`  - Particle multiplier: ${config.particleMultiplier}`);
    console.log(`  - Screen shake: ${config.enableScreenShake}`);
    console.log(`  - Glow effects: ${config.enableGlowEffects}`);
    console.log(`  - Shadows: ${config.enableShadows}`);
    console.log(`  - Texture quality: ${config.textureQuality}`);
    console.log(`  - Touch target multiplier: ${config.touchTargetMultiplier}`);
    console.log(`  - Haptic feedback: ${config.enableHapticFeedback}`);
    console.log(`  - Touch debounce: ${config.touchDebounceMs}ms`);
  }
}

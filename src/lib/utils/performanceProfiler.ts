/**
 * Performance Profiler Utility
 *
 * Tracks and reports Phaser game performance metrics:
 * - Frame rate (FPS)
 * - Frame time consistency
 * - Slow frames detection
 * - Memory usage monitoring
 * - Scene object counts
 *
 * Usage:
 * ```typescript
 * const game = new Phaser.Game(config);
 * PerformanceProfiler.startProfiling(game);
 * ```
 *
 * @module lib/utils
 */

/**
 * Performance statistics snapshot
 */
export interface PerformanceStats {
  averageFPS: number;
  minFPS: number;
  maxFPS: number;
  slowFramePercent: number;
  totalFrames: number;
  memoryUsageMB: number;
  timestamp: number;
}

/**
 * Performance thresholds for warnings
 */
export const PERFORMANCE_THRESHOLDS = {
  TARGET_FPS: 30,
  SLOW_FRAME_THRESHOLD: 33, // 33ms = ~30 FPS
  VERY_SLOW_FRAME_THRESHOLD: 50, // 50ms = ~20 FPS
  MAX_SLOW_FRAME_PERCENT: 10, // 10% of frames can be slow
  MEMORY_WARNING_MB: 200, // Warn if memory exceeds 200 MB
  STATS_LOG_INTERVAL: 300, // Log stats every 300 frames (~10 seconds at 30 FPS)
} as const;

/**
 * PerformanceProfiler
 *
 * Singleton class for profiling Phaser game performance.
 */
export class PerformanceProfiler {
  private static instance: PerformanceProfiler | null = null;

  // Frame timing
  private frameCount = 0;
  private totalFrameTime = 0;
  private minFrameTime = Infinity;
  private maxFrameTime = 0;
  private slowFrames = 0;
  private verySlowFrames = 0;

  // Scene tracking
  private sceneObjectCounts = new Map<string, number>();
  private sceneFrameTimes = new Map<string, number[]>();

  // Memory tracking
  private memorySnapshots: number[] = [];
  private lastMemoryCheck = 0;

  // Game reference
  private game: Phaser.Game | null = null;
  private isActive = false;

  private constructor() {}

  /**
   * Get singleton instance
   */
  public static getInstance(): PerformanceProfiler {
    if (!PerformanceProfiler.instance) {
      PerformanceProfiler.instance = new PerformanceProfiler();
    }
    return PerformanceProfiler.instance;
  }

  /**
   * Start profiling a Phaser game
   */
  public static startProfiling(game: Phaser.Game): void {
    const profiler = PerformanceProfiler.getInstance();
    profiler.start(game);
  }

  /**
   * Stop profiling
   */
  public static stopProfiling(): void {
    const profiler = PerformanceProfiler.getInstance();
    profiler.stop();
  }

  /**
   * Get current performance stats
   */
  public static getStats(): PerformanceStats {
    const profiler = PerformanceProfiler.getInstance();
    return profiler.getCurrentStats();
  }

  /**
   * Log current stats to console
   */
  public static logStats(): void {
    const profiler = PerformanceProfiler.getInstance();
    profiler.logCurrentStats();
  }

  /**
   * Measure container count in a scene
   */
  public static measureContainerCount(scene: Phaser.Scene): number {
    return scene.children.length;
  }

  /**
   * Measure memory usage (if available)
   */
  public static measureMemoryUsage(): number {
    if (typeof performance !== 'undefined' && 'memory' in performance) {
      const memory = (performance as any).memory;
      return memory.usedJSHeapSize / 1048576; // Convert to MB
    }
    return 0;
  }

  /**
   * Start profiling
   */
  private start(game: Phaser.Game): void {
    if (this.isActive) {
      console.warn('[PerformanceProfiler] Already profiling');
      return;
    }

    this.game = game;
    this.isActive = true;

    // Reset stats
    this.reset();

    // Hook into game loop
    game.events.on('step', this.onFrameStep, this);
    game.events.on('postrender', this.onPostRender, this);

    console.log('[PerformanceProfiler] Started profiling');
  }

  /**
   * Stop profiling
   */
  private stop(): void {
    if (!this.isActive || !this.game) return;

    this.game.events.off('step', this.onFrameStep, this);
    this.game.events.off('postrender', this.onPostRender, this);

    this.logCurrentStats();
    this.isActive = false;

    console.log('[PerformanceProfiler] Stopped profiling');
  }

  /**
   * Reset all stats
   */
  private reset(): void {
    this.frameCount = 0;
    this.totalFrameTime = 0;
    this.minFrameTime = Infinity;
    this.maxFrameTime = 0;
    this.slowFrames = 0;
    this.verySlowFrames = 0;
    this.sceneObjectCounts.clear();
    this.sceneFrameTimes.clear();
    this.memorySnapshots = [];
    this.lastMemoryCheck = 0;
  }

  /**
   * Handle frame step
   */
  private onFrameStep(time: number, delta: number): void {
    this.frameCount++;
    this.totalFrameTime += delta;

    // Track min/max frame times
    this.minFrameTime = Math.min(this.minFrameTime, delta);
    this.maxFrameTime = Math.max(this.maxFrameTime, delta);

    // Track slow frames
    if (delta > PERFORMANCE_THRESHOLDS.SLOW_FRAME_THRESHOLD) {
      this.slowFrames++;
    }

    if (delta > PERFORMANCE_THRESHOLDS.VERY_SLOW_FRAME_THRESHOLD) {
      this.verySlowFrames++;
    }

    // Track per-scene frame times
    if (this.game) {
      const activeScenes = this.game.scene.getScenes(true);
      activeScenes.forEach((scene) => {
        const sceneKey = scene.scene.key;
        if (!this.sceneFrameTimes.has(sceneKey)) {
          this.sceneFrameTimes.set(sceneKey, []);
        }
        this.sceneFrameTimes.get(sceneKey)!.push(delta);

        // Keep only last 100 frames per scene
        const frameTimes = this.sceneFrameTimes.get(sceneKey)!;
        if (frameTimes.length > 100) {
          frameTimes.shift();
        }
      });
    }

    // Log stats periodically
    if (this.frameCount % PERFORMANCE_THRESHOLDS.STATS_LOG_INTERVAL === 0) {
      this.logCurrentStats();
    }
  }

  /**
   * Handle post-render
   */
  private onPostRender(): void {
    if (!this.game) return;

    // Count objects in active scenes
    const activeScenes = this.game.scene.getScenes(true);
    activeScenes.forEach((scene) => {
      const objectCount = scene.children.length;
      this.sceneObjectCounts.set(scene.scene.key, objectCount);
    });

    // Check memory periodically (every 60 frames)
    if (this.frameCount % 60 === 0) {
      const memoryMB = PerformanceProfiler.measureMemoryUsage();
      if (memoryMB > 0) {
        this.memorySnapshots.push(memoryMB);

        // Keep only last 10 snapshots
        if (this.memorySnapshots.length > 10) {
          this.memorySnapshots.shift();
        }

        // Warn if memory is high
        if (memoryMB > PERFORMANCE_THRESHOLDS.MEMORY_WARNING_MB) {
          console.warn(
            `[PerformanceProfiler] High memory usage: ${memoryMB.toFixed(1)} MB`
          );
        }
      }
    }
  }

  /**
   * Get current performance statistics
   */
  private getCurrentStats(): PerformanceStats {
    const avgFrameTime = this.totalFrameTime / Math.max(1, this.frameCount);
    const avgFPS = 1000 / Math.max(1, avgFrameTime);

    const minFPS = 1000 / Math.max(1, this.maxFrameTime);
    const maxFPS = 1000 / Math.max(1, this.minFrameTime);

    const slowFramePercent = (this.slowFrames / Math.max(1, this.frameCount)) * 100;

    const memoryUsageMB =
      this.memorySnapshots.length > 0
        ? this.memorySnapshots[this.memorySnapshots.length - 1]
        : 0;

    return {
      averageFPS: Math.round(avgFPS * 10) / 10,
      minFPS: Math.round(minFPS * 10) / 10,
      maxFPS: Math.round(maxFPS * 10) / 10,
      slowFramePercent: Math.round(slowFramePercent * 10) / 10,
      totalFrames: this.frameCount,
      memoryUsageMB: Math.round(memoryUsageMB * 10) / 10,
      timestamp: Date.now(),
    };
  }

  /**
   * Log current stats to console
   */
  private logCurrentStats(): void {
    const stats = this.getCurrentStats();

    console.log(
      `[PerformanceProfiler] ` +
        `FPS: ${stats.averageFPS.toFixed(1)} (min: ${stats.minFPS.toFixed(1)}, max: ${stats.maxFPS.toFixed(1)}) | ` +
        `Slow Frames: ${stats.slowFramePercent.toFixed(1)}% | ` +
        `Memory: ${stats.memoryUsageMB.toFixed(1)} MB | ` +
        `Total Frames: ${stats.totalFrames}`
    );

    // Log per-scene stats
    if (this.sceneObjectCounts.size > 0) {
      console.log('[PerformanceProfiler] Scene Object Counts:');
      this.sceneObjectCounts.forEach((count, sceneKey) => {
        const frameTimes = this.sceneFrameTimes.get(sceneKey) || [];
        const avgSceneFrameTime =
          frameTimes.reduce((sum, t) => sum + t, 0) / Math.max(1, frameTimes.length);
        const sceneFPS = 1000 / Math.max(1, avgSceneFrameTime);

        console.log(`  - ${sceneKey}: ${count} objects, ${sceneFPS.toFixed(1)} FPS`);
      });
    }

    // Performance warnings
    if (stats.slowFramePercent > PERFORMANCE_THRESHOLDS.MAX_SLOW_FRAME_PERCENT) {
      console.warn(
        `[PerformanceProfiler] WARNING: ${stats.slowFramePercent.toFixed(1)}% of frames are slow (>${PERFORMANCE_THRESHOLDS.SLOW_FRAME_THRESHOLD}ms)`
      );
    }

    if (stats.averageFPS < PERFORMANCE_THRESHOLDS.TARGET_FPS) {
      console.warn(
        `[PerformanceProfiler] WARNING: Average FPS ${stats.averageFPS.toFixed(1)} below target ${PERFORMANCE_THRESHOLDS.TARGET_FPS}`
      );
    }

    if (this.verySlowFrames > 0) {
      const verySlowPercent = (this.verySlowFrames / Math.max(1, this.frameCount)) * 100;
      console.warn(
        `[PerformanceProfiler] WARNING: ${verySlowPercent.toFixed(1)}% of frames are very slow (>${PERFORMANCE_THRESHOLDS.VERY_SLOW_FRAME_THRESHOLD}ms)`
      );
    }
  }
}

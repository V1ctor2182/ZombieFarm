/**
 * Memory Leak Checker
 *
 * Detects and reports potential memory leaks in Phaser scenes.
 *
 * Common Phaser memory leak sources:
 * - Not destroying tweens
 * - Not removing event listeners
 * - Not destroying particle emitters
 * - Not clearing timers
 * - Not destroying sprites/containers
 * - Object pools growing unbounded
 *
 * Usage:
 * ```typescript
 * // In scene:
 * create() {
 *   MemoryLeakChecker.monitorScene(this);
 * }
 *
 * // Periodic checks:
 * MemoryLeakChecker.checkForLeaks();
 *
 * // Get report:
 * const report = MemoryLeakChecker.getReport();
 * ```
 *
 * @module lib/utils
 */

/**
 * Memory snapshot
 */
export interface MemorySnapshot {
  timestamp: number;
  heapSizeMB: number;
  heapLimitMB: number;
  usedPercentage: number;
}

/**
 * Scene memory info
 */
export interface SceneMemoryInfo {
  sceneKey: string;
  objectCount: number;
  tweenCount: number;
  timerCount: number;
  listenerCount: number;
  textureCount: number;
  lastCheck: number;
}

/**
 * Memory leak report
 */
export interface MemoryLeakReport {
  heapGrowthMB: number;
  heapGrowthPercent: number;
  isPotentialLeak: boolean;
  warnings: string[];
  scenes: SceneMemoryInfo[];
  snapshots: MemorySnapshot[];
}

/**
 * Memory thresholds
 */
export const MEMORY_THRESHOLDS = {
  /** Warn if heap grows by this amount (MB) */
  HEAP_GROWTH_WARNING_MB: 10,

  /** Warn if heap grows by this percentage */
  HEAP_GROWTH_WARNING_PERCENT: 20,

  /** Warn if scene object count exceeds this */
  SCENE_OBJECT_WARNING: 500,

  /** Warn if active tweens exceed this */
  TWEEN_WARNING: 50,

  /** Warn if active timers exceed this */
  TIMER_WARNING: 20,

  /** Check interval (ms) */
  CHECK_INTERVAL: 5000,
} as const;

/**
 * MemoryLeakChecker
 *
 * Singleton class for detecting memory leaks.
 */
export class MemoryLeakChecker {
  private static instance: MemoryLeakChecker | null = null;

  private snapshots: MemorySnapshot[] = [];
  private sceneInfo: Map<string, SceneMemoryInfo> = new Map();
  private isMonitoring = false;
  private monitorInterval: NodeJS.Timeout | null = null;

  private constructor() {}

  /**
   * Get singleton instance
   */
  public static getInstance(): MemoryLeakChecker {
    if (!MemoryLeakChecker.instance) {
      MemoryLeakChecker.instance = new MemoryLeakChecker();
    }
    return MemoryLeakChecker.instance;
  }

  /**
   * Check if memory API is available
   */
  private static hasMemoryAPI(): boolean {
    return typeof performance !== 'undefined' && 'memory' in performance;
  }

  /**
   * Get current heap size in MB
   */
  private static getCurrentHeapSize(): number {
    if (!MemoryLeakChecker.hasMemoryAPI()) return 0;

    const memory = (performance as any).memory;
    return memory.usedJSHeapSize / 1048576; // Convert to MB
  }

  /**
   * Get heap limit in MB
   */
  private static getHeapLimit(): number {
    if (!MemoryLeakChecker.hasMemoryAPI()) return 0;

    const memory = (performance as any).memory;
    return memory.jsHeapSizeLimit / 1048576; // Convert to MB
  }

  /**
   * Take memory snapshot
   */
  private takeSnapshot(): MemorySnapshot {
    const heapSizeMB = MemoryLeakChecker.getCurrentHeapSize();
    const heapLimitMB = MemoryLeakChecker.getHeapLimit();
    const usedPercentage = heapLimitMB > 0 ? (heapSizeMB / heapLimitMB) * 100 : 0;

    return {
      timestamp: Date.now(),
      heapSizeMB: Math.round(heapSizeMB * 10) / 10,
      heapLimitMB: Math.round(heapLimitMB * 10) / 10,
      usedPercentage: Math.round(usedPercentage * 10) / 10,
    };
  }

  /**
   * Check for memory leaks
   */
  public static checkForLeaks(): void {
    const checker = MemoryLeakChecker.getInstance();
    checker.performCheck();
  }

  /**
   * Perform leak check
   */
  private performCheck(): void {
    if (!MemoryLeakChecker.hasMemoryAPI()) {
      console.warn('[MemoryLeakChecker] Memory API not available (Chrome only)');
      return;
    }

    // Take snapshot
    const snapshot = this.takeSnapshot();
    this.snapshots.push(snapshot);

    // Keep only last 20 snapshots
    if (this.snapshots.length > 20) {
      this.snapshots.shift();
    }

    // Check for growth
    if (this.snapshots.length >= 2) {
      const previousSnapshot = this.snapshots[this.snapshots.length - 2];
      const growthMB = snapshot.heapSizeMB - previousSnapshot.heapSizeMB;
      const growthPercent =
        previousSnapshot.heapSizeMB > 0
          ? (growthMB / previousSnapshot.heapSizeMB) * 100
          : 0;

      if (growthMB > MEMORY_THRESHOLDS.HEAP_GROWTH_WARNING_MB) {
        console.warn(
          `[MemoryLeakChecker] Heap grew by ${growthMB.toFixed(2)} MB ` +
            `(${growthPercent.toFixed(1)}%)`
        );
      }

      if (growthPercent > MEMORY_THRESHOLDS.HEAP_GROWTH_WARNING_PERCENT) {
        console.warn(
          `[MemoryLeakChecker] Heap grew by ${growthPercent.toFixed(1)}% ` +
            `(${growthMB.toFixed(2)} MB)`
        );
      }
    }
  }

  /**
   * Monitor a Phaser scene for leaks
   */
  public static monitorScene(scene: Phaser.Scene): void {
    const checker = MemoryLeakChecker.getInstance();
    checker.addSceneMonitoring(scene);
  }

  /**
   * Add scene monitoring
   */
  private addSceneMonitoring(scene: Phaser.Scene): void {
    const sceneKey = scene.scene.key;

    // Hook into scene shutdown
    const originalShutdown = scene.shutdown.bind(scene);

    scene.shutdown = () => {
      this.checkSceneBeforeShutdown(scene);
      originalShutdown();

      // Check memory after shutdown
      setTimeout(() => {
        this.performCheck();
      }, 1000);
    };

    console.log(`[MemoryLeakChecker] Monitoring scene: ${sceneKey}`);
  }

  /**
   * Check scene before shutdown
   */
  private checkSceneBeforeShutdown(scene: Phaser.Scene): void {
    const sceneKey = scene.scene.key;
    const objectCount = scene.children.length;
    const tweenCount = scene.tweens.getTweens().length;
    const timerCount = scene.time.getAllEvents().length;

    // Count event listeners
    let listenerCount = 0;
    if (scene.events) {
      // @ts-ignore - accessing private property
      const listeners = scene.events._events;
      if (listeners) {
        listenerCount = Object.keys(listeners).length;
      }
    }

    // Count textures
    const textureCount = scene.textures.list ? Object.keys(scene.textures.list).length : 0;

    const info: SceneMemoryInfo = {
      sceneKey,
      objectCount,
      tweenCount,
      timerCount,
      listenerCount,
      textureCount,
      lastCheck: Date.now(),
    };

    this.sceneInfo.set(sceneKey, info);

    console.log(`[MemoryLeakChecker] Scene shutdown: ${sceneKey}`);
    console.log(`  - Objects: ${objectCount}`);
    console.log(`  - Active tweens: ${tweenCount}`);
    console.log(`  - Active timers: ${timerCount}`);
    console.log(`  - Event listeners: ${listenerCount}`);
    console.log(`  - Textures: ${textureCount}`);

    // Warnings
    const warnings: string[] = [];

    if (objectCount > MEMORY_THRESHOLDS.SCENE_OBJECT_WARNING) {
      warnings.push(`High object count: ${objectCount}`);
    }

    if (tweenCount > MEMORY_THRESHOLDS.TWEEN_WARNING) {
      warnings.push(`Active tweens not cleaned: ${tweenCount}`);
    }

    if (timerCount > MEMORY_THRESHOLDS.TIMER_WARNING) {
      warnings.push(`Active timers not cleaned: ${timerCount}`);
    }

    if (warnings.length > 0) {
      console.warn(`[MemoryLeakChecker] Potential leaks in ${sceneKey}:`);
      warnings.forEach((warning) => console.warn(`  - ${warning}`));
    }
  }

  /**
   * Start automatic monitoring
   */
  public static startMonitoring(interval: number = MEMORY_THRESHOLDS.CHECK_INTERVAL): void {
    const checker = MemoryLeakChecker.getInstance();
    checker.startAutoMonitoring(interval);
  }

  /**
   * Stop automatic monitoring
   */
  public static stopMonitoring(): void {
    const checker = MemoryLeakChecker.getInstance();
    checker.stopAutoMonitoring();
  }

  /**
   * Start auto-monitoring
   */
  private startAutoMonitoring(interval: number): void {
    if (this.isMonitoring) {
      console.warn('[MemoryLeakChecker] Already monitoring');
      return;
    }

    this.isMonitoring = true;

    this.monitorInterval = setInterval(() => {
      this.performCheck();
    }, interval);

    console.log(`[MemoryLeakChecker] Started auto-monitoring (interval: ${interval}ms)`);
  }

  /**
   * Stop auto-monitoring
   */
  private stopAutoMonitoring(): void {
    if (!this.isMonitoring) return;

    if (this.monitorInterval) {
      clearInterval(this.monitorInterval);
      this.monitorInterval = null;
    }

    this.isMonitoring = false;

    console.log('[MemoryLeakChecker] Stopped auto-monitoring');
  }

  /**
   * Get memory leak report
   */
  public static getReport(): MemoryLeakReport {
    const checker = MemoryLeakChecker.getInstance();
    return checker.generateReport();
  }

  /**
   * Generate leak report
   */
  private generateReport(): MemoryLeakReport {
    const warnings: string[] = [];
    let heapGrowthMB = 0;
    let heapGrowthPercent = 0;
    let isPotentialLeak = false;

    // Calculate heap growth
    if (this.snapshots.length >= 2) {
      const firstSnapshot = this.snapshots[0];
      const lastSnapshot = this.snapshots[this.snapshots.length - 1];

      heapGrowthMB = lastSnapshot.heapSizeMB - firstSnapshot.heapSizeMB;
      heapGrowthPercent =
        firstSnapshot.heapSizeMB > 0
          ? (heapGrowthMB / firstSnapshot.heapSizeMB) * 100
          : 0;

      if (heapGrowthMB > MEMORY_THRESHOLDS.HEAP_GROWTH_WARNING_MB) {
        isPotentialLeak = true;
        warnings.push(
          `Heap grew by ${heapGrowthMB.toFixed(2)} MB (${heapGrowthPercent.toFixed(1)}%)`
        );
      }
    }

    // Check scene warnings
    this.sceneInfo.forEach((info) => {
      if (info.objectCount > MEMORY_THRESHOLDS.SCENE_OBJECT_WARNING) {
        warnings.push(`${info.sceneKey}: High object count (${info.objectCount})`);
      }

      if (info.tweenCount > MEMORY_THRESHOLDS.TWEEN_WARNING) {
        isPotentialLeak = true;
        warnings.push(`${info.sceneKey}: Active tweens not cleaned (${info.tweenCount})`);
      }

      if (info.timerCount > MEMORY_THRESHOLDS.TIMER_WARNING) {
        isPotentialLeak = true;
        warnings.push(`${info.sceneKey}: Active timers not cleaned (${info.timerCount})`);
      }
    });

    return {
      heapGrowthMB: Math.round(heapGrowthMB * 10) / 10,
      heapGrowthPercent: Math.round(heapGrowthPercent * 10) / 10,
      isPotentialLeak,
      warnings,
      scenes: Array.from(this.sceneInfo.values()),
      snapshots: [...this.snapshots],
    };
  }

  /**
   * Log report to console
   */
  public static logReport(): void {
    const report = MemoryLeakChecker.getReport();

    console.log('[MemoryLeakChecker] Memory Leak Report');
    console.log(`  - Heap growth: ${report.heapGrowthMB.toFixed(2)} MB (${report.heapGrowthPercent.toFixed(1)}%)`);
    console.log(`  - Potential leak: ${report.isPotentialLeak ? 'YES' : 'NO'}`);

    if (report.warnings.length > 0) {
      console.log('  - Warnings:');
      report.warnings.forEach((warning) => console.log(`    - ${warning}`));
    }

    if (report.scenes.length > 0) {
      console.log('  - Scene info:');
      report.scenes.forEach((info) => {
        console.log(`    - ${info.sceneKey}:`);
        console.log(`      Objects: ${info.objectCount}, Tweens: ${info.tweenCount}, Timers: ${info.timerCount}`);
      });
    }

    if (report.snapshots.length > 0) {
      console.log(`  - Memory snapshots (${report.snapshots.length}):`);
      report.snapshots.forEach((snapshot, i) => {
        console.log(
          `    ${i}: ${snapshot.heapSizeMB.toFixed(1)} MB (${snapshot.usedPercentage.toFixed(1)}%)`
        );
      });
    }
  }

  /**
   * Clear all data
   */
  public static clear(): void {
    const checker = MemoryLeakChecker.getInstance();
    checker.snapshots = [];
    checker.sceneInfo.clear();
  }
}

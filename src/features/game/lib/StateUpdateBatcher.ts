/**
 * State Update Batcher
 *
 * Batches multiple state updates into a single dispatch to reduce event overhead.
 * Instead of dispatching every state change immediately (expensive), queues them
 * and dispatches in batches at regular intervals.
 *
 * Benefits:
 * - Reduces number of XState transitions
 * - Improves performance by batching UI updates
 * - Prevents flooding event bus with rapid updates
 *
 * Use cases:
 * - Zombie stat updates (batch all zombies, update once per second)
 * - Resource node regeneration
 * - Plot growth progress updates
 * - Batch combat damage events
 *
 * Usage:
 * ```typescript
 * const batcher = new StateUpdateBatcher(gameService, 100); // 100ms batch interval
 *
 * // Queue updates
 * batcher.queueUpdate({ type: 'zombie.stat.update', zombieId: '1', stat: 'hp', value: 90 });
 * batcher.queueUpdate({ type: 'zombie.stat.update', zombieId: '2', stat: 'hp', value: 85 });
 *
 * // Automatically flushed after 100ms, or manually:
 * batcher.flush();
 * ```
 *
 * @module features/game/lib
 */

/**
 * Update event (generic)
 */
export interface StateUpdate {
  type: string;
  payload?: any;
  [key: string]: any;
}

/**
 * Batching strategy
 */
export type BatchingStrategy = 'time' | 'count' | 'hybrid';

/**
 * Batching configuration
 */
export interface BatcherConfig {
  /** Batch interval in milliseconds (time-based) */
  batchInterval: number;

  /** Maximum updates before auto-flush (count-based) */
  maxBatchSize?: number;

  /** Batching strategy */
  strategy?: BatchingStrategy;

  /** Enable debug logging */
  debug?: boolean;
}

/**
 * StateUpdateBatcher
 *
 * Batches state updates to reduce event overhead.
 */
export class StateUpdateBatcher {
  private pendingUpdates: StateUpdate[] = [];
  private timer: NodeJS.Timeout | null = null;
  private gameService: any;
  private config: Required<BatcherConfig>;
  private isDestroyed = false;

  // Statistics
  private totalUpdatesQueued = 0;
  private totalBatchesFlushed = 0;
  private lastFlushTime = 0;

  constructor(gameService: any, config: number | BatcherConfig = 100) {
    this.gameService = gameService;

    // Normalize config
    if (typeof config === 'number') {
      this.config = {
        batchInterval: config,
        maxBatchSize: 100,
        strategy: 'hybrid',
        debug: false,
      };
    } else {
      this.config = {
        batchInterval: config.batchInterval || 100,
        maxBatchSize: config.maxBatchSize || 100,
        strategy: config.strategy || 'hybrid',
        debug: config.debug || false,
      };
    }

    if (this.config.debug) {
      console.log('[StateUpdateBatcher] Created with config:', this.config);
    }
  }

  /**
   * Queue an update
   */
  public queueUpdate(event: StateUpdate): void {
    if (this.isDestroyed) {
      console.warn('[StateUpdateBatcher] Cannot queue update - batcher is destroyed');
      return;
    }

    this.pendingUpdates.push(event);
    this.totalUpdatesQueued++;

    if (this.config.debug) {
      console.log(`[StateUpdateBatcher] Queued update: ${event.type} (total: ${this.pendingUpdates.length})`);
    }

    // Auto-flush based on strategy
    switch (this.config.strategy) {
      case 'time':
        this.scheduleFlush();
        break;

      case 'count':
        if (this.pendingUpdates.length >= this.config.maxBatchSize) {
          this.flush();
        }
        break;

      case 'hybrid':
        this.scheduleFlush();
        if (this.pendingUpdates.length >= this.config.maxBatchSize) {
          this.flush();
        }
        break;
    }
  }

  /**
   * Schedule flush after batch interval
   */
  private scheduleFlush(): void {
    if (this.timer) return; // Already scheduled

    this.timer = setTimeout(() => {
      this.flush();
    }, this.config.batchInterval);
  }

  /**
   * Flush all pending updates immediately
   */
  public flush(): void {
    if (this.isDestroyed) return;
    if (this.pendingUpdates.length === 0) {
      // Clear timer even if no updates
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
      return;
    }

    const updateCount = this.pendingUpdates.length;

    if (this.config.debug) {
      console.log(`[StateUpdateBatcher] Flushing ${updateCount} updates`);
    }

    // Dispatch batched event
    this.gameService.send({
      type: 'state.batchUpdate',
      payload: {
        updates: [...this.pendingUpdates], // Clone array
        count: updateCount,
        timestamp: Date.now(),
      },
    });

    // Clear pending updates
    this.pendingUpdates = [];

    // Clear timer
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    // Update stats
    this.totalBatchesFlushed++;
    this.lastFlushTime = Date.now();
  }

  /**
   * Get pending update count
   */
  public getPendingCount(): number {
    return this.pendingUpdates.length;
  }

  /**
   * Get statistics
   */
  public getStats(): {
    totalUpdatesQueued: number;
    totalBatchesFlushed: number;
    averageBatchSize: number;
    pendingUpdates: number;
    timeSinceLastFlush: number;
  } {
    const averageBatchSize =
      this.totalBatchesFlushed > 0
        ? Math.round((this.totalUpdatesQueued / this.totalBatchesFlushed) * 10) / 10
        : 0;

    const timeSinceLastFlush = this.lastFlushTime > 0 ? Date.now() - this.lastFlushTime : 0;

    return {
      totalUpdatesQueued: this.totalUpdatesQueued,
      totalBatchesFlushed: this.totalBatchesFlushed,
      averageBatchSize,
      pendingUpdates: this.pendingUpdates.length,
      timeSinceLastFlush,
    };
  }

  /**
   * Log statistics
   */
  public logStats(): void {
    const stats = this.getStats();
    console.log('[StateUpdateBatcher] Statistics:');
    console.log(`  - Total updates queued: ${stats.totalUpdatesQueued}`);
    console.log(`  - Total batches flushed: ${stats.totalBatchesFlushed}`);
    console.log(`  - Average batch size: ${stats.averageBatchSize}`);
    console.log(`  - Pending updates: ${stats.pendingUpdates}`);
    console.log(`  - Time since last flush: ${stats.timeSinceLastFlush}ms`);
  }

  /**
   * Destroy batcher and flush remaining updates
   */
  public destroy(): void {
    if (this.isDestroyed) return;

    if (this.config.debug) {
      console.log('[StateUpdateBatcher] Destroying - flushing remaining updates');
    }

    // Flush any remaining updates
    this.flush();

    // Mark as destroyed
    this.isDestroyed = true;

    // Clear timer
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}

/**
 * Specialized batcher for specific update types
 */
export class TypedBatcher<T extends StateUpdate> extends StateUpdateBatcher {
  constructor(gameService: any, config: number | BatcherConfig = 100) {
    super(gameService, config);
  }

  /**
   * Queue typed update
   */
  public queue(event: T): void {
    this.queueUpdate(event);
  }
}

/**
 * Multi-type batcher with separate queues per type
 */
export class MultiTypeBatcher {
  private batchers: Map<string, StateUpdateBatcher> = new Map();
  private gameService: any;
  private defaultConfig: BatcherConfig;

  constructor(gameService: any, defaultConfig: number | BatcherConfig = 100) {
    this.gameService = gameService;

    this.defaultConfig =
      typeof defaultConfig === 'number'
        ? {
            batchInterval: defaultConfig,
            maxBatchSize: 100,
            strategy: 'hybrid',
            debug: false,
          }
        : {
            batchInterval: defaultConfig.batchInterval || 100,
            maxBatchSize: defaultConfig.maxBatchSize || 100,
            strategy: defaultConfig.strategy || 'hybrid',
            debug: defaultConfig.debug || false,
          };
  }

  /**
   * Get or create batcher for type
   */
  private getBatcher(updateType: string): StateUpdateBatcher {
    if (!this.batchers.has(updateType)) {
      this.batchers.set(updateType, new StateUpdateBatcher(this.gameService, this.defaultConfig));
    }
    return this.batchers.get(updateType)!;
  }

  /**
   * Queue update to type-specific batcher
   */
  public queueUpdate(event: StateUpdate): void {
    const batcher = this.getBatcher(event.type);
    batcher.queueUpdate(event);
  }

  /**
   * Flush specific type
   */
  public flushType(updateType: string): void {
    const batcher = this.batchers.get(updateType);
    if (batcher) {
      batcher.flush();
    }
  }

  /**
   * Flush all types
   */
  public flushAll(): void {
    this.batchers.forEach((batcher) => batcher.flush());
  }

  /**
   * Get stats for all types
   */
  public getAllStats(): Record<string, any> {
    const stats: Record<string, any> = {};

    this.batchers.forEach((batcher, type) => {
      stats[type] = batcher.getStats();
    });

    return stats;
  }

  /**
   * Destroy all batchers
   */
  public destroy(): void {
    this.batchers.forEach((batcher) => batcher.destroy());
    this.batchers.clear();
  }
}

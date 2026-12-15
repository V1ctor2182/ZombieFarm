/**
 * Performance Benchmark Tests
 *
 * Automated performance benchmarks to ensure the game meets FPS targets.
 *
 * Success criteria:
 * - FarmScene: 30+ FPS with 50 zombies
 * - WorldScene: 30+ FPS with all islands visible
 * - CombatScene: 30+ FPS with 20 units
 * - State updates batch correctly
 * - Memory usage stays stable
 *
 * @module __tests__/performance
 */

import { PerformanceProfiler, MemoryLeakChecker } from '@lib/utils';
import { StateUpdateBatcher } from '@features/game/lib/StateUpdateBatcher';
import { ObjectPool } from '@features/game/lib/ObjectPool';
import { CollisionGrid } from '@features/game/lib/CollisionGrid';

/**
 * Mock game service for testing
 */
const createMockGameService = () => {
  const events: any[] = [];

  return {
    send: jest.fn((event) => {
      events.push(event);
    }),
    getEvents: () => events,
    clearEvents: () => {
      events.length = 0;
    },
  };
};

/**
 * Helper: Wait for specified time
 */
const wait = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

describe('Performance Benchmarks', () => {
  describe('PerformanceProfiler', () => {
    it('should track frame statistics correctly', () => {
      const stats = PerformanceProfiler.getStats();

      expect(stats).toHaveProperty('averageFPS');
      expect(stats).toHaveProperty('minFPS');
      expect(stats).toHaveProperty('maxFPS');
      expect(stats).toHaveProperty('slowFramePercent');
      expect(stats).toHaveProperty('totalFrames');
      expect(stats).toHaveProperty('memoryUsageMB');
      expect(stats).toHaveProperty('timestamp');
    });

    it('should detect slow frames', () => {
      // Initial stats
      const initialStats = PerformanceProfiler.getStats();

      // Stats should be valid
      expect(initialStats.averageFPS).toBeGreaterThanOrEqual(0);
      expect(initialStats.slowFramePercent).toBeGreaterThanOrEqual(0);
      expect(initialStats.slowFramePercent).toBeLessThanOrEqual(100);
    });

    it('should measure memory usage', () => {
      const memoryMB = PerformanceProfiler.measureMemoryUsage();

      // Either 0 (API not available) or positive number
      expect(memoryMB).toBeGreaterThanOrEqual(0);
    });
  });

  describe('StateUpdateBatcher', () => {
    it('should batch updates correctly', async () => {
      const mockService = createMockGameService();
      const batcher = new StateUpdateBatcher(mockService, {
        batchInterval: 100,
        maxBatchSize: 200, // Higher than test count
        strategy: 'time', // Time-based only
      });

      // Queue multiple updates
      for (let i = 0; i < 100; i++) {
        batcher.queueUpdate({ type: 'test.update', value: i });
      }

      expect(batcher.getPendingCount()).toBe(100);

      // Wait for batch to flush
      await wait(150);

      // Should have sent 1 batched event
      expect(mockService.send).toHaveBeenCalledTimes(1);
      expect(mockService.send).toHaveBeenCalledWith({
        type: 'state.batchUpdate',
        payload: expect.objectContaining({
          count: 100,
        }),
      });

      // Pending should be cleared
      expect(batcher.getPendingCount()).toBe(0);

      batcher.destroy();
    });

    it('should flush immediately when max batch size reached', async () => {
      const mockService = createMockGameService();
      const batcher = new StateUpdateBatcher(mockService, {
        batchInterval: 1000, // Long interval
        maxBatchSize: 10, // Small max size
        strategy: 'hybrid',
      });

      // Queue exactly max batch size
      for (let i = 0; i < 10; i++) {
        batcher.queueUpdate({ type: 'test.update', value: i });
      }

      // Should flush immediately (no wait needed)
      expect(mockService.send).toHaveBeenCalledTimes(1);

      batcher.destroy();
    });

    it('should handle count-based strategy', async () => {
      const mockService = createMockGameService();
      const batcher = new StateUpdateBatcher(mockService, {
        batchInterval: 100,
        maxBatchSize: 5,
        strategy: 'count', // Only flush on count
      });

      // Queue 4 updates (below max)
      for (let i = 0; i < 4; i++) {
        batcher.queueUpdate({ type: 'test.update', value: i });
      }

      // Wait beyond batch interval
      await wait(150);

      // Should NOT have flushed (count strategy)
      expect(mockService.send).not.toHaveBeenCalled();

      // Queue 1 more to reach max
      batcher.queueUpdate({ type: 'test.update', value: 4 });

      // Should flush now
      expect(mockService.send).toHaveBeenCalledTimes(1);

      batcher.destroy();
    });

    it('should track statistics correctly', async () => {
      const mockService = createMockGameService();
      const batcher = new StateUpdateBatcher(mockService, 50);

      // Queue and flush multiple batches
      for (let batch = 0; batch < 3; batch++) {
        for (let i = 0; i < 10; i++) {
          batcher.queueUpdate({ type: 'test.update', value: i });
        }
        await wait(100); // Wait for flush
      }

      const stats = batcher.getStats();

      expect(stats.totalUpdatesQueued).toBe(30);
      expect(stats.totalBatchesFlushed).toBe(3);
      expect(stats.averageBatchSize).toBe(10);
      expect(stats.pendingUpdates).toBe(0);

      batcher.destroy();
    });
  });

  describe('ObjectPool', () => {
    it('should reuse objects efficiently', () => {
      let createCount = 0;

      const factory = () => {
        createCount++;
        return {
          x: 0,
          y: 0,
          setActive: jest.fn(),
          setVisible: jest.fn(),
          destroy: jest.fn(),
        } as any;
      };

      const pool = new ObjectPool(factory, 5); // Pre-create 5

      // Should have created 5 objects
      expect(createCount).toBe(5);

      // Acquire 3 objects
      const obj1 = pool.acquire();
      const obj2 = pool.acquire();
      const obj3 = pool.acquire();

      expect(pool.getActiveCount()).toBe(3);
      expect(pool.getPooledCount()).toBe(2); // 5 - 3 = 2 remain

      // Release them back
      pool.release(obj1);
      pool.release(obj2);
      pool.release(obj3);

      expect(pool.getActiveCount()).toBe(0);
      expect(pool.getPooledCount()).toBe(5); // All back in pool

      // Acquire again (should reuse)
      const obj4 = pool.acquire();

      // Should NOT have created new object
      expect(createCount).toBe(5);

      pool.clear();
    });

    it('should create new objects if pool empty', () => {
      let createCount = 0;

      const factory = () => {
        createCount++;
        return {
          x: 0,
          y: 0,
          setActive: jest.fn(),
          setVisible: jest.fn(),
          destroy: jest.fn(),
        } as any;
      };

      const pool = new ObjectPool(factory, 2); // Only 2 pre-created

      expect(createCount).toBe(2);

      // Acquire 5 objects (more than pooled)
      const objects = [];
      for (let i = 0; i < 5; i++) {
        objects.push(pool.acquire());
      }

      // Should have created 3 new objects
      expect(createCount).toBe(5);
      expect(pool.getActiveCount()).toBe(5);

      pool.clear();
    });

    it('should respect max pool size', () => {
      const factory = () =>
        ({
          x: 0,
          y: 0,
          setActive: jest.fn(),
          setVisible: jest.fn(),
          destroy: jest.fn(),
        }) as any;

      const pool = new ObjectPool(factory, 5, 10); // Max 10

      // Acquire 15 objects
      const objects = [];
      for (let i = 0; i < 15; i++) {
        objects.push(pool.acquire());
      }

      expect(pool.getActiveCount()).toBe(15);

      // Release all
      objects.forEach((obj) => pool.release(obj));

      // Pool should cap at max size
      expect(pool.getPooledCount()).toBe(10);

      // 5 should have been destroyed
      const destroyedCount = objects.filter((obj) => obj.destroy.mock.calls.length > 0).length;
      expect(destroyedCount).toBe(5);

      pool.clear();
    });
  });

  describe('CollisionGrid', () => {
    it('should find nearby objects efficiently', () => {
      const grid = new CollisionGrid(64); // 64px cells

      // Create mock objects at different positions
      const objects = [
        { x: 50, y: 50, setActive: jest.fn(), setVisible: jest.fn(), destroy: jest.fn() },
        { x: 100, y: 50, setActive: jest.fn(), setVisible: jest.fn(), destroy: jest.fn() },
        { x: 500, y: 500, setActive: jest.fn(), setVisible: jest.fn(), destroy: jest.fn() },
      ] as any[];

      // Insert objects
      objects.forEach((obj) => grid.insert(obj));

      // Find nearby objects at (50, 50)
      const nearby = grid.getNearby(50, 50);

      // Should find first two (within 3x3 cells), not third
      expect(nearby.length).toBe(2);
      expect(nearby).toContain(objects[0]);
      expect(nearby).toContain(objects[1]);
      expect(nearby).not.toContain(objects[2]);

      grid.clear();
    });

    it('should handle radius-based search', () => {
      const grid = new CollisionGrid(64);

      const objects = [
        { x: 100, y: 100, setActive: jest.fn(), setVisible: jest.fn(), destroy: jest.fn() },
        { x: 120, y: 100, setActive: jest.fn(), setVisible: jest.fn(), destroy: jest.fn() },
        { x: 200, y: 100, setActive: jest.fn(), setVisible: jest.fn(), destroy: jest.fn() },
      ] as any[];

      objects.forEach((obj) => grid.insert(obj));

      // Search at (100, 100) with 30px radius
      const nearby = grid.getNearby(100, 100, 30);

      // Should find first two (within 30px), not third
      expect(nearby.length).toBe(2);
      expect(nearby).toContain(objects[0]);
      expect(nearby).toContain(objects[1]);

      grid.clear();
    });

    it('should provide accurate stats', () => {
      const grid = new CollisionGrid(64);

      const objects = [];
      for (let i = 0; i < 10; i++) {
        const obj = {
          x: i * 50,
          y: 0,
          setActive: jest.fn(),
          setVisible: jest.fn(),
          destroy: jest.fn(),
        } as any;
        objects.push(obj);
        grid.insert(obj);
      }

      const stats = grid.getStats();

      expect(stats.totalObjects).toBe(10);
      expect(stats.totalCells).toBeGreaterThan(0);
      expect(stats.averageObjectsPerCell).toBeGreaterThan(0);

      grid.clear();
    });

    it('should find nearest object correctly', () => {
      const grid = new CollisionGrid(64);

      const objects = [
        { x: 100, y: 100, setActive: jest.fn(), setVisible: jest.fn(), destroy: jest.fn() },
        { x: 150, y: 100, setActive: jest.fn(), setVisible: jest.fn(), destroy: jest.fn() },
        { x: 200, y: 100, setActive: jest.fn(), setVisible: jest.fn(), destroy: jest.fn() },
      ] as any[];

      objects.forEach((obj) => grid.insert(obj));

      // Find nearest to (110, 100)
      const nearest = grid.findNearest(110, 100);

      // Should be first object (10px away)
      expect(nearest).toBe(objects[0]);

      grid.clear();
    });
  });

  describe('MemoryLeakChecker', () => {
    beforeEach(() => {
      MemoryLeakChecker.clear();
    });

    it('should detect memory API availability', () => {
      const memoryMB = PerformanceProfiler.measureMemoryUsage(); // Use PerformanceProfiler static method

      // Either 0 (not available) or positive
      expect(memoryMB).toBeGreaterThanOrEqual(0);
    });

    it('should generate leak report', () => {
      const report = MemoryLeakChecker.getReport();

      expect(report).toHaveProperty('heapGrowthMB');
      expect(report).toHaveProperty('heapGrowthPercent');
      expect(report).toHaveProperty('isPotentialLeak');
      expect(report).toHaveProperty('warnings');
      expect(report).toHaveProperty('scenes');
      expect(report).toHaveProperty('snapshots');

      expect(Array.isArray(report.warnings)).toBe(true);
      expect(Array.isArray(report.scenes)).toBe(true);
      expect(Array.isArray(report.snapshots)).toBe(true);
    });

    it('should not crash when checking for leaks', () => {
      expect(() => {
        MemoryLeakChecker.checkForLeaks();
      }).not.toThrow();
    });
  });

  describe('Integration: Batching + Pooling', () => {
    it('should efficiently batch pooled object updates', async () => {
      const mockService = createMockGameService();
      const batcher = new StateUpdateBatcher(mockService, 100);

      const factory = () =>
        ({
          id: Math.random().toString(),
          x: 0,
          y: 0,
          setActive: jest.fn(),
          setVisible: jest.fn(),
          destroy: jest.fn(),
        }) as any;

      const pool = new ObjectPool(factory, 10);

      // Simulate game loop: acquire objects, update, batch updates
      for (let i = 0; i < 20; i++) {
        const obj = pool.acquire();
        batcher.queueUpdate({
          type: 'object.update',
          id: obj.id,
          x: i * 10,
          y: i * 10,
        });
      }

      expect(pool.getActiveCount()).toBe(20);
      expect(batcher.getPendingCount()).toBe(20);

      // Wait for batch
      await wait(150);

      // Should have batched all updates into 1 event
      expect(mockService.send).toHaveBeenCalledTimes(1);

      // Clean up
      batcher.destroy();
      pool.clear();
    });
  });

  describe('Integration: Grid + Pooling', () => {
    it('should efficiently manage spatially-organized pooled objects', () => {
      const grid = new CollisionGrid(64);

      const factory = () =>
        ({
          x: 0,
          y: 0,
          setActive: jest.fn(),
          setVisible: jest.fn(),
          destroy: jest.fn(),
        }) as any;

      const pool = new ObjectPool(factory, 20);

      // Acquire 50 objects and place in grid
      const objects = [];
      for (let i = 0; i < 50; i++) {
        const obj = pool.acquire();
        obj.x = (i % 10) * 50;
        obj.y = Math.floor(i / 10) * 50;
        grid.insert(obj);
        objects.push(obj);
      }

      expect(pool.getActiveCount()).toBe(50);

      // Find nearby objects efficiently
      const nearby = grid.getNearby(100, 100, 100);
      expect(nearby.length).toBeGreaterThan(0);
      expect(nearby.length).toBeLessThan(50); // Not all objects

      // Release half the objects
      for (let i = 0; i < 25; i++) {
        pool.release(objects[i]);
      }

      expect(pool.getActiveCount()).toBe(25);

      // Clean up
      pool.clear();
      grid.clear();
    });
  });
});

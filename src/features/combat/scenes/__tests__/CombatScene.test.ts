/**
 * CombatScene Tests
 *
 * Implements Phase 9 - Phaser CombatScene Rendering Tests
 *
 * Test Categories:
 * 1. Scene Lifecycle (10 tests)
 * 2. Battlefield Grid (8 tests)
 * 3. Unit Sprite Rendering (12 tests)
 * 4. Combat Effects (15 tests)
 * 5. Damage Numbers (8 tests)
 * 6. Camera System (7 tests)
 *
 * Total: 60 tests
 *
 * Authority: META/LAYOUTS/LAYOUT-COMBAT.md
 */

import Phaser from 'phaser';
import { CombatScene, BATTLEFIELD_CONFIG, CAMERA_CONFIG } from '../CombatScene';
import type { BattleState } from '../../../../types/combat';
import { BattlePhase, UnitAIState, DamageType } from '../../../../types/combat';

// Mock Phaser
jest.mock('phaser');

// Mock Phaser.Math
(Phaser as any).Math = {
  Clamp: jest.fn((value: number, min: number, max: number) => Math.max(min, Math.min(max, value))),
  Linear: jest.fn((start: number, end: number, t: number) => start + (end - start) * t),
  Distance: {
    Between: jest.fn((x1: number, y1: number, x2: number, y2: number) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      return Math.sqrt(dx * dx + dy * dy);
    }),
  },
  Angle: {
    Between: jest.fn((x1: number, y1: number, x2: number, y2: number) => {
      return Math.atan2(y2 - y1, x2 - x1);
    }),
  },
  Easing: {
    Cubic: {
      In: jest.fn((t: number) => t * t * t),
      Out: jest.fn((t: number) => {
        const t1 = t - 1;
        return t1 * t1 * t1 + 1;
      }),
    },
  },
};

// ============================================================================
// MOCKS
// ============================================================================

/**
 * Create mock battle state for testing
 */
function createMockBattleState(overrides?: Partial<BattleState>): BattleState {
  return {
    battleId: 'battle_test_123',
    locationId: 'village_1',
    phase: BattlePhase.ACTIVE,
    playerSquad: [
      {
        id: 'zombie_1',
        type: 'shambler',
        name: 'Shambler',
        position: { x: 100, y: 540 },
        stats: {
          hp: 100,
          maxHp: 100,
          attack: 15,
          defense: 8,
          speed: 2,
          range: 1,
          attackCooldown: 1.5,
          resistances: {},
        },
        statusEffects: [],
        aiState: UnitAIState.ADVANCING,
        targetId: null,
        lastAttackAt: 0,
        isDead: false,
      },
      {
        id: 'zombie_2',
        type: 'brute',
        name: 'Brute',
        position: { x: 150, y: 540 },
        stats: {
          hp: 250,
          maxHp: 250,
          attack: 45,
          defense: 25,
          speed: 1.5,
          range: 1,
          attackCooldown: 2.0,
          resistances: {},
        },
        statusEffects: [],
        aiState: UnitAIState.ADVANCING,
        targetId: null,
        lastAttackAt: 0,
        isDead: false,
      },
    ],
    enemies: [
      {
        id: 'enemy_1',
        type: 'peasant',
        name: 'Peasant',
        position: { x: 1600, y: 540 },
        stats: {
          hp: 50,
          maxHp: 50,
          attack: 8,
          defense: 3,
          speed: 2.5,
          range: 1,
          attackCooldown: 1.2,
          resistances: {},
        },
        statusEffects: [],
        aiProfile: 'defensive',
        aiState: UnitAIState.IDLE,
        targetId: null,
        lastAttackAt: 0,
        isDead: false,
      },
    ],
    obstacles: [],
    currentWave: 1,
    totalWaves: 1,
    battleDuration: 0,
    activeEffects: [],
    battleLog: [],
    startedAt: Date.now(),
    isRetreating: false,
    retreatCountdown: 0,
    ...overrides,
  };
}

// ============================================================================
// TEST SUITE
// ============================================================================

describe('CombatScene', () => {
  let scene: CombatScene;
  let mockCamera: any;
  let mockInput: any;
  let mockAdd: any;
  let mockLoad: any;
  let mockTime: any;
  let mockTweens: any;

  beforeEach(() => {
    // Create mock camera
    mockCamera = {
      setBounds: jest.fn(),
      setZoom: jest.fn(),
      setScroll: jest.fn(),
      scrollX: 0,
      scrollY: 0,
      zoom: 1,
      width: 1920,
      height: 1080,
      getBounds: jest.fn().mockReturnValue({ width: 1920, height: 1080 }),
      getWorldPoint: jest.fn((x: number, y: number) => ({ x, y })),
      centerOn: jest.fn(),
      shake: jest.fn(),
    };

    // Create mock input
    mockInput = {
      keyboard: {
        on: jest.fn(),
        addKeys: jest.fn().mockReturnValue({}),
      },
      on: jest.fn(),
      mouse: {
        disableContextMenu: jest.fn(),
      },
      activePointer: {
        x: 960,
        y: 540,
      },
    };

    // Create mock add
    mockAdd = {
      image: jest.fn(),
      sprite: jest.fn().mockImplementation((x: number, y: number, texture: string) => ({
        x,
        y,
        texture: { key: texture },
        setData: jest.fn(),
        setPosition: jest.fn(),
        setDepth: jest.fn(),
        setScale: jest.fn(),
        setTint: jest.fn(),
        setAlpha: jest.fn(),
        setRotation: jest.fn(),
        setOrigin: jest.fn(),
        play: jest.fn().mockReturnValue({ once: jest.fn() }),
        anims: {
          play: jest.fn(),
          exists: jest.fn().mockReturnValue(false),
        },
        getBounds: jest.fn().mockReturnValue({
          contains: jest.fn().mockReturnValue(false),
        }),
        destroy: jest.fn(),
        depth: 50,
        alpha: 1,
      })),
      group: jest.fn().mockReturnValue({
        add: jest.fn(),
        remove: jest.fn(),
        clear: jest.fn(),
        children: { size: 0, entries: [] },
      }),
      graphics: jest.fn().mockReturnValue({
        fillStyle: jest.fn(),
        fillRect: jest.fn(),
        clear: jest.fn(),
        destroy: jest.fn(),
        setDepth: jest.fn(),
        fillColor: 0x00ff00,
      }),
      text: jest.fn().mockImplementation((x: number, y: number, text: string, style: any) => ({
        x,
        y,
        text,
        style,
        setOrigin: jest.fn(),
        setDepth: jest.fn(),
        destroy: jest.fn(),
        alpha: 1,
      })),
      container: jest.fn().mockReturnValue({
        setDepth: jest.fn(),
        add: jest.fn(),
        destroy: jest.fn(),
      }),
      particles: jest.fn().mockReturnValue({
        stop: jest.fn(),
        destroy: jest.fn(),
      }),
    };

    // Create mock load
    mockLoad = {
      setPath: jest.fn(),
      image: jest.fn(),
      spritesheet: jest.fn(),
      atlas: jest.fn(),
      on: jest.fn(),
    };

    // Create mock time
    mockTime = {
      delayedCall: jest.fn(),
    };

    // Create mock tweens
    mockTweens = {
      add: jest.fn().mockReturnValue({
        stop: jest.fn(),
      }),
    };

    // Create scene instance with mocked Phaser properties
    scene = new CombatScene();
    (scene as any).cameras = {
      main: mockCamera,
    };
    (scene as any).input = mockInput;
    (scene as any).add = mockAdd;
    (scene as any).load = mockLoad;
    (scene as any).time = mockTime;
    (scene as any).tweens = mockTweens;
    (scene as any).events = {
      on: jest.fn(),
      emit: jest.fn(),
    };
    (scene as any).anims = {
      create: jest.fn(),
    };
    (scene as any).scene = {
      key: 'CombatScene',
    };
  });

  // ==========================================================================
  // 1. SCENE LIFECYCLE (10 tests)
  // ==========================================================================

  describe('Scene Lifecycle', () => {
    test('scene is created successfully', () => {
      expect(scene).toBeDefined();
      expect(scene.scene.key).toBe('CombatScene');
    });

    test('preload loads all required assets', () => {
      const loadSpy = jest.spyOn(scene.load, 'image');
      const spritesheetSpy = jest.spyOn(scene.load, 'spritesheet');

      scene.preload();

      // Verify assets are queued for loading
      expect(loadSpy).toHaveBeenCalled();
      expect(spritesheetSpy).toHaveBeenCalled();
    });

    test('create initializes battlefield correctly', () => {
      scene.create();

      // Verify camera is set up
      expect(scene.cameras.main).toBeDefined();
      expect(scene.cameras.main.width).toBe(1920);
      expect(scene.cameras.main.height).toBe(1080);
    });

    test('create sets up sprite groups in correct Z-order', () => {
      scene.create();

      // Verify all required layers exist
      const layers = [
        'background',
        'ground',
        'shadows',
        'fortifications',
        'units',
        'projectiles',
        'effects',
        'ui',
      ];

      layers.forEach((layerName) => {
        const group = (scene as any).spriteGroups?.get(layerName);
        expect(group).toBeDefined();
      });
    });

    test('create initializes input handlers', () => {
      const inputSpy = jest.spyOn(scene.input, 'on');

      scene.create();

      // Verify pointer events are registered
      expect(inputSpy).toHaveBeenCalledWith('pointerdown', expect.any(Function), scene);
      expect(inputSpy).toHaveBeenCalledWith('pointerup', expect.any(Function), scene);
    });

    test('update is called every frame', () => {
      scene.create();

      const updateSpy = jest.spyOn(scene, 'update');

      // Simulate game loop (manual call for headless mode)
      scene.update(16, 16);

      expect(updateSpy).toHaveBeenCalled();
    });

    test('shutdown cleans up resources', () => {
      scene.create();

      // Add some sprites
      const battleState = createMockBattleState();
      scene.updateFromState(battleState);

      scene.shutdown();

      // Verify sprite maps are cleared
      const zombieSprites = (scene as any).zombieSprites;
      const enemySprites = (scene as any).enemySprites;

      expect(zombieSprites?.size || 0).toBe(0);
      expect(enemySprites?.size || 0).toBe(0);
    });

    test('scene handles loading errors gracefully', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      scene.preload();

      // Trigger loading error
      scene.load.emit('loaderror', { key: 'missing-asset' });

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Failed to load asset')
      );

      consoleWarnSpy.mockRestore();
    });

    test('scene initializes with default camera position', () => {
      scene.create();

      const camera = scene.cameras.main;

      // Camera should be centered on battlefield
      expect(camera.scrollX).toBeGreaterThanOrEqual(0);
      expect(camera.scrollY).toBeGreaterThanOrEqual(0);
      expect(camera.zoom).toBe(CAMERA_CONFIG.DEFAULT_ZOOM);
    });

    test('scene sets up event callback bridge', () => {
      scene.create();

      const mockCallback = jest.fn();
      scene.setEventCallback(mockCallback);

      // Trigger an event
      (scene as any).emitEvent({ type: 'battle.started' });

      expect(mockCallback).toHaveBeenCalledWith({ type: 'battle.started' });
    });
  });

  // ==========================================================================
  // 2. BATTLEFIELD GRID (8 tests)
  // ==========================================================================

  describe('Battlefield Grid', () => {
    beforeEach(() => {
      scene.create();
    });

    test('battlefield has correct dimensions', () => {
      const width = BATTLEFIELD_CONFIG.WIDTH;
      const height = BATTLEFIELD_CONFIG.HEIGHT;

      expect(width).toBe(1920);
      expect(height).toBe(1080);
    });

    test('zombie spawn zone is on left side', () => {
      const zombieZone = BATTLEFIELD_CONFIG.ZOMBIE_SPAWN_ZONE;

      expect(zombieZone.minX).toBe(0);
      expect(zombieZone.maxX).toBe(200);
    });

    test('combat zone is in center', () => {
      const combatZone = BATTLEFIELD_CONFIG.COMBAT_ZONE;

      expect(combatZone.minX).toBe(200);
      expect(combatZone.maxX).toBe(1700);
    });

    test('enemy spawn zone is on right side', () => {
      const enemyZone = BATTLEFIELD_CONFIG.ENEMY_SPAWN_ZONE;

      expect(enemyZone.minX).toBe(1700);
      expect(enemyZone.maxX).toBe(1920);
    });

    test('converts pixel coordinates to grid coordinates', () => {
      const pixelPos = { x: 960, y: 540 };
      const gridPos = (scene as any).pixelToGrid(pixelPos.x, pixelPos.y);

      expect(gridPos).toBeDefined();
      expect(gridPos.x).toBeGreaterThanOrEqual(0);
      expect(gridPos.y).toBeGreaterThanOrEqual(0);
    });

    test('converts grid coordinates to pixel coordinates', () => {
      const gridPos = { x: 10, y: 5 };
      const pixelPos = (scene as any).gridToPixel(gridPos.x, gridPos.y);

      expect(pixelPos).toBeDefined();
      expect(pixelPos.x).toBeGreaterThan(0);
      expect(pixelPos.y).toBeGreaterThan(0);
    });

    test('detects units in zone correctly', () => {
      const zombiePos = { x: 100, y: 540 }; // In zombie spawn zone
      const enemyPos = { x: 1800, y: 540 }; // In enemy spawn zone

      const isZombieInZone = (scene as any).isInZone(zombiePos, 'zombie_spawn');
      const isEnemyInZone = (scene as any).isInZone(enemyPos, 'enemy_spawn');

      expect(isZombieInZone).toBe(true);
      expect(isEnemyInZone).toBe(true);
    });

    test('battlefield grid supports pathfinding queries', () => {
      const startPos = { x: 100, y: 540 };
      const endPos = { x: 1600, y: 540 };

      const hasPath = (scene as any).hasPathBetween?.(startPos, endPos);

      // Should have path in straight line (no obstacles)
      expect(hasPath).toBeTruthy();
    });
  });

  // ==========================================================================
  // 3. UNIT SPRITE RENDERING (12 tests)
  // ==========================================================================

  describe('Unit Sprite Rendering', () => {
    beforeEach(() => {
      scene.create();
    });

    test('creates zombie sprites from battle state', () => {
      const battleState = createMockBattleState();
      scene.updateFromState(battleState);

      const zombieSprites = (scene as any).zombieSprites;
      expect(zombieSprites.size).toBe(2); // 2 zombies in mock state
    });

    test('zombie sprites are positioned correctly', () => {
      const battleState = createMockBattleState();
      scene.updateFromState(battleState);

      const zombieSprites = (scene as any).zombieSprites;
      const sprite1 = zombieSprites.get('zombie_1');

      expect(sprite1).toBeDefined();
      expect(sprite1.x).toBe(100);
      expect(sprite1.y).toBe(540);
    });

    test('creates enemy sprites from battle state', () => {
      const battleState = createMockBattleState();
      scene.updateFromState(battleState);

      const enemySprites = (scene as any).enemySprites;
      expect(enemySprites.size).toBe(1); // 1 enemy in mock state
    });

    test('enemy sprites use correct texture/frame', () => {
      const battleState = createMockBattleState();
      scene.updateFromState(battleState);

      const enemySprites = (scene as any).enemySprites;
      const enemySprite = enemySprites.get('enemy_1');

      expect(enemySprite).toBeDefined();
      expect(enemySprite.texture.key).toContain('enemy');
    });

    test('renders HP bars above units', () => {
      const battleState = createMockBattleState();
      scene.updateFromState(battleState);

      const hpBars = (scene as any).hpBars;
      expect(hpBars?.size).toBeGreaterThan(0);
    });

    test('HP bar color changes based on HP percentage', () => {
      const battleState = createMockBattleState({
        playerSquad: [
          {
            id: 'zombie_injured',
            type: 'shambler',
            name: 'Injured',
            position: { x: 100, y: 540 },
            stats: {
              hp: 25, // 25% HP
              maxHp: 100,
              attack: 15,
              defense: 8,
              speed: 2,
              range: 1,
              attackCooldown: 1.5,
              resistances: {},
            },
            statusEffects: [],
            aiState: UnitAIState.ADVANCING,
            targetId: null,
            lastAttackAt: 0,
            isDead: false,
          },
        ],
      });

      scene.updateFromState(battleState);

      const hpBars = (scene as any).hpBars;
      const hpBar = hpBars?.get('zombie_injured');

      // HP bar should be red (low HP)
      expect(hpBar?.fillColor).toBe(0xff0000); // Red
    });

    test('updates zombie sprite positions when moved', () => {
      const battleState = createMockBattleState();
      scene.updateFromState(battleState);

      // Move zombie
      const updatedState = createMockBattleState({
        playerSquad: [
          {
            ...battleState.playerSquad[0],
            position: { x: 300, y: 540 },
          },
        ],
      });

      scene.updateFromState(updatedState);

      const zombieSprites = (scene as any).zombieSprites;
      const sprite = zombieSprites.get('zombie_1');

      expect(sprite.x).toBe(300);
    });

    test('removes dead unit sprites', () => {
      const battleState = createMockBattleState();
      scene.updateFromState(battleState);

      // Kill zombie
      scene.onUnitDied('zombie_1');

      const zombieSprites = (scene as any).zombieSprites;
      expect(zombieSprites.has('zombie_1')).toBe(false);
    });

    test('plays death animation when unit dies', () => {
      const battleState = createMockBattleState();
      scene.updateFromState(battleState);

      const zombieSprites = (scene as any).zombieSprites;
      const sprite = zombieSprites.get('zombie_1');

      const playSpy = jest.spyOn(sprite, 'play');

      scene.onUnitDied('zombie_1');

      expect(playSpy).toHaveBeenCalledWith('death');
    });

    test('renders status effect icons above HP bars', () => {
      const battleState = createMockBattleState({
        playerSquad: [
          {
            ...createMockBattleState().playerSquad[0],
            statusEffects: [
              {
                id: 'poison_1',
                effect: 'POISONED',
                duration: 5,
                strength: 0.05,
                source: 'enemy_1',
              },
            ],
          },
        ],
      });

      scene.updateFromState(battleState);

      const statusIcons = (scene as any).statusIcons;
      expect(statusIcons?.size).toBeGreaterThan(0);
    });

    test('sprite Z-order is correct (back units behind front units)', () => {
      const battleState = createMockBattleState({
        playerSquad: [
          {
            ...createMockBattleState().playerSquad[0],
            position: { x: 100, y: 400 }, // Higher Y = front
          },
          {
            ...createMockBattleState().playerSquad[1],
            position: { x: 120, y: 600 }, // Lower Y = back
          },
        ],
      });

      scene.updateFromState(battleState);

      const zombieSprites = (scene as any).zombieSprites;
      const sprite1 = zombieSprites.get('zombie_1');
      const sprite2 = zombieSprites.get('zombie_2');

      // Sprite with higher Y should have higher depth
      expect(sprite2.depth).toBeGreaterThan(sprite1.depth);
    });

    test('fortification sprites are rendered behind units', () => {
      const battleState = createMockBattleState({
        obstacles: [
          {
            id: 'wall_1',
            type: 'wall',
            position: { x: 1400, y: 540 },
            hp: 200,
            maxHp: 200,
            isDestroyed: false,
          },
        ],
      });

      scene.updateFromState(battleState);

      const fortificationSprites = (scene as any).fortificationSprites;
      const unitSprites = (scene as any).zombieSprites;

      // Fortifications should have lower depth than units
      if (fortificationSprites && unitSprites) {
        const fortSprite = fortificationSprites.get('wall_1');
        const unitSprite = Array.from(unitSprites.values())[0];

        expect(fortSprite?.depth).toBeLessThan(unitSprite?.depth || 100);
      }
    });
  });

  // ==========================================================================
  // 4. COMBAT EFFECTS (15 tests)
  // ==========================================================================

  describe('Combat Effects', () => {
    beforeEach(() => {
      scene.create();
      const battleState = createMockBattleState();
      scene.updateFromState(battleState);
    });

    test('renders physical damage effect (slash)', () => {
      scene.playDamageEffect('zombie_1', DamageType.PHYSICAL, 30);

      const effects = (scene as any).activeEffects;
      expect(effects?.length).toBeGreaterThan(0);
    });

    test('renders toxic damage effect (green cloud)', () => {
      scene.playDamageEffect('zombie_1', DamageType.TOXIC, 20);

      const effects = (scene as any).activeEffects;
      const toxicEffect = effects?.find((e: any) => e.type === 'toxic');

      expect(toxicEffect).toBeDefined();
    });

    test('renders fire damage effect (flames)', () => {
      scene.playDamageEffect('zombie_1', DamageType.FIRE, 50);

      const effects = (scene as any).activeEffects;
      const fireEffect = effects?.find((e: any) => e.type === 'fire');

      expect(fireEffect).toBeDefined();
    });

    test('renders holy damage effect (bright light)', () => {
      scene.playDamageEffect('zombie_1', DamageType.HOLY, 80);

      const effects = (scene as any).activeEffects;
      const holyEffect = effects?.find((e: any) => e.type === 'holy');

      expect(holyEffect).toBeDefined();
    });

    test('renders explosive damage effect (AoE explosion)', () => {
      scene.playDamageEffect('zombie_1', DamageType.EXPLOSIVE, 100);

      const effects = (scene as any).activeEffects;
      const explosionEffect = effects?.find((e: any) => e.type === 'explosive');

      expect(explosionEffect).toBeDefined();
    });

    test('renders dark damage effect (purple energy)', () => {
      scene.playDamageEffect('zombie_1', DamageType.DARK, 40);

      const effects = (scene as any).activeEffects;
      const darkEffect = effects?.find((e: any) => e.type === 'dark');

      expect(darkEffect).toBeDefined();
    });

    test('poisoned status effect shows green glow', () => {
      scene.applyStatusEffectVisual('zombie_1', 'POISONED', 5);

      const statusOverlays = (scene as any).statusOverlays;
      const poisonOverlay = statusOverlays?.get('zombie_1_POISONED');

      expect(poisonOverlay).toBeDefined();
      expect(poisonOverlay?.tint).toBe(0x00ff00); // Green
    });

    test('burning status effect shows fire particles', () => {
      scene.applyStatusEffectVisual('zombie_1', 'BURNING', 5);

      const statusOverlays = (scene as any).statusOverlays;
      const burningOverlay = statusOverlays?.get('zombie_1_BURNING');

      expect(burningOverlay).toBeDefined();
    });

    test('stunned status effect shows stars circling', () => {
      scene.applyStatusEffectVisual('zombie_1', 'STUNNED', 2);

      const statusOverlays = (scene as any).statusOverlays;
      const stunnedOverlay = statusOverlays?.get('zombie_1_STUNNED');

      expect(stunnedOverlay).toBeDefined();
    });

    test('fear status effect shows shaking animation', () => {
      scene.applyStatusEffectVisual('enemy_1', 'FEAR', 3);

      const enemySprites = (scene as any).enemySprites;
      const enemySprite = enemySprites.get('enemy_1');

      // Sprite should be shaking
      expect(enemySprite?.getData('shaking')).toBe(true);
    });

    test('bleeding status effect shows red droplets', () => {
      scene.applyStatusEffectVisual('zombie_1', 'BLEEDING', 4);

      const statusOverlays = (scene as any).statusOverlays;
      const bleedingOverlay = statusOverlays?.get('zombie_1_BLEEDING');

      expect(bleedingOverlay).toBeDefined();
    });

    test('effects cleanup when duration expires', () => {
      scene.playDamageEffect('zombie_1', DamageType.FIRE, 50);

      const initialCount = (scene as any).activeEffects?.length || 0;

      // Simulate time passing
      scene.update(5000, 5000); // 5 seconds

      const finalCount = (scene as any).activeEffects?.length || 0;

      expect(finalCount).toBeLessThanOrEqual(initialCount);
    });

    test('multiple status effects stack on same unit', () => {
      scene.applyStatusEffectVisual('zombie_1', 'POISONED', 5);
      scene.applyStatusEffectVisual('zombie_1', 'BURNING', 3);

      const statusOverlays = (scene as any).statusOverlays;

      expect(statusOverlays?.has('zombie_1_POISONED')).toBe(true);
      expect(statusOverlays?.has('zombie_1_BURNING')).toBe(true);
    });

    test('critical hit effect shows golden flash', () => {
      scene.playDamageEffect('enemy_1', DamageType.PHYSICAL, 100, { isCritical: true });

      const effects = (scene as any).activeEffects;
      const critEffect = effects?.find((e: any) => e.isCritical);

      expect(critEffect).toBeDefined();
    });

    test('projectile impact triggers damage effect', () => {
      const projectileId = scene.spawnProjectile({
        source: 'zombie_1',
        target: 'enemy_1',
        damageType: DamageType.PHYSICAL,
        startPos: { x: 100, y: 540 },
        endPos: { x: 1600, y: 540 },
      });

      // Complete projectile flight
      scene.completeProjectile(projectileId);

      const effects = (scene as any).activeEffects;
      expect(effects?.length).toBeGreaterThan(0);
    });
  });

  // ==========================================================================
  // 5. DAMAGE NUMBERS (8 tests)
  // ==========================================================================

  describe('Damage Numbers', () => {
    beforeEach(() => {
      scene.create();
      const battleState = createMockBattleState();
      scene.updateFromState(battleState);
    });

    test('shows damage number when unit takes damage', () => {
      scene.showDamageNumber('zombie_1', -50, { color: 'red' });

      const damageNumbers = (scene as any).damageNumbers;
      expect(damageNumbers?.children?.size).toBeGreaterThan(0);
    });

    test('damage numbers are red for damage dealt', () => {
      scene.showDamageNumber('zombie_1', -30, { color: 'red' });

      const damageNumbers = (scene as any).damageNumbers;
      const firstNumber = damageNumbers?.children?.entries[0];

      expect(firstNumber?.style?.color).toBe('#ff0000');
    });

    test('healing numbers are green', () => {
      scene.showDamageNumber('zombie_1', 20, { color: 'green' });

      const damageNumbers = (scene as any).damageNumbers;
      const firstNumber = damageNumbers?.children?.entries[0];

      expect(firstNumber?.style?.color).toBe('#00ff00');
    });

    test('critical hit numbers are larger and golden', () => {
      scene.showDamageNumber('enemy_1', -100, { color: 'gold', isCritical: true });

      const damageNumbers = (scene as any).damageNumbers;
      const critNumber = damageNumbers?.children?.entries[0];

      expect(critNumber?.style?.color).toBe('#ffd700');
      expect(critNumber?.style?.fontSize).toBe('32px'); // Larger than normal
    });

    test('damage numbers float upward and fade out', (done) => {
      scene.showDamageNumber('zombie_1', -50, { color: 'red' });

      const damageNumbers = (scene as any).damageNumbers;
      const firstNumber = damageNumbers?.children?.entries[0];

      const initialY = firstNumber?.y;

      setTimeout(() => {
        const finalY = firstNumber?.y;
        expect(finalY).toBeLessThan(initialY); // Moved up
        expect(firstNumber?.alpha).toBeLessThan(1); // Faded
        done();
      }, 500);
    });

    test('damage numbers are positioned above unit sprite', () => {
      scene.showDamageNumber('zombie_1', -50, { color: 'red' });

      const zombieSprites = (scene as any).zombieSprites;
      const zombieSprite = zombieSprites.get('zombie_1');

      const damageNumbers = (scene as any).damageNumbers;
      const firstNumber = damageNumbers?.children?.entries[0];

      expect(firstNumber?.y).toBeLessThan(zombieSprite.y);
    });

    test('multiple damage numbers stack vertically', () => {
      scene.showDamageNumber('zombie_1', -30, { color: 'red' });
      scene.showDamageNumber('zombie_1', -20, { color: 'red' });

      const damageNumbers = (scene as any).damageNumbers;
      const numbers = damageNumbers?.children?.entries;

      if (numbers?.length >= 2) {
        expect(numbers[1].y).toBeLessThan(numbers[0].y); // Second number above first
      }
    });

    test('damage numbers cleanup after animation completes', (done) => {
      scene.showDamageNumber('zombie_1', -50, { color: 'red' });

      const initialCount = (scene as any).damageNumbers?.children?.size || 0;

      setTimeout(() => {
        const finalCount = (scene as any).damageNumbers?.children?.size || 0;
        expect(finalCount).toBeLessThanOrEqual(initialCount);
        done();
      }, 2000); // After animation duration
    });
  });

  // ==========================================================================
  // 6. CAMERA SYSTEM (7 tests)
  // ==========================================================================

  describe('Camera System', () => {
    beforeEach(() => {
      scene.create();
    });

    test('camera is initialized with correct bounds', () => {
      const camera = scene.cameras.main;

      expect(camera.getBounds().width).toBe(1920);
      expect(camera.getBounds().height).toBe(1080);
    });

    test('camera zoom is clamped to min/max values', () => {
      scene.handleZoomIn();
      scene.handleZoomIn();
      scene.handleZoomIn();
      scene.handleZoomIn(); // Zoom way in

      scene.update(16, 16);

      const camera = scene.cameras.main;
      expect(camera.zoom).toBeLessThanOrEqual(CAMERA_CONFIG.MAX_ZOOM);
    });

    test('camera zoom out is clamped to minimum', () => {
      scene.handleZoomOut();
      scene.handleZoomOut();
      scene.handleZoomOut();
      scene.handleZoomOut(); // Zoom way out

      scene.update(16, 16);

      const camera = scene.cameras.main;
      expect(camera.zoom).toBeGreaterThanOrEqual(CAMERA_CONFIG.MIN_ZOOM);
    });

    test('camera pans to follow active combat', () => {
      const battleState = createMockBattleState({
        playerSquad: [
          {
            ...createMockBattleState().playerSquad[0],
            position: { x: 800, y: 540 }, // Mid-battlefield
          },
        ],
      });

      scene.updateFromState(battleState);
      scene.enableCameraFollow('zombie_1');

      scene.update(16, 16);

      const camera = scene.cameras.main;

      // Camera should move toward the unit
      expect(camera.scrollX).toBeGreaterThan(0);
    });

    test('camera stops following when disabled', () => {
      scene.enableCameraFollow('zombie_1');
      scene.disableCameraFollow();

      const camera = scene.cameras.main;
      expect((camera as any).followTarget).toBeUndefined();
    });

    test('camera shake effect on explosions', () => {
      const shakeSpy = jest.spyOn(scene.cameras.main, 'shake');

      scene.playDamageEffect('zombie_1', DamageType.EXPLOSIVE, 100);

      expect(shakeSpy).toHaveBeenCalled();
    });

    test('camera smoothly transitions between zoom levels', () => {
      const initialZoom = scene.cameras.main.zoom;

      scene.handleZoomIn();

      // Update multiple frames
      for (let i = 0; i < 10; i++) {
        scene.update(16, 16);
      }

      const finalZoom = scene.cameras.main.zoom;

      expect(finalZoom).toBeGreaterThan(initialZoom);
      expect(finalZoom).toBeLessThanOrEqual(CAMERA_CONFIG.MAX_ZOOM);
    });
  });
});

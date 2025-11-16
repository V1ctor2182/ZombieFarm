/**
 * FarmScene Tests
 *
 * Tests for the main Phaser farm scene, including scene lifecycle,
 * camera controls, sprite rendering, input handling, and event bridge.
 *
 * Testing Strategy:
 * - Mock Phaser scene methods and properties
 * - Test scene lifecycle (preload, create, update)
 * - Test camera controls (pan, zoom, bounds)
 * - Test input handling (click detection, multi-select)
 * - Test event bridge (Phaser → React, React → Phaser)
 * - Test sprite rendering and layer ordering
 */

import { FarmScene } from '../FarmScene';

// Mock Phaser
jest.mock('phaser');

describe('FarmScene', () => {
  let scene: FarmScene;
  let mockCamera: any;
  let mockInput: any;
  let mockAdd: any;
  let mockLoad: any;

  beforeEach(() => {
    // Create mock camera
    mockCamera = {
      setBounds: jest.fn(),
      setZoom: jest.fn(),
      scrollX: 0,
      scrollY: 0,
      zoom: 1,
      startFollow: jest.fn(),
      stopFollow: jest.fn(),
      centerOn: jest.fn(),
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
    };

    // Create mock add
    mockAdd = {
      image: jest.fn(),
      sprite: jest.fn(),
      group: jest.fn().mockReturnValue({
        add: jest.fn(),
        remove: jest.fn(),
        clear: jest.fn(),
      }),
      graphics: jest.fn().mockReturnValue({
        fillStyle: jest.fn(),
        fillRect: jest.fn(),
        clear: jest.fn(),
      }),
      text: jest.fn(),
    };

    // Create mock load
    mockLoad = {
      image: jest.fn(),
      spritesheet: jest.fn(),
      atlas: jest.fn(),
      on: jest.fn(),
    };

    // Create scene instance with mocked Phaser properties
    scene = new FarmScene();
    (scene as any).cameras = {
      main: mockCamera,
    };
    (scene as any).input = mockInput;
    (scene as any).add = mockAdd;
    (scene as any).load = mockLoad;
    (scene as any).events = {
      on: jest.fn(),
      emit: jest.fn(),
    };
    (scene as any).anims = {
      create: jest.fn(),
    };
  });

  // ============================================================================
  // SCENE LIFECYCLE
  // ============================================================================

  describe('Scene Lifecycle', () => {
    describe('preload()', () => {
      it('should load farm tilemap assets', () => {
        scene.preload();

        expect(mockLoad.image).toHaveBeenCalledWith(
          'farm-tiles',
          expect.stringContaining('assets/farm/tiles.png')
        );
      });

      it('should load plot spritesheets', () => {
        scene.preload();

        expect(mockLoad.spritesheet).toHaveBeenCalledWith(
          'plots',
          expect.stringContaining('assets/farm/plots.png'),
          expect.objectContaining({ frameWidth: 32, frameHeight: 32 })
        );
      });

      it('should load zombie spritesheets', () => {
        scene.preload();

        expect(mockLoad.spritesheet).toHaveBeenCalledWith(
          'zombies',
          expect.stringContaining('assets/farm/zombies.png'),
          expect.any(Object)
        );
      });

      it('should load building sprites', () => {
        scene.preload();

        expect(mockLoad.image).toHaveBeenCalledWith(
          'necromancer-hut',
          expect.stringContaining('assets/farm/buildings/necromancer-hut.png')
        );
      });

      it('should load resource node sprites', () => {
        scene.preload();

        expect(mockLoad.image).toHaveBeenCalledWith(
          'bone-pile',
          expect.stringContaining('assets/farm/resources/bone-pile.png')
        );
      });

      it('should handle loading errors gracefully', () => {
        mockLoad.on.mockImplementation((event: string, callback: Function) => {
          if (event === 'loaderror') {
            callback({ key: 'test-asset' });
          }
        });

        expect(() => scene.preload()).not.toThrow();
      });
    });

    describe('create()', () => {
      it('should initialize the grid system', () => {
        scene.create();

        expect((scene as any).gridWidth).toBe(20);
        expect((scene as any).gridHeight).toBe(20);
        expect((scene as any).tileSize).toBe(32);
      });

      it('should create sprite rendering groups in correct order', () => {
        scene.create();

        const groups = mockAdd.group.mock.calls.map(
          (call: any) => call[0]?.name
        );
        expect(groups).toEqual([
          'background',
          'plots',
          'buildings',
          'resourceNodes',
          'zombies',
          'particles',
          'ui',
        ]);
      });

      it('should set up camera bounds', () => {
        scene.create();

        expect(mockCamera.setBounds).toHaveBeenCalledWith(0, 0, 640, 640);
      });

      it('should initialize camera at center of farm', () => {
        scene.create();

        expect(mockCamera.centerOn).toHaveBeenCalledWith(320, 320);
      });

      it('should register input handlers', () => {
        scene.create();

        expect(mockInput.on).toHaveBeenCalledWith(
          'pointerdown',
          expect.any(Function)
        );
        expect(mockInput.on).toHaveBeenCalledWith(
          'pointermove',
          expect.any(Function)
        );
      });

      it('should disable right-click context menu', () => {
        scene.create();

        expect(mockInput.mouse.disableContextMenu).toHaveBeenCalled();
      });

      it('should create keyboard input listeners', () => {
        scene.create();

        expect(mockInput.keyboard.addKeys).toHaveBeenCalledWith(
          expect.objectContaining({
            W: expect.any(Number),
            A: expect.any(Number),
            S: expect.any(Number),
            D: expect.any(Number),
          })
        );
      });
    });

    describe('update()', () => {
      beforeEach(() => {
        scene.create();
      });

      it('should process camera panning with WASD keys', () => {
        const mockKeys = {
          W: { isDown: true },
          A: { isDown: false },
          S: { isDown: false },
          D: { isDown: false },
        };
        (scene as any).cursors = mockKeys;

        scene.update(0, 16);

        expect(mockCamera.scrollY).toBeLessThan(0);
      });

      it('should update zombie sprite positions based on state', () => {
        const mockZombieSprite = { setPosition: jest.fn() };
        (scene as any).zombieSprites = new Map([
          ['zombie-1', mockZombieSprite],
        ]);
        (scene as any).farmState = {
          zombies: {
            'zombie-1': {
              position: { x: 5, y: 5 },
            },
          },
        };

        scene.update(0, 16);

        expect(mockZombieSprite.setPosition).toHaveBeenCalledWith(160, 160);
      });

      it('should handle edge scrolling when mouse near screen edges', () => {
        const mockPointer = {
          x: 10, // Near left edge
          y: 300,
        };
        (scene as any).input.activePointer = mockPointer;

        scene.update(0, 16);

        expect(mockCamera.scrollX).toBeLessThan(0);
      });

      it('should not update when scene is not active', () => {
        (scene as any).scene = { isActive: jest.fn().mockReturnValue(false) };

        const initialScrollX = mockCamera.scrollX;
        scene.update(0, 16);

        expect(mockCamera.scrollX).toBe(initialScrollX);
      });
    });
  });

  // ============================================================================
  // CAMERA SYSTEM
  // ============================================================================

  describe('Camera System', () => {
    beforeEach(() => {
      scene.create();
    });

    describe('Camera Panning', () => {
      it('should pan camera up with W key', () => {
        const mockKeys = {
          W: { isDown: true },
          A: { isDown: false },
          S: { isDown: false },
          D: { isDown: false },
        };
        (scene as any).cursors = mockKeys;

        scene.update(0, 16);

        expect(mockCamera.scrollY).toBeLessThan(0);
      });

      it('should pan camera down with S key', () => {
        const mockKeys = {
          W: { isDown: false },
          A: { isDown: false },
          S: { isDown: true },
          D: { isDown: false },
        };
        (scene as any).cursors = mockKeys;

        scene.update(0, 16);

        expect(mockCamera.scrollY).toBeGreaterThan(0);
      });

      it('should pan camera left with A key', () => {
        const mockKeys = {
          W: { isDown: false },
          A: { isDown: true },
          S: { isDown: false },
          D: { isDown: false },
        };
        (scene as any).cursors = mockKeys;

        scene.update(0, 16);

        expect(mockCamera.scrollX).toBeLessThan(0);
      });

      it('should pan camera right with D key', () => {
        const mockKeys = {
          W: { isDown: false },
          A: { isDown: false },
          S: { isDown: false },
          D: { isDown: true },
        };
        (scene as any).cursors = mockKeys;

        scene.update(0, 16);

        expect(mockCamera.scrollX).toBeGreaterThan(0);
      });

      it('should support diagonal panning', () => {
        const mockKeys = {
          W: { isDown: true },
          A: { isDown: true },
          S: { isDown: false },
          D: { isDown: false },
        };
        (scene as any).cursors = mockKeys;

        scene.update(0, 16);

        expect(mockCamera.scrollX).toBeLessThan(0);
        expect(mockCamera.scrollY).toBeLessThan(0);
      });

      it('should pan camera with mouse drag', () => {
        const startPointer = { x: 100, y: 100 };
        const endPointer = { x: 150, y: 150 };

        (scene as any).handlePointerDown(startPointer);
        (scene as any).handlePointerMove(endPointer);

        expect(mockCamera.scrollX).not.toBe(0);
        expect(mockCamera.scrollY).not.toBe(0);
      });

      it('should respect camera bounds when panning', () => {
        mockCamera.scrollX = -10; // Try to pan beyond left edge

        scene.update(0, 16);

        expect(mockCamera.scrollX).toBeGreaterThanOrEqual(0);
      });
    });

    describe('Camera Zoom', () => {
      it('should zoom in when zoom in key pressed', () => {
        (scene as any).handleZoomIn();

        expect(mockCamera.setZoom).toHaveBeenCalledWith(
          expect.any(Number) // > 1
        );
      });

      it('should zoom out when zoom out key pressed', () => {
        mockCamera.zoom = 1.5;
        (scene as any).handleZoomOut();

        expect(mockCamera.setZoom).toHaveBeenCalledWith(
          expect.any(Number) // < 1.5
        );
      });

      it('should clamp zoom between 0.5x and 2.0x', () => {
        mockCamera.zoom = 0.5;
        (scene as any).handleZoomOut();

        expect(mockCamera.setZoom).toHaveBeenCalledWith(0.5);
      });

      it('should apply smooth zoom transition', () => {
        const targetZoom = 1.5;
        (scene as any).targetZoom = targetZoom;
        mockCamera.zoom = 1.0;

        scene.update(0, 16);

        expect(mockCamera.zoom).toBeGreaterThan(1.0);
        expect(mockCamera.zoom).toBeLessThanOrEqual(targetZoom);
      });
    });

    describe('Camera Follow', () => {
      it('should follow player character when enabled', () => {
        const mockPlayer = { x: 100, y: 100 };
        (scene as any).playerSprite = mockPlayer;

        (scene as any).enableCameraFollow();

        expect(mockCamera.startFollow).toHaveBeenCalledWith(
          mockPlayer,
          expect.any(Boolean),
          expect.any(Number),
          expect.any(Number)
        );
      });

      it('should stop following when disabled', () => {
        (scene as any).disableCameraFollow();

        expect(mockCamera.stopFollow).toHaveBeenCalled();
      });

      it('should center on player when double-clicked', () => {
        const mockPlayer = { x: 100, y: 100 };
        (scene as any).playerSprite = mockPlayer;

        (scene as any).handleDoubleClick();

        expect(mockCamera.centerOn).toHaveBeenCalledWith(100, 100);
      });
    });
  });

  // ============================================================================
  // INPUT HANDLING
  // ============================================================================

  describe('Input Handling', () => {
    beforeEach(() => {
      scene.create();
    });

    describe('Click Detection', () => {
      it('should detect click on plot and emit event', () => {
        const mockPlotSprite = {
          getBounds: jest.fn().mockReturnValue({
            contains: jest.fn().mockReturnValue(true),
          }),
          getData: jest.fn().mockReturnValue({ plotId: 'plot-1' }),
        };
        (scene as any).plotSprites = [mockPlotSprite];
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handlePointerDown({ x: 100, y: 100 });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'plot.clicked',
          'plot-1'
        );
      });

      it('should detect click on zombie and emit event', () => {
        const mockZombieSprite = {
          getBounds: jest.fn().mockReturnValue({
            contains: jest.fn().mockReturnValue(true),
          }),
          getData: jest.fn().mockReturnValue({ zombieId: 'zombie-1' }),
        };
        (scene as any).zombieSprites = new Map([['zombie-1', mockZombieSprite]]);
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handlePointerDown({ x: 100, y: 100 });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'zombie.selected',
          'zombie-1'
        );
      });

      it('should detect click on building and emit event', () => {
        const mockBuildingSprite = {
          getBounds: jest.fn().mockReturnValue({
            contains: jest.fn().mockReturnValue(true),
          }),
          getData: jest.fn().mockReturnValue({ buildingType: 'crypt' }),
        };
        (scene as any).buildingSprites = [mockBuildingSprite];
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handlePointerDown({ x: 100, y: 100 });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'building.clicked',
          'crypt'
        );
      });

      it('should detect click on resource node and emit event', () => {
        const mockResourceSprite = {
          getBounds: jest.fn().mockReturnValue({
            contains: jest.fn().mockReturnValue(true),
          }),
          getData: jest.fn().mockReturnValue({ resourceType: 'bones' }),
        };
        (scene as any).resourceSprites = [mockResourceSprite];
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handlePointerDown({ x: 100, y: 100 });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'resource.clicked',
          'bones'
        );
      });

      it('should prioritize zombie selection over other objects', () => {
        const mockZombieSprite = {
          getBounds: jest.fn().mockReturnValue({
            contains: jest.fn().mockReturnValue(true),
          }),
          getData: jest.fn().mockReturnValue({ zombieId: 'zombie-1' }),
        };
        const mockPlotSprite = {
          getBounds: jest.fn().mockReturnValue({
            contains: jest.fn().mockReturnValue(true),
          }),
          getData: jest.fn().mockReturnValue({ plotId: 'plot-1' }),
        };
        (scene as any).zombieSprites = new Map([['zombie-1', mockZombieSprite]]);
        (scene as any).plotSprites = [mockPlotSprite];
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handlePointerDown({ x: 100, y: 100 });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'zombie.selected',
          'zombie-1'
        );
        expect((scene as any).events.emit).not.toHaveBeenCalledWith(
          'plot.clicked',
          expect.any(String)
        );
      });
    });

    describe('Right-Click Context Menu', () => {
      it('should emit context menu event on right-click', () => {
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handleRightClick({ x: 100, y: 100 });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'contextmenu.open',
          expect.objectContaining({ x: 100, y: 100 })
        );
      });

      it('should include clicked object data in context menu event', () => {
        const mockZombieSprite = {
          getBounds: jest.fn().mockReturnValue({
            contains: jest.fn().mockReturnValue(true),
          }),
          getData: jest.fn().mockReturnValue({ zombieId: 'zombie-1' }),
        };
        (scene as any).zombieSprites = new Map([['zombie-1', mockZombieSprite]]);
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handleRightClick({ x: 100, y: 100 });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'contextmenu.open',
          expect.objectContaining({
            target: { type: 'zombie', id: 'zombie-1' },
          })
        );
      });
    });

    describe('Multi-Select', () => {
      it('should start selection rectangle on drag', () => {
        (scene as any).handlePointerDown({ x: 100, y: 100, shiftKey: true });
        (scene as any).handlePointerMove({ x: 200, y: 200 });

        expect((scene as any).selectionRect).toBeDefined();
      });

      it('should select all zombies within rectangle', () => {
        const mockZombie1 = {
          x: 110,
          y: 110,
          getBounds: jest.fn().mockReturnValue({
            contains: jest.fn().mockReturnValue(true),
          }),
          getData: jest.fn().mockReturnValue({ zombieId: 'zombie-1' }),
        };
        const mockZombie2 = {
          x: 150,
          y: 150,
          getBounds: jest.fn().mockReturnValue({
            contains: jest.fn().mockReturnValue(true),
          }),
          getData: jest.fn().mockReturnValue({ zombieId: 'zombie-2' }),
        };
        (scene as any).zombieSprites = new Map([
          ['zombie-1', mockZombie1],
          ['zombie-2', mockZombie2],
        ]);
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handlePointerDown({ x: 100, y: 100, shiftKey: true });
        (scene as any).handlePointerMove({ x: 200, y: 200 });
        (scene as any).handlePointerUp({ x: 200, y: 200 });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'zombies.multiselected',
          ['zombie-1', 'zombie-2']
        );
      });

      it('should clear selection rectangle on pointer up', () => {
        (scene as any).handlePointerDown({ x: 100, y: 100, shiftKey: true });
        (scene as any).handlePointerMove({ x: 200, y: 200 });
        (scene as any).handlePointerUp({ x: 200, y: 200 });

        expect((scene as any).selectionRect).toBeNull();
      });
    });

    describe('Keyboard Shortcuts', () => {
      it('should emit build mode event when B key pressed', () => {
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handleKeyPress({ key: 'b' });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'buildmode.toggle'
        );
      });

      it('should emit crypt view event when V key pressed', () => {
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handleKeyPress({ key: 'v' });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'crypt.open'
        );
      });

      it('should emit minimap toggle event when M key pressed', () => {
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handleKeyPress({ key: 'm' });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'minimap.toggle'
        );
      });
    });
  });

  // ============================================================================
  // EVENT BRIDGE (Phaser ↔ React)
  // ============================================================================

  describe('Event Bridge', () => {
    beforeEach(() => {
      scene.create();
    });

    describe('Phaser → React Events', () => {
      it('should emit plot.clicked event to React', () => {
        const mockPlotSprite = {
          getBounds: jest.fn().mockReturnValue({
            contains: jest.fn().mockReturnValue(true),
          }),
          getData: jest.fn().mockReturnValue({ plotId: 'plot-1' }),
        };
        (scene as any).plotSprites = [mockPlotSprite];
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handlePointerDown({ x: 100, y: 100 });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'plot.clicked',
          'plot-1'
        );
      });

      it('should emit zombie.selected event to React', () => {
        const mockZombieSprite = {
          getBounds: jest.fn().mockReturnValue({
            contains: jest.fn().mockReturnValue(true),
          }),
          getData: jest.fn().mockReturnValue({ zombieId: 'zombie-1' }),
        };
        (scene as any).zombieSprites = new Map([['zombie-1', mockZombieSprite]]);
        (scene as any).events = { emit: jest.fn() };

        (scene as any).handlePointerDown({ x: 100, y: 100 });

        expect((scene as any).events.emit).toHaveBeenCalledWith(
          'zombie.selected',
          'zombie-1'
        );
      });
    });

    describe('React → Phaser Events', () => {
      it('should update sprites when farm state changes', () => {
        const newState = {
          plots: {
            'plot-1': { state: 'ready', crop: 'shambler' },
          },
        };

        (scene as any).updateFromState(newState);

        expect((scene as any).plotSprites.length).toBeGreaterThan(0);
      });

      it('should add new zombie sprite when zombie created', () => {
        const zombieData = {
          id: 'zombie-new',
          type: 'shambler',
          position: { x: 5, y: 5 },
        };

        (scene as any).onZombieCreated(zombieData);

        expect((scene as any).zombieSprites.has('zombie-new')).toBe(true);
      });

      it('should remove zombie sprite when zombie dies', () => {
        const mockZombieSprite = { destroy: jest.fn() };
        (scene as any).zombieSprites = new Map([
          ['zombie-1', mockZombieSprite],
        ]);

        (scene as any).onZombieDied('zombie-1');

        expect(mockZombieSprite.destroy).toHaveBeenCalled();
        expect((scene as any).zombieSprites.has('zombie-1')).toBe(false);
      });

      it('should update plot sprite when plot state changes', () => {
        const mockPlotSprite = { setFrame: jest.fn() };
        (scene as any).plotSprites = [mockPlotSprite];
        (scene as any).plotSpriteMap = new Map([['plot-1', mockPlotSprite]]);

        (scene as any).onPlotStateChanged('plot-1', 'ready');

        expect(mockPlotSprite.setFrame).toHaveBeenCalled();
      });
    });

    describe('State Synchronization', () => {
      it('should sync sprite positions with farm state on update', () => {
        const mockZombieSprite = { setPosition: jest.fn() };
        (scene as any).zombieSprites = new Map([
          ['zombie-1', mockZombieSprite],
        ]);
        (scene as any).farmState = {
          zombies: {
            'zombie-1': { position: { x: 10, y: 10 } },
          },
        };

        scene.update(0, 16);

        expect(mockZombieSprite.setPosition).toHaveBeenCalledWith(320, 320);
      });

      it('should handle missing sprites gracefully', () => {
        (scene as any).farmState = {
          zombies: {
            'zombie-missing': { position: { x: 5, y: 5 } },
          },
        };

        expect(() => scene.update(0, 16)).not.toThrow();
      });
    });
  });

  // ============================================================================
  // SPRITE RENDERING
  // ============================================================================

  describe('Sprite Rendering', () => {
    beforeEach(() => {
      scene.create();
    });

    describe('Layer Ordering', () => {
      it('should render background layer first', () => {
        const firstGroup = mockAdd.group.mock.calls[0][0];
        expect(firstGroup?.name).toBe('background');
      });

      it('should render UI layer last', () => {
        const lastGroup =
          mockAdd.group.mock.calls[mockAdd.group.mock.calls.length - 1][0];
        expect(lastGroup?.name).toBe('ui');
      });

      it('should render zombies above buildings', () => {
        const groups = mockAdd.group.mock.calls.map(
          (call: any) => call[0]?.name
        );
        const buildingIndex = groups.indexOf('buildings');
        const zombieIndex = groups.indexOf('zombies');

        expect(zombieIndex).toBeGreaterThan(buildingIndex);
      });
    });

    describe('Plot Sprites', () => {
      it('should create plot sprite with correct frame', () => {
        (scene as any).createPlotSprite('plot-1', { x: 5, y: 5 }, 'empty');

        expect(mockAdd.sprite).toHaveBeenCalledWith(
          160,
          160,
          'plots',
          expect.any(Number)
        );
      });

      it('should update plot sprite when state changes', () => {
        const mockPlotSprite = { setFrame: jest.fn() };
        (scene as any).plotSpriteMap = new Map([['plot-1', mockPlotSprite]]);

        (scene as any).updatePlotSprite('plot-1', 'ready');

        expect(mockPlotSprite.setFrame).toHaveBeenCalled();
      });
    });

    describe('Zombie Sprites', () => {
      it('should create zombie sprite with animation', () => {
        (scene as any).createZombieSprite('zombie-1', {
          type: 'shambler',
          position: { x: 5, y: 5 },
        });

        expect(mockAdd.sprite).toHaveBeenCalled();
      });

      it('should update zombie sprite position on movement', () => {
        const mockZombieSprite = { setPosition: jest.fn() };
        (scene as any).zombieSprites = new Map([
          ['zombie-1', mockZombieSprite],
        ]);

        (scene as any).updateZombiePosition('zombie-1', { x: 10, y: 10 });

        expect(mockZombieSprite.setPosition).toHaveBeenCalledWith(320, 320);
      });

      it('should play walk animation when zombie moves', () => {
        const mockZombieSprite = {
          setPosition: jest.fn(),
          play: jest.fn(),
        };
        (scene as any).zombieSprites = new Map([
          ['zombie-1', mockZombieSprite],
        ]);

        (scene as any).updateZombiePosition('zombie-1', { x: 10, y: 10 });

        expect(mockZombieSprite.play).toHaveBeenCalledWith(
          expect.stringContaining('walk')
        );
      });
    });

    describe('Building Sprites', () => {
      it('should create building sprite with correct size', () => {
        (scene as any).createBuildingSprite('building-1', {
          type: 'crypt',
          position: { x: 5, y: 5 },
          size: { width: 2, height: 2 },
        });

        expect(mockAdd.sprite).toHaveBeenCalled();
      });

      it('should handle rotatable buildings', () => {
        const mockBuildingSprite = { setRotation: jest.fn() };
        mockAdd.sprite.mockReturnValue(mockBuildingSprite);

        (scene as any).createBuildingSprite('building-1', {
          type: 'bone-mill',
          position: { x: 5, y: 5 },
          rotation: 90,
        });

        expect(mockBuildingSprite.setRotation).toHaveBeenCalled();
      });
    });

    describe('Resource Node Sprites', () => {
      it('should create resource node sprite', () => {
        (scene as any).createResourceSprite('resource-1', {
          type: 'bones',
          position: { x: 5, y: 5 },
        });

        expect(mockAdd.sprite).toHaveBeenCalled();
      });

      it('should update resource node when depleted', () => {
        const mockResourceSprite = { setAlpha: jest.fn() };
        (scene as any).resourceSpriteMap = new Map([
          ['resource-1', mockResourceSprite],
        ]);

        (scene as any).onResourceDepleted('resource-1');

        expect(mockResourceSprite.setAlpha).toHaveBeenCalledWith(0.5);
      });
    });
  });

  // ============================================================================
  // GRID COORDINATE CONVERSION
  // ============================================================================

  describe('Grid Coordinate Conversion', () => {
    beforeEach(() => {
      scene.create();
    });

    it('should convert grid coordinates to pixel coordinates', () => {
      const pixel = (scene as any).gridToPixel(5, 5);

      expect(pixel).toEqual({ x: 160, y: 160 });
    });

    it('should convert pixel coordinates to grid coordinates', () => {
      const grid = (scene as any).pixelToGrid(160, 160);

      expect(grid).toEqual({ x: 5, y: 5 });
    });

    it('should handle edge coordinates correctly', () => {
      const pixel = (scene as any).gridToPixel(0, 0);
      expect(pixel).toEqual({ x: 16, y: 16 });

      const pixel2 = (scene as any).gridToPixel(19, 19);
      expect(pixel2).toEqual({ x: 624, y: 624 });
    });

    it('should round pixel-to-grid conversion to nearest tile', () => {
      const grid = (scene as any).pixelToGrid(165, 165);

      expect(grid).toEqual({ x: 5, y: 5 });
    });
  });
});

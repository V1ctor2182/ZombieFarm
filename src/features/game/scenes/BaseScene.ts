/**
 * BaseScene - Abstract Base Class
 *
 * Foundation for all game scenes (FarmScene, WorldScene, CombatScene).
 * Provides shared functionality:
 * - Player character (NecromancerContainer) management
 * - Input handling (WASD/arrows + virtual joystick)
 * - Camera controls
 * - Proximity detection for interactions
 * - Scene transitions
 *
 * Adapted from Sunflowerland's BaseScene.ts
 *
 * @module features/game/scenes
 */

import Phaser from 'phaser';
import VirtualJoystickPlugin from 'phaser3-rex-plugins/plugins/virtualjoystick-plugin.js';
import { InputManager } from '../lib/InputManager';
import { ProximityDetector } from '../lib/ProximityDetector';
import { MemoryLeakChecker } from '@lib/utils';

export interface Interactable {
  id: string;
  type: 'plot' | 'zombie' | 'building' | 'resource' | 'npc' | 'portal';
  x: number;
  y: number;
  sprite?: Phaser.GameObjects.Sprite | Phaser.GameObjects.Container;
}

/**
 * BaseScene Abstract Class
 *
 * All game scenes should extend this class to get standard functionality.
 */
export abstract class BaseScene extends Phaser.Scene {
  // Player character (to be implemented in Phase 2)
  public player?: Phaser.GameObjects.Container; // Will be NecromancerContainer

  // Input systems
  public inputManager!: InputManager;
  public joystick?: VirtualJoystickPlugin;

  // Proximity detection
  public proximityDetector!: ProximityDetector;
  public interactables: Interactable[] = [];
  public nearestInteractable?: Interactable;

  // Camera
  public cameraTarget?: Phaser.GameObjects.GameObject;

  // Registry accessors
  protected gameService: any;
  protected gameState: any;
  protected farmId: number = 0;

  /**
   * Initialize scene - called automatically by Phaser
   */
  init(): void {
    // Get data from game registry
    this.gameService = this.registry.get('gameService');
    this.gameState = this.registry.get('gameState');
    this.farmId = this.registry.get('farmId') || 0;
  }

  /**
   * Create scene - called after init()
   * Subclasses should override and call super.create()
   */
  create(): void {
    // Initialize input manager
    this.inputManager = new InputManager(this);

    // Initialize proximity detector
    this.proximityDetector = new ProximityDetector(32); // 32px interaction radius

    // Set up virtual joystick for mobile
    this.setupVirtualJoystick();

    // Set up camera bounds (subclasses should override if needed)
    this.setupCamera();

    // Monitor scene for memory leaks
    MemoryLeakChecker.monitorScene(this);
  }

  /**
   * Update loop - called every frame
   */
  update(time: number, delta: number): void {
    if (!this.player) return;

    // Handle player movement
    this.handleMovement(delta);

    // Check proximity to interactables
    this.handleProximityDetection();

    // Handle action button input
    if (this.inputManager.isActionPressed()) {
      this.handleAction();
    }
  }

  /**
   * Set up virtual joystick for mobile devices
   */
  protected setupVirtualJoystick(): void {
    // Only show joystick on touch devices
    if (!this.sys.game.device.input.touch) return;

    const plugin = this.plugins.get('rexVirtualJoystick') as any;
    if (!plugin) return;

    this.joystick = plugin.add(this, {
      x: 100,
      y: this.cameras.main.height - 100,
      radius: 50,
      base: this.add.circle(0, 0, 50, 0x888888, 0.5),
      thumb: this.add.circle(0, 0, 25, 0xcccccc, 0.8),
      forceMin: 10,
    });
  }

  /**
   * Set up camera to follow player
   */
  protected setupCamera(): void {
    this.cameras.main.setZoom(1);
    this.cameras.main.fadeIn(500); // Fade in on scene start
  }

  /**
   * Make camera follow a target (usually the player)
   */
  protected setCameraFollow(target: Phaser.GameObjects.GameObject): void {
    this.cameraTarget = target;
    this.cameras.main.startFollow(target, true, 0.1, 0.1);
  }

  /**
   * Handle player movement based on input
   */
  protected handleMovement(delta: number): void {
    if (!this.player) return;

    const speed = 100; // pixels per second
    const direction = this.inputManager.getMovementDirection(this.joystick);

    if (direction.x !== 0 || direction.y !== 0) {
      // Normalize diagonal movement
      const length = Math.sqrt(direction.x * direction.x + direction.y * direction.y);
      const normalizedX = direction.x / length;
      const normalizedY = direction.y / length;

      // Move player
      const velocityX = normalizedX * speed;
      const velocityY = normalizedY * speed;

      this.player.x += velocityX * (delta / 1000);
      this.player.y += velocityY * (delta / 1000);

      // Update player animation (if NecromancerContainer)
      if ('walk' in this.player) {
        (this.player as any).walk();
      }

      // Update player facing direction
      if (velocityX < 0) {
        if ('faceLeft' in this.player) {
          (this.player as any).faceLeft();
        }
      } else if (velocityX > 0) {
        if ('faceRight' in this.player) {
          (this.player as any).faceRight();
        }
      }
    } else {
      // Player is idle
      if ('idle' in this.player) {
        (this.player as any).idle();
      }
    }
  }

  /**
   * Check proximity to interactable objects
   */
  protected handleProximityDetection(): void {
    if (!this.player) return;

    const playerPos = { x: this.player.x, y: this.player.y };
    this.nearestInteractable = this.proximityDetector.findNearest(playerPos, this.interactables);

    // Show/hide interaction prompt based on proximity
    this.updateInteractionPrompt();
  }

  /**
   * Update interaction prompt UI
   */
  protected updateInteractionPrompt(): void {
    if (this.nearestInteractable) {
      // Show "Press E to [action]" prompt
      // To be implemented with UI overlay
      this.showInteractionPrompt(this.nearestInteractable);
    } else {
      // Hide prompt
      this.hideInteractionPrompt();
    }
  }

  /**
   * Show interaction prompt (to be implemented by subclasses or UI layer)
   */
  protected showInteractionPrompt(interactable: Interactable): void {
    // Subclasses can override or dispatch to React UI
    // For now, just console log
    console.log(`Press E to interact with ${interactable.type} (${interactable.id})`);
  }

  /**
   * Hide interaction prompt
   */
  protected hideInteractionPrompt(): void {
    // Subclasses can override or dispatch to React UI
  }

  /**
   * Handle action button press (E or Space)
   */
  protected handleAction(): void {
    console.log('[BaseScene] Action pressed! nearestInteractable:', this.nearestInteractable);
    if (!this.nearestInteractable) {
      console.log('[BaseScene] No interactable nearby to interact with');
      return;
    }

    // Dispatch interaction to game service
    this.onInteract(this.nearestInteractable);
  }

  /**
   * Handle interaction with object
   * Subclasses should override to implement specific behavior
   */
  protected abstract onInteract(interactable: Interactable): void;

  /**
   * Register an interactable object
   */
  protected registerInteractable(interactable: Interactable): void {
    this.interactables.push(interactable);
  }

  /**
   * Unregister an interactable object
   */
  protected unregisterInteractable(id: string): void {
    this.interactables = this.interactables.filter((obj) => obj.id !== id);
  }

  /**
   * Switch to another scene
   */
  protected switchScene(sceneKey: string, data?: any): void {
    this.cameras.main.fadeOut(500);
    this.time.delayedCall(500, () => {
      this.scene.start(sceneKey, data);
    });
  }

  /**
   * Cleanup on scene shutdown
   */
  shutdown(): void {
    // Clean up input manager
    if (this.inputManager) {
      this.inputManager.destroy();
    }

    // Clear interactables
    this.interactables = [];
    this.nearestInteractable = undefined;
  }
}

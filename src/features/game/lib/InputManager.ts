/**
 * InputManager
 *
 * Manages player input from keyboard and virtual joystick.
 * Provides unified interface for movement and action inputs.
 *
 * @module features/game/lib
 */

import Phaser from 'phaser';

export interface MovementDirection {
  x: number; // -1 (left), 0 (none), 1 (right)
  y: number; // -1 (up), 0 (none), 1 (down)
}

/**
 * InputManager Class
 *
 * Handles all player input (keyboard + virtual joystick).
 */
export class InputManager {
  private scene: Phaser.Scene;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  private actionKey: Phaser.Input.Keyboard.Key; // E key
  private actionKeyAlt: Phaser.Input.Keyboard.Key; // Space key
  private actionPressed: boolean = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // Set up arrow keys
    this.cursors = this.scene.input.keyboard!.createCursorKeys();

    // Set up WASD keys
    this.wasd = {
      W: this.scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    // Set up action keys (E and Space)
    this.actionKey = this.scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.actionKeyAlt = this.scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Listen for action key press (use JustDown to prevent repeat firing)
    this.actionKey.on('down', () => {
      this.actionPressed = true;
    });
    this.actionKeyAlt.on('down', () => {
      this.actionPressed = true;
    });
  }

  /**
   * Get movement direction from keyboard or joystick
   */
  getMovementDirection(joystick?: any): MovementDirection {
    const direction: MovementDirection = { x: 0, y: 0 };

    // Check keyboard input (WASD and arrows)
    if (this.cursors.left.isDown || this.wasd.A.isDown) {
      direction.x = -1;
    } else if (this.cursors.right.isDown || this.wasd.D.isDown) {
      direction.x = 1;
    }

    if (this.cursors.up.isDown || this.wasd.W.isDown) {
      direction.y = -1;
    } else if (this.cursors.down.isDown || this.wasd.S.isDown) {
      direction.y = 1;
    }

    // If no keyboard input, check joystick
    if (direction.x === 0 && direction.y === 0 && joystick) {
      const joyDirection = this.getJoystickDirection(joystick);
      direction.x = joyDirection.x;
      direction.y = joyDirection.y;
    }

    return direction;
  }

  /**
   * Get direction from virtual joystick
   */
  private getJoystickDirection(joystick: any): MovementDirection {
    if (!joystick || !joystick.force) {
      return { x: 0, y: 0 };
    }

    const angle = joystick.angle; // In radians
    const force = joystick.force; // Joystick force (0-1)

    if (force < 0.1) {
      return { x: 0, y: 0 }; // Dead zone
    }

    // Convert angle to direction
    const x = Math.cos(angle);
    const y = Math.sin(angle);

    return { x, y };
  }

  /**
   * Check if action button was pressed this frame
   * (Use this in update loop, then call clearActionPressed())
   */
  isActionPressed(): boolean {
    return this.actionPressed;
  }

  /**
   * Clear action pressed state
   * Call this after handling the action to prevent repeat firing
   */
  clearActionPressed(): void {
    this.actionPressed = false;
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.actionKey.removeAllListeners();
    this.actionKeyAlt.removeAllListeners();
  }
}

/**
 * Preloader Scene
 *
 * Loads all game assets (sprites, audio, data) before game starts.
 * Shows loading bar and transitions to initial scene when complete.
 *
 * @module features/game/scenes
 */

import Phaser from 'phaser';

/**
 * Preloader Scene
 *
 * Handles asset loading and shows loading progress.
 */
export class Preloader extends Phaser.Scene {
  constructor() {
    super('Preloader');
  }

  preload(): void {
    // Create loading bar
    this.createLoadingBar();

    // TODO: Load sprite sheets
    // this.load.spritesheet('necromancer', '/assets/sprites/necromancer.png', {
    //   frameWidth: 32,
    //   frameHeight: 32,
    // });

    // TODO: Load tileset
    // this.load.image('tileset', '/assets/tiles/farm-tileset.png');

    // TODO: Load UI elements
    // this.load.image('ui-panel', '/assets/ui/panel.png');

    // For now, just load a placeholder to prevent empty load
    this.load.image('placeholder', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
  }

  create(): void {
    // Get initial scene from registry
    const initialScene = this.registry.get('initialScene') || 'FarmScene';

    // Transition to initial scene
    this.scene.start(initialScene);
  }

  /**
   * Create loading bar UI
   */
  private createLoadingBar(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a1a);

    // Loading text
    const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading...', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#ffffff',
    });
    loadingText.setOrigin(0.5);

    // Progress bar background
    const progressBarBg = this.add.rectangle(width / 2, height / 2, 400, 30, 0x222222);
    progressBarBg.setOrigin(0.5);

    // Progress bar fill
    const progressBar = this.add.rectangle(width / 2 - 200, height / 2, 0, 26, 0x4caf50);
    progressBar.setOrigin(0, 0.5);

    // Percentage text
    const percentText = this.add.text(width / 2, height / 2 + 50, '0%', {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#888888',
    });
    percentText.setOrigin(0.5);

    // Update progress bar on load progress
    this.load.on('progress', (value: number) => {
      progressBar.width = 400 * value;
      percentText.setText(`${Math.floor(value * 100)}%`);
    });

    // Update when file loads
    this.load.on('fileprogress', (file: Phaser.Loader.File) => {
      // Optional: show file name
      // loadingText.setText(`Loading: ${file.key}`);
    });

    // Complete
    this.load.on('complete', () => {
      loadingText.setText('Complete!');
      progressBar.fillColor = 0x8bc34a;
    });
  }
}

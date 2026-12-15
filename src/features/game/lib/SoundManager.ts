/**
 * SoundManager Utility
 *
 * Centralized sound effect management system with placeholder hooks.
 * Currently logs sound events to console - actual sound files can be added later.
 *
 * Features:
 * - Volume control per sound
 * - Sound categories (SFX, music, ambient)
 * - Mute/unmute controls
 * - Pre-defined sound effect hooks for common game events
 * - Phaser sound system integration (when audio assets available)
 *
 * Usage:
 * ```typescript
 * SoundManager.walk(scene);
 * SoundManager.plant(scene);
 * SoundManager.playSound(scene, 'zombie_growl', 0.8);
 * ```
 *
 * @module features/game/lib
 */

import Phaser from 'phaser';

/**
 * Sound configuration
 */
interface SoundConfig {
  id: string;
  volume: number;
  loop?: boolean;
  category?: 'sfx' | 'music' | 'ambient';
}

/**
 * SoundManager static utility class
 */
export class SoundManager {
  private static sfxVolume: number = 1.0;
  private static musicVolume: number = 0.7;
  private static ambientVolume: number = 0.5;
  private static masterVolume: number = 1.0;
  private static muted: boolean = false;

  /**
   * Play a sound effect
   *
   * @param scene - Phaser scene
   * @param soundId - Sound identifier (file name without extension)
   * @param volume - Volume multiplier (0.0 - 1.0)
   * @param loop - Whether to loop the sound
   */
  static playSound(
    scene: Phaser.Scene,
    soundId: string,
    volume: number = 1.0,
    loop: boolean = false
  ): void {
    if (this.muted) return;

    const finalVolume = volume * this.sfxVolume * this.masterVolume;

    // Check if sound is loaded in Phaser
    if (scene.sound && scene.cache.audio.exists(soundId)) {
      scene.sound.play(soundId, { volume: finalVolume, loop });
    } else {
      // Placeholder: log to console
      console.log(`[SoundManager] Playing sound: ${soundId} at volume ${finalVolume.toFixed(2)}`);
    }
  }

  /**
   * Play background music
   *
   * @param scene - Phaser scene
   * @param musicId - Music track identifier
   * @param loop - Whether to loop (default true)
   */
  static playMusic(scene: Phaser.Scene, musicId: string, loop: boolean = true): void {
    if (this.muted) return;

    const finalVolume = this.musicVolume * this.masterVolume;

    if (scene.sound && scene.cache.audio.exists(musicId)) {
      // Stop existing music
      this.stopMusic(scene);
      scene.sound.play(musicId, { volume: finalVolume, loop });
    } else {
      console.log(`[SoundManager] Playing music: ${musicId} at volume ${finalVolume.toFixed(2)}`);
    }
  }

  /**
   * Stop all music
   *
   * @param scene - Phaser scene
   */
  static stopMusic(scene: Phaser.Scene): void {
    if (scene.sound) {
      scene.sound.stopAll();
    }
  }

  /**
   * Play ambient sound
   *
   * @param scene - Phaser scene
   * @param ambientId - Ambient sound identifier
   */
  static playAmbient(scene: Phaser.Scene, ambientId: string): void {
    if (this.muted) return;

    const finalVolume = this.ambientVolume * this.masterVolume;

    if (scene.sound && scene.cache.audio.exists(ambientId)) {
      scene.sound.play(ambientId, { volume: finalVolume, loop: true });
    } else {
      console.log(`[SoundManager] Playing ambient: ${ambientId} at volume ${finalVolume.toFixed(2)}`);
    }
  }

  /**
   * Set master volume
   *
   * @param volume - Volume (0.0 - 1.0)
   */
  static setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }

  /**
   * Set SFX volume
   *
   * @param volume - Volume (0.0 - 1.0)
   */
  static setSFXVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
  }

  /**
   * Set music volume
   *
   * @param volume - Volume (0.0 - 1.0)
   */
  static setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
  }

  /**
   * Set ambient volume
   *
   * @param volume - Volume (0.0 - 1.0)
   */
  static setAmbientVolume(volume: number): void {
    this.ambientVolume = Math.max(0, Math.min(1, volume));
  }

  /**
   * Mute all sounds
   */
  static mute(): void {
    this.muted = true;
  }

  /**
   * Unmute all sounds
   */
  static unmute(): void {
    this.muted = false;
  }

  /**
   * Toggle mute
   */
  static toggleMute(): void {
    this.muted = !this.muted;
  }

  /**
   * Get mute state
   */
  static isMuted(): boolean {
    return this.muted;
  }

  // ============================
  // Pre-defined Sound Effects
  // ============================

  /**
   * Walking/footstep sound
   */
  static walk(scene: Phaser.Scene): void {
    this.playSound(scene, 'footstep', 0.3);
  }

  /**
   * Planting/digging sound
   */
  static plant(scene: Phaser.Scene): void {
    this.playSound(scene, 'dig', 0.5);
  }

  /**
   * Harvesting zombie sound
   */
  static harvest(scene: Phaser.Scene): void {
    this.playSound(scene, 'zombie_emerge', 0.7);
  }

  /**
   * Zombie growl sound
   */
  static zombieGrowl(scene: Phaser.Scene): void {
    this.playSound(scene, 'zombie_growl', 0.6);
  }

  /**
   * Zombie feeding sound
   */
  static feed(scene: Phaser.Scene): void {
    this.playSound(scene, 'feed', 0.5);
  }

  /**
   * Attack/sword swing sound
   */
  static attack(scene: Phaser.Scene): void {
    this.playSound(scene, 'sword_swing', 0.6);
  }

  /**
   * Hit/impact sound
   */
  static hit(scene: Phaser.Scene): void {
    this.playSound(scene, 'impact', 0.7);
  }

  /**
   * Damage taken sound
   */
  static damageTaken(scene: Phaser.Scene): void {
    this.playSound(scene, 'damage_taken', 0.6);
  }

  /**
   * Death sound
   */
  static death(scene: Phaser.Scene): void {
    this.playSound(scene, 'death', 0.8);
  }

  /**
   * Victory fanfare sound
   */
  static victory(scene: Phaser.Scene): void {
    this.playSound(scene, 'victory_fanfare', 0.8);
  }

  /**
   * Defeat sound
   */
  static defeat(scene: Phaser.Scene): void {
    this.playSound(scene, 'defeat', 0.7);
  }

  /**
   * Button click sound
   */
  static buttonClick(scene: Phaser.Scene): void {
    this.playSound(scene, 'button_click', 0.4);
  }

  /**
   * Menu open sound
   */
  static menuOpen(scene: Phaser.Scene): void {
    this.playSound(scene, 'menu_open', 0.5);
  }

  /**
   * Menu close sound
   */
  static menuClose(scene: Phaser.Scene): void {
    this.playSound(scene, 'menu_close', 0.5);
  }

  /**
   * Notification/alert sound
   */
  static notification(scene: Phaser.Scene): void {
    this.playSound(scene, 'notification', 0.6);
  }

  /**
   * Level up sound
   */
  static levelUp(scene: Phaser.Scene): void {
    this.playSound(scene, 'level_up', 0.8);
  }

  /**
   * Resource gathered sound
   */
  static resourceGathered(scene: Phaser.Scene): void {
    this.playSound(scene, 'resource_gather', 0.5);
  }

  /**
   * Building constructed sound
   */
  static buildingConstructed(scene: Phaser.Scene): void {
    this.playSound(scene, 'building_constructed', 0.6);
  }

  /**
   * Portal/travel sound
   */
  static travel(scene: Phaser.Scene): void {
    this.playSound(scene, 'portal', 0.7);
  }

  /**
   * Magic cast sound
   */
  static cast(scene: Phaser.Scene): void {
    this.playSound(scene, 'magic_cast', 0.7);
  }

  /**
   * Poison/toxic effect sound
   */
  static poison(scene: Phaser.Scene): void {
    this.playSound(scene, 'poison', 0.5);
  }

  /**
   * Fire/burning sound
   */
  static fire(scene: Phaser.Scene): void {
    this.playSound(scene, 'fire', 0.6);
  }

  /**
   * Explosion sound
   */
  static explosion(scene: Phaser.Scene): void {
    this.playSound(scene, 'explosion', 0.9);
  }

  /**
   * Heal sound
   */
  static heal(scene: Phaser.Scene): void {
    this.playSound(scene, 'heal', 0.6);
  }
}

/**
 * Load placeholder sound assets for development
 * Call this in the Preloader scene once sound files are added
 *
 * @param scene - Phaser scene (Preloader)
 */
export function loadSoundAssets(scene: Phaser.Scene): void {
  // TODO: Add actual sound file loading when assets are available
  // Example:
  // scene.load.audio('footstep', 'assets/sounds/footstep.mp3');
  // scene.load.audio('dig', 'assets/sounds/dig.mp3');
  // ... etc.

  console.log('[SoundManager] Sound assets not yet loaded (placeholder mode)');
}

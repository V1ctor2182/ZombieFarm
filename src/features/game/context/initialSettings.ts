/**
 * Initial Settings State Factory
 *
 * Creates the default settings state and provides
 * localStorage persistence utilities.
 */

import type { SettingsState } from '../../../types/global';

/**
 * Create initial settings state
 * Attempts to load from localStorage first
 */
export function createInitialSettings(): SettingsState {
  // Try to load settings from localStorage
  const savedSettings = loadSettings();
  if (savedSettings) {
    return savedSettings;
  }

  // Default settings
  return {
    audio: {
      musicVolume: 70,
      sfxVolume: 80,
      muted: false,
    },
    graphics: {
      quality: 'high',
      particles: true,
      shadows: true,
      animations: true,
    },
    gameplay: {
      autosave: true,
      notifications: true,
      tutorialCompleted: false,
    },
  };
}

/**
 * Load settings from localStorage
 */
export function loadSettings(): SettingsState | null {
  try {
    const saved = localStorage.getItem('zf-settings');
    if (saved) {
      return JSON.parse(saved) as SettingsState;
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
  return null;
}

/**
 * Save settings to localStorage
 */
export function saveSettings(settings: SettingsState): void {
  try {
    localStorage.setItem('zf-settings', JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}

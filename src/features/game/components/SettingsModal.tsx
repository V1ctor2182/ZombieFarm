/**
 * SettingsModal Component
 *
 * Full-screen modal for game settings and preferences.
 * Supports audio, graphics, and gameplay settings with persistence.
 *
 * Features:
 * - Audio tab: music volume, SFX volume, mute toggle
 * - Graphics tab: quality preset, particles, shadows, animations
 * - Gameplay tab: autosave, notifications
 * - Persists to localStorage on save
 *
 * @module features/game/components
 */

import React, { useState } from 'react';
import { Modal } from '@components/ui/Modal';
import { Button } from '@components/ui/Button';
import { Tabs } from '@components/ui/Tabs';
import { Slider } from '@components/ui/Slider';
import { Dropdown } from '@components/ui/Dropdown';
import { useGameSelector, useGameDispatch } from '../GameProvider';
import type { SettingsState } from '@types/global';

export interface SettingsModalProps {
  /** Is modal open? */
  open: boolean;
  /** Close modal callback */
  onClose: () => void;
}

/**
 * SettingsModal component
 */
export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose }) => {
  const dispatch = useGameDispatch();
  const currentSettings = useGameSelector((state) => state.context.settings);

  // Local state for settings (until saved)
  const [localSettings, setLocalSettings] = useState<SettingsState>(currentSettings);

  // Reset local settings when modal opens
  React.useEffect(() => {
    if (open) {
      setLocalSettings(currentSettings);
    }
  }, [open, currentSettings]);

  // Handle save
  const handleSave = () => {
    dispatch({
      type: 'settings.updated',
      payload: {
        settings: localSettings,
        timestamp: Date.now(),
      },
    });
    onClose();
  };

  // Handle cancel
  const handleCancel = () => {
    setLocalSettings(currentSettings);
    onClose();
  };

  // Update audio settings
  const updateAudio = (updates: Partial<SettingsState['audio']>) => {
    setLocalSettings((prev) => ({
      ...prev,
      audio: { ...prev.audio, ...updates },
    }));
  };

  // Update graphics settings
  const updateGraphics = (updates: Partial<SettingsState['graphics']>) => {
    setLocalSettings((prev) => ({
      ...prev,
      graphics: { ...prev.graphics, ...updates },
    }));
  };

  // Update gameplay settings
  const updateGameplay = (updates: Partial<SettingsState['gameplay']>) => {
    setLocalSettings((prev) => ({
      ...prev,
      gameplay: { ...prev.gameplay, ...updates },
    }));
  };

  // Tab content
  const audioTab = (
    <div className="space-y-6">
      <div>
        <label className="block text-dark-text mb-2">Music Volume</label>
        <Slider
          min={0}
          max={100}
          value={localSettings.audio.musicVolume}
          onChange={(value) => updateAudio({ musicVolume: value })}
          disabled={localSettings.audio.muted}
        />
        <span className="text-sm text-dark-textDim">{localSettings.audio.musicVolume}%</span>
      </div>

      <div>
        <label className="block text-dark-text mb-2">Sound Effects Volume</label>
        <Slider
          min={0}
          max={100}
          value={localSettings.audio.sfxVolume}
          onChange={(value) => updateAudio({ sfxVolume: value })}
          disabled={localSettings.audio.muted}
        />
        <span className="text-sm text-dark-textDim">{localSettings.audio.sfxVolume}%</span>
      </div>

      <div>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={localSettings.audio.muted}
            onChange={(e) => updateAudio({ muted: e.target.checked })}
            className="w-4 h-4"
          />
          <span className="text-dark-text">Mute All Audio</span>
        </label>
      </div>
    </div>
  );

  const graphicsTab = (
    <div className="space-y-6">
      <div>
        <label className="block text-dark-text mb-2">Graphics Quality</label>
        <Dropdown
          value={localSettings.graphics.quality}
          onChange={(value) => updateGraphics({ quality: value as 'low' | 'medium' | 'high' })}
          options={[
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
          ]}
        />
      </div>

      <div>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={localSettings.graphics.particles}
            onChange={(e) => updateGraphics({ particles: e.target.checked })}
            className="w-4 h-4"
          />
          <span className="text-dark-text">Enable Particle Effects</span>
        </label>
      </div>

      <div>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={localSettings.graphics.shadows}
            onChange={(e) => updateGraphics({ shadows: e.target.checked })}
            className="w-4 h-4"
          />
          <span className="text-dark-text">Enable Shadows</span>
        </label>
      </div>

      <div>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={localSettings.graphics.animations}
            onChange={(e) => updateGraphics({ animations: e.target.checked })}
            className="w-4 h-4"
          />
          <span className="text-dark-text">Enable Animations</span>
        </label>
      </div>
    </div>
  );

  const gameplayTab = (
    <div className="space-y-6">
      <div>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={localSettings.gameplay.autosave}
            onChange={(e) => updateGameplay({ autosave: e.target.checked })}
            className="w-4 h-4"
          />
          <span className="text-dark-text">Enable Autosave (every 30 seconds)</span>
        </label>
      </div>

      <div>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={localSettings.gameplay.notifications}
            onChange={(e) => updateGameplay({ notifications: e.target.checked })}
            className="w-4 h-4"
          />
          <span className="text-dark-text">Enable Notifications</span>
        </label>
      </div>

      <div className="mt-8 p-4 bg-dark-surface rounded">
        <h3 className="text-dark-text font-bold mb-2">Keyboard Shortcuts</h3>
        <ul className="text-sm text-dark-textDim space-y-1">
          <li><span className="font-mono bg-dark-bg px-2 py-1 rounded">E</span> - Interact with plots/zombies</li>
          <li><span className="font-mono bg-dark-bg px-2 py-1 rounded">WASD / Arrows</span> - Move character</li>
          <li><span className="font-mono bg-dark-bg px-2 py-1 rounded">Escape</span> - Close modals</li>
          <li><span className="font-mono bg-dark-bg px-2 py-1 rounded">Space</span> - Pause game</li>
        </ul>
      </div>
    </div>
  );

  return (
    <Modal open={open} onClose={handleCancel} title="Settings" size="lg">
      <Tabs
        tabs={[
          { id: 'audio', label: 'Audio', content: audioTab },
          { id: 'graphics', label: 'Graphics', content: graphicsTab },
          { id: 'gameplay', label: 'Gameplay', content: gameplayTab },
        ]}
        defaultTab="audio"
      />

      {/* Footer Actions */}
      <div className="flex justify-end space-x-4 mt-6 pt-6 border-t border-dark-border">
        <Button onClick={handleCancel} variant="secondary">
          Cancel
        </Button>
        <Button onClick={handleSave} variant="primary">
          Save Settings
        </Button>
      </div>
    </Modal>
  );
};

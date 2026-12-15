/**
 * UI Actions
 *
 * XState actions for UI state management:
 * - Modal opening and closing
 * - Settings updates
 */

import { assign } from 'xstate';
import type { GameState } from '../../../types/global';
import type { GameEvent } from '../../../types/events';
import { saveSettings } from '../context/initialSettings';

/**
 * Open modal
 * Sets active modal and stores modal data (e.g., plotId)
 */
export const openModal = assign({
  ui: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'modal.opened') return context.ui;

    const { modalType, data } = event.payload;

    return {
      ...context.ui,
      activeModal: modalType,
      selectedPlotId: data?.plotId || null,
    };
  },
});

/**
 * Close modal
 * Clears active modal and selected IDs
 */
export const closeModal = assign({
  ui: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'modal.closed') return context.ui;

    return {
      ...context.ui,
      activeModal: null,
      selectedPlotId: null,
    };
  },
});

/**
 * Update settings
 * Updates settings state and persists to localStorage
 */
export const updateSettings = assign({
  settings: ({ context, event }: { context: GameState; event: GameEvent }) => {
    if (event.type !== 'settings.updated') return context.settings;

    const updatedSettings = {
      ...context.settings,
      ...event.payload.settings,
    };

    // Persist to localStorage
    saveSettings(updatedSettings);

    return updatedSettings;
  },
});

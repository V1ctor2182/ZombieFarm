/**
 * Initial UI State Factory
 *
 * Creates the default UI state with:
 * - No active modal
 * - Empty notifications
 * - No selections
 */

import type { UIState } from '../../../types/ui';

/**
 * Create initial UI state
 */
export function createInitialUI(): UIState {
  return {
    activeModal: null,
    notifications: [],
    activePanels: [],
    selectedZombieId: null,
    selectedPlotId: null,
    selectedBuildingId: null,
  };
}

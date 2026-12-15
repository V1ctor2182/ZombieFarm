/**
 * useAutosave Hook
 *
 * Implements autosave functionality based on settings.
 * Saves the game every 30 seconds if autosave is enabled.
 *
 * @module features/game/hooks
 */

import { useEffect } from 'react';
import { useGameSelector, useGameDispatch } from '../GameProvider';

const AUTOSAVE_INTERVAL = 30000; // 30 seconds

/**
 * useAutosave Hook
 *
 * Automatically saves the game at regular intervals if enabled in settings.
 */
export function useAutosave(): void {
  const dispatch = useGameDispatch();
  const autosaveEnabled = useGameSelector((state) => state.context.settings.gameplay.autosave);

  useEffect(() => {
    if (!autosaveEnabled) {
      return;
    }

    const interval = setInterval(() => {
      dispatch({
        type: 'game.saved',
        payload: { timestamp: Date.now() },
      });

      // Optional: Log autosave for debugging
      if (process.env.NODE_ENV === 'development') {
        console.log('[Autosave] Game saved at', new Date().toLocaleTimeString());
      }
    }, AUTOSAVE_INTERVAL);

    return () => {
      clearInterval(interval);
    };
  }, [autosaveEnabled, dispatch]);
}

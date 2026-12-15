/**
 * Initial Time State Factory
 *
 * Creates the default time state starting at day 1,
 * 6 AM (daytime), spring season, clear weather.
 */

import type { TimeState } from '../../../types/global';
import { Season, Weather } from '../../../types/global';

/**
 * Create initial time state
 */
export function createInitialTime(): TimeState {
  const now = Date.now();
  return {
    day: 1,
    hour: 6, // Start at 6 AM (daytime)
    minute: 0,
    season: Season.SPRING,
    isDaytime: true,
    weather: Weather.CLEAR,
    lastUpdate: now,
  };
}

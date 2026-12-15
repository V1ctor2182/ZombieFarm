/**
 * Initial Save Metadata Factory
 *
 * Creates the default save metadata with version,
 * creation timestamp, and play time tracking.
 */

import type { SaveMetadata } from '../../../types/global';

/**
 * Create initial save metadata
 */
export function createInitialMeta(): SaveMetadata {
  const now = Date.now();
  return {
    version: '1.0.0',
    createdAt: now,
    lastSavedAt: now,
    totalPlayTime: 0,
  };
}

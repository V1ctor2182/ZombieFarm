/**
 * Time System Service
 *
 * Implements day/night cycle per DOMAIN-FARM.md:
 * - Full cycle: 30 min real-time (20 min day, 10 min night)
 * - 4 phases: Dawn (5 min), Day (10 min), Dusk (5 min), Night (10 min)
 * - Time-based modifiers (growth speed, zombie activity)
 * - Visual state tracking for Phaser integration
 * - Offline time calculation
 *
 * Integration points:
 * - growth.ts: Apply time-of-day modifiers to growth speed
 * - zombieAI.ts: Change zombie behavior based on time
 * - offlineProgress.ts: Calculate elapsed time offline
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/**
 * Time Phase Enum
 *
 * The four phases of the day/night cycle.
 */
export enum TimePhase {
  DAWN = 'dawn',
  DAY = 'day',
  DUSK = 'dusk',
  NIGHT = 'night',
}

/**
 * Time State
 *
 * Complete state of the game clock.
 */
export interface TimeState {
  /** Current phase of day */
  currentPhase: TimePhase;

  /** Progress through current phase (0-100%) */
  phaseProgress: number;

  /** Progress through full cycle (0-100%) */
  cycleProgress: number;

  /** Last update timestamp (ms since epoch) */
  lastUpdateTime: number;

  /** Sky color for rendering (hex) */
  skyColor: string;

  /** Ambient light level (0-100%) */
  ambientLightLevel: number;
}

/**
 * Time Modifiers
 *
 * Gameplay modifiers based on time of day.
 */
export interface TimeModifiers {
  /** Growth speed multiplier (1.0 = normal) */
  growthSpeedMultiplier: number;

  /** Zombie activity multiplier (1.0 = normal) */
  zombieActivityMultiplier: number;
}

// ============================================================================
// TIME CONSTANTS
// ============================================================================

/** Full day/night cycle duration (30 min real-time) */
const FULL_CYCLE_MS = 30 * 60 * 1000;

/** Duration of each phase (ms) */
const PHASE_DURATIONS: Record<TimePhase, number> = {
  [TimePhase.DAWN]: 5 * 60 * 1000, // 5 minutes
  [TimePhase.DAY]: 10 * 60 * 1000, // 10 minutes
  [TimePhase.DUSK]: 5 * 60 * 1000, // 5 minutes
  [TimePhase.NIGHT]: 10 * 60 * 1000, // 10 minutes
};

/** Phase order */
const PHASE_ORDER: TimePhase[] = [
  TimePhase.DAWN,
  TimePhase.DAY,
  TimePhase.DUSK,
  TimePhase.NIGHT,
];

/** Sky colors for each phase */
const SKY_COLORS: Record<TimePhase, string> = {
  [TimePhase.DAWN]: '#8B4789', // Purple/pink sunrise
  [TimePhase.DAY]: '#87CEEB', // Bright blue
  [TimePhase.DUSK]: '#FF6B35', // Orange/red sunset
  [TimePhase.NIGHT]: '#1A1A2E', // Dark blue/black
};

/** Ambient light levels (0-100%) */
const LIGHT_LEVELS: Record<TimePhase, number> = {
  [TimePhase.DAWN]: 50,
  [TimePhase.DAY]: 100,
  [TimePhase.DUSK]: 50,
  [TimePhase.NIGHT]: 20,
};

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * Initialize Time State
 *
 * Creates initial time state starting at dawn.
 *
 * @returns Initial time state
 */
export function initializeTimeState(): TimeState {
  return {
    currentPhase: TimePhase.DAWN,
    phaseProgress: 0,
    cycleProgress: 0,
    lastUpdateTime: Date.now(),
    skyColor: SKY_COLORS[TimePhase.DAWN],
    ambientLightLevel: LIGHT_LEVELS[TimePhase.DAWN],
  };
}

// ============================================================================
// TIME PROGRESSION
// ============================================================================

/**
 * Update Time State
 *
 * Advances time by delta and handles phase transitions.
 *
 * @param timeState - Current time state
 * @param deltaMs - Time elapsed in milliseconds
 * @returns Updated time state
 */
export function updateTime(timeState: TimeState, deltaMs: number): TimeState {
  // No change if zero time
  if (deltaMs === 0) {
    return timeState;
  }

  // Calculate total elapsed time in current cycle
  const currentPhaseIndex = PHASE_ORDER.indexOf(timeState.currentPhase);
  const currentPhaseDuration = PHASE_DURATIONS[timeState.currentPhase];

  // Calculate ms elapsed in current phase
  const msIntoPhase = (timeState.phaseProgress / 100) * currentPhaseDuration;
  const newMsIntoPhase = msIntoPhase + deltaMs;

  // Calculate how many ms into the cycle we are
  let cycleMs = 0;
  for (let i = 0; i < currentPhaseIndex; i++) {
    cycleMs += PHASE_DURATIONS[PHASE_ORDER[i]];
  }
  cycleMs += msIntoPhase;

  // Add delta
  cycleMs += deltaMs;

  // Handle cycle wraparound (multiple full cycles)
  cycleMs = cycleMs % FULL_CYCLE_MS;

  // Determine new phase and progress
  let accumulatedMs = 0;
  let newPhase = TimePhase.DAWN;
  let msIntoNewPhase = 0;

  for (const phase of PHASE_ORDER) {
    const phaseDuration = PHASE_DURATIONS[phase];
    if (cycleMs < accumulatedMs + phaseDuration) {
      newPhase = phase;
      msIntoNewPhase = cycleMs - accumulatedMs;
      break;
    }
    accumulatedMs += phaseDuration;
  }

  const newPhaseDuration = PHASE_DURATIONS[newPhase];
  const newPhaseProgress = (msIntoNewPhase / newPhaseDuration) * 100;
  const newCycleProgress = (cycleMs / FULL_CYCLE_MS) * 100;

  return {
    currentPhase: newPhase,
    phaseProgress: newPhaseProgress,
    cycleProgress: newCycleProgress,
    lastUpdateTime: Date.now(),
    skyColor: SKY_COLORS[newPhase],
    ambientLightLevel: LIGHT_LEVELS[newPhase],
  };
}

// ============================================================================
// TIME GETTERS
// ============================================================================

/**
 * Get Current Time of Day
 *
 * Returns the current phase.
 *
 * @param timeState - Time state
 * @returns Current time phase
 */
export function getCurrentTimeOfDay(timeState: TimeState): TimePhase {
  return timeState.currentPhase;
}

/**
 * Get Time Progress
 *
 * Returns progress through current phase (0-100%).
 *
 * @param timeState - Time state
 * @returns Phase progress percentage
 */
export function getTimeProgress(timeState: TimeState): number {
  return timeState.phaseProgress;
}

/**
 * Calculate Elapsed Game Time
 *
 * Converts real-time to game-time.
 * Currently 1:1 ratio (30 min real = 30 min game for one cycle).
 *
 * @param realTimeMs - Real time elapsed in milliseconds
 * @returns Game time elapsed in milliseconds
 */
export function calculateElapsedGameTime(realTimeMs: number): number {
  // For now, 1:1 ratio
  // Can be adjusted for different time scales later
  return realTimeMs;
}

// ============================================================================
// TIME MODIFIERS
// ============================================================================

/**
 * Get Time Modifiers
 *
 * Returns gameplay modifiers based on current time of day.
 *
 * Per DOMAIN-FARM.md:
 * - Night: Zombie growth speed +10%, zombie activity +20%
 * - Day: Zombie growth speed -5%, zombie activity -10%
 * - Dawn/Dusk: Normal (1.0x)
 *
 * @param timeState - Time state
 * @returns Time-based modifiers
 */
export function getTimeModifiers(timeState: TimeState): TimeModifiers {
  const phase = timeState.currentPhase;

  switch (phase) {
    case TimePhase.NIGHT:
      return {
        growthSpeedMultiplier: 1.1, // +10% faster growth
        zombieActivityMultiplier: 1.2, // +20% more active
      };

    case TimePhase.DAY:
      return {
        growthSpeedMultiplier: 0.95, // -5% slower growth (bright sun)
        zombieActivityMultiplier: 0.9, // -10% less active (lazy in daylight)
      };

    case TimePhase.DAWN:
    case TimePhase.DUSK:
    default:
      return {
        growthSpeedMultiplier: 1.0, // Normal
        zombieActivityMultiplier: 1.0, // Normal
      };
  }
}

// ============================================================================
// INTEGRATION HELPERS
// ============================================================================

/**
 * Apply Time Modifier to Growth Time
 *
 * Applies time-of-day modifier to base growth time.
 *
 * @param baseGrowthTimeMs - Base growth time
 * @param timeState - Current time state
 * @returns Modified growth time
 */
export function applyTimeToGrowth(
  baseGrowthTimeMs: number,
  timeState: TimeState,
): number {
  const modifiers = getTimeModifiers(timeState);
  return baseGrowthTimeMs / modifiers.growthSpeedMultiplier;
}

/**
 * Get Zombie Activity Multiplier
 *
 * Returns zombie activity multiplier for AI behavior.
 *
 * @param timeState - Time state
 * @returns Activity multiplier
 */
export function getZombieActivityMultiplier(timeState: TimeState): number {
  const modifiers = getTimeModifiers(timeState);
  return modifiers.zombieActivityMultiplier;
}

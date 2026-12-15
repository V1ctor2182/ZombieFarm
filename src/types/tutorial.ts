/**
 * Tutorial Type Definitions
 *
 * Defines types for the tutorial/onboarding system.
 * Tracks player progress through the initial tutorial experience.
 *
 * @see Zombie-Farm-PRD.md Section 2: Tutorial and Onboarding
 */

/**
 * Tutorial Step
 *
 * Individual steps in the tutorial sequence.
 * These guide new players through core game mechanics.
 */
export enum TutorialStep {
  // Initial Onboarding
  WELCOME = 'welcome',
  PLANT_FIRST_ZOMBIE = 'plant_first_zombie',
  WATER_PLOT = 'water_plot',
  WAIT_FOR_GROWTH = 'wait_for_growth',
  HARVEST_ZOMBIE = 'harvest_zombie',

  // Farm Management
  FEED_ZOMBIE = 'feed_zombie',
  VIEW_CRYPT = 'view_crypt',
  MANAGE_HAPPINESS = 'manage_happiness',
  GATHER_RESOURCES = 'gather_resources',
  BUILD_STRUCTURE = 'build_structure',

  // Combat Introduction
  FIRST_BATTLE = 'first_battle',
  SQUAD_SELECTION = 'squad_selection',
  BATTLE_VICTORY = 'battle_victory',

  // Advanced Features
  EXPLORE_FARM = 'explore_farm',
  UNLOCK_TECH = 'unlock_tech',
  DISCOVER_ISLAND = 'discover_island',

  // Completion
  COMPLETED = 'completed',
}

/**
 * Tutorial State
 *
 * Current state of the tutorial system.
 */
export interface TutorialState {
  /** Current active tutorial step (null if no tutorial active) */
  readonly currentStep: TutorialStep | null;

  /** All tutorial steps completed so far */
  readonly completedSteps: ReadonlyArray<TutorialStep>;

  /** Is tutorial currently active/running? */
  readonly isActive: boolean;

  /** Has player skipped the tutorial? */
  readonly skipped: boolean;

  /** When tutorial was started (timestamp) */
  readonly startedAt: number | null;

  /** When tutorial was completed (timestamp) */
  readonly completedAt: number | null;
}

/**
 * Tutorial Configuration
 *
 * Configuration for a single tutorial step.
 */
export interface TutorialStepConfig {
  /** Step ID */
  readonly id: TutorialStep;

  /** Step title */
  readonly title: string;

  /** Step description/instructions */
  readonly description: string;

  /** Optional highlight target (element ID or selector) */
  readonly highlightTarget?: string;

  /** Can this step be skipped? */
  readonly skippable: boolean;

  /** Completion requirements */
  readonly completionRequirements: TutorialCompletionRequirements;

  /** Next step (null = end of tutorial) */
  readonly nextStep: TutorialStep | null;
}

/**
 * Tutorial Completion Requirements
 *
 * What must happen for a tutorial step to be considered complete.
 */
export interface TutorialCompletionRequirements {
  /** Required game events to be emitted */
  readonly events?: ReadonlyArray<string>;

  /** Required state conditions (checked via predicates) */
  readonly stateConditions?: ReadonlyArray<string>;

  /** Required UI interactions */
  readonly uiInteractions?: ReadonlyArray<string>;

  /** Manual confirmation required? */
  readonly manualConfirmation?: boolean;
}

/**
 * Tutorial Progress
 *
 * Overall tutorial completion progress.
 */
export interface TutorialProgress {
  /** Total steps in tutorial */
  readonly totalSteps: number;

  /** Number of completed steps */
  readonly completedCount: number;

  /** Completion percentage (0-100) */
  readonly completionPercent: number;

  /** Is tutorial complete? */
  readonly isComplete: boolean;
}

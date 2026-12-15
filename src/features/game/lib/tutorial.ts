/**
 * Tutorial System
 *
 * Manages tutorial state, step progression, and completion tracking.
 * Provides a guided onboarding experience for new players.
 *
 * @module features/game/lib/tutorial
 */

import type { GameState } from '../../../types/global';
import type { GameEvent } from '../../../types/events';

/**
 * Tutorial Step
 *
 * Represents a single step in the tutorial sequence.
 */
export enum TutorialStep {
  /** Welcome message and introduction */
  WELCOME = 'welcome',

  /** Plant your first zombie seed */
  PLANT_FIRST_ZOMBIE = 'plant_first_zombie',

  /** Water a planted plot */
  WATER_PLOT = 'water_plot',

  /** Wait for zombie to grow */
  WAIT_FOR_GROWTH = 'wait_for_growth',

  /** Harvest a mature zombie */
  HARVEST_ZOMBIE = 'harvest_zombie',

  /** View the Crypt management panel */
  VIEW_CRYPT = 'view_crypt',

  /** Complete first battle */
  FIRST_BATTLE = 'first_battle',

  /** Explore the farm */
  EXPLORE_FARM = 'explore_farm',

  /** Tutorial complete */
  COMPLETED = 'completed',
}

/**
 * Tutorial State
 *
 * Tracks the current state of the tutorial.
 */
export interface TutorialState {
  /** Is tutorial active? */
  active: boolean;

  /** Current tutorial step (null if tutorial not started or completed) */
  currentStep: TutorialStep | null;

  /** All completed tutorial steps */
  completedSteps: TutorialStep[];

  /** Was tutorial skipped by player? */
  skipped: boolean;

  /** Timestamp when tutorial was started */
  startedAt: number | null;

  /** Timestamp when tutorial was completed */
  completedAt: number | null;
}

/**
 * Tutorial Step Info
 *
 * Information about a tutorial step for display.
 */
export interface TutorialStepInfo {
  /** Step ID */
  step: TutorialStep;

  /** Step title */
  title: string;

  /** Step description */
  description: string;

  /** Objective text */
  objective: string;

  /** Hint text */
  hint?: string;

  /** Is this step completed? */
  isCompleted: boolean;

  /** Is this the current step? */
  isCurrent: boolean;
}

/**
 * Tutorial Step Definitions
 *
 * Maps tutorial steps to their display information.
 */
const TUTORIAL_STEP_DEFINITIONS: Record<
  TutorialStep,
  {
    title: string;
    description: string;
    objective: string;
    hint?: string;
  }
> = {
  [TutorialStep.WELCOME]: {
    title: 'Welcome, Necromancer',
    description: 'Welcome to your farm! Here you will raise undead zombies and command them in battle.',
    objective: 'Get started with your necromantic journey',
    hint: 'Click anywhere to continue',
  },
  [TutorialStep.PLANT_FIRST_ZOMBIE]: {
    title: 'Plant Your First Zombie',
    description:
      'Zombies grow from seeds planted in plots. Walk up to an empty plot and press E to plant a seed.',
    objective: 'Plant a zombie seed in an empty plot',
    hint: 'Use WASD or Arrow keys to move, press E near a plot to interact',
  },
  [TutorialStep.WATER_PLOT]: {
    title: 'Water the Plot',
    description: 'Watering a plot reduces its growth time by 25%. Use Blood Water to speed up zombie growth.',
    objective: 'Water your planted plot with Blood Water',
    hint: 'You can water plots that have seeds planted',
  },
  [TutorialStep.WAIT_FOR_GROWTH]: {
    title: 'Wait for Growth',
    description: 'Zombies take time to grow. The growth bar shows how close your zombie is to maturity.',
    objective: 'Wait for your zombie to finish growing',
    hint: 'Zombies grow faster when watered and fertilized',
  },
  [TutorialStep.HARVEST_ZOMBIE]: {
    title: 'Harvest Your Zombie',
    description: 'When a zombie is ready, interact with the plot to harvest it. Your zombie will join your active roster!',
    objective: 'Harvest your first zombie from the plot',
    hint: 'Press E on a ready plot to harvest',
  },
  [TutorialStep.VIEW_CRYPT]: {
    title: 'Visit the Crypt',
    description: 'The Crypt stores excess zombies when your farm is at capacity. Zombies in the Crypt do not decay.',
    objective: 'Open the Crypt management panel',
    hint: 'Press V to open the Crypt, or click the Crypt building',
  },
  [TutorialStep.FIRST_BATTLE]: {
    title: 'First Battle',
    description: 'Send your zombies to raid locations for rewards! Select zombies and start a battle.',
    objective: 'Complete your first raid',
    hint: 'Click on the World Map to choose a location to raid',
  },
  [TutorialStep.EXPLORE_FARM]: {
    title: 'Explore Your Farm',
    description: 'Get familiar with your farm, buildings, and controls. Experiment with different features!',
    objective: 'Explore the farm at your own pace',
    hint: 'Check the help menu (H) for keyboard shortcuts',
  },
  [TutorialStep.COMPLETED]: {
    title: 'Tutorial Complete',
    description: 'Congratulations! You now know the basics of necromancy. Go forth and build your undead army!',
    objective: 'Begin your journey',
  },
};

/**
 * Tutorial Step Order
 *
 * Defines the sequence of tutorial steps.
 */
const TUTORIAL_STEP_ORDER: TutorialStep[] = [
  TutorialStep.WELCOME,
  TutorialStep.PLANT_FIRST_ZOMBIE,
  TutorialStep.WATER_PLOT,
  TutorialStep.WAIT_FOR_GROWTH,
  TutorialStep.HARVEST_ZOMBIE,
  TutorialStep.VIEW_CRYPT,
  TutorialStep.FIRST_BATTLE,
  TutorialStep.EXPLORE_FARM,
  TutorialStep.COMPLETED,
];

/**
 * Initialize tutorial state
 *
 * Creates a new tutorial state for a new player.
 *
 * @returns Initial tutorial state
 */
export function initializeTutorial(): TutorialState {
  return {
    active: true,
    currentStep: TutorialStep.WELCOME,
    completedSteps: [],
    skipped: false,
    startedAt: Date.now(),
    completedAt: null,
  };
}

/**
 * Get tutorial step info
 *
 * Returns display information for a specific tutorial step.
 *
 * @param step - Tutorial step
 * @param tutorialState - Current tutorial state
 * @returns Step information
 */
export function getTutorialStepInfo(step: TutorialStep, tutorialState: TutorialState): TutorialStepInfo {
  const definition = TUTORIAL_STEP_DEFINITIONS[step];

  return {
    step,
    ...definition,
    isCompleted: tutorialState.completedSteps.includes(step),
    isCurrent: tutorialState.currentStep === step,
  };
}

/**
 * Get current tutorial step info
 *
 * Returns information about the current tutorial step.
 *
 * @param tutorialState - Current tutorial state
 * @returns Current step info (null if no current step)
 */
export function getCurrentTutorialStepInfo(tutorialState: TutorialState): TutorialStepInfo | null {
  if (!tutorialState.currentStep) return null;

  return getTutorialStepInfo(tutorialState.currentStep, tutorialState);
}

/**
 * Get all tutorial steps with progress
 *
 * Returns all tutorial steps with completion/current status.
 *
 * @param tutorialState - Current tutorial state
 * @returns Array of all tutorial step info
 */
export function getAllTutorialSteps(tutorialState: TutorialState): TutorialStepInfo[] {
  return TUTORIAL_STEP_ORDER.map((step) => getTutorialStepInfo(step, tutorialState));
}

/**
 * Complete tutorial step
 *
 * Marks a tutorial step as complete and advances to the next step.
 *
 * @param tutorialState - Current tutorial state
 * @param step - Step to complete
 * @returns Updated tutorial state
 */
export function completeTutorialStep(tutorialState: TutorialState, step: TutorialStep): TutorialState {
  // Don't complete if already completed
  if (tutorialState.completedSteps.includes(step)) {
    return tutorialState;
  }

  // Add to completed steps
  const completedSteps = [...tutorialState.completedSteps, step];

  // Get next step
  const nextStep = getNextStep(step);

  // If tutorial is complete
  if (nextStep === TutorialStep.COMPLETED) {
    return {
      ...tutorialState,
      active: false,
      currentStep: null,
      completedSteps: [...completedSteps, TutorialStep.COMPLETED],
      completedAt: Date.now(),
    };
  }

  // Otherwise, advance to next step
  return {
    ...tutorialState,
    currentStep: nextStep,
    completedSteps,
  };
}

/**
 * Skip tutorial
 *
 * Marks the tutorial as skipped and deactivates it.
 *
 * @param tutorialState - Current tutorial state
 * @returns Updated tutorial state
 */
export function skipTutorial(tutorialState: TutorialState): TutorialState {
  return {
    ...tutorialState,
    active: false,
    currentStep: null,
    skipped: true,
    completedAt: Date.now(),
  };
}

/**
 * Restart tutorial
 *
 * Resets tutorial progress and restarts from the beginning.
 *
 * @returns Fresh tutorial state
 */
export function restartTutorial(): TutorialState {
  return initializeTutorial();
}

/**
 * Get next step
 *
 * Returns the next tutorial step after the current one.
 *
 * @param currentStep - Current tutorial step
 * @returns Next step (or COMPLETED if at end)
 */
function getNextStep(currentStep: TutorialStep): TutorialStep {
  const currentIndex = TUTORIAL_STEP_ORDER.indexOf(currentStep);

  if (currentIndex === -1 || currentIndex === TUTORIAL_STEP_ORDER.length - 1) {
    return TutorialStep.COMPLETED;
  }

  return TUTORIAL_STEP_ORDER[currentIndex + 1];
}

/**
 * Check if event should trigger tutorial step completion
 *
 * Checks if a game event should complete the current tutorial step.
 *
 * @param event - Game event
 * @param tutorialState - Current tutorial state
 * @returns True if event should complete current step
 */
export function shouldCompleteCurrentStep(event: GameEvent, tutorialState: TutorialState): boolean {
  if (!tutorialState.active || !tutorialState.currentStep) {
    return false;
  }

  const currentStep = tutorialState.currentStep;

  // Map events to tutorial steps
  switch (currentStep) {
    case TutorialStep.WELCOME:
      // Auto-complete welcome on any action
      return true;

    case TutorialStep.PLANT_FIRST_ZOMBIE:
      return event.type === 'seed.planted';

    case TutorialStep.WATER_PLOT:
      return event.type === 'plot.watered';

    case TutorialStep.WAIT_FOR_GROWTH:
      return event.type === 'zombie.matured';

    case TutorialStep.HARVEST_ZOMBIE:
      return event.type === 'zombie.harvested';

    case TutorialStep.VIEW_CRYPT:
      return event.type === 'modal.opened' && event.payload.modalType === 'cryptManagement';

    case TutorialStep.FIRST_BATTLE:
      return event.type === 'battle.ended' && event.payload.result.victory;

    case TutorialStep.EXPLORE_FARM:
      // Auto-complete after 30 seconds
      return false; // Handle separately with timer

    default:
      return false;
  }
}

/**
 * Get tutorial progress percentage
 *
 * Returns completion percentage (0-100).
 *
 * @param tutorialState - Current tutorial state
 * @returns Progress percentage
 */
export function getTutorialProgress(tutorialState: TutorialState): number {
  const totalSteps = TUTORIAL_STEP_ORDER.length;
  const completedCount = tutorialState.completedSteps.length;

  return Math.floor((completedCount / totalSteps) * 100);
}

/**
 * Is tutorial complete?
 *
 * @param tutorialState - Current tutorial state
 * @returns True if tutorial is complete or skipped
 */
export function isTutorialComplete(tutorialState: TutorialState): boolean {
  return (
    !tutorialState.active ||
    tutorialState.skipped ||
    tutorialState.completedSteps.includes(TutorialStep.COMPLETED)
  );
}

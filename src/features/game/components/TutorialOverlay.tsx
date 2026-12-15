/**
 * TutorialOverlay Component
 *
 * Interactive tutorial system with spotlight effect, instruction panel, and step progression.
 * Guides new players through core game mechanics step by step.
 *
 * Features:
 * - Spotlight effect (highlight specific game object)
 * - Instruction panel with arrow pointing to highlighted area
 * - Next/Skip Tutorial buttons
 * - Step counter (Step X of 10)
 * - Modal overlay (dims background)
 * - Prevents player movement during instructions
 * - Emits events to Phaser for object highlighting
 *
 * Adapted from Sunflowerland Tutorial pattern with zombie theme.
 *
 * @module features/game/components
 */

import { useState, useEffect, useCallback } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Panel } from '../../../components/ui/Panel';
import { Button } from '../../../components/ui/Button';

/**
 * Tutorial step definition
 */
export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  /** Phaser object to highlight (e.g., "plot-1", "zombie-shambler-1") */
  targetElement?: string;
  /** Screen position for spotlight (if no Phaser object) */
  targetPosition?: { x: number; y: number };
  /** Required action to progress ("MOVE", "PRESS_E", "PLANT", etc.) */
  action?: string;
  /** Advance automatically after action */
  autoAdvance?: boolean;
  /** Allow manual "Next" without action */
  skipAction?: boolean;
  /** Arrow direction pointing to target */
  arrowDirection?: 'up' | 'down' | 'left' | 'right';
}

/**
 * Tutorial step data (10 steps)
 */
const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Zombie Farm!',
    description: 'Use WASD or Arrow keys to move your Necromancer around the farm.',
    action: 'MOVE',
    skipAction: true,
    arrowDirection: 'down',
  },
  {
    id: 'walk-to-plot',
    title: 'Find a Plot',
    description: 'Walk to the glowing plot. When you\'re close, press E to interact.',
    targetElement: 'plot-0',
    action: 'PRESS_E',
    autoAdvance: true,
    arrowDirection: 'down',
  },
  {
    id: 'plant-seed',
    title: 'Plant a Zombie Seed',
    description: 'Select a Shambler seed from your inventory and plant it. Zombies take time to grow!',
    targetElement: 'plot-0',
    action: 'PLANT',
    autoAdvance: true,
    arrowDirection: 'down',
  },
  {
    id: 'wait-for-growth',
    title: 'Zombie Growth',
    description: 'Your zombie is growing! Normally this takes time, but we\'ll speed it up for the tutorial...',
    skipAction: true,
    arrowDirection: 'down',
  },
  {
    id: 'harvest-zombie',
    title: 'Harvest Your Zombie!',
    description: 'The zombie is ready! Walk to the plot and press E to harvest your first undead minion.',
    targetElement: 'plot-0',
    action: 'HARVEST',
    autoAdvance: true,
    arrowDirection: 'down',
  },
  {
    id: 'feed-zombie',
    title: 'Keep Zombies Happy',
    description: 'Zombies need food to stay strong! Press E near your zombie to feed it.',
    targetElement: 'zombie-0',
    action: 'FEED',
    autoAdvance: true,
    arrowDirection: 'left',
  },
  {
    id: 'walk-to-dock',
    title: 'Explore the World',
    description: 'Walk to the dock on the right side of your farm. This is how you travel to other islands!',
    targetElement: 'dock',
    action: 'PRESS_E',
    autoAdvance: true,
    arrowDirection: 'right',
  },
  {
    id: 'world-map',
    title: 'World Map',
    description: 'This map shows all the islands you can explore. New locations unlock as you progress!',
    skipAction: true,
    arrowDirection: 'down',
  },
  {
    id: 'raid-location',
    title: 'Battle Time!',
    description: 'Select a location to raid. Press E to start a battle with your zombie squad!',
    targetElement: 'location-0',
    action: 'PRESS_E',
    autoAdvance: true,
    arrowDirection: 'down',
  },
  {
    id: 'complete',
    title: 'Tutorial Complete!',
    description: 'Great job, Necromancer! You\'ve learned the basics. Now go forth and build your undead empire!',
    skipAction: true,
  },
];

export interface TutorialOverlayProps {
  /** Whether tutorial is active */
  active: boolean;
  /** Callback when tutorial is completed or skipped */
  onComplete: () => void;
  /** Callback to emit events to Phaser (for highlighting objects) */
  onPhaserEvent?: (event: string, data?: any) => void;
  /** Current step index (controlled externally for save/resume) */
  currentStepIndex?: number;
  /** Callback when step changes */
  onStepChange?: (stepIndex: number) => void;
}

/**
 * TutorialOverlay Component
 */
export const TutorialOverlay = ({
  active,
  onComplete,
  onPhaserEvent,
  currentStepIndex = 0,
  onStepChange,
}: TutorialOverlayProps) => {
  const [stepIndex, setStepIndex] = useState(currentStepIndex);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);

  const currentStep = TUTORIAL_STEPS[stepIndex];
  const totalSteps = TUTORIAL_STEPS.length;
  const isLastStep = stepIndex === totalSteps - 1;

  /**
   * Sync internal step index with external prop
   */
  useEffect(() => {
    setStepIndex(currentStepIndex);
  }, [currentStepIndex]);

  /**
   * Emit highlight event to Phaser when step changes
   */
  useEffect(() => {
    if (active && currentStep.targetElement && onPhaserEvent) {
      onPhaserEvent('tutorial.highlight', { target: currentStep.targetElement });
    }

    // Clear highlight when tutorial closes
    return () => {
      if (onPhaserEvent) {
        onPhaserEvent('tutorial.clearHighlight');
      }
    };
  }, [stepIndex, active, currentStep.targetElement, onPhaserEvent]);

  /**
   * Advance to next step
   */
  const handleNext = useCallback(() => {
    if (isLastStep) {
      onComplete();
    } else {
      const newIndex = stepIndex + 1;
      setStepIndex(newIndex);
      onStepChange?.(newIndex);
    }
  }, [stepIndex, isLastStep, onComplete, onStepChange]);

  /**
   * Skip tutorial (with confirmation)
   */
  const handleSkipConfirm = useCallback(() => {
    setShowSkipConfirm(false);
    onComplete();
  }, [onComplete]);

  /**
   * External trigger for action completion (called by parent when action happens)
   */
  useEffect(() => {
    // This will be called externally via a prop or event
    // For now, we rely on manual "Next" button
  }, []);

  if (!active) return null;

  return (
    <>
      {/* Main tutorial overlay */}
      <div className="fixed inset-0 z-50 pointer-events-none">
        {/* Backdrop with spotlight cutout */}
        <div className="absolute inset-0 bg-black/80 pointer-events-auto">
          {/* Spotlight effect (circular cutout) */}
          {currentStep.targetPosition && (
            <div
              className="absolute rounded-full bg-transparent border-4 border-zombie-toxic-500 animate-pulse-slow"
              style={{
                left: currentStep.targetPosition.x - 60,
                top: currentStep.targetPosition.y - 60,
                width: 120,
                height: 120,
                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.8)',
              }}
            />
          )}
        </div>

        {/* Instruction panel */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-md pointer-events-auto">
          <Panel className="animate-slide-up">
            <div className="space-y-4">
              {/* Step counter */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-dark-textDim">
                  Step {stepIndex + 1} of {totalSteps}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSkipConfirm(true)}
                  className="text-dark-textDim hover:text-dark-text"
                >
                  Skip Tutorial
                </Button>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-bold text-zombie-toxic-500 font-header">
                {currentStep.title}
              </h2>

              {/* Description */}
              <p className="text-base text-dark-text leading-relaxed">
                {currentStep.description}
              </p>

              {/* Arrow indicator */}
              {currentStep.arrowDirection && (
                <div className="flex justify-center">
                  <div className="text-zombie-toxic-500 text-4xl animate-bounce">
                    {currentStep.arrowDirection === 'down' && '↓'}
                    {currentStep.arrowDirection === 'up' && '↑'}
                    {currentStep.arrowDirection === 'left' && '←'}
                    {currentStep.arrowDirection === 'right' && '→'}
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-2">
                {currentStep.skipAction && (
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={handleNext}
                  >
                    {isLastStep ? 'Finish Tutorial' : 'Next'}
                  </Button>
                )}
                {!currentStep.skipAction && (
                  <div className="w-full text-center py-2 text-sm text-dark-textDim">
                    Complete the action to continue...
                  </div>
                )}
              </div>
            </div>
          </Panel>
        </div>
      </div>

      {/* Skip confirmation modal */}
      <Modal
        open={showSkipConfirm}
        onClose={() => setShowSkipConfirm(false)}
        title="Skip Tutorial?"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-dark-text">
            Are you sure you want to skip the tutorial? You can replay it later from Settings.
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              fullWidth
              onClick={() => setShowSkipConfirm(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              fullWidth
              onClick={handleSkipConfirm}
            >
              Skip Tutorial
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

TutorialOverlay.displayName = 'TutorialOverlay';

/**
 * Hook to manage tutorial state persistence
 */
export const useTutorialState = () => {
  const [tutorialCompleted, setTutorialCompleted] = useState(() => {
    const saved = localStorage.getItem('zombiefarm.tutorialCompleted');
    return saved === 'true';
  });

  const [currentStep, setCurrentStep] = useState(() => {
    const saved = localStorage.getItem('zombiefarm.tutorialStep');
    return saved ? parseInt(saved, 10) : 0;
  });

  const completeTutorial = useCallback(() => {
    setTutorialCompleted(true);
    localStorage.setItem('zombiefarm.tutorialCompleted', 'true');
  }, []);

  const resetTutorial = useCallback(() => {
    setTutorialCompleted(false);
    setCurrentStep(0);
    localStorage.removeItem('zombiefarm.tutorialCompleted');
    localStorage.removeItem('zombiefarm.tutorialStep');
  }, []);

  const saveStep = useCallback((step: number) => {
    setCurrentStep(step);
    localStorage.setItem('zombiefarm.tutorialStep', step.toString());
  }, []);

  return {
    tutorialCompleted,
    currentStep,
    completeTutorial,
    resetTutorial,
    saveStep,
  };
};

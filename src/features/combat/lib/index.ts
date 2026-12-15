/**
 * Combat Library Index
 *
 * Exports all Phase 3 combat mechanics:
 * - Movement system
 * - Engagement system
 * - Battle state machine
 * - Battle engine
 * - Visual effects (Phase 5.4)
 */

// Movement System (Phase 3.3-3.4)
export {
  updateUnitMovement,
  calculateDistance,
  isInRangeOfTarget,
  shouldRetreat,
  calculateFormationPosition,
  findNextWaypoint,
  BATTLEFIELD_WIDTH,
  BATTLEFIELD_HEIGHT,
  type MovementResult,
  type MovementTick,
  type CollisionResult,
} from './movement';

// Engagement System (Phase 3.5-3.6)
export {
  decideZombieEngagement,
  decideEnemyEngagement,
  isTargetValid,
  getFlankingPosition,
  EngagementAction,
  type EngagementDecision,
} from './engagement';

// Battle State Machine (Phase 3.1-3.2)
export {
  battleMachine,
  checkVictoryCondition,
  checkDefeatCondition,
  checkWaveCompleted,
  getActiveUnits,
  type BattleContext,
  type BattleEvent,
} from './battleStateMachine';

// Battle Engine (Integration)
export {
  processBattleTick,
  getBattleStats,
  validateBattleState,
  type BattleTickResult,
  type BattleTickEvent,
} from './battleEngine';

// Visual Effects (Phase 5.4)
export { DamageNumber, type DamageNumberType } from './DamageNumber';

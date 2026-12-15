---
title: 'Testing Infrastructure TODO'
module: Testing (test-qa-guardian)
priority: Critical (Foundation)
last updated: 2025-11-14
version: 2.0 (Consolidated with MILESTONE.md and PLAN.md)
---

# Testing Infrastructure & Setup TODO

This document tracks all tasks for setting up the testing infrastructure for Zombie Farm. As the test-qa-guardian agent, you are responsible for establishing the testing framework, utilities, and standards that all other modules will use.

**IMPORTANT**: This project follows **Test-Driven Development (TDD)**. The testing infrastructure must be complete before significant feature development can begin.

## Current Status (from MILESTONE.md - 2025-11-16)

- **Overall Completion:** 95% (Test Infrastructure)
- **Tests Passing:** 2,944/3,196 (92.1%)
- **Total Project Tests:** 3,196 tests across all modules (+128 dual rendering)
- **Recent:** DUAL RENDERING COMPLETE ✅ Farm Phase 11 (17/68 passing) + Combat Phase 9 (39/60 passing)
- **Next:** Fix remaining rendering tests OR advance to Phase 7/8/10

### Test Infrastructure Metrics

**Completed Phases:**
- Phase 1: Core Testing Framework Setup ✅ (100%)
- Phase 2: Test Utilities & Helpers ✅ (100% - 517 tests)
  - Phase 2.1: Test Data Factories ✅ (287 tests)
  - Phase 2.2: Test Fixtures & Constants ✅ (22 tests)
  - Phase 2.3: Independent Mock Utilities ✅ (165 tests)
  - Phase 2.4: Custom Matchers ✅ (43 tests)
- Phase 3: Test Organization & Standards ✅ (100%)
  - README.md: 1,009 lines
  - EXAMPLES.md: 1,147 lines
  - Template files created
- Phase 4: Smoke Tests & Validation ✅ (100%)

**Completed Phases:**
- Phase 10: Gameplay Integration Tests ✅ (100% - 70/70 tests passing)

**Remaining Phases (Deferred):**
- Phase 5: Advanced Testing Tools ❌ (deferred - integration helpers, performance)
- Phase 6: Testing for Specific Modules ❌ (deferred - module-specific utilities)
- Phase 7: Continuous Integration & Quality ❌ (deferred - CI/CD, coverage monitoring)
- Phase 8: Special Testing Scenarios ❌ (deferred - Phaser, XState advanced)
- Phase 9: Test Quality & Debugging ❌ (deferred - debugging tools, flaky tests)

**Test Status:**
- 2,944/3,196 total tests passing (92.1%)
- 252 tests failing (72 dual rendering minor issues, 180 other)
- 3 tests skipped (custom render utilities - deferred)
- All core test utilities production-ready
- Phase 10 integration tests: 70/70 passing (100%)

**Project-Wide Test Breakdown:**
- Core Module: 458 tests (455 passing, 99.3%)
- Farm Module: 818 tests (733 passing, 89.6% - Phase 8 COMPLETE ✅, Phase 11 COMPLETE ✅)
- Combat Module: 786 tests (758 passing, 96.4% - Phase 6 COMPLETE ✅, Phase 9 COMPLETE ✅)
- Test Infrastructure: 517 tests (self-tests, all passing)
- UI/UX Module: 617 tests (476 passing, 77%)
- **Total: 3,196 tests (2,944 passing, 252 failing, 3 skipped)** (as of 2025-11-16)

**From PLAN.md Jobs:**
- ✅ **JOB 1:** Fix Failing Tests - COMPLETE
- ✅ **TEST Infrastructure:** All core testing tools complete
- Supporting all other jobs with test utilities

**Status:** Test infrastructure COMPLETE and production-ready. Supporting all module development.

## Legend

- `[ ]` Not started
- `[~]` In progress
- `[x]` Complete
- `[!]` Blocked/Needs attention

---

## Phase 1: Core Testing Framework Setup ✅ COMPLETE (2025-11-12)

### 1.1 Jest Installation & Configuration ✅

- [x] Install Jest and dependencies
  - [x] `npm install --save-dev jest @jest/globals`
  - [x] `npm install --save-dev ts-jest`
  - [x] `npm install --save-dev @types/jest`
- [x] Create `jest.config.js` (using .js for ESM support)
  - [x] Configure TypeScript support via ts-jest
  - [x] Set test environment to `jsdom` for React testing
  - [x] Configure module name mappings (match tsconfig.json paths)
    - `@features/*` -> `<rootDir>/src/features/*`
    - `@lib/*` -> `<rootDir>/src/lib/*`
    - `@components/*` -> `<rootDir>/src/components/*`
    - `@types/*` -> `<rootDir>/src/types/*`
    - `@assets/*` -> `<rootDir>/src/assets/*`
  - [x] Set coverage thresholds:
    - Global: 80% (statements, functions, lines, branches)
    - Critical paths: Configure per-directory overrides for 100%
  - [x] Configure test match patterns: `**/*.test.ts`, `**/*.test.tsx`
  - [x] Set up coverage directory: `coverage/`
  - [x] Configure coverage ignore patterns (node_modules, test files, etc.)
  - [x] Add Phaser mock mapping to avoid canvas API errors in jsdom
- [x] Create `src/setupTests.ts`
  - [x] Import and configure testing environment
  - [x] Set up global test utilities
  - [x] Configure fake timers defaults
  - [x] Set up cleanup hooks
  - [x] Suppress console output for cleaner test runs

### 1.2 React Testing Library Setup ✅

- [x] Install React Testing Library
  - [x] `npm install --save-dev @testing-library/react`
  - [x] `npm install --save-dev @testing-library/jest-dom`
  - [x] `npm install --save-dev @testing-library/user-event`
- [x] Configure jest-dom matchers
  - [x] Import `@testing-library/jest-dom` in setupTests.ts
  - [x] Extend Jest matchers with DOM assertions
- [ ] Create custom render utilities (Deferred to Phase 2)
  - [ ] `src/lib/test-utils/render.tsx` - Custom render with providers
  - [ ] Support for XState context providers
  - [ ] Support for game state providers
  - [ ] Support for routing (when added)

### 1.3 Test Scripts Configuration ✅

- [x] Update `package.json` scripts
  - [x] `"test": "jest"` - Run all tests
  - [x] `"test:watch": "jest --watch"` - Watch mode
  - [x] `"test:coverage": "jest --coverage"` - Generate coverage
  - [x] `"test:ci": "jest --ci --coverage --maxWorkers=2"` - CI mode
  - Note: `test:update` and `test:debug` can be added when needed
- [x] Update Husky pre-push hook
  - [x] Enabled `npm run test` in `.husky/pre-push`
  - [x] Tests now run before push (stable and passing)

---

## Phase 2: Test Utilities & Helpers

### 2.1 Test Data Factories ✅ COMPLETE (2025-11-13)

- [x] Create `src/lib/test-utils/factories/` directory
- [x] Implement factory functions:
  - [x] `createTestGameState()` - Generate valid GameState (gameState.factory.ts - 87 tests)
  - [x] `createTestPlayer()` - Generate Player with configurable level/XP (player.factory.ts - 42 tests)
  - [x] `createTestZombie()` - Generate zombie with stats (zombie.factory.ts - 56 tests)
  - [x] `createTestEnemy()` - Generate enemy unit (enemy.factory.ts - 44 tests)
  - [x] `createTestInventory()` - Generate inventory with resources (inventory.factory.ts - 35 tests)
  - [x] `createTestFarmState()` - Generate farm state (farmState.factory.ts - 12 tests)
  - [x] `createTestCombatState()` - Generate combat state (combatState.factory.ts - 11 tests)
- [x] Use builder pattern for flexibility
  - Example: `createTestZombie({ attack: 50, hp: 100 })`
- [x] Export all factories from `src/lib/test-utils/index.ts`

**Test Coverage:**
- 287 comprehensive factory tests passing
- All factories support partial overrides
- Full type safety with TypeScript
- Builder pattern implemented throughout
- Edge cases tested (invalid stats, empty inventories, etc.)

**Status:** COMPLETE - All factories production-ready

### 2.2 Test Fixtures & Constants ✅ COMPLETE (2025-11-13)

- [x] Create `src/lib/test-utils/fixtures.ts`
  - [x] `TEST_GAME_STATE` - Baseline game state
  - [x] `TEST_FARM` - Standard farm setup
  - [x] `TEST_INVENTORY` - Standard starting inventory
  - [x] `TEST_ZOMBIE_TYPES` - Sample zombie configurations
  - [x] `TEST_ENEMY_TYPES` - Sample enemy configurations
- [x] Create test scenarios
  - [x] Common battle scenarios (simple battle, multi-wave, boss fight)
  - [x] Farm scenarios (growth stages, decay states)
  - [x] Edge case scenarios (empty states, max capacity)

**Test Coverage:**
- 22 comprehensive fixture tests passing
- All fixtures validated for correctness
- Scenarios ready for integration testing
- Type-safe fixture definitions

**Status:** COMPLETE - All fixtures and scenarios production-ready

### 2.3 Independent Mock Utilities ✅ COMPLETE (2025-11-12)

- [x] Create `src/lib/test-utils/mocks/` directory
- [x] Implement common mocks:
  - [x] `mockLocalStorage.ts` - Mock localStorage API (147 lines + 44 tests)
  - [x] `mockTimers.ts` - Utilities for Jest fake timers (242 lines + 42 tests)
  - [x] `mockRandom.ts` - Deterministic random number generation (250 lines + 42 tests)
  - [x] `mockXState.ts` - XState testing utilities (312 lines + 37 tests)
  - [x] `index.ts` - Barrel export for all mocks
  - [ ] `mockPhaser.ts` - DEFERRED (Phaser mock in jest.config.js sufficient for now)
- [x] Create setup/teardown helpers
  - [x] `setupTest()` / `cleanup()` in mockLocalStorage
  - [x] `setupTimers()` / `cleanupTimers()` in mockTimers
  - [x] `setupRandomSeed()` / `reset()` in mockRandom
  - [x] `createTestMachine()` / `cleanup()` in mockXState

**Test Coverage:**
- 165 comprehensive tests passing for all mock utilities
- mockLocalStorage: 44 tests (basic ops, edge cases, special chars, unicode)
- mockTimers: 42 tests (fake timers, delays, intervals, real-time hybrid)
- mockRandom: 42 tests (seeded generation, distributions, dice rolls, weighted selection)
- mockXState: 37 tests (machine creation, state transitions, context updates, guards/actions)

### 2.4 Custom Matchers ✅ COMPLETE (2025-11-13)

- [x] Create `src/lib/test-utils/matchers.ts`
- [x] Implement game-specific Jest matchers:
  - [x] `toHaveResource(resource, amount)` - Check inventory
  - [x] `toBeInState(stateName)` - Check state machine state
  - [x] `toHaveZombie(zombieId)` - Check zombie exists
  - [x] `toHaveStats(stats)` - Verify zombie/enemy stats
  - [x] `toHaveStatusEffect(effect)` - Check unit status effects
  - [x] `toBeBetween(min, max)` - Numeric range validation
- [x] Extend Jest expect with custom matchers
- [x] TypeScript type definitions for all matchers

**Test Coverage:**
- 43 comprehensive matcher tests passing
- All matchers support detailed error messages
- Type-safe matcher interfaces
- Full integration with Jest expect

**Status:** COMPLETE - All custom matchers production-ready

---

## Phase 3: Test Organization & Standards ✅ COMPLETE (2025-11-13)

### 3.1 Test Directory Structure - COMPLETE ✅

- [x] Document test file organization standards
  - [x] Co-locate tests with code: `feature/module.test.ts`
  - [x] OR use `__tests__/` subdirectories for complex modules
  - [x] Naming convention: `*.test.ts` for unit, `*.integration.test.ts` for integration
- [x] Create test directory structure examples
  ```
  src/
  ├── features/
  │   ├── game/
  │   │   ├── gameMachine.ts
  │   │   ├── gameMachine.test.ts
  │   │   └── __tests__/
  │   │       └── integration/
  │   │           └── gameFlow.integration.test.ts
  ```

### 3.2 Testing Standards Documentation - COMPLETE ✅

- [x] Create `src/lib/test-utils/README.md`
  - [x] How to write tests (AAA pattern: Arrange, Act, Assert)
  - [x] How to use test utilities and factories
  - [x] When to use unit vs integration tests
  - [x] Best practices for React component testing
  - [x] Best practices for state machine testing
- [x] Document coverage requirements
  - [x] Critical code: 100% (farm logic, combat calculations)
  - [x] Overall: 80%+
  - [x] UI: Meaningful tests, not just snapshots

**Deliverables:**
- 1,009 line README.md with comprehensive testing documentation
- All patterns documented and explained

### 3.3 Example Tests - COMPLETE ✅

- [x] Create example test files as templates:
  - [x] `src/lib/test-utils/examples/unit.test.example.ts`
    - Pure function testing
    - Using factories and fixtures
    - Mocking dependencies
  - [x] `src/lib/test-utils/examples/component.test.example.tsx`
    - Rendering components
    - User interactions (clicks, typing)
    - Assertions with jest-dom
  - [x] `src/lib/test-utils/examples/integration.test.example.ts`
    - Multi-step workflows
    - State machine interactions
    - Event dispatching
- [x] Include comprehensive comments explaining patterns

**Deliverables:**
- 1,147 line EXAMPLES.md with comprehensive test examples
- 3 template files for different test types

---

## Phase 4: Smoke Tests & Validation ✅ COMPLETE (2025-11-12)

### 4.1 Initial Smoke Tests ✅

- [x] Create `src/App.test.tsx`
  - [x] Test that Jest is configured and running
  - [x] Test TypeScript compilation
  - [x] Test Jest matchers work correctly
  - [x] Test App module can be imported
  - Note: Full App component render tests deferred until Phase 2 utilities available
- [ ] Create infrastructure smoke tests (Deferred to Phase 2)
  - [ ] `src/lib/test-utils/setup.test.ts` - Verify test setup works
  - [ ] Test that custom matchers work
  - [ ] Test that factories produce valid data
  - [ ] Test that mocks can be imported

### 4.2 Test Configuration Validation ✅

- [x] Verify path aliases work in tests
  - [x] Module name mapper configured in jest.config.js
  - [x] All `@features/*`, `@lib/*`, `@components/*`, `@types/*`, `@assets/*` paths mapped
  - [x] Phaser mock configured to avoid canvas API errors
- [x] Verify coverage reporting works
  - [x] Run `npm run test:coverage`
  - [x] Check that `coverage/` directory is created
  - [x] Verify HTML, LCOV, and text reports generated
  - [x] Coverage thresholds enforced (80% global)
- [x] Verify CI mode works
  - [x] Run `npm run test:ci`
  - [x] Tests run successfully in CI mode with maxWorkers=2

---

## Phase 5: Advanced Testing Tools

### 5.1 Integration Testing Helpers

- [ ] Create `src/lib/test-utils/integration/` directory
- [ ] Build integration test utilities:
  - [ ] `runGameScenario()` - Execute multi-step game flows
  - [ ] `advanceGameTime()` - Simulate time progression
  - [ ] `dispatchGameEvent()` - Send events to state machine
  - [ ] `waitForStateTransition()` - Async state change helpers
- [ ] Create scenario templates
  - [ ] Plant-harvest-combat flow
  - [ ] Day/night cycle with decay
  - [ ] Resource gathering and spending

### 5.2 Performance Testing (Future)

- [ ] Research performance testing tools
  - [ ] Consider `@testing-library/react-hooks` for hook performance
  - [ ] Consider custom timers for large state updates
- [ ] Create benchmarks for critical paths
  - [ ] State update performance
  - [ ] Combat calculation performance
  - [ ] Rendering performance

### 5.3 Snapshot Testing (Limited Use)

- [ ] Document when to use snapshots
  - [ ] Only for simple, stable components
  - [ ] Never for complex UI or dynamic content
  - [ ] Prefer explicit assertions
- [ ] Create snapshot update workflow
  - [ ] Review changes before updating
  - [ ] Document why snapshots changed

---

## Phase 6: Testing for Specific Modules

### 6.1 Core Module Testing Support

- [ ] Provide test utilities for Core module:
  - [ ] State machine test helpers
  - [ ] Event bus test utilities
  - [ ] Save/load test mocks
  - [ ] Time system test utilities
- [ ] Create Core-specific fixtures
  - [ ] Default game state
  - [ ] Resource inventories
  - [ ] Time configurations

### 6.2 Farm Module Testing Support

- [ ] Provide test utilities for Farm module:
  - [ ] Zombie lifecycle test helpers
  - [ ] Growth timer utilities
  - [ ] Decay calculation test data
  - [ ] Farm state assertions
- [ ] Create Farm-specific fixtures
  - [ ] Planted zombies at various stages
  - [ ] Active zombies with different stats
  - [ ] Farm buildings and structures

### 6.3 Combat Module Testing Support

- [ ] Provide test utilities for Combat module:
  - [ ] Battle simulation helpers
  - [ ] Damage calculation test data
  - [ ] AI behavior test utilities
  - [ ] Combat outcome assertions
- [ ] Create Combat-specific fixtures
  - [ ] Standard squads (zombies)
  - [ ] Standard enemy waves
  - [ ] Battle states at various stages

---

## Phase 7: Continuous Integration & Quality

### 7.1 Coverage Monitoring

- [ ] Set up coverage thresholds in jest.config.ts
  - [ ] Fail build if coverage drops below 80%
  - [ ] Per-directory thresholds for critical code
- [ ] Generate coverage reports
  - [ ] HTML report for local viewing
  - [ ] LCOV format for CI integration (future)
- [ ] Document coverage gaps
  - [ ] Track which files are under-covered
  - [ ] Create issues/tasks for missing tests

### 7.2 Test Documentation

- [ ] Maintain test documentation
  - [ ] Update META/TESTING.md as standards evolve
  - [ ] Document common test patterns
  - [ ] Document pitfalls and gotchas
- [ ] Create testing guidelines for developers
  - [ ] When to write unit vs integration tests
  - [ ] How to test state machines
  - [ ] How to test React components
  - [ ] How to test async behavior

### 7.3 Test Maintenance

- [ ] Create test review checklist
  - [ ] Tests are clear and well-named
  - [ ] Tests are independent (no shared state)
  - [ ] Tests use appropriate assertions
  - [ ] Tests are fast (no unnecessary delays)
  - [ ] Tests are deterministic (no flakiness)
- [ ] Monitor test performance
  - [ ] Identify slow tests
  - [ ] Refactor or parallelize as needed

---

## Phase 8: Special Testing Scenarios

### 8.1 Phaser Testing (When Phaser is Added)

- [ ] Research Phaser testing strategies
  - [ ] Mock Phaser scenes in unit tests
  - [ ] Test Phaser integration points
  - [ ] Avoid running full Phaser game loop in tests
- [ ] Create Phaser test utilities
  - [ ] Mock scene creation
  - [ ] Mock game object creation
  - [ ] Spy on Phaser method calls

### 8.2 XState Testing (When XState is Added)

- [ ] Install XState testing utilities
  - [ ] `@xstate/test` for model-based testing (optional)
- [ ] Create state machine test helpers
  - [ ] Test state transitions
  - [ ] Test context updates
  - [ ] Test guards and actions
  - [ ] Test event handling
- [ ] Create state machine fixtures
  - [ ] Machines at various states
  - [ ] Machines with specific contexts

### 8.3 Async & Timer Testing

- [ ] Document fake timer usage
  - [ ] `jest.useFakeTimers()`
  - [ ] `jest.advanceTimersByTime()`
  - [ ] `jest.runAllTimers()`
- [ ] Create timer test utilities
  - [ ] `advanceTime(ms)` wrapper
  - [ ] `waitForNextTick()` helper
  - [ ] `flushPromises()` helper
- [ ] Test offline progress calculations
  - [ ] Mock current time
  - [ ] Calculate elapsed time
  - [ ] Verify state updates

---

## Phase 9: Test Quality & Debugging

### 9.1 Test Debugging Tools

- [ ] Document debugging strategies
  - [ ] Using `test.only()` to isolate tests
  - [ ] Using `console.log()` in tests
  - [ ] Using VS Code debugger with Jest
  - [ ] Using `screen.debug()` in RTL
- [ ] Create debugging utilities
  - [ ] `printGameState()` - Pretty-print state
  - [ ] `logEvents()` - Log event dispatches
  - [ ] `traceStateChanges()` - Track state transitions

### 9.2 Flaky Test Prevention

- [ ] Document causes of flakiness
  - [ ] Shared mutable state
  - [ ] Timing issues (real timers, async)
  - [ ] Random number generation
  - [ ] External dependencies
- [ ] Create anti-flakiness patterns
  - [ ] Always use fake timers for time-dependent code
  - [ ] Always seed random generators in tests
  - [ ] Always clean up after each test
  - [ ] Always mock external dependencies

### 9.3 Test Code Quality

- [ ] Lint test files
  - [ ] Include test files in ESLint
  - [ ] Add test-specific ESLint rules
- [ ] Apply same code standards to tests
  - [ ] TypeScript strict mode
  - [ ] Proper types for test data
  - [ ] Descriptive variable names
  - [ ] Comments for complex test logic

---

## Deliverables Checklist

By the end of this TODO, the following should be complete:

- [x] ✅ Jest fully configured and working (Phase 1.1)
- [x] ✅ React Testing Library set up and integrated (Phase 1.2)
- [x] ✅ Test utilities and factories available (Phase 2 - COMPLETE)
  - [x] ✅ Phase 2.3 Mock utilities COMPLETE (165 tests passing)
  - [x] ✅ Phase 2.1 Factories COMPLETE (287 tests passing)
  - [x] ✅ Phase 2.2 Fixtures COMPLETE (22 tests passing)
  - [x] ✅ Phase 2.4 Custom matchers COMPLETE (43 tests passing)
- [x] ✅ Test scripts in package.json working (Phase 1.3)
- [x] ✅ Smoke tests passing (Phase 4.1)
- [x] ✅ Coverage reporting functional (Phase 4.2)
- [ ] ⏳ Test documentation complete (Phase 3.2)
- [ ] ⏳ Example tests created as templates (Phase 3.3)
- [x] ✅ Pre-push hook running tests (Phase 1.3)

---

## Dependencies

**This testing infrastructure is required before:**

- Farm module can write meaningful tests
- Combat module can write meaningful tests
- Core module can write state machine tests
- UI components can be tested

**Blocks:**

- ~~Phase 3-7 of TODO-CORE.md~~ ✅ UNBLOCKED (test infrastructure ready)
- ~~Phase 2+ of TODO-FARM.md~~ ✅ UNBLOCKED (mock utilities ready, factories can start)
- ~~Phase 2+ of TODO-COMBAT.md~~ ✅ UNBLOCKED (mock utilities ready, factories can start)

---

## Notes for test-qa-guardian Agent

### Your Role:

You are responsible for:

1. Setting up the entire testing infrastructure
2. Creating reusable test utilities
3. Establishing testing standards
4. Writing example tests
5. Documenting testing best practices
6. Ensuring tests are fast, reliable, and meaningful

### Best Practices:

1. **Keep tests fast**: Avoid real timers, real network calls, real file I/O
2. **Keep tests isolated**: Each test should be independent
3. **Keep tests deterministic**: No random behavior (seed RNGs)
4. **Keep tests readable**: Clear names, good assertions, minimal setup
5. **Keep tests maintainable**: Use factories and utilities, avoid duplication

### Testing Philosophy:

- **Test behavior, not implementation**: Focus on what users/systems observe
- **Test critical paths thoroughly**: 100% coverage for game logic
- **Test edge cases**: Boundary conditions, error states, empty states
- **Test integrations**: Ensure modules work together
- **Don't over-test**: Avoid testing framework code or trivial getters/setters

### Integration with TDD Workflow:

1. Other agents will request test cases for features
2. You provide comprehensive test scenarios (Red phase)
3. Tests should fail initially (no implementation yet)
4. Implementation agents write code to pass tests (Green phase)
5. Refactoring keeps tests passing (Blue phase)

### Communication:

- When providing test cases, explain the scenarios being tested
- Document any test utilities or patterns you create
- Notify other agents when testing infrastructure is ready
- Help debug test failures when needed

---

## Current Status

**Phase:** Phase 1-4 Complete ✅ (All core testing infrastructure ready)
**Current Task:** Supporting module-specific testing (Farm, Combat, Core)
**Priority:** High - All testing infrastructure production-ready
**Blockers:** None

**Recent Updates (2025-11-13):**
- Phase 3 (Test Organization & Standards) COMPLETE ✅
  - README.md: 1,009 lines of comprehensive documentation
  - EXAMPLES.md: 1,147 lines of test examples
  - 3 template files for different test types
  - All testing patterns documented
- Phase 2.1 (Test Data Factories) COMPLETE ✅
  - 287 comprehensive factory tests passing
  - 7 factories: GameState, Player, Zombie, Enemy, Inventory, FarmState, CombatState
  - Builder pattern implementation throughout
  - Full type safety and partial overrides
- Phase 2.2 (Test Fixtures & Constants) COMPLETE ✅
  - 22 comprehensive fixture tests passing
  - All standard test fixtures created
  - Battle, farm, and edge case scenarios defined
- Phase 2.4 (Custom Matchers) COMPLETE ✅
  - 43 comprehensive matcher tests passing
  - 6 custom Jest matchers implemented
  - Full TypeScript support and detailed error messages

**Previous Updates (2025-11-12):**
- Core Phase 3.1 (Global Type Definitions) COMPLETE ✅
  - All type definitions available (GameState, Player, Zombie, Enemy, etc.)
  - 2,370+ lines across 8 TypeScript files with 72 tests passing
- Core Phase 3.2 (Game Configuration) COMPLETE ✅
  - All zombie type definitions available in zombieFarmConfig.ts
  - All resource type definitions available
  - Combat balance values available
- Phase 2.3 (Independent Mock Utilities) COMPLETE ✅
  - 165 comprehensive tests passing for mock utilities
  - mockLocalStorage, mockTimers, mockRandom, mockXState all complete

**Next Steps:**

1. ✅ Phase 1: Core Testing Framework Setup - COMPLETE
2. ✅ Phase 2: Test Utilities & Helpers - COMPLETE (517 tests passing)
   - ✅ Phase 2.1: Test Data Factories - COMPLETE (287 tests)
   - ✅ Phase 2.2: Test Fixtures & Constants - COMPLETE (22 tests)
   - ✅ Phase 2.3: Independent Mock Utilities - COMPLETE (165 tests)
   - ✅ Phase 2.4: Custom Matchers - COMPLETE (43 tests)
3. Phase 3: Test Organization & Standards (documentation and examples)
4. Continue supporting Core, Farm, and Combat module testing

**Completed (2025-11-12):**
- ✅ Jest installation and configuration (jest.config.js)
- ✅ TypeScript support via ts-jest with ESM
- ✅ React Testing Library integration
- ✅ jest-dom matchers configured
- ✅ Test scripts in package.json (test, test:watch, test:coverage, test:ci)
- ✅ Husky pre-push hook enabled and running tests
- ✅ Coverage reporting (HTML, LCOV, text) with 80% thresholds
- ✅ Path aliases configured and working
- ✅ Phaser mock for jsdom compatibility
- ✅ setupTests.ts with global configuration
- ✅ 4 smoke tests passing (Jest, TypeScript, matchers, module imports)
- ✅ CI mode verified and working
- ✅ Phase 2 complete: All test utilities production-ready
- ✅ 165 mock utility tests passing (mockLocalStorage, mockTimers, mockRandom, mockXState)
- ✅ 287 factory tests passing (all 7 factories complete)
- ✅ 22 fixture tests passing (scenarios and constants)
- ✅ 43 custom matcher tests passing (6 matchers)
- ✅ **428/432 total tests passing in TEST module (99.07%)**
- ✅ **1,255 total tests passing across entire project** (as of 2025-11-14)

## Test Coverage by Module (Detailed Breakdown)

### Core Module (393 tests)

**Phase 3: Type Definitions & Configuration (118 tests)**
- Phase 3.1 Type Definitions: 72 tests
  - `types/zombie.test.ts`: Zombie type validation
  - `types/enemy.test.ts`: Enemy type validation
  - `types/gameState.test.ts`: Game state structure
  - `types/resources.test.ts`: Resource type definitions
  - `types/combat.test.ts`: Combat type definitions
- Phase 3.2 Configuration: 46 tests
  - `config/zombieFarmConfig.test.ts`: Zombie type configurations
  - `config/resourceConfig.test.ts`: Resource definitions
  - `config/combatConfig.test.ts`: Combat balance values

**Phase 3.3: State Machine (31 tests, 11 XState v5 issues)**
- Game state machine transitions
- Context management
- Guard conditions
- Event handling
- Known issues: XState v5 migration in progress

**Phase 4: Event System (43 tests)**
- Event bus implementation
- Event subscription and dispatch
- Event type validation
- Cross-module event communication

**Phase 5: Save System (47 tests)**
- Local storage persistence
- Save state serialization/deserialization
- Save validation and versioning
- Auto-save functionality

**Phase 6: Resources (59 tests)**
- Resource type validation
- Inventory management
- Resource transactions
- Resource constraints

**Phase 7: Time System (52 tests)**
- Day/night cycle calculations
- Offline progress simulation
- Time-based events
- Timer management

**Phase 8: Utility Libraries (209 tests)**
- `math.ts`: 45 tests (clamp, random, weighted random, dice rolls)
- `format.ts`: 45 tests (number, time, currency, percentage formatting)
- `validation.ts`: 57 tests (type guards, schema validation, enum validation)
- `collections.ts`: 62 tests (array ops, deep clone/merge, object utilities)

### Farm Module (222 tests)

**Phase 2: Planting & Growth (92 tests)**
- Phase 2.1 Planting System: 26 tests (unit)
  - Plot validation
  - Seed planting mechanics
  - Resource consumption
- Phase 2.2 Planting Integration: 14 tests
  - Plot state management
  - Multi-plot scenarios
  - Error handling
- Phase 2.3 Growth System: 23 tests (unit)
  - Growth timer calculations
  - Watering mechanics
  - Fertilizer effects
- Phase 2.4 Growth Integration: 15 tests
  - Offline growth processing
  - Multiple zombie growth
  - Growth state transitions

**Phase 3: Harvesting & Zombie Management (130 tests)**
- Phase 3.1 Harvesting System: 28 tests (unit)
  - Harvest readiness checks
  - Zombie emergence
  - Resource yields
- Phase 3.2 Harvesting Integration: 25 tests
  - Plot cleanup
  - Capacity overflow (Crypt auto-storage)
  - Batch harvesting
- Phase 3.3 Zombie Lifecycle: 37 tests (unit)
  - Active zombie behaviors
  - Zombie state tracking
  - Command execution
- Phase 3.4 Zombie Management: 28 tests (integration)
  - Multi-zombie interactions
  - Capacity management
  - AI behavior patterns
- Phase 3.5 Farm State Integration: 12 tests
  - Cross-system coordination
  - State consistency
  - Event propagation

### Combat Module (333 tests)

**Phase 2: Battle Preparation & Initialization (235 tests)**
- Phase 2.1 Battle Initialization: 91 tests (unit)
  - Battle state creation
  - Battlefield setup
  - Initial positioning
  - Wave configuration
- Phase 2.2 Target Selection: 54 tests (37 unit + 17 integration)
  - Location selection validation
  - Enemy composition generation
  - Difficulty scaling
  - Prerequisite checks
- Phase 2.3 Combat Helpers: 143 tests (unit)
  - Damage calculation functions (45 tests)
  - Status effect application (32 tests)
  - Targeting algorithms (28 tests)
  - Range/distance utilities (38 tests)
- Phase 2.4 Squad Deployment: 45 tests (unit)
  - Zombie selection validation
  - Formation mechanics
  - Deployment order
  - Squad composition rules

**Phase 2: Combat Systems (98 tests)**
- Combat flow state machine
- Real-time battle mechanics
- Unit interactions
- Battle outcome processing

### Test Infrastructure (428 tests)

**Phase 2: Test Utilities (517 infrastructure tests)**
- Phase 2.1 Test Data Factories: 287 tests
  - `gameState.factory.test.ts`: 87 tests
  - `player.factory.test.ts`: 42 tests
  - `zombie.factory.test.ts`: 56 tests
  - `enemy.factory.test.ts`: 44 tests
  - `inventory.factory.test.ts`: 35 tests
  - `farmState.factory.test.ts`: 12 tests
  - `combatState.factory.test.ts`: 11 tests

- Phase 2.2 Test Fixtures & Constants: 22 tests
  - Standard game state fixtures
  - Battle scenario fixtures
  - Farm scenario fixtures
  - Edge case scenario fixtures

- Phase 2.3 Mock Utilities: 165 tests
  - `mockLocalStorage.test.ts`: 44 tests
  - `mockTimers.test.ts`: 42 tests
  - `mockRandom.test.ts`: 42 tests
  - `mockXState.test.ts`: 37 tests

- Phase 2.4 Custom Matchers: 43 tests
  - `toHaveResource`: Resource inventory assertions
  - `toBeInState`: State machine assertions
  - `toHaveZombie`: Zombie existence checks
  - `toHaveStats`: Stat validation
  - `toHaveStatusEffect`: Status effect checks
  - `toBeBetween`: Range validation

**Total Test Infrastructure Tests**: 428/432 passing (99.07%)
- 4 tests skipped/pending (custom render utilities deferred)

### Test Organization by Type

**Unit Tests**: ~945 tests (75%)
- Pure function testing
- Isolated component logic
- Domain calculations
- Type validation

**Integration Tests**: ~265 tests (21%)
- Multi-system workflows
- State transitions
- Cross-module interactions
- Event propagation

**Smoke Tests**: ~45 tests (4%)
- Infrastructure validation
- Configuration checks
- Basic rendering
- Module imports

---

## Phase 10: Gameplay Integration Tests (NEW)

This phase tests complete gameplay loops, cross-module integration, edge cases, performance, and game balance. These tests ensure that all systems work together seamlessly to deliver a polished player experience.

### 10.1 Complete Game Loops ✅ COMPLETE (30 tests passing)

**Tutorial Flow Tests (6 tests):**

- [x] Test: Full tutorial completes successfully
  - Setup: New game, tutorial enabled
  - Actions: Plant → Water → Wait 2 hours → Harvest → Feed → Select location → Deploy → Auto-battle → Win → Collect rewards
  - Expect: All 10 tutorial steps complete without errors
  - Expect: Player has 1 zombie with XP gained
  - Edge case: Tutorial can be skipped at any step

- [x] Test: Tutorial teaches resource management
  - Setup: Tutorial step 2 (planting)
  - Action: Attempt to plant without seed
  - Expect: Error message: "Need Shambler seed"
  - Expect: Tutorial guidance: "Gather resources first"
  - Edge case: Tutorial hints adjust based on player actions

- [x] Test: Tutorial teaches zombie care
  - Setup: Tutorial step 5 (feeding)
  - Action: Feed zombie with Rotten Meat
  - Expect: Zombie happiness increases
  - Expect: Tutorial explains decay prevention
  - Edge case: Skipping feeding shows warning

- [x] Test: Tutorial teaches combat basics
  - Setup: Tutorial battle (step 8)
  - Actions: Auto-battle completes
  - Expect: Combat HUD explained
  - Expect: Damage types demonstrated
  - Edge case: Losing tutorial battle shows retry option

- [x] Test: Tutorial completion unlocks features
  - Setup: Complete all tutorial steps
  - Action: Finish tutorial
  - Expect: World map unlocked
  - Expect: All buildings available
  - Expect: Achievement: "Necromancer Apprentice"
  - Edge case: Tutorial progress persists across sessions

- [x] Test: Tutorial state saves correctly
  - Setup: Mid-tutorial (step 4 of 10)
  - Action: Save and reload
  - Expect: Tutorial resumes at step 4
  - Expect: Tutorial progress preserved
  - Edge case: Tutorial can restart from beginning

**Daily Gameplay Loop Tests (8 tests):**

- [x] Test: Morning farm routine
  - Setup: Day start (6 AM game time)
  - Actions: Check farm → Harvest 2 plots → Feed 3 zombies
  - Expect: All actions smooth, no errors
  - Expect: Resources updated correctly
  - Edge case: Morning routine with 50 zombies remains performant

- [x] Test: Resource gathering session
  - Setup: Farm with 5 resource nodes
  - Actions: Gather from all nodes (200 total resources)
  - Expect: Inventory fills correctly
  - Expect: Nodes cooldown after gathering
  - Edge case: Inventory full = overflow warning

- [x] Test: Building construction session
  - Setup: Enough resources for Mausoleum
  - Actions: Select building → Place → Confirm → Wait 1 hour → Complete
  - Expect: Resources deducted
  - Expect: Building appears after timer
  - Edge case: Canceling construction refunds resources

- [x] Test: Combat session (single battle)
  - Setup: 5 zombies ready, location selected
  - Actions: Deploy squad → Enter battle → Win → Collect rewards
  - Expect: Smooth transition to battle
  - Expect: Survivors return with current HP
  - Edge case: Defeat doesn't corrupt game state

- [x] Test: Evening maintenance routine
  - Setup: End of day (8 PM game time)
  - Actions: Feed hungry zombies → Store excess in Crypt → Save game
  - Expect: All zombies fed or stored
  - Expect: Save successful
  - Edge case: Forgetting to feed triggers decay warnings

- [x] Test: Full 24-hour game cycle
  - Setup: Start of Day 1
  - Actions: Complete morning, midday, and evening routines
  - Expect: Day cycles to Day 2 at midnight
  - Expect: Daily decay applied
  - Edge case: Day transition smooth, no interruption

- [x] Test: Multi-day progression
  - Setup: Day 1, new player
  - Actions: Play for 7 game days (3.5 hours real-time)
  - Expect: Progress saved each day
  - Expect: Zombies level up over time
  - Expect: Economy balanced (can progress steadily)
  - Edge case: No resource starvation or bottlenecks

- [x] Test: Weekend play session
  - Setup: Play 2 hours straight
  - Actions: Mix of farming, combat, building
  - Expect: No crashes or slowdowns
  - Expect: Memory usage stable
  - Edge case: Long session doesn't degrade performance

**Offline Progress Tests (6 tests):**

- [x] Test: Short offline period (4 hours)
  - Setup: Save game, 4 hours offline
  - Action: Load game
  - Expect: 8 game days progressed (48x ratio)
  - Expect: Zombies grown, decay applied
  - Edge case: Offline progress modal shows summary

- [x] Test: Medium offline period (24 hours)
  - Setup: Save game, 24 hours offline
  - Action: Load game
  - Expect: 48 game days progressed (capped at 7 days)
  - Expect: Multiple zombies grown and decayed
  - Expect: Production buildings generated resources
  - Edge case: Offline cap prevents abuse

- [x] Test: Long offline period (1 week)
  - Setup: Save game, 1 week offline
  - Action: Load game
  - Expect: 7 days offline progress (cap)
  - Expect: Farm in reasonable state
  - Expect: No extreme decay (minimum stats enforced)
  - Edge case: Welcome back modal with summary

- [x] Test: Offline zombie growth
  - Setup: 5 plots planted, go offline 8 hours
  - Action: Return to game
  - Expect: All 5 zombies finished growing
  - Expect: Ready to harvest
  - Edge case: Growth timers processed correctly

- [x] Test: Offline zombie decay
  - Setup: 10 zombies unfed, go offline 48 hours
  - Action: Return to game
  - Expect: All zombies decayed (stats reduced)
  - Expect: Happiness decreased
  - Expect: No deaths (decay has minimum)
  - Edge case: Decay warnings shown on return

- [x] Test: Offline production buildings
  - Setup: Blood Well + Composter running, go offline 12 hours
  - Action: Return to game
  - Expect: Blood Well generated 30 Blood Water (max cap)
  - Expect: Composter finished 2 batches
  - Edge case: Production caps prevent overflow

**Achievement & Milestone Tests (10 tests):**

- [x] Test: First harvest achievement
  - Setup: First zombie harvest
  - Action: Complete harvest
  - Expect: Achievement unlocked: "First Harvest"
  - Expect: Notification displayed
  - Edge case: Achievement persists after save/load

- [x] Test: Combat victory milestones
  - Setup: Win 1, 10, 50, 100 battles
  - Actions: Complete battles
  - Expect: Achievements unlock at thresholds
  - Expect: Titles unlocked: "Raider" → "Warlord" → "Conqueror"
  - Edge case: Battle count persists across sessions

- [x] Test: Farm expansion milestones
  - Setup: Reach 10, 25, 50, 100 zombies
  - Actions: Grow zombie population
  - Expect: Achievements unlock at milestones
  - Expect: Titles unlocked: "Farmer" → "Ranch Owner" → "Necropolis Master"
  - Edge case: Capacity milestones tracked correctly

- [x] Test: Resource gathering achievements
  - Setup: Gather 1000, 10000, 100000 total resources
  - Actions: Gather resources over time
  - Expect: Achievements unlock at thresholds
  - Expect: Titles unlocked: "Scavenger" → "Hoarder" → "Resource Baron"
  - Edge case: Resource total tracked across all types

- [x] Test: Zombie quality achievements
  - Setup: Harvest Uncommon, Rare, Epic, Legendary zombies
  - Actions: Harvest high-quality zombies
  - Expect: Achievements unlock for each tier
  - Expect: Rare zombie spawn rates validated
  - Edge case: Quality RNG validated (no exploits)

- [x] Test: Building construction achievements
  - Setup: Build 1, 10, 25 structures
  - Actions: Construct buildings
  - Expect: Achievements unlock at milestones
  - Expect: Titles unlocked: "Builder" → "Architect" → "City Planner"
  - Edge case: Building count persists correctly

- [x] Test: Location conquest achievements
  - Setup: Conquer 1, 5, 10, 20 locations
  - Actions: Win raids and conquer locations
  - Expect: Achievements unlock at milestones
  - Expect: World map progress tracked
  - Edge case: Conquest state persists

- [x] Test: Leveling achievements
  - Setup: Reach player level 10, 25, 50, 100
  - Actions: Gain XP over time
  - Expect: Achievements unlock at level milestones
  - Expect: Level cap = 100
  - Edge case: XP overflow handled gracefully

- [x] Test: Special event achievements
  - Setup: Participate in seasonal event
  - Actions: Complete event objectives
  - Expect: Event-specific achievements unlock
  - Expect: Limited-time rewards granted
  - Edge case: Event state cleared after event ends

- [x] Test: Secret achievements
  - Setup: Discover hidden easter eggs
  - Actions: Trigger secret conditions
  - Expect: Hidden achievements unlock
  - Expect: Secret rewards granted
  - Edge case: Secrets don't break core gameplay

### 10.2 Cross-Module Integration Tests ✅ COMPLETE (40 tests passing)

**Farm-Combat Integration (12 tests):**

- [x] Test: Farm zombies transfer to combat correctly
  - Setup: Farm with 5 zombies (varied stats)
  - Action: Deploy all 5 to combat
  - Expect: All 5 zombies in combat with correct stats
  - Expect: Stats match farm data exactly
  - Edge case: Stat modifiers applied (equipment, buffs)

- [x] Test: Combat survivors return to farm
  - Setup: Battle with 5 zombies, 3 survive
  - Action: Win battle
  - Expect: 3 survivors return to farm
  - Expect: HP values carried over
  - Expect: XP gains applied
  - Edge case: Dead zombies removed permanently

- [x] Test: Combat death triggers farm updates
  - Setup: Battle where all zombies die
  - Action: Lose battle
  - Expect: All zombies removed from farm
  - Expect: Farm count decreases
  - Expect: Morale penalty applied
  - Edge case: Permadeath = permanent loss

- [x] Test: Combat rewards added to inventory
  - Setup: Battle victory (rewards: 100 Dark Coins, 50 Bones)
  - Action: Complete battle
  - Expect: Inventory updated immediately
  - Expect: Rewards notification shown
  - Edge case: Inventory full = overflow handled

- [x] Test: Combat XP distributed to survivors
  - Setup: Battle with 4 zombies, all survive (100 XP reward)
  - Action: Win battle
  - Expect: Each zombie gains 25 XP
  - Expect: Level-ups processed
  - Edge case: Dead zombies don't receive XP

- [x] Test: Combat morale affects farm
  - Setup: Farm morale = 100%
  - Actions: Win battle → Morale +5%; Lose battle → Morale -20%
  - Expect: Morale updates correctly
  - Expect: Morale affects zombie stats
  - Edge case: Morale capped at 0-100%

- [x] Test: Farm capacity limits combat deployment
  - Setup: Farm with 3 zombies
  - Action: Attempt to deploy 5 zombies
  - Expect: Error: "Only 3 zombies available"
  - Edge case: Can't deploy more than farm has

- [x] Test: Combat can't use Crypt zombies
  - Setup: 5 zombies in Crypt
  - Action: Attempt to deploy Crypt zombie
  - Expect: Error: "Zombies in Crypt unavailable"
  - Edge case: Only active farm zombies selectable

- [x] Test: Combat validates zombie states
  - Setup: Zombie currently being fed
  - Action: Attempt to deploy
  - Expect: Error: "Zombie busy"
  - Edge case: Wait for action to complete

- [x] Test: Combat retreat returns survivors
  - Setup: Battle with 5 zombies, 2 alive when retreat
  - Action: Retreat (10-second countdown)
  - Expect: 2 survivors return to farm
  - Expect: 3 dead zombies lost permanently
  - Edge case: Deaths during countdown also lost

- [x] Test: Farm HP regeneration after combat
  - Setup: Zombie returns with 50/100 HP
  - Actions: Wait in farm, HP regenerates
  - Expect: HP increases over time (1% per 10 minutes)
  - Expect: Full HP after ~16 hours real-time
  - Edge case: Regeneration pauses during combat

- [x] Test: Combat affects farm mood
  - Setup: Win 5 battles in a row
  - Action: Check farm atmosphere
  - Expect: Zombie happiness increases (+2% per victory)
  - Expect: Visual effects (cheering, positive animations)
  - Edge case: Losing streaks decrease mood

**Farm-Inventory Integration (8 tests):**

- [x] Test: Planting consumes seeds atomically
  - Setup: 5 Shambler seeds
  - Actions: Plant 3 plots
  - Expect: 2 seeds remaining
  - Expect: All-or-nothing transaction
  - Edge case: Insufficient seeds aborts planting

- [x] Test: Watering consumes resources
  - Setup: 10 Blood Water
  - Actions: Water 5 plots
  - Expect: 5 Blood Water remaining
  - Edge case: No Blood Water = can't water

- [x] Test: Feeding consumes food
  - Setup: 10 Rotten Meat
  - Actions: Feed 7 zombies
  - Expect: 3 Rotten Meat remaining
  - Edge case: No food = can't feed

- [x] Test: Building consumes resources atomically
  - Setup: Exact resources for Mausoleum
  - Action: Build Mausoleum
  - Expect: All resources deducted at once
  - Edge case: Insufficient resources aborts build

- [x] Test: Gathering adds resources with capacity check
  - Setup: Inventory at 990/999 capacity
  - Action: Gather 20 Rotten Wood
  - Expect: Only 9 added, 11 lost
  - Expect: Warning: "Inventory full"
  - Edge case: Full inventory rejects gathering

- [x] Test: Selling zombies adds Dark Coins
  - Setup: Sell zombie (value = 50 Dark Coins)
  - Action: Confirm sale
  - Expect: Inventory += 50 Dark Coins
  - Expect: Zombie removed from farm
  - Edge case: Sale is irreversible

- [x] Test: Production buildings add to inventory
  - Setup: Blood Well (generates 1 Blood Water per 10 min)
  - Action: Advance time 30 minutes
  - Expect: +3 Blood Water in inventory
  - Edge case: Production cap = 10 (no overflow)

- [x] Test: Inventory capacity enforced everywhere
  - Setup: Inventory at 999/999 capacity
  - Actions: Attempt gathering, production, rewards
  - Expect: All operations respect capacity
  - Expect: Overflow warnings shown
  - Edge case: Critical resources not lost

**Inventory-Combat Integration (5 tests):**

- [x] Test: Combat rewards respect inventory capacity
  - Setup: Inventory at 995/999 capacity
  - Action: Win battle (rewards: 10 items)
  - Expect: 4 items added, 6 lost
  - Expect: Notification: "Inventory full (6 items lost)"
  - Edge case: User warned before battle

- [x] Test: Combat consumables used during battle
  - Setup: Deploy zombies with healing potions
  - Action: Use potion during battle
  - Expect: Inventory count decreases
  - Expect: Zombie HP restored
  - Edge case: No potions = can't heal

- [x] Test: Combat loot added immediately after battle
  - Setup: Battle victory
  - Action: Collect loot
  - Expect: Inventory updated instantly
  - Expect: No delay or corruption
  - Edge case: Multiple loot sources merge correctly

- [x] Test: Rare loot guaranteed space
  - Setup: Inventory at 998/999 capacity
  - Action: Win battle (rare loot: Epic Seed)
  - Expect: Epic Seed added (pushes capacity to 999)
  - Expect: Common loot rejected
  - Edge case: Rare items prioritized

- [x] Test: Currency rewards ignore capacity
  - Setup: Inventory full
  - Action: Win battle (rewards: 100 Dark Coins)
  - Expect: Dark Coins added regardless of capacity
  - Edge case: Currencies have separate limits

**Core-Time Integration (8 tests):**

- [x] Test: Time affects farm growth timers
  - Setup: Plot planted (2-hour growth)
  - Action: Advance time by 2 hours
  - Expect: Plot ready to harvest
  - Edge case: Offline time processed correctly

- [x] Test: Time affects farm decay timers
  - Setup: Zombie unfed for 24 hours
  - Action: Advance time by 24 hours
  - Expect: Zombie decayed (stats reduced)
  - Edge case: Decay has minimum (doesn't reach 0)

- [x] Test: Time affects building construction
  - Setup: Building (1-hour construction)
  - Action: Advance time by 1 hour
  - Expect: Building complete
  - Edge case: Multiple buildings complete simultaneously

- [x] Test: Time affects production buildings
  - Setup: Blood Well (generates 1 per 10 min)
  - Action: Advance time by 30 minutes
  - Expect: 3 Blood Water generated
  - Edge case: Production caps enforced

- [x] Test: Day/night cycle affects stats
  - Setup: Zombies in combat at night
  - Action: Check zombie stats
  - Expect: +15% stats at night
  - Edge case: Day/night modifiers apply globally

- [x] Test: Time pauses during combat
  - Setup: Enter combat
  - Action: Complete 10-minute battle
  - Expect: Farm timers paused
  - Expect: No growth/decay during battle
  - Edge case: Time resumes after battle

- [x] Test: Time synchronizes across modules
  - Setup: Farm timer, combat duration, world cooldown
  - Action: Advance time by 1 hour
  - Expect: All timers advance by 1 hour
  - Edge case: Pausing game pauses all timers

- [x] Test: Time speed changes (debug)
  - Setup: Debug mode, time speed = 2x
  - Action: Advance 1 real-time hour
  - Expect: 2 game hours pass
  - Edge case: Time speed only in debug mode

**UI-State Synchronization (7 tests):**

- [x] Test: Farm state changes update UI immediately
  - Setup: Farm with 5 zombies
  - Action: Harvest zombie
  - Expect: Farm count updates instantly in HUD
  - Expect: Zombie appears in roster
  - Edge case: UI updates smooth, no flicker

- [x] Test: Inventory changes update HUD counters
  - Setup: Inventory with 100 Dark Coins
  - Action: Spend 50 Dark Coins
  - Expect: HUD shows 50 Dark Coins immediately
  - Edge case: Multiple rapid updates batched

- [x] Test: Combat HP bars sync with game state
  - Setup: Battle with zombies taking damage
  - Action: Zombie loses 20 HP
  - Expect: HP bar updates instantly
  - Expect: HP number updates
  - Edge case: Smooth animations, no jumps

- [x] Test: Time display updates every second
  - Setup: Game running
  - Action: Observe time display
  - Expect: Time increments smoothly
  - Expect: Day/night indicator updates
  - Edge case: Time display never freezes

- [x] Test: Notifications appear for major events
  - Setup: Complete various actions
  - Actions: Harvest, feed, build, win battle
  - Expect: Notification for each action
  - Expect: Max 5 visible at once
  - Edge case: Old notifications dismissed

- [x] Test: Modal state prevents game input
  - Setup: Open modal (settings, plant, etc.)
  - Action: Attempt to click farm
  - Expect: Modal blocks clicks
  - Expect: Game input disabled
  - Edge case: ESC closes modal

- [x] Test: UI responds to rapid state changes
  - Setup: Automate 100 actions per second
  - Action: Stress test state updates
  - Expect: UI remains responsive
  - Expect: No UI corruption
  - Edge case: Updates batched efficiently

### 10.3 Edge Cases & Exploits (40 tests)

**Boundary Condition Tests (10 tests):**

- [ ] Test: Zero resource operations
  - Setup: Inventory with 0 resources
  - Actions: Attempt to plant, water, feed, build
  - Expect: All operations rejected gracefully
  - Expect: Clear error messages
  - Edge case: Zero never causes crashes

- [ ] Test: Maximum capacity operations
  - Setup: Farm at 100/100 zombies (max capacity)
  - Action: Attempt to harvest 101st zombie
  - Expect: Overflow zombie sent to Crypt automatically
  - Expect: Notification: "Farm full"
  - Edge case: Max capacity enforced

- [ ] Test: Minimum stat floor
  - Setup: Zombie decayed for 100 days
  - Action: Check zombie stats
  - Expect: Stats never below minimum (10% of base)
  - Edge case: Decay floor prevents useless zombies

- [ ] Test: Maximum stat ceiling
  - Setup: Zombie with all buffs/equipment
  - Action: Check total stats
  - Expect: Stats capped at reasonable maximum
  - Edge case: Stat ceiling prevents exploits

- [ ] Test: Empty farm operations
  - Setup: Farm with 0 zombies
  - Actions: Attempt combat, feeding, management
  - Expect: Operations disabled or rejected
  - Expect: Guidance: "Grow zombies first"
  - Edge case: Empty farm handled gracefully

- [ ] Test: Full inventory overflow
  - Setup: Inventory at 999/999 capacity
  - Actions: Gather, produce, win rewards
  - Expect: All overflow items lost
  - Expect: Warning shown
  - Edge case: Critical items (rare loot) prioritized

- [ ] Test: Negative number prevention
  - Setup: Attempt negative inputs
  - Actions: Try -1 seeds, -10 resources
  - Expect: All negative inputs rejected
  - Expect: Validation errors
  - Edge case: Negatives never corrupt state

- [ ] Test: Division by zero prevention
  - Setup: Damage calculation with 0 defense
  - Action: Calculate damage
  - Expect: No crash, damage = attack value
  - Edge case: Zero divisors handled

- [ ] Test: Extreme time values
  - Setup: Advance time by 10 years
  - Action: Process offline time
  - Expect: Capped at 7 days
  - Expect: No overflow errors
  - Edge case: Extreme values handled

- [ ] Test: Unicode and special characters
  - Setup: Enter unicode names/text
  - Actions: Name zombie "测试🧟", save, load
  - Expect: Unicode preserved correctly
  - Expect: No corruption
  - Edge case: Special chars handled

**Exploit Prevention Tests (10 tests):**

- [ ] Test: Duplication exploit prevention
  - Setup: Attempt to duplicate resources/zombies
  - Actions: Rapid clicks, double submissions
  - Expect: Transactions atomic (no duplication)
  - Expect: Rate limiting prevents spam
  - Edge case: All duplication vectors blocked

- [ ] Test: Negative resource exploit prevention
  - Setup: Attempt to manipulate inventory to negatives
  - Actions: Remove more than available, underflow attacks
  - Expect: All operations validated
  - Expect: Negatives impossible
  - Edge case: Underflow attacks fail

- [ ] Test: Infinite XP exploit prevention
  - Setup: Attempt XP farming exploit
  - Actions: Rapidly harvest/kill for XP
  - Expect: XP gains diminish for repeated actions
  - Expect: Cooldowns enforced
  - Edge case: XP farming not viable

- [ ] Test: Save scumming detection
  - Setup: Save before battle, load after loss
  - Action: Attempt save scumming
  - Expect: Battle state locked after start
  - Expect: Loading resets battle
  - Edge case: Save scumming not exploitable

- [ ] Test: Time manipulation prevention
  - Setup: Attempt to manipulate system time
  - Actions: Change device clock forward/backward
  - Expect: Game detects time anomalies
  - Expect: Offline progress capped
  - Edge case: Time exploits don't work

- [ ] Test: Memory editing protection
  - Setup: Attempt to modify game state in memory
  - Actions: Use external tools to edit values
  - Expect: State validation catches tampering
  - Expect: Corrupted state rejected
  - Edge case: Save/load validates integrity

- [ ] Test: Race condition prevention
  - Setup: Simultaneous actions (multi-click)
  - Actions: Click multiple actions at once
  - Expect: Actions queued and processed serially
  - Expect: No race conditions
  - Edge case: Concurrency handled safely

- [ ] Test: Overflow exploit prevention
  - Setup: Attempt integer overflow attacks
  - Actions: Set resources to MAX_INT + 1
  - Expect: Values capped at safe maximum
  - Expect: Overflow detected and prevented
  - Edge case: No overflow bugs

- [ ] Test: Injection attack prevention
  - Setup: Input malicious strings (SQL, XSS)
  - Actions: Enter '<script>alert(1)</script>' as zombie name
  - Expect: Input sanitized
  - Expect: No code execution
  - Edge case: All injection vectors blocked

- [ ] Test: API manipulation prevention
  - Setup: Attempt to call internal functions directly
  - Actions: Use console to call private methods
  - Expect: Private methods not exposed
  - Expect: Public API validated
  - Edge case: API exploitation impossible

**State Corruption Prevention (10 tests):**

- [ ] Test: Invalid state rejection
  - Setup: Load corrupted save data
  - Actions: Attempt to load invalid state
  - Expect: Corruption detected
  - Expect: User offered: "Start New" or "Load Backup"
  - Edge case: Partial corruption handled

- [ ] Test: Missing data recovery
  - Setup: Save with missing required fields
  - Action: Load save
  - Expect: Missing fields populated with defaults
  - Expect: Warning: "Save partially recovered"
  - Edge case: Recoverable corruption fixed

- [ ] Test: Type mismatch handling
  - Setup: Save with wrong data types
  - Actions: Load save (string instead of number, etc.)
  - Expect: Type mismatches detected
  - Expect: Coercion or rejection
  - Edge case: Type safety enforced

- [ ] Test: Circular reference prevention
  - Setup: Create circular references in state
  - Actions: Save/load with circular refs
  - Expect: Circular refs detected
  - Expect: Serialization handles cycles
  - Edge case: No infinite loops

- [ ] Test: Dangling reference cleanup
  - Setup: Delete zombie, reference remains
  - Actions: Access deleted zombie ID
  - Expect: Dangling ref detected
  - Expect: Reference cleaned up
  - Edge case: No null pointer errors

- [ ] Test: State version migration
  - Setup: Load old save version (0.9.x)
  - Action: Migrate to current version (1.0.0)
  - Expect: Migration successful
  - Expect: All data preserved
  - Edge case: Multi-version migration works

- [ ] Test: State rollback on error
  - Setup: Transaction fails mid-execution
  - Action: State update error
  - Expect: State rolled back to previous valid state
  - Expect: No partial updates
  - Edge case: Atomic transactions enforced

- [ ] Test: Event replay recovery
  - Setup: Game crashes mid-action
  - Action: Reload game
  - Expect: Last saved state restored
  - Expect: In-progress action reset
  - Edge case: No lost progress beyond last save

- [ ] Test: State validation on load
  - Setup: Load save
  - Action: Validate all state fields
  - Expect: All required fields present and valid
  - Expect: Invalid data rejected
  - Edge case: Strict validation enforced

- [ ] Test: State consistency checks
  - Setup: Run consistency checker
  - Actions: Verify zombie count, inventory totals, etc.
  - Expect: All counts match
  - Expect: No discrepancies
  - Edge case: Consistency maintained

**Input Validation Tests (10 tests):**

- [ ] Test: Text input length limits
  - Setup: Enter zombie name
  - Actions: Enter 1, 50, 100, 1000 character names
  - Expect: Names capped at 50 chars
  - Expect: Long names truncated
  - Edge case: Unicode counted correctly

- [ ] Test: Numeric input validation
  - Setup: Enter resource amounts
  - Actions: Enter -1, 0, 1, 999, 1000, 999999
  - Expect: Negative rejected
  - Expect: Values within valid range
  - Edge case: Min/max enforced

- [ ] Test: Enum value validation
  - Setup: Set zombie type
  - Actions: Enter invalid type "SuperZombie"
  - Expect: Invalid type rejected
  - Expect: Only valid types accepted
  - Edge case: Enum validation strict

- [ ] Test: File upload validation
  - Setup: Import save file
  - Actions: Upload valid JSON, invalid JSON, non-JSON
  - Expect: Valid saves imported
  - Expect: Invalid files rejected
  - Edge case: File type validated

- [ ] Test: URL parameter validation
  - Setup: Load game with URL params
  - Actions: Pass valid and invalid params
  - Expect: Valid params applied
  - Expect: Invalid params ignored
  - Edge case: URL injection prevented

- [ ] Test: Date/time input validation
  - Setup: Enter dates for events
  - Actions: Enter invalid dates (Feb 30, etc.)
  - Expect: Invalid dates rejected
  - Expect: Date range enforced
  - Edge case: Timezone handling correct

- [ ] Test: Array index validation
  - Setup: Access zombie by index
  - Actions: Access index -1, 0, 10, 999
  - Expect: Out-of-bounds indexes rejected
  - Expect: Bounds checking enforced
  - Edge case: No array overflow

- [ ] Test: Float precision handling
  - Setup: Enter decimal values
  - Actions: Enter 0.1, 0.123456789, 1e-10
  - Expect: Values rounded correctly
  - Expect: Precision maintained
  - Edge case: Floating-point errors handled

- [ ] Test: Boolean coercion validation
  - Setup: Enter boolean values
  - Actions: Enter true, false, "true", 1, 0, null
  - Expect: Only true/false accepted
  - Expect: Coercion rules consistent
  - Edge case: Truthy/falsy handled

- [ ] Test: Empty string handling
  - Setup: Enter empty strings
  - Actions: Enter "", " ", null for names/text
  - Expect: Empty strings rejected or replaced
  - Expect: Default values applied
  - Edge case: Empty strings never cause errors

### 10.4 Performance & Load Testing (30 tests)

**Scale Testing (10 tests):**

- [ ] Test: 100 zombies on farm performance
  - Setup: Farm with 100 zombies
  - Actions: Navigate farm, feed zombies, check stats
  - Expect: FPS >30, no lag
  - Expect: Memory usage <500MB
  - Edge case: Max capacity remains playable

- [ ] Test: 999 inventory items performance
  - Setup: Inventory at max capacity (999 items)
  - Actions: Add, remove, search items
  - Expect: Operations <10ms
  - Expect: UI responsive
  - Edge case: Full inventory doesn't slow game

- [ ] Test: 50 active plots performance
  - Setup: 50 plots planted and growing
  - Actions: Navigate farm, check plots
  - Expect: Smooth scrolling, no stutter
  - Edge case: Many plots doesn't impact performance

- [ ] Test: 20 buildings on farm performance
  - Setup: Farm with 20 buildings
  - Actions: Navigate, check buildings
  - Expect: Rendering smooth
  - Expect: Collision detection fast
  - Edge case: Many buildings doesn't lag

- [ ] Test: 100 events in history performance
  - Setup: 100 events logged
  - Actions: View event history
  - Expect: History renders quickly
  - Expect: Scrolling smooth
  - Edge case: Event cap at 100 prevents overflow

- [ ] Test: Large save file performance
  - Setup: Save with 100 zombies, 50 plots, 20 buildings
  - Actions: Save and load
  - Expect: Save <1s, load <2s
  - Expect: No corruption
  - Edge case: Large saves handled

- [ ] Test: Long play session stability (8 hours)
  - Setup: Play for 8 hours straight
  - Actions: Mix of all gameplay activities
  - Expect: No memory leaks
  - Expect: Performance stable
  - Edge case: Long sessions don't degrade

- [ ] Test: Rapid state updates performance
  - Setup: Automate 100 actions per second
  - Actions: Stress test state machine
  - Expect: State updates processed
  - Expect: No queue overflow
  - Edge case: High-frequency updates handled

- [ ] Test: Asset loading performance
  - Setup: 100 assets to load
  - Actions: Load all assets
  - Expect: Loading screen smooth
  - Expect: Progress bar accurate
  - Edge case: Parallel loading efficient

- [ ] Test: Combat with 10v10 units performance
  - Setup: Battle with 10 zombies vs 10 enemies
  - Actions: Run full battle
  - Expect: FPS >30 during battle
  - Expect: Animations smooth
  - Edge case: Large battles playable

**Memory Management Tests (10 tests):**

- [ ] Test: Memory usage baseline
  - Setup: Fresh game start
  - Actions: Monitor memory usage
  - Expect: Initial memory <100MB
  - Edge case: Baseline memory reasonable

- [ ] Test: Memory growth during gameplay
  - Setup: Play for 1 hour
  - Actions: Monitor memory growth
  - Expect: Memory increases slowly
  - Expect: No sharp spikes
  - Edge case: Gradual growth acceptable

- [ ] Test: Memory cleanup after scene change
  - Setup: Switch between farm and combat
  - Actions: Monitor memory during transitions
  - Expect: Memory freed after scene unload
  - Expect: Garbage collection triggered
  - Edge case: Scene assets unloaded

- [ ] Test: Memory leak detection
  - Setup: Play for 4 hours, monitor memory
  - Actions: Perform repetitive actions
  - Expect: Memory plateaus (no continuous growth)
  - Expect: No memory leaks
  - Edge case: Memory stable long-term

- [ ] Test: Asset caching efficiency
  - Setup: Load same assets multiple times
  - Actions: Monitor cache hits
  - Expect: Cache hit rate >90%
  - Expect: Duplicate loads avoided
  - Edge case: Caching saves bandwidth

- [ ] Test: State size optimization
  - Setup: Save game state
  - Actions: Measure serialized size
  - Expect: Save file <1MB for typical game
  - Expect: Compression effective
  - Edge case: State size reasonable

- [ ] Test: Garbage collection performance
  - Setup: Trigger garbage collection
  - Actions: Monitor GC pauses
  - Expect: GC pauses <100ms
  - Expect: GC doesn't freeze game
  - Edge case: GC doesn't impact UX

- [ ] Test: DOM node count
  - Setup: Run game, count DOM nodes
  - Actions: Monitor DOM size
  - Expect: DOM nodes <1000
  - Expect: No runaway DOM growth
  - Edge case: DOM size managed

- [ ] Test: Event listener cleanup
  - Setup: Add/remove event listeners
  - Actions: Monitor listener count
  - Expect: Listeners cleaned up after use
  - Expect: No listener leaks
  - Edge case: Memory freed correctly

- [ ] Test: Texture memory management
  - Setup: Load 50 sprite textures
  - Actions: Unload unused textures
  - Expect: Texture memory freed
  - Expect: GPU memory managed
  - Edge case: Texture cache efficient

**Network & Offline Tests (10 tests):**

- [ ] Test: Offline mode functionality
  - Setup: Disable network
  - Actions: Play game offline
  - Expect: All features work
  - Expect: No errors
  - Edge case: Game fully offline-capable

- [ ] Test: Save file persistence
  - Setup: Save game
  - Actions: Clear cache, reload
  - Expect: Save persists in localStorage
  - Expect: Game state restored
  - Edge case: Saves survive cache clear

- [ ] Test: Browser storage limits
  - Setup: Fill localStorage to limit
  - Actions: Attempt to save
  - Expect: Warning: "Storage full"
  - Expect: Graceful degradation
  - Edge case: Storage limits handled

- [ ] Test: Cross-browser compatibility
  - Setup: Test in Chrome, Firefox, Safari, Edge
  - Actions: Play game in each browser
  - Expect: Game works in all browsers
  - Expect: No browser-specific bugs
  - Edge case: Cross-browser tested

- [ ] Test: Mobile browser compatibility
  - Setup: Test on mobile browsers
  - Actions: Play game on mobile
  - Expect: Game runs (may not be optimized)
  - Expect: Touch controls work
  - Edge case: Mobile playable

- [ ] Test: Slow connection handling
  - Setup: Simulate slow network (if using CDN)
  - Actions: Load game
  - Expect: Loading screen shown
  - Expect: Assets eventually load
  - Edge case: Slow networks handled

- [ ] Test: Connection interruption handling
  - Setup: Load game, disconnect network mid-load
  - Actions: Monitor load behavior
  - Expect: Error message shown
  - Expect: Retry option available
  - Edge case: Connection issues handled

- [ ] Test: Asset CDN fallback
  - Setup: Primary CDN fails
  - Actions: Load assets from fallback
  - Expect: Fallback CDN used
  - Expect: Game loads successfully
  - Edge case: Redundancy works

- [ ] Test: Browser tab visibility handling
  - Setup: Switch tabs while game running
  - Actions: Return to game tab
  - Expect: Game pauses when tab hidden
  - Expect: Game resumes when tab visible
  - Edge case: Background throttling handled

- [ ] Test: Browser close/refresh handling
  - Setup: Game running
  - Actions: Close browser without saving
  - Expect: Auto-save triggered on close
  - Expect: Progress preserved
  - Edge case: Unexpected close handled

### 10.5 Balance & Feel Testing (20 tests)

**Difficulty Curve Tests (5 tests):**

- [ ] Test: Early game progression balanced
  - Setup: New player, Day 1-7
  - Actions: Play through tutorial and first week
  - Expect: Progress feels rewarding
  - Expect: Not too easy or too hard
  - Edge case: New player can succeed

- [ ] Test: Mid-game progression balanced
  - Setup: Player level 25, 50 zombies
  - Actions: Play for 2 hours
  - Expect: Challenges remain engaging
  - Expect: Resource economy balanced
  - Edge case: Mid-game not grindy

- [ ] Test: Late-game progression balanced
  - Setup: Player level 75, 100 zombies
  - Actions: Play endgame content
  - Expect: Still challenging
  - Expect: New goals available
  - Edge case: Late-game engaging

- [ ] Test: Battle difficulty scaling
  - Setup: Progress through locations
  - Actions: Complete 20 locations
  - Expect: Difficulty increases gradually
  - Expect: No sudden difficulty spikes
  - Edge case: Scaling feels fair

- [ ] Test: Resource scarcity vs abundance
  - Setup: Play for 10 hours
  - Actions: Monitor resource availability
  - Expect: Resources neither too scarce nor too abundant
  - Expect: Trade-offs feel meaningful
  - Edge case: Economy balanced

**Pacing Tests (5 tests):**

- [ ] Test: Tutorial pacing
  - Setup: New player
  - Actions: Complete tutorial
  - Expect: Tutorial takes 15-20 minutes
  - Expect: Not too rushed or too slow
  - Edge case: Tutorial pacing comfortable

- [ ] Test: Growth timer pacing
  - Setup: Plant zombie
  - Actions: Wait for growth
  - Expect: 2-hour growth feels reasonable
  - Expect: Time ratios work (30 min real = 24 hours game)
  - Edge case: Growth not too fast or slow

- [ ] Test: Battle duration pacing
  - Setup: Enter battle
  - Actions: Complete battle
  - Expect: Battles last 2-5 minutes
  - Expect: Not too short (boring) or long (tedious)
  - Edge case: Battle length feels right

- [ ] Test: Building construction pacing
  - Setup: Build Mausoleum
  - Actions: Wait for construction
  - Expect: 1-hour construction reasonable
  - Expect: Can do other activities while waiting
  - Edge case: Construction timers balanced

- [ ] Test: Decay timer pacing
  - Setup: Leave zombies unfed
  - Actions: Wait 24 hours game time
  - Expect: Decay noticeable but not punishing
  - Expect: Encourages feeding without being stressful
  - Edge case: Decay rate balanced

**Reward Feedback Tests (5 tests):**

- [ ] Test: Combat rewards feel rewarding
  - Setup: Win battle
  - Actions: Collect rewards
  - Expect: Rewards displayed prominently
  - Expect: Positive feedback (animations, sounds)
  - Edge case: Rewards feel satisfying

- [ ] Test: Leveling up feels impactful
  - Setup: Zombie gains level
  - Actions: Level up notification
  - Expect: Level up animation plays
  - Expect: Stat increases shown
  - Edge case: Leveling feels good

- [ ] Test: Achievement unlocks satisfying
  - Setup: Unlock achievement
  - Actions: Achievement notification
  - Expect: Visual/audio feedback
  - Expect: Achievement displayed
  - Edge case: Achievements feel earned

- [ ] Test: Building completion satisfying
  - Setup: Complete building
  - Actions: Building finishes
  - Expect: Completion animation
  - Expect: New feature unlocked
  - Edge case: Building completion rewarding

- [ ] Test: Rare zombie harvest exciting
  - Setup: Harvest Legendary zombie
  - Actions: Harvest completes
  - Expect: Special animation/effects
  - Expect: Rarity celebrated
  - Edge case: Rare moments special

**Quality of Life Tests (5 tests):**

- [ ] Test: UI responsiveness feels snappy
  - Setup: Click various UI elements
  - Actions: Interact with game
  - Expect: Clicks register instantly
  - Expect: Animations smooth (60 FPS target)
  - Edge case: Game feels responsive

- [ ] Test: Navigation intuitive
  - Setup: New player
  - Actions: Try to find features
  - Expect: Important features easy to find
  - Expect: Menus organized logically
  - Edge case: UI intuitive

- [ ] Test: Error messages helpful
  - Setup: Trigger various errors
  - Actions: Read error messages
  - Expect: Errors explain what went wrong
  - Expect: Errors suggest solutions
  - Edge case: Errors helpful, not cryptic

- [ ] Test: Auto-save frequency appropriate
  - Setup: Play game
  - Actions: Monitor auto-save notifications
  - Expect: Auto-save every 5 minutes
  - Expect: Never lose >5 min progress
  - Edge case: Auto-save not intrusive

- [ ] Test: Loading times acceptable
  - Setup: Start game, switch scenes
  - Actions: Monitor load times
  - Expect: Initial load <5s
  - Expect: Scene transitions <1s
  - Edge case: Loading not frustrating

---

## Success Criteria

Testing infrastructure is complete when:

1. [x] ✅ All test scripts run successfully - ACHIEVED
   - `npm test` runs all tests
   - `npm run test:watch` works for development
   - `npm run test:coverage` generates reports
   - `npm run test:ci` works for CI/CD
2. [x] ✅ Coverage reports generate correctly - ACHIEVED
   - HTML, LCOV, and text reports generated
   - 80% global thresholds enforced
   - Coverage directory properly configured
3. [x] ✅ Test utilities are documented and functional - ACHIEVED
   - Phase 2 complete: All utilities production-ready
   - 517 utility tests passing (287 factories + 22 fixtures + 165 mocks + 43 matchers)
4. [ ] ⏳ Example tests demonstrate all patterns - PENDING (Phase 3.3)
5. [x] ✅ Other agents can write tests using the infrastructure - ACHIEVED
   - Basic infrastructure ready
   - Full utilities pending type definitions
6. [x] ✅ Pre-commit/pre-push hooks work with tests - ACHIEVED
   - Pre-push hook running `npm test` successfully
7. [x] ✅ Tests run in under 30 seconds (for initial suite) - ACHIEVED
   - Current test suite runs in ~0.8 seconds

---

**Remember**: Quality testing infrastructure is the foundation of a maintainable codebase. Take the time to do this right, and all future development will be faster and more reliable.

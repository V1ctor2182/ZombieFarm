# Test Utilities Usage Guide

Quick reference for using the Phase 5.5-5.6 test utilities in your tests.

## Phaser Test Helpers

### Import

```typescript
import {
  mockPhaserGame,
  resetMockGame,
  movePlayerNearInteractable,
  simulateKeyPress,
  addInteractable,
  transitionToScene,
} from '../../../lib/test-utils/phaser-helpers';
```

### Setup

```typescript
beforeEach(() => {
  mockPhaserGame(); // Create mock game instance
});

afterEach(() => {
  resetMockGame(); // Clean up
});
```

### Common Patterns

**Add an interactable object:**
```typescript
addInteractable('FarmScene', {
  id: 'plot_1',
  type: 'plot',
  x: 200,
  y: 200,
  interactionRadius: 50,
});
```

**Move player near object:**
```typescript
movePlayerNearInteractable('plot_1');
// Player now within interaction radius
```

**Simulate key press:**
```typescript
simulateKeyPress('e'); // Press E to interact
simulateKeyPress('Escape'); // Close modal
```

**Simulate WASD movement:**
```typescript
simulateWASDMovement('w'); // Move up
simulateWASDMovement('wa'); // Move up-left
```

**Transition scenes:**
```typescript
await transitionToScene('WorldScene');
await waitForSceneTransition('WorldScene');
```

### Full Example

```typescript
it('should plant seed when pressing E at plot', () => {
  // Arrange
  addInteractable('FarmScene', {
    id: 'plot_1',
    type: 'plot',
    x: 200,
    y: 200,
    interactionRadius: 50,
  });

  const gameState = createTestGameState({
    inventory: createTestInventory({
      seeds: { [SeedType.SHAMBLER_SEED]: 1 }
    })
  });

  // Act
  movePlayerNearInteractable('plot_1');
  simulateKeyPress('e');

  // Assert - PlantModal should open
  expect(isPlayerNearInteractable('plot_1')).toBe(true);
});
```

---

## Combat Test Helpers

### Import

```typescript
import {
  simulateBattle,
  createMockSquad,
  createMockEnemies,
  createBattleScenario,
} from '../../../lib/test-utils/combat-helpers';
```

### Common Patterns

**Create zombie squad:**
```typescript
const squad = createMockSquad(5, 'mixed');
// Creates 5 zombies: mix of Shambler, Runner, Brute
```

**Create enemies:**
```typescript
const enemies = createMockEnemies(3, 2);
// Creates 3 enemies with difficulty level 2
```

**Simulate battle:**
```typescript
const result = simulateBattle(squad, enemies, {
  permadeath: true,
  statusEffects: true,
  seed: 12345, // Deterministic results
});

expect(result.victory).toBe(true);
expect(result.survivors).toHaveLength(3);
expect(result.casualties).toHaveLength(2);
```

**Use pre-configured scenarios:**
```typescript
const { squad, enemies, description } = createBattleScenario('tutorial');
// Returns 1v1 easy fight

const { squad, enemies } = createBattleScenario('boss');
// Returns 10v5 + boss fight
```

**Calculate damage:**
```typescript
const damage = calculateDamage(zombie, enemy, 'physical');
expect(damage).toBeGreaterThan(0);

const holyDamage = calculateDamage(zombie, enemy, 'holy');
// Holy does 2x damage to undead
expect(holyDamage).toBe(damage * 2);
```

**Apply status effects:**
```typescript
const poisonedZombie = applyStatusEffect(zombie, {
  type: 'poisoned',
  duration: 3,
  damagePerTurn: 5,
});

expect(hasStatusEffect(poisonedZombie, 'poisoned')).toBe(true);

const nextTurn = processStatusEffects(poisonedZombie);
expect(nextTurn.hp).toBe(poisonedZombie.hp - 5);
```

### Full Example

```typescript
it('should complete battle and return survivors', () => {
  // Arrange
  const squad = createMockSquad(5, 'shambler');
  const enemies = createMockEnemies(3, 1);

  // Act
  const result = simulateBattle(squad, enemies, {
    permadeath: true,
    seed: 42, // Deterministic
  });

  // Assert
  expect(result.victory).toBe(true);
  expect(result.survivors.length).toBeGreaterThan(0);
  expect(result.rewards.darkCoins).toBeGreaterThan(0);
  expect(result.rewards.xp).toBeGreaterThan(0);
});
```

---

## Combining Both Helpers

```typescript
it('should deploy zombies to combat from farm', () => {
  // Arrange - Setup farm with zombies
  const zombies = createMockSquad(5, 'mixed');
  const gameState = createTestGameState({
    farm: { zombies } as any,
  });

  // Setup world with raid location
  addInteractable('WorldScene', {
    id: 'raid_1',
    type: 'raid_location',
    x: 600,
    y: 400,
    interactionRadius: 60,
  });

  // Act - Travel to world
  await transitionToScene('WorldScene');

  // Move to raid
  movePlayerNearInteractable('raid_1');
  simulateKeyPress('e'); // Open target selection

  // Select zombies for squad (UI interaction)
  const squadIds = zombies.slice(0, 3).map(z => z.id);

  // Simulate battle
  const enemies = createMockEnemies(2, 1);
  const battle = simulateBattle(zombies.slice(0, 3), enemies);

  // Assert - Battle complete, survivors return
  expect(battle.victory).toBe(true);
  expect(battle.survivors.length).toBeGreaterThan(0);
});
```

---

## Test Factories

### Import

```typescript
import {
  createTestGameState,
  createTestInventory,
  createShambler,
  createRunner,
  createBrute,
} from '../../../lib/test-utils/factories';
```

### Common Patterns

**Create game state:**
```typescript
const gameState = createTestGameState({
  player: createTestPlayer({ level: 5, xp: 250 }),
  inventory: createTestInventory({
    seeds: { [SeedType.SHAMBLER_SEED]: 10 },
    resources: { [Resource.ROTTEN_MEAT]: 50 },
  }),
});
```

**Create zombies:**
```typescript
const zombie = createShambler({
  id: 'custom_id',
  level: 5,
  stats: { attack: 100, defense: 50 },
  happiness: 90,
});
```

---

## Tips and Best Practices

### 1. Always Reset State

```typescript
beforeEach(() => {
  mockPhaserGame();
  setupFakeTimers(); // If using time
});

afterEach(() => {
  resetMockGame();
  teardownFakeTimers();
});
```

### 2. Use Deterministic Seeds

```typescript
const result = simulateBattle(squad, enemies, {
  seed: 12345, // Always same result
});
```

### 3. Test One Thing Per Test

```typescript
// Good
it('should open PlantModal on E press', () => { ... });
it('should consume seed on plant', () => { ... });

// Bad
it('should open modal, consume seed, update plot, and harvest zombie', () => { ... });
```

### 4. Use Descriptive Names

```typescript
// Good
it('should prevent movement outside farm bounds', () => { ... });

// Bad
it('movement test', () => { ... });
```

### 5. Check Prerequisites

```typescript
it('should harvest zombie when ready', () => {
  // Arrange
  addInteractable('FarmScene', { ... });

  // Verify setup
  expect(isPlayerNearInteractable('plot_1')).toBe(false);

  // Act
  movePlayerNearInteractable('plot_1');

  // Verify proximity
  expect(isPlayerNearInteractable('plot_1')).toBe(true);

  // Continue test...
});
```

---

## Common Scenarios

### Scenario: Full Planting Workflow

```typescript
it('should complete plant → water → grow → harvest', () => {
  // Setup
  addInteractable('FarmScene', { id: 'plot_1', type: 'plot', ... });
  const gameState = createTestGameState({
    inventory: createTestInventory({
      seeds: { [SeedType.SHAMBLER_SEED]: 1 },
      resources: { [Resource.BLOOD_WATER]: 1 },
    }),
  });

  // Plant
  movePlayerNearInteractable('plot_1');
  simulateKeyPress('e');
  // (PlantModal interaction)

  // Water
  simulateKeyPress('e');
  // (Water action)

  // Fast-forward time
  advanceTimeByHours(1);

  // Harvest
  simulateKeyPress('e');

  // Verify
  expect(gameState.farm.zombies).toHaveLength(1);
});
```

### Scenario: Combat Deployment

```typescript
it('should deploy squad and simulate battle', () => {
  // Create zombies
  const squad = createMockSquad(5, 'mixed');
  const enemies = createMockEnemies(3, 2);

  // Setup world
  await transitionToScene('WorldScene');
  addInteractable('WorldScene', { id: 'raid', type: 'raid_location', ... });

  // Navigate
  movePlayerNearInteractable('raid');
  simulateKeyPress('e');

  // Battle
  const result = simulateBattle(squad, enemies);

  // Verify
  expect(result.victory).toBe(true);
});
```

### Scenario: Tutorial Step

```typescript
it('should complete tutorial step 3 (watering)', () => {
  // Setup tutorial state
  const gameState = createTestGameState({
    player: createTestPlayer({
      tutorialProgress: {
        completed: ['intro', 'plant'],
        current: 'water',
      },
    }),
  });

  // Perform watering action
  movePlayerNearInteractable('plot_1');
  simulateKeyPress('e');

  // Update state
  gameState.player.tutorialProgress = {
    completed: ['intro', 'plant', 'water'],
    current: 'wait',
  };

  // Verify
  expect(gameState.player.tutorialProgress.current).toBe('wait');
});
```

---

## Troubleshooting

### "No mock Phaser game instance"

**Problem:** Forgot to call `mockPhaserGame()`

**Solution:**
```typescript
beforeEach(() => {
  mockPhaserGame(); // Add this
});
```

### "Interactable not found"

**Problem:** Trying to interact before adding interactable

**Solution:**
```typescript
addInteractable('FarmScene', { ... }); // Add first
movePlayerNearInteractable('plot_1'); // Then use
```

### "Player not near interactable"

**Problem:** Player position not within interaction radius

**Solution:**
```typescript
// Use helper
movePlayerNearInteractable('plot_1');

// Or manual
movePlayerTo(200, 200); // Exact position of interactable
```

### "Test results not deterministic"

**Problem:** Random numbers causing flaky tests

**Solution:**
```typescript
const result = simulateBattle(squad, enemies, {
  seed: 12345, // Use fixed seed
});
```

---

## Reference: All Helper Functions

### Phaser Helpers (20 functions)

- `mockPhaserGame()` - Create mock game
- `getMockGame()` - Get current mock
- `resetMockGame()` - Clean up
- `movePlayerTo(x, y)` - Move to coordinates
- `movePlayerNearInteractable(id)` - Move near object
- `movePlayerAwayFromInteractable(id)` - Move away
- `isPlayerNearInteractable(id)` - Check proximity
- `getNearestInteractable()` - Get nearest
- `addInteractable(scene, object)` - Add object
- `removeInteractable(scene, id)` - Remove object
- `simulateKeyPress(key)` - Press key
- `simulateWASDMovement(direction)` - Move player
- `transitionToScene(key, data)` - Change scene
- `waitForSceneTransition(key)` - Wait for load
- `getActiveScene()` - Get current scene
- `isPlayerInBounds(bounds)` - Check bounds
- `getCameraPosition()` - Camera position
- `getDistance(a, b)` - Calculate distance

### Combat Helpers (12 functions)

- `simulateBattle(squad, enemies, options)` - Run battle
- `createMockSquad(count, type)` - Generate squad
- `createMockEnemies(count, difficulty)` - Generate enemies
- `calculateDamage(attacker, defender, type)` - Damage calc
- `applyStatusEffect(unit, effect)` - Apply effect
- `removeStatusEffect(unit, type)` - Remove effect
- `processStatusEffects(unit)` - Process turn
- `hasStatusEffect(unit, type)` - Check effect
- `calculateBattleDifficulty(squad, enemies)` - Difficulty
- `estimateBattleOutcome(squad, enemies)` - Predict
- `createBattleScenario(type)` - Generate scenario

---

**Last Updated:** 2025-11-16
**Version:** 1.0
**Status:** Production Ready

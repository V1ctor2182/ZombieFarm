# Game Machine Module

This directory contains the core game state machine and its modular components.

## Overview

The game machine is decomposed into modular files for better maintainability and agent navigation. The main `gameMachine.ts` file serves as a composition point that imports and orchestrates all actions, guards, and context factories.

## Directory Structure

```
src/features/game/
├─ gameMachine.ts              # Main machine composition (~150 lines)
├─ README.md                   # This file - navigation guide
├─ context/                    # Initial state factories
│   ├─ initialContext.ts       # Main context composition
│   ├─ initialPlayer.ts        # Player state
│   ├─ initialFarm.ts          # Farm state
│   ├─ initialWorld.ts         # Island/world state
│   ├─ initialUI.ts            # UI state
│   ├─ initialTime.ts          # Time state
│   ├─ initialInventory.ts     # Inventory state
│   ├─ initialSettings.ts      # Settings state + localStorage
│   └─ initialMeta.ts          # Save metadata
├─ actions/                    # XState actions
│   ├─ playerActions.ts        # XP, leveling
│   ├─ combatActions.ts        # Battle init, rewards
│   ├─ farmActions.ts          # Planting, watering, harvesting
│   ├─ worldActions.ts         # Travel, unlock, discovery
│   ├─ uiActions.ts            # Modal, notifications, settings
│   └─ timeActions.ts          # Day/hour updates, save, mode
└─ guards/                     # XState guards
    ├─ uiGuards.ts             # Tutorial, save checks
    ├─ combatGuards.ts         # Zombie availability
    └─ worldGuards.ts          # Island unlock/travel validation
```

## Module Reference

### Context Factories

Context factories create the initial state for each domain of the game state.

| File | Exports | Description |
|------|---------|-------------|
| **context/initialContext.ts** | `createInitialContext` | Main composition function - creates full GameState |
| **context/initialPlayer.ts** | `createInitialPlayer` | Player stats, level, XP, achievements, tutorial flags |
| **context/initialFarm.ts** | `createInitialFarm` | Plots, active zombies, buildings, resource nodes |
| **context/initialWorld.ts** | `createInitialWorld` | Islands, locations, regions, travel state |
| **context/initialUI.ts** | `createInitialUI` | Modal, notifications, panels, selections |
| **context/initialTime.ts** | `createInitialTime` | Day, hour, season, weather, timestamps |
| **context/initialInventory.ts** | `createInitialInventory` | Currencies, resources, items, seeds |
| **context/initialSettings.ts** | `createInitialSettings`, `loadSettings`, `saveSettings` | Audio, graphics, gameplay settings + localStorage |
| **context/initialMeta.ts** | `createInitialMeta` | Save version, timestamps, play time |

### Actions

Actions are XState assign functions that update the game state immutably.

#### Player Actions (`actions/playerActions.ts`)

| Action | Trigger Event | Description |
|--------|---------------|-------------|
| `updatePlayerXp` | `player.xpGained` | Add XP to player, auto-level up if threshold reached |
| `levelUpPlayer` | `player.levelUp` | Increase player level, reset XP, update curve |

#### Combat Actions (`actions/combatActions.ts`)

| Action | Trigger Event | Description |
|--------|---------------|-------------|
| `initializeBattle` | `battle.initiated` | Create combat state, set mode to COMBAT |
| `applyBattleResults` | `battle.ended` | Apply rewards (XP, coins, resources), update stats, clear combat |

#### Farm Actions (`actions/farmActions.ts`)

| Action | Trigger Event | Description |
|--------|---------------|-------------|
| `plantSeed` | `seed.planted` | Plant seed in plot, consume seed from inventory, close modal |
| `markZombieMature` | `zombie.matured` | Change plot state to READY, set growth time to 0 |
| `harvestZombie` | `zombie.harvested` | Create zombie, add to active roster, clear plot, update stats |
| `waterPlot` | `plot.watered` | Mark plot watered, reduce growth time 25%, consume Blood Water |
| `fertilizePlot` | `plot.fertilized` | Mark plot fertilized, reduce growth time 50%, consume Corpse Dust |

#### World Actions (`actions/worldActions.ts`)

| Action | Trigger Event | Description |
|--------|---------------|-------------|
| `unlockIsland` | `island.unlocked` | Unlock island, add to unlocked list, deduct unlock cost |
| `travelToIsland` | `island.traveled` | Change current island, mark discovered, deduct travel cost |
| `discoverIsland` | `island.discovered` | Mark island discovered, add to discovered list |

#### UI Actions (`actions/uiActions.ts`)

| Action | Trigger Event | Description |
|--------|---------------|-------------|
| `openModal` | `modal.opened` | Set active modal, store modal data (e.g., plotId) |
| `closeModal` | `modal.closed` | Clear active modal and selected IDs |
| `updateSettings` | `settings.updated` | Update settings, persist to localStorage |

#### Time Actions (`actions/timeActions.ts`)

| Action | Trigger Event | Description |
|--------|---------------|-------------|
| `updateDay` | `time.dayChanged` | Update day counter and timestamp |
| `updateHour` | `time.hourChanged` | Update hour, isDaytime flag, timestamp |
| `initializeGame` | Entry: loading | Initialize lastUpdate timestamp |
| `saveProgress` | `game.saved` | Update lastSavedAt timestamp |
| `updateMode` | (Inline) | Set game mode |
| `completeTutorial` | `tutorial.completed` | Mark tutorial as fully completed |

### Guards

Guards are boolean checks that control state transitions.

#### UI Guards (`guards/uiGuards.ts`)

| Guard | Description |
|-------|-------------|
| `isTutorialComplete` | Check if player.tutorialFlags.completedFull is true |
| `canSave` | Check if mode is not LOADING |

#### Combat Guards (`guards/combatGuards.ts`)

| Guard | Description |
|-------|-------------|
| `hasZombiesAvailable` | Check if activeZombieIds.length > 0 |

#### World Guards (`guards/worldGuards.ts`)

| Guard | Description |
|-------|-------------|
| `canUnlockIsland` | Check unlock requirements and cost for island |
| `canTravelToIsland` | Check if island unlocked and has travel cost |

## Usage Examples

### For Agent Navigation

**Finding where XP is updated:**
1. Check `actions/playerActions.ts` → `updatePlayerXp`
2. Event trigger: `player.xpGained`

**Finding where plots are managed:**
1. Check `actions/farmActions.ts` → `plantSeed`, `waterPlot`, `fertilizePlot`, `harvestZombie`
2. Events: `seed.planted`, `plot.watered`, `plot.fertilized`, `zombie.harvested`

**Finding where settings are stored:**
1. Check `context/initialSettings.ts` → `saveSettings`, `loadSettings`
2. Check `actions/uiActions.ts` → `updateSettings`

### For Adding New Features

**Adding a new action:**
1. Identify the domain (player, farm, combat, world, ui, time)
2. Add to appropriate `actions/*.ts` file
3. Import in `gameMachine.ts` actions object
4. Add event handler in machine states

**Adding a new context field:**
1. Update appropriate `context/*.ts` factory
2. Ensure `initialContext.ts` composes it correctly
3. Update TypeScript types in `/src/types/`

**Adding a new guard:**
1. Identify validation domain
2. Add to appropriate `guards/*.ts` file
3. Import in `gameMachine.ts` guards object
4. Use in machine transition

## File Size Metrics

| Category | Files | Total Lines |
|----------|-------|-------------|
| **Context** | 9 files | ~350 lines |
| **Actions** | 6 files | ~650 lines |
| **Guards** | 3 files | ~100 lines |
| **Main Machine** | 1 file | ~150 lines |
| **Total** | 19 files | ~1,250 lines |

Original monolithic file: **1,347 lines**
Modular structure: **1,250 lines** (split across 19 files)

## Architecture Principles

### Immutability
All actions use `assign` with immutable updates. Never mutate context directly.

```typescript
// Good
assign({
  player: ({ context }) => ({
    ...context.player,
    xp: context.player.xp + 100,
  }),
});

// Bad
assign({
  player: ({ context }) => {
    context.player.xp += 100; // Mutation!
    return context.player;
  },
});
```

### Type Safety
All actions and guards are strongly typed with XState v5 types.

```typescript
actions: {
  myAction: assign({
    player: ({ context, event }) => {
      // TypeScript knows event type based on trigger
      // context is fully typed as GameState
      return updatedPlayer;
    },
  }),
}
```

### Event-Driven
State changes only occur through events. Never bypass the machine.

```typescript
// Good
actor.send({ type: 'player.xpGained', payload: { amount: 100 } });

// Bad
actor.getSnapshot().context.player.xp += 100; // Bypass!
```

### Single Responsibility
Each action does ONE thing. Compose multiple actions for complex operations.

```typescript
// Good - separate actions
'zombie.harvested': {
  actions: ['harvestZombie', 'updatePlayerStats'],
}

// Bad - one action doing too much
'zombie.harvested': {
  actions: 'harvestZombieAndUpdateStatsAndCheckAchievements',
}
```

## Testing

Tests are located in `__tests__/` and cover:
- Context initialization
- Action behavior (state updates)
- Guard validation logic
- State transitions
- Integration scenarios

Run tests:
```bash
npm test src/features/game/__tests__/
```

## Related Documentation

- **ARCHITECTURE.md** - Overall system architecture
- **DOMAIN-FARM.md** - Farm mechanics specification
- **DOMAIN-COMBAT.md** - Combat mechanics specification
- **WORKFLOW.md** - Development process and TDD

## Migration Notes

This structure was created in Phase 2.5 Day 2 (2025-11-17) to decompose the monolithic gameMachine.ts.

**Breaking Changes:** None - all exports remain the same
**Behavioral Changes:** None - logic preserved exactly
**Import Changes:** Internal only - external imports unchanged

## Contributing

When modifying the game machine:

1. Identify the correct module (context/actions/guards)
2. Update the relevant file
3. Ensure TypeScript compiles (`npm run type-check`)
4. Run tests (`npm test`)
5. Update this README if adding new modules
6. Update machine state diagram if transitions change

---

**Last Updated:** 2025-11-17
**Version:** 2.5.0
**Maintainer:** CORE Agent

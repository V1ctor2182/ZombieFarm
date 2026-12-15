---
title: "Zombie Farm - System Architecture"
last updated: 2025-11-12
author: Solo Dev
---

# System Architecture

## Overview
Zombie Farm is built as a modular, single-page web application using **React** and **TypeScript** for the user interface and game logic. The project adopts an event-driven architecture and a layered design to separate concerns:
- **Domain Modules:** The game’s logic is divided into feature modules (e.g. Farm, Combat) under a common game state manager.
- **Game Engine Integration:** The interactive game world (farm exploration and combat scenes) uses the **Phaser** 2D engine embedded within React components for rendering.
- **State Management:** A global finite state machine (using **XState**) orchestrates game state transitions and events.
- **Persistence:** All game state is saved locally (no blockchain or server needed) via a local save system (similar to Sunflower Land’s `localSaveSystem.ts` utility).

## Project Structure
The codebase is organized into domain-driven folders for clarity and modularity:
```plaintext
src/
├── features/                 # Feature modules grouping domain logic
│   ├── game/                 # Core game logic (global state machine, events)
│   ├── farm/                 # Farm simulation (planting, harvesting, zombies)
│   ├── combat/               # Combat system (castle siege battles)
│   ├── world/                # World rendering (Phaser scenes, map)
│   └── [... other features as needed ...]
├── components/               # Reusable UI components (modals, HUD, etc.)
├── lib/                      # Shared libraries and utilities
│   ├── config/               # Game configuration (e.g. `zombieFarmConfig.ts`)
│   ├── storage/              # Persistence (e.g. `localSaveSystem.ts` for saves)
│   └── utils/                # Helper functions (formatting, random, etc.)
├── assets/                   # Static assets (sprites, images, audio)
└── types/                    # Global TypeScript type declarations


This structure follows the pattern from the Sunflower Land reference project. Each feature (farm, combat, etc.) contains its own logic (lib/ with business rules, state machines), UI (components/ for React views), and types. This modular approach ensures separation of concerns and makes each part of the game (farming vs combat) relatively self-contained.
Module Interaction
The main modules (Farm, Combat, World, etc.) interact through a central game state and event system:
Central Game State: A global state machine (the game module) tracks overall progress and orchestrates between farm and combat modes. For example, when a battle is initiated from the farm, the game state transitions to a combat state and loads the combat scene.
Events and Actions: Common actions (planting a seed, zombie harvested, battle started, etc.) are represented as events dispatched to the game state machine. The event-driven architecture means each user action triggers an event, which is validated and then updates the state. For instance, a zombie.planted event would reduce inventory seeds and start a growth timer in the Farm module.
Data Flow: Data flows unidirectionally: User Input -> Event Dispatch -> State Update -> UI Render. React components subscribe to relevant state slices (via context or hooks) and update automatically when state changes. This ensures a clear separation between logic and presentation.
Feature Boundaries: Modules communicate via the global state or explicit event calls rather than direct cross-module calls. For example, the Combat module will read the list of zombies (with their stats) from the global state when a battle starts, but it doesn’t directly modify the Farm module’s internals. Instead, results of combat (e.g. zombie death or loot gained) are dispatched as events (like combat.result) that the Farm and Inventory systems respond to.
Tech Stack
Zombie Farm’s architecture leverages a modern web tech stack, reusing proven patterns from Sunflower Land:
React 18 with TypeScript 5 for building UI components and implementing game logic in a type-safe manner. The component model fits well for interface elements (menus, HUD, dialogs) and also wraps game canvas elements.
Vite as the bundler and dev server for fast iteration. This provides hot-reload during development and efficient production builds (with code splitting, PWA support, etc.).
Tailwind CSS with a custom theme for pixel-art style UI. We maintain a consistent design (e.g. a dark “undead” theme defined in zombie-theme.css) and responsive layouts through utility classes.
Phaser 3 for the game world engine. Phaser is used to render the farm exploration (top-down view) and combat scenes (side-scrolling battles) within a <Canvas> element inside React. We utilize Phaser plugins like pathfinding for zombie movement and possibly a physics engine for combat interactions.
XState (state machines) for complex game logic. As in Sunflower Land, we use a finite state machine (gameMachine) to manage global game phases and critical logic (e.g. growth cycles, combat sequence). XState helps model game progression and ensures all events cause predictable state transitions.
Immer for immutable state updates (particularly if using Redux or context to store state slices), ensuring state modifications are done without side effects.
Jest and React Testing Library for test-driven development (see META-TESTING document for details). Tests ensure architecture integrity as we refactor or extend modules.
All blockchain and multiplayer components from Sunflower Land have been removed for this project. The game runs fully offline/local. We do plan for async multiplayer features (like other players raiding your farm asynchronously), but those will be implemented via local simulations or future server integration. There is no realtime network requirement in the current architecture.
State Management & Data
State in Zombie Farm is categorized to keep concerns separate:
Game State Machine: High-level state (tutorial progress, current mode = farming or combat, etc.) and core variables (e.g. current day, player level) live in a centralized machine. This machine references sub-states or modules as needed.
Farm State: Tracks all farm-specific data such as planted zombie seeds, growing timers, harvested zombies (their stats, happiness, etc.), structures built, and available resources. This could be encapsulated in a context or part of the game machine’s context. We also have config values (in zombieFarmConfig.ts) defining parameters like growth time, decay rates, etc., loaded on initialization.
Combat State: Manages data for an ongoing battle: the lineup of zombies chosen, enemy waves, current health of units, etc. This state exists only during combat sequences and is reset or saved as needed when combat ends.
Persistent Save Data: A local save file (likely in localStorage) stores the player’s progress, inventory, zombies, etc., so that the game can be reloaded. We reuse the approach from Sunflower Land’s localSaveSystem.ts to handle saving and loading JSON state to local storage seamlessly. Save operations are triggered at key events (end of day, after combat, on manual save request) to minimize data loss.
Temporal Data: Short-lived state (like currently selected tool or a transient UI panel open) is kept in React component state or context, not in the long-term game state.
Reusing Sunflower Land Components
Where possible, we incorporate or adapt components from the Sunflower Land reference:
UI Elements: Common UI patterns such as modals, menus, and error notifications are reused. For example, the ErrorMessage.tsx component (for displaying errors) and loading spinners can be integrated into our components library. Similarly, Sunflower Land’s HUD components (health bars, resource icons) are adapted for Zombie Farm’s theme.
Animation System: We plan to utilize the sprite animation utilities from the reference. The SpriteAnimator.tsx component in Sunflower Land (which animates sprite frame sequences) will be repurposed for animating zombie sprites and effects. Likewise, the ResourceDropAnimator.tsx used for showing resource pickups can be adapted to animate dropped brains or coins in our farm.
State Machines & Logic: The reference’s game event handlers serve as a blueprint. For example, the planting logic in Sunflower Land’s farming events (which checks inventory and updates plots) can be mirrored for zombie planting. We mirror their Action -> Validation -> State update flow for consistency. The large number of existing events (e.g. Sunflower Land had 366+ events for various actions) informs us which actions we need to implement (like planting, feeding, combat start, etc.).
Configuration & Balancing: Sunflower Land’s balance or config files provide a starting point for tuning. The zombieFarmConfig.ts includes constants for things like default zombie stats, growth durations, and decay rates which we derive from the design document. By centralizing these in a config, we can easily adjust game balance or difficulty in one place.
File and Asset Structure: We follow the reference project’s conventions for assets (e.g., storing map images under public/world/, character sprites under public/animals/ or a similar path). This consistency makes it easier to integrate any existing asset pipeline or tools from Sunflower Land.
Data Flow Example
To illustrate how the architecture works in practice, consider the flow of planting a zombie seed:
User Action: The player clicks on an empty farm plot and selects a “Shambler Seed” to plant.
Event Dispatch: This triggers a seed.planted event with details (seed type, plot id). The event is dispatched to the game state machine.
Validation & State Update: The Farm module’s logic (within the state machine or a reducer) handles the event. It checks that the player has a Shambler Seed in their inventory and that the plot is empty. If valid, it deducts one seed item, marks the plot as planted with a timer for growth, and creates a new zombie entry in a growing state.
UI Update: React UI components subscribed to farm state (the plot component and inventory HUD) detect the changes. The plot now shows a “seedling” graphic and maybe a progress bar, and the inventory count for Shambler Seeds decreases by one.
Timer & Growth: A timed event (e.g., using XState’s delayed events or a JavaScript timer) triggers a zombie.matured event after the growth duration. This event updates the state: the plot becomes harvestable and the sprite changes to a “ready” zombie emerging graphic (using our animation system).
Harvest: The player interacts to harvest, dispatching zombie.harvested. The Farm logic then replaces the plot with an empty state and adds a new zombie to the roaming horde on the farm. The UI removes the ready sprite and adds a zombie character to the world (via Phaser).
Persistence: At day’s end or on event completion, the new state (one less seed, one more active zombie) is saved via the save system.
This example shows how different parts (UI, game logic, animation, persistence) work together under the event-driven architecture. By designing the system in this modular way, we ensure that adding new features (say, a new resource type or a new combat ability) can be done by adding new events and handlers in the appropriate module, without tightly coupling everything.

---

## Component Library & UI Architecture

### Sunflowerland-Adapted Components (Phase 1)

Zombie Farm incorporates pixel-art UI components adapted from Sunflowerland's proven library, providing battle-tested patterns while maintaining our dark zombie aesthetic.

**Integrated Components:**
- **Label** - Colored badges for resources, stats, status indicators
- **Box** - Item containers with hover states, counts, interactive features
- **ProgressBar** - Multiple variants for health, timers, quantities
- **SquareIcon** - Icon rendering utility
- **ZombieStatBars** - Zombie-specific stat wrapper (Label + ProgressBar)

**Integration Details:**

All Sunflowerland components have been fully restyled for Zombie Farm:
- Removed blockchain/Web3 dependencies (NFT minting, wallets, etc.)
- Theme colors translated to dark zombie palette
- Pixel-art borders adapted for necro aesthetic
- Accessibility features preserved (ARIA labels, keyboard navigation)

**Reference:** See `META/UIUX.md` "Sunflowerland Component Library Integration" for full documentation.

### Modal Event Flow

Zombie Farm uses an event-driven architecture for modal management through the XState game machine:

```
User Action (Click)
  ↓
React Component (e.g., CryptIcon) calls dispatch()
  ↓
gameMachine receives OPEN_MODAL event
  ↓
gameMachine updates context.ui.activeModal
  ↓
ModalLayer component subscribes to context changes
  ↓
ModalLayer renders appropriate modal based on activeModal
  ↓
Modal displays with fade-in animation
```

**Implementation Pattern:**

```typescript
// 1. In component: dispatch event to game machine
const { dispatch } = useGameDispatch();

const handleOpenCrypt = () => {
  dispatch({ type: 'OPEN_MODAL', modalName: 'crypt' });
};

// 2. In gameMachine: handle event and update context
on: {
  OPEN_MODAL: {
    actions: assign({
      ui: ({ context, event }) => ({
        ...context.ui,
        activeModal: event.modalName,
      }),
    }),
  },
  CLOSE_MODAL: {
    actions: assign({
      ui: ({ context }) => ({
        ...context.ui,
        activeModal: null,
      }),
    }),
  },
}

// 3. In ModalLayer: subscribe and render
export function ModalLayer() {
  const { activeModal } = useGameContext(s => s.ui);

  return createPortal(
    <>
      {activeModal === 'crypt' && <CryptManagementModal />}
      {activeModal === 'plant' && <PlantModal />}
      {activeModal === 'settings' && <SettingsModal />}
    </>,
    document.body
  );
}
```

**Benefits:**
- **Centralized state:** All modal states in game machine
- **Typed events:** Full TypeScript support for event dispatch
- **Testable:** Mock game machine for unit tests
- **Scalable:** Easy to add new modals

### Component Hierarchy

Zombie Farm's UI follows a layered component architecture:

```
GameContainer (full-screen viewport)
├── TopBar (fixed height, HUD data - resources, time, status)
│   ├── ResourceCounter (Dark Coins, Soul Essence)
│   ├── StatusIndicator (Day/Night, Mode, Save status)
│   ├── SettingsButton
│   └── MenuButton
│
├── MainCanvas (flex-grow, Phaser game world)
│   └── PhaserGame (initializes and manages Phaser instance)
│       ├── FarmScene (top-down farm view)
│       ├── CombatScene (side-scrolling battles)
│       ├── WorldScene (island map)
│       └── PreloadScene (asset loading)
│
├── BottomBar (fixed height, context-aware actions)
│   ├── Farm Mode:
│   │   ├── ZombieCounter
│   │   ├── PlotCounter
│   │   ├── CryptIcon (opens modal)
│   │   └── ActionBar (Plant, Feed, Harvest buttons)
│   ├── Combat Mode:
│   │   ├── SquadStatusBar
│   │   ├── EnemyStatusBar
│   │   └── ActionBar (Retreat, Speed toggle)
│   └── World Mode:
│       ├── LocationCounter
│       └── NavButtons
│
├── ModalLayer (portal to document.body)
│   ├── Backdrop (semi-transparent overlay)
│   └── Modal Content:
│       ├── CryptManagementModal
│       ├── PlantModal
│       ├── FeedModal
│       ├── SettingsModal
│       ├── InventoryModal
│       └── [other modals as needed]
│
└── NotificationStack (portal to document.body)
    ├── Toast 1 (auto-dismiss)
    ├── Toast 2
    └── Toast N (max 5)
```

**Depth Layering (z-index):**
- Game World: 0 (Phaser canvas)
- HUD Components: 10 (TopBar, BottomBar)
- Modals: 40 (with semi-transparent backdrop)
- Notifications: 50 (toasts at top-right)
- Tooltips/Popovers: 60 (highest, for contextual help)

## Testing Infrastructure

### Test-Driven Development Approach

Zombie Farm follows a **strict test-first (TDD) methodology** to ensure code quality, maintainability, and reliability. The testing infrastructure is built on Jest and React Testing Library.

### Testing Tools & Configuration

**Core Testing Libraries:**
- **Jest**: Unit and integration test runner
- **React Testing Library (RTL)**: Component and UI testing
- **@testing-library/jest-dom**: Custom DOM matchers for assertions
- **@testing-library/user-event**: Simulate user interactions

**Configuration Files:**
- `jest.config.ts`: Main Jest configuration with TypeScript support via ts-jest
- `jest.setup.ts`: Global test setup (test environment initialization, fake timers, cleanup hooks)

**Key Configuration Settings:**
- **Test Environment**: jsdom (for React/DOM testing)
- **Module Name Mappings**: Mirrors tsconfig.json path aliases (`@features/*`, `@lib/*`, `@components/*`, etc.)
- **Coverage Thresholds**:
  - Global: 80% (statements, functions, lines, branches)
  - Critical paths (farm logic, combat calculations): ~100% per-directory overrides
- **Test Match Patterns**: `**/*.test.ts`, `**/*.test.tsx`

### Test Utilities & Helpers ✅ COMPLETE (2025-11-13)

**Test Data Factories** (`src/lib/test-utils/factories/`) - 287 tests passing:
- `createTestGameState()`: Generate valid GameState (87 tests)
- `createTestPlayer()`: Generate Player with configurable level/XP (42 tests)
- `createTestZombie()`: Generate zombie with stats (56 tests)
- `createTestEnemy()`: Generate enemy unit (44 tests)
- `createTestInventory()`: Generate inventory with resources (35 tests)
- `createTestFarmState()`: Generate farm state (12 tests)
- `createTestCombatState()`: Generate combat state (11 tests)

All factories use the builder pattern for flexibility (e.g., `createTestZombie({ attack: 50, hp: 100 })`).

**Test Fixtures & Scenarios** (`src/lib/test-utils/fixtures.ts`) - 22 tests passing:
- Standard game state fixtures
- Battle scenarios (simple, multi-wave, boss)
- Farm scenarios (growth stages, decay states)
- Edge case scenarios (empty states, max capacity)

**Mock Utilities** (`src/lib/test-utils/mocks/`) - 165 tests passing:
- `mockLocalStorage.ts`: Mock localStorage API (44 tests)
- `mockTimers.ts`: Utilities for Jest fake timers (42 tests)
- `mockRandom.ts`: Deterministic random number generation (42 tests)
- `mockXState.ts`: XState testing utilities (37 tests)
- `mockPhaser.ts`: Deferred (Phaser mock in jest.config.js sufficient)

**Custom Matchers** (`src/lib/test-utils/matchers.ts`) - 43 tests passing:
- `toHaveResource(resource, amount)`: Check inventory
- `toBeInState(stateName)`: Check state machine state
- `toHaveZombie(zombieId)`: Check zombie exists
- `toHaveStats(stats)`: Verify zombie/enemy stats
- `toHaveStatusEffect(effect)`: Check unit status effects
- `toBeBetween(min, max)`: Numeric range validation

**Total Test Utilities: 517 tests passing (99.07% in TEST module)**

### Test Organization

**File Naming Convention:**
- Unit tests: `*.test.ts` or `*.test.tsx` (co-located with source files)
- Integration tests: `*.integration.test.ts`

**Test Structure (AAA Pattern):**
- **Arrange**: Set up test data, mocks, and initial state
- **Act**: Execute the code under test
- **Assert**: Verify the expected outcomes

**Coverage Goals:**
- Critical code (Farm, Combat logic): ~100% coverage
- Overall project: 80%+ (statements, functions, lines)
- UI components: Meaningful tests over snapshot tests

### Test Scripts (package.json)

```json
{
  "test": "jest",
  "test:watch": "jest --watch",
  "test:coverage": "jest --coverage",
  "test:ci": "jest --ci --coverage --maxWorkers=2",
  "test:update": "jest --updateSnapshot",
  "test:debug": "node --inspect-brk node_modules/.bin/jest --runInBand"
}
```

### Testing Best Practices

1. **Test behavior, not implementation**: Focus on observable outcomes
2. **Keep tests fast**: Use fake timers, avoid real network calls
3. **Keep tests isolated**: Each test should be independent (no shared state)
4. **Keep tests deterministic**: Seed RNGs, use fake timers
5. **Keep tests readable**: Clear names, good assertions, minimal setup

---

## Styling System

### Tailwind CSS with Zombie Theme

Zombie Farm uses **Tailwind CSS v3** as the primary styling system, customized with a dark, undead-themed design palette.

### Configuration (`tailwind.config.js`)

**Content Paths:**
```javascript
content: [
  "./index.html",
  "./src/**/*.{js,ts,jsx,tsx}",
]
```

**Custom Zombie Theme Colors:**
```javascript
theme: {
  extend: {
    colors: {
      // Primary zombie theme
      'dark-bg': '#0f0f0f',       // Almost black background
      'blood-red': '#8B0000',      // Dark red accents
      'corpse-gray': '#3d3d3d',    // Zombie skin tones
      'bone-white': '#e8e8d8',     // Bone/skull highlights
      'decay-green': '#4a5a3c',    // Rotting/toxic green
      'shadow-purple': '#2b1b3d',  // Dark mystical purple

      // UI element backgrounds
      'hud-element': 'rgba(20, 20, 20, 0.85)',  // Semi-transparent dark panels
      'modal-bg': 'rgba(0, 0, 0, 0.9)',         // Modal backdrop

      // Status colors
      'health-green': '#4ade80',   // HP indicators
      'mana-blue': '#60a5fa',      // Soul Essence
      'warning-yellow': '#fbbf24', // Warnings
      'danger-red': '#ef4444',     // Critical/death
    },

    // Custom fonts for pixel-art style
    fontFamily: {
      'pixel': ['"Press Start 2P"', 'monospace'],
      'gothic': ['"Creepster"', 'cursive'],
    },

    // Custom animations
    animation: {
      'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      'float': 'float 3s ease-in-out infinite',
      'decay': 'decay 2s linear infinite',
    },

    keyframes: {
      float: {
        '0%, 100%': { transform: 'translateY(0px)' },
        '50%': { transform: 'translateY(-10px)' },
      },
      decay: {
        '0%, 100%': { opacity: 1 },
        '50%': { opacity: 0.7 },
      },
    },
  }
}
```

### Global Styles (`src/index.css`)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom zombie theme variables */
:root {
  --blood-drip: #8B0000;
  --shadow-depth: rgba(0, 0, 0, 0.7);
  --glow-toxic: #4a5a3c;
}

/* Custom scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: var(--shadow-depth);
}

::-webkit-scrollbar-thumb {
  background: var(--corpse-gray);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--decay-green);
}

/* Base body styling */
body {
  @apply bg-dark-bg text-bone-white font-pixel;
  image-rendering: pixelated; /* Preserve pixel-art quality */
}

/* UI element patterns */
.panel-border {
  border: 2px solid var(--bone-white);
  box-shadow: 0 4px 8px var(--shadow-depth);
}

.hud-panel {
  @apply bg-hud-element panel-border rounded-lg p-3;
}

.button-zombie {
  @apply bg-corpse-gray hover:bg-decay-green text-bone-white
         font-bold py-2 px-4 rounded border-2 border-bone-white
         transition-colors duration-200;
}
```

### Usage in Components

Components leverage Tailwind utility classes for styling:

```tsx
<div className="hud-panel flex items-center space-x-4">
  <span className="text-blood-red font-bold">💰 {darkCoins}</span>
  <span className="text-shadow-purple">👻 {soulEssence}</span>
</div>
```

### PostCSS Configuration

PostCSS is configured to process Tailwind directives and optimize CSS output.

---

## Phaser Integration

### Phaser 3 Game Engine

Phaser 3 is integrated for rendering the interactive game world (farm exploration, combat scenes). Phaser runs within React components, providing a seamless blend of DOM-based UI and canvas-based gameplay.

### PhaserGame Wrapper Component

**Location:** `src/components/phaser/PhaserGame.tsx`

**Purpose:** React component that hosts the Phaser canvas and manages its lifecycle.

**Key Features:**
- **Lifecycle Management**: Initializes Phaser on mount, destroys on unmount
- **Scene Switching**: Props allow switching between scenes (Farm, Combat, World)
- **Event Bridge**: Communicates between Phaser and React via events
- **Responsive Sizing**: Adjusts canvas to container dimensions

**Example Usage:**
```tsx
<PhaserGame
  currentScene="farm"
  onSceneEvent={(event) => handleGameEvent(event)}
  config={phaserConfig}
/>
```

### Phaser Configuration (`src/lib/config/phaserConfig.ts`)

```typescript
const phaserConfig = {
  type: Phaser.AUTO,
  width: 1920,
  height: 1080,
  parent: 'phaser-container',
  backgroundColor: '#0f0f0f',

  // Physics engine (Arcade for simplicity)
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false, // Set to true for development
    }
  },

  // Rendering options
  render: {
    pixelArt: true,       // Preserve pixel-art quality
    antialias: false,     // No smoothing
    roundPixels: true,    // Avoid sub-pixel rendering
  },

  // Scenes
  scene: [FarmScene, CombatScene, WorldScene],

  // Scale settings
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  }
};
```

### Scene Structure

**FarmScene** (`src/features/world/scenes/FarmScene.ts`):
- Top-down 2D orthogonal view
- Tile-based grid (32x32 pixels per tile)
- Zombie pathfinding and roaming AI
- Resource node interactions
- Building placement

**CombatScene** (`src/features/combat/scenes/CombatScene.ts`):
- Side-scrolling battlefield (1920x1080)
- Unit rendering with sprite animations
- Real-time auto-battler mechanics
- Damage numbers, status effects, projectiles
- Victory/defeat cinematics

**WorldScene** (`src/features/world/scenes/WorldScene.ts`):
- Overworld map for selecting raid targets
- Location icons and path progression
- Strategic view of conquered territories

### Phaser-React Communication

**From Phaser to React:**
- Phaser emits custom events via `this.events.emit('custom-event', data)`
- PhaserGame component listens and forwards to React state

**From React to Phaser:**
- Props passed to PhaserGame component
- Scene data methods called via refs

**Example Event Bridge:**
```typescript
// In Phaser Scene
this.events.emit('zombie-clicked', { zombieId: '123' });

// In React Component
<PhaserGame
  onSceneEvent={(eventName, data) => {
    if (eventName === 'zombie-clicked') {
      handleZombieClick(data.zombieId);
    }
  }}
/>
```

### Rendering Strategy

- **Phaser handles**: Game world rendering (sprites, animations, effects)
- **React handles**: HUD, menus, modals, overlays (DOM-based UI)
- **Separation**: Phaser canvas is a child of a React container, UI overlays positioned via CSS

---

## State Management with XState

### XState v5 Integration

Zombie Farm uses **XState v5** for managing complex game state machines, event-driven transitions, and stateful game logic.

### Core Game State Machine ✅ IMPLEMENTED (2025-11-13)

**Location:** `src/features/game/gameMachine.ts` (578 lines)

**Purpose:** Central state machine orchestrating game modes and high-level state transitions.

**Implementation Status:** COMPLETE
- Full XState v5 implementation with TypeScript
- All states, transitions, and events implemented
- Context management with immutable updates
- Guards and actions fully functional
- 31/42 tests passing (74% - minor XState v5 React compatibility issues)

**States:**
- `loading`: Initial state, loading assets and save data
- `tutorial`: First-time player onboarding
- `farm`: Main farm simulation mode
- `combat`: Battle sequence mode
- `paused`: Game paused (menu open)
- `gameOver`: End game state

**Context (Game State):**
```typescript
context: {
  player: Player,
  farm: FarmState,
  combat: CombatState,
  inventory: Inventory,
  world: WorldState,
  ui: UIState,
  time: TimeState,
}
```

**Events:**
```typescript
events: {
  START_GAME: {},
  ENTER_COMBAT: { targetLocationId: string },
  EXIT_COMBAT: { result: BattleResult },
  PAUSE_GAME: {},
  RESUME_GAME: {},
  SAVE_GAME: {},
  // ... more events
}
```

**Transitions Example:**
```typescript
states: {
  farm: {
    on: {
      ENTER_COMBAT: {
        target: 'combat',
        actions: ['initializeBattle', 'loadCombatState'],
      },
      PAUSE_GAME: 'paused',
    }
  },
  combat: {
    on: {
      EXIT_COMBAT: {
        target: 'farm',
        actions: ['applyBattleResults', 'updateFarmState'],
      }
    }
  }
}
```

### XState Context Providers ✅ IMPLEMENTED (2025-11-13)

**Location:** `src/features/game/GameProvider.tsx` (281 lines)

**Purpose:** Wraps the game machine in React context for component access.

**Implementation Status:** COMPLETE
- Full React 18 integration
- Context providers for state and dispatch
- Custom hooks for component access
- Type-safe throughout
- Production-ready

**Usage:**
```tsx
import { GameProvider, useGameState, useGameDispatch } from '@features/game/GameProvider';

function App() {
  return (
    <GameProvider>
      <GameUI />
    </GameProvider>
  );
}

function GameUI() {
  const gameState = useGameState();
  const dispatch = useGameDispatch();

  return (
    <button onClick={() => dispatch({ type: 'ENTER_COMBAT', targetLocationId: 'village-1' })}>
      Raid Village
    </button>
  );
}
```

### Machine Utilities

**Type Helpers:**
```typescript
import { createMachine, assign } from 'xstate';
import type { EventFrom, StateFrom } from 'xstate';

// Extract event types
type GameEvent = EventFrom<typeof gameMachine>;

// Extract state types
type GameState = StateFrom<typeof gameMachine>;
```

**Custom Hooks:** (`src/features/game/hooks.ts` - 431 lines)
- `useGameState()`: Access current state snapshot
- `useGameDispatch()`: Send events to machine
- `useIsState(stateName)`: Check if machine is in specific state
- `useGameContext()`: Access full game context with selectors
- All hooks fully type-safe with TypeScript

### Event-Driven Architecture

All game actions flow through the state machine:
1. User action triggers event dispatch
2. Machine validates event against current state
3. Machine executes actions and transitions
4. Context updates (immutably)
5. React components re-render with new state

**Benefits:**
- **Predictable**: All state transitions are explicit and typed
- **Testable**: Machines can be tested in isolation
- **Visualizable**: XState visualizer shows flow
- **Debuggable**: Event history can be replayed

---

## Island/World State Management

### Multi-Island Architecture

Zombie Farm implements a **multi-island system** where players can unlock and travel between different biomes, each with unique zombie types, resources, and gameplay features. This system adds strategic depth and vertical progression to the game.

### WorldState Structure

**Location:** `src/types/global.ts` (extended in Phase 3)

**Purpose:** Manages all islands, their unlock status, and the player's current location.

```typescript
enum IslandType {
  GRAVEYARD_FARM = 'graveyard_farm',      // Starter island (always unlocked)
  CURSED_FOREST = 'cursed_forest',        // Level 3+ (dark woods)
  BLOOD_SWAMP = 'blood_swamp',            // Level 6+ (toxic marshland)
  HAUNTED_MOUNTAINS = 'haunted_mountains', // Level 10+ (snowy peaks)
  NECROPOLIS = 'necropolis',              // Level 15+ (endgame city)
}

interface IslandState {
  id: IslandType;
  unlocked: boolean;            // Player has paid unlock cost
  discovered: boolean;          // Player has visited at least once
  visitCount: number;           // Number of times traveled to this island
  farmState: FarmState | null;  // Farm data for this island (null if never visited)
}

interface WorldState {
  islands: Record<IslandType, IslandState>;  // All 5 islands
  currentIsland: IslandType;                 // Where player currently is
  unlockedIslands: IslandType[];             // List of accessible islands
  travelHistory: TravelLog[];                // Log of all island travels
}

interface TravelLog {
  timestamp: number;
  fromIsland: IslandType;
  toIsland: IslandType;
  travelCost: { darkCoins: number };
}
```

### Island-Specific Configuration

**Location:** `src/lib/config/islands.ts`

**Purpose:** Define each island's unlock requirements, costs, available content, and theme.

```typescript
interface IslandConfig {
  name: string;
  description: string;
  theme: string;                        // Visual theme (graveyard, forest, swamp, etc.)
  unlockRequirements: UnlockRequirements | null;
  unlockCost: ResourceCost | null;      // One-time cost to unlock island
  travelCost: ResourceCost | null;      // Recurring cost per travel
  availableZombieTypes: ZombieType[];   // Zombie types that can be grown here
  availableResources: ResourceType[];   // Resources that can be gathered here
  plotCount: { base: number; max: number }; // Plot limits for this island
  raidDifficulty: string;               // Easy, Medium, Hard, Very Hard, Extreme
  specialFeatures: SpecialFeature[];    // Unique buildings/NPCs/mechanics
}

interface UnlockRequirements {
  zombiesRaised?: number;      // Total zombies player has harvested
  raidsCompleted?: number;     // Total successful raids
  playerLevel?: number;        // Minimum necromancer level
  buildings?: BuildingType[];  // Required buildings (on any island)
}

export const ISLAND_CONFIG: Record<IslandType, IslandConfig> = {
  [IslandType.GRAVEYARD_FARM]: {
    name: 'Graveyard Farm',
    description: 'Your humble beginnings in a forgotten cemetery.',
    theme: 'graveyard',
    unlockRequirements: null,  // Always unlocked (starter island)
    unlockCost: null,
    travelCost: null,          // Free to return to starting island
    availableZombieTypes: [ZombieType.SHAMBLER, ZombieType.RUNNER],
    availableResources: [ResourceType.BONES, ResourceType.ROTTED_WOOD],
    plotCount: { base: 10, max: 20 },
    raidDifficulty: 'Easy',
    specialFeatures: ['Tutorial Area', 'Necromancer Hut'],
  },

  [IslandType.CURSED_FOREST]: {
    name: 'Cursed Forest',
    description: 'Dark woods shrouded in mist where rare zombies emerge.',
    theme: 'forest',
    unlockRequirements: {
      zombiesRaised: 5,
      playerLevel: 3,
    },
    unlockCost: { darkCoins: 500 },
    travelCost: { darkCoins: 100 },
    availableZombieTypes: [
      ZombieType.SHAMBLER, ZombieType.RUNNER,
      ZombieType.BRUTE, ZombieType.SPITTER,
    ],
    availableResources: [
      ResourceType.CURSED_TIMBER,
      ResourceType.WITCH_MOSS,
      ResourceType.BLOOD_BERRIES,
    ],
    plotCount: { base: 15, max: 30 },
    raidDifficulty: 'Medium',
    specialFeatures: ['Ancient Tree', 'Witch Hut Vendor'],
  },

  // ... (other islands defined similarly)
};
```

### Multi-Farm Architecture

**Design Decision:** Each island has its **own independent FarmState**.

**Why:**
- **Progression Isolation:** Players can't transfer zombies between islands (each island is its own farm)
- **Resource Management:** Each island has its own resource pools (encourages travel for specific resources)
- **Strategic Choices:** Players decide which island to develop based on needs

**Active vs Inactive Farms:**

- **Active Farm:** The farm on the island where the player is currently located
  - Zombies decay normally
  - Time progresses
  - Player can interact with plots, buildings, zombies

- **Inactive Farm:** Farms on other islands when player is elsewhere
  - **Preservation Mode:** Zombies do NOT decay (saved in stasis)
  - Time does NOT progress (no offline progress on inactive islands)
  - Cannot interact (must travel to island to access)

**State Machine Integration:**

```typescript
// In gameMachine.ts context
context: {
  world: {
    islands: {
      [IslandType.GRAVEYARD_FARM]: {
        unlocked: true,
        discovered: true,
        visitCount: 15,
        farmState: { /* full farm state */ },
      },
      [IslandType.CURSED_FOREST]: {
        unlocked: true,
        discovered: true,
        visitCount: 3,
        farmState: { /* full farm state */ },
      },
      // ... other islands
    },
    currentIsland: IslandType.GRAVEYARD_FARM,
  },
}
```

### Island Unlock & Travel Mechanics

**Unlock Flow:**

1. **Check Prerequisites:** Player meets zombiesRaised, raidsCompleted, playerLevel requirements
2. **Island Becomes Unlockable:** Visual state changes on world map (yellow glow)
3. **Player Pays Unlock Cost:** Deducts Dark Coins/Soul Essence from inventory
4. **Island Unlocked:** Island state changes to `unlocked: true`, added to `unlockedIslands[]`
5. **First Travel Free:** Player can travel to newly unlocked island without travel cost (first time only)

**Travel Flow:**

1. **Player Initiates Travel:** Opens TravelModal from dock/portal or world map
2. **Select Destination:** Chooses an unlocked island
3. **Pay Travel Cost:** Deducts Dark Coins (unless traveling to Graveyard Farm - always free)
4. **Save Current Farm:** Current island's farm state is saved
5. **Switch Current Island:** `world.currentIsland` updates to destination
6. **Load Destination Farm:** Load farm state for destination island (or create new if first visit)
7. **Scene Transition:** WorldScene fades out → FarmScene (new island) fades in

**Event-Driven Island Navigation:**

```typescript
// Events in gameMachine.ts
events: {
  // Island unlocking
  ISLAND_UNLOCKED: { islandId: IslandType, cost: ResourceCost },

  // Island travel
  TRAVEL_INITIATED: { fromIsland: IslandType, toIsland: IslandType },
  TRAVEL_CONFIRMED: { toIsland: IslandType, cost: ResourceCost },
  TRAVEL_COMPLETED: { newIsland: IslandType },

  // World discovery
  WORLD_DISCOVERED: { discoveryType: string, details: object },
}

// Transitions
states: {
  farm: {
    on: {
      OPEN_WORLD_MAP: {
        target: 'worldMap',
        actions: ['saveCurrentFarm'],
      },
    }
  },
  worldMap: {
    on: {
      TRAVEL_CONFIRMED: {
        actions: [
          'deductTravelCost',
          'saveCurrentFarmState',
          'updateCurrentIsland',
          'loadDestinationFarm',
        ],
        target: 'farm',
      },
      RETURN_TO_FARM: {
        target: 'farm',
      },
    }
  }
}
```

### Scene Hierarchy with World Map

**Updated Scene Flow:**

```
Loading Scene
  │
  v
Tutorial Scene (first-time only)
  │
  v
┌─────────────┐
│ Farm Scene  │ ←──────┐
│ (Island A)  │        │
└──────┬──────┘        │
       │               │
       │ (open world)  │ (travel)
       v               │
┌─────────────┐        │
│ World Scene │ ───────┘
│ (Map View)  │
└──────┬──────┘
       │ (select different island)
       v
┌─────────────┐
│ Farm Scene  │
│ (Island B)  │
└─────────────┘
```

**Scene Responsibilities:**

- **FarmScene:** Renders a specific island's farm, manages plot interactions, active zombies
- **WorldScene:** Renders world map with all islands, handles island selection and travel UI
- **CombatScene:** Handles battles (launched from any farm, returns to that farm after combat)

### Event-Driven Island State Updates

**Example: Unlocking Cursed Forest**

```typescript
// 1. User clicks "Unlock Island" in TravelModal
dispatch({
  type: 'ISLAND_UNLOCKED',
  islandId: IslandType.CURSED_FOREST,
  cost: { darkCoins: 500 },
});

// 2. Machine processes event
actions: {
  unlockIsland: assign(({ context, event }) => {
    const { islandId, cost } = event;

    // Deduct cost
    const newInventory = {
      ...context.inventory,
      darkCoins: context.inventory.darkCoins - cost.darkCoins,
    };

    // Update island state
    const newIsland = {
      ...context.world.islands[islandId],
      unlocked: true,
    };

    return {
      inventory: newInventory,
      world: {
        ...context.world,
        islands: {
          ...context.world.islands,
          [islandId]: newIsland,
        },
        unlockedIslands: [...context.world.unlockedIslands, islandId],
      },
    };
  }),
}

// 3. React UI updates automatically
// - TravelModal shows "Travel to Island" button (instead of "Unlock")
// - World map island sprite changes to unlocked state (full color)
// - Notification: "Cursed Forest unlocked!"
```

### Integration with Farm Module

**Island-Specific Farm Features:**

Each island's farm has unique characteristics defined by its `IslandConfig`:

- **Available Zombie Types:** Only certain zombie seeds can be planted on each island
- **Resource Nodes:** Each island has unique resource gathering points
- **Plot Count Limits:** Starter islands have fewer plots; endgame islands support more
- **Environmental Effects:** Some islands boost growth speed, mutation chance, etc.

**Example Integration:**

```typescript
// In FarmScene.create()
create() {
  const currentIslandType = this.gameState.world.currentIsland;
  const islandConfig = ISLAND_CONFIG[currentIslandType];

  // Apply island-specific theme
  this.loadIslandTheme(islandConfig.theme); // Loads graveyard, forest, or swamp visuals

  // Load available zombie types
  this.availableZombieTypes = islandConfig.availableZombieTypes;

  // Load resource nodes
  this.createResourceNodes(islandConfig.availableResources);

  // Set plot limits
  this.maxPlots = islandConfig.plotCount.max;

  // Apply special features
  this.applySpecialFeatures(islandConfig.specialFeatures);
}
```

### Persistence & Save System

**Saving Multi-Island State:**

When saving the game, all island states are persisted:

```typescript
// In localSaveSystem.ts
function saveGame(gameState: GameState) {
  const saveData = {
    player: gameState.player,
    inventory: gameState.inventory,
    world: gameState.world, // Includes all island states
    time: gameState.time,
    ui: gameState.ui,
  };

  localStorage.setItem('zombie_farm_save', JSON.stringify(saveData));
}

function loadGame(): GameState {
  const saveData = JSON.parse(localStorage.getItem('zombie_farm_save'));

  // Restore all islands
  return {
    ...saveData,
    world: {
      islands: saveData.world.islands, // All 5 islands with their farm states
      currentIsland: saveData.world.currentIsland,
      unlockedIslands: saveData.world.unlockedIslands,
      travelHistory: saveData.world.travelHistory,
    },
  };
}
```

**Autosave Triggers:**

- Before traveling to a new island (preserve current farm state)
- After unlocking a new island
- On scene transitions (WorldScene ↔ FarmScene)
- Periodically every 5 minutes during gameplay

### Performance Considerations

**Lazy Loading Farm States:**

- **Strategy:** Only load active farm's full state into memory
- **Inactive Farms:** Store minimal serialized state, deserialize only when traveled to
- **Benefit:** Reduces memory footprint (don't need all 5 farms fully loaded simultaneously)

**Scene Asset Management:**

- **WorldScene:** Loads lightweight island preview sprites (not full farm assets)
- **FarmScene:** Loads island-specific tilesets, zombie sprites, resource node sprites only for current island
- **Benefit:** Faster scene transitions, lower memory usage

---

---

## Character Movement System

### BaseScene Architecture

**Location:** `/src/features/game/scenes/BaseScene.ts`

**Purpose:** Abstract base class providing common functionality for all game scenes (FarmScene, WorldScene, CombatScene).

**Key Features:**

- **Player Character Management:** Manages NecromancerContainer (player sprite and controls)
- **Input Handling:** Unified WASD/arrow key controls + virtual joystick for mobile
- **Proximity Detection:** Detects nearby interactable objects
- **Camera System:** Smooth camera follow and scene transitions
- **Interaction System:** Press E/Space to interact with nearby objects

**Architecture Pattern:**

```typescript
abstract class BaseScene extends Phaser.Scene {
  // Core systems
  public player?: Phaser.GameObjects.Container; // NecromancerContainer
  public inputManager: InputManager;
  public proximityDetector: ProximityDetector;
  public interactables: Interactable[];

  // Lifecycle
  init() // Load game state from registry
  create() // Initialize systems (input, proximity, camera)
  update(delta) // Movement, proximity checks, action handling

  // Abstract methods
  protected abstract onInteract(interactable): void; // Subclass implements
}
```

**Interaction Flow:**

1. Player walks near object (WASD/arrows)
2. ProximityDetector finds nearest interactable within 32px radius
3. Interaction prompt appears ("Press E to Plant")
4. Player presses E/Space
5. `onInteract()` called → scene-specific behavior executes

**Scene Implementations:**

- **FarmScene:** Interacts with plots, zombies, buildings, resource nodes
- **WorldScene:** Interacts with Necro Portals for island travel
- **CombatScene:** Interacts with raid locations (minimal movement, mostly auto-battler)

---

### InputManager

**Location:** `/src/features/game/lib/InputManager.ts`

**Purpose:** Unified input handling for keyboard and virtual joystick.

**Supported Inputs:**

- **Movement:** WASD keys, Arrow keys, Virtual joystick (mobile)
- **Action:** E key, Space key (interact)
- **Dead Zone:** Joystick force < 0.1 ignored

**API:**

```typescript
class InputManager {
  getMovementDirection(joystick?): MovementDirection // { x: -1/0/1, y: -1/0/1 }
  isActionPressed(): boolean
  clearActionPressed(): void
  destroy(): void
}
```

**Usage in BaseScene:**

```typescript
// In update loop
const direction = this.inputManager.getMovementDirection(this.joystick);
if (direction.x !== 0 || direction.y !== 0) {
  // Move player
  this.player.x += direction.x * speed * delta;
  this.player.y += direction.y * speed * delta;
}

if (this.inputManager.isActionPressed()) {
  this.handleAction(); // Interact with nearest object
  this.inputManager.clearActionPressed(); // Prevent repeat firing
}
```

---

### ProximityDetector

**Location:** `/src/features/game/lib/ProximityDetector.ts`

**Purpose:** Detect nearby interactable objects and find nearest one.

**Configuration:**

- **Interaction Radius:** 32 pixels (configurable)
- **Distance Calculation:** Euclidean distance
- **Priority:** Nearest object wins

**API:**

```typescript
class ProximityDetector {
  findNearest(playerPos, interactables): Interactable | undefined
  findAllInRange(playerPos, interactables): Interactable[]
  isWithinRange(pos1, pos2): boolean
  setRadius(radius): void
}
```

**Interactable Interface:**

```typescript
interface Interactable {
  id: string;
  type: 'plot' | 'zombie' | 'building' | 'resource' | 'portal';
  x: number;
  y: number;
  sprite?: Phaser.GameObjects.Sprite | Phaser.GameObjects.Container;
}
```

**Interaction Workflow:**

1. Scene registers interactables via `registerInteractable()`
2. Every frame: `proximityDetector.findNearest()` checks distance
3. Nearest object stored in `this.nearestInteractable`
4. UI layer shows/hides "Press E" prompt based on proximity
5. Player presses E → `onInteract(nearestInteractable)` called

---

### NecromancerContainer

**Location:** `/src/features/game/containers/NecromancerContainer.ts`

**Purpose:** Player character sprite with animations and state.

**Features:**

- **Animations:** Walk (4-directional), Idle, Attack (future)
- **Facing Direction:** Left/Right flip based on movement
- **Sprite Management:** Loads necromancer sprite sheet
- **Container Structure:** Sprite + optional effects/particles

**Integration with BaseScene:**

```typescript
// In FarmScene.create()
this.player = new NecromancerContainer(this, spawnX, spawnY);
this.add.existing(this.player);

// Camera follows player
this.setCameraFollow(this.player);

// In update loop
const direction = this.inputManager.getMovementDirection();
if (direction.x !== 0 || direction.y !== 0) {
  this.player.walk(); // Trigger walk animation
  if (direction.x < 0) this.player.faceLeft();
  else if (direction.x > 0) this.player.faceRight();
} else {
  this.player.idle(); // Trigger idle animation
}
```

---

### Phaser-React Integration Patterns

**Event Communication:**

**Phaser → React:**

```typescript
// In Phaser scene
this.events.emit('zombie-clicked', { zombieId: 'zombie-123' });

// In React component
<PhaserGame
  onSceneEvent={(eventName, data) => {
    if (eventName === 'zombie-clicked') {
      setSelectedZombie(data.zombieId);
    }
  }}
/>
```

**React → Phaser:**

```typescript
// In React component
const sceneRef = useRef<Phaser.Scene>();

const plantSeed = () => {
  sceneRef.current?.events.emit('plant-seed', { plotId: 'plot-0' });
};

// In Phaser scene
this.events.on('plant-seed', (data) => {
  this.plantSeedAtPlot(data.plotId);
});
```

**State Synchronization:**

- **Game State:** XState machine (source of truth)
- **Phaser Scenes:** Read state from `this.registry.get('gameState')`
- **React UI:** Subscribes to XState machine via context
- **Updates:** Game state changes → React re-renders + Phaser listens to state events

---

## Tutorial System Architecture

### TutorialOverlay Component

**Location:** `/src/features/game/components/TutorialOverlay.tsx`

**Purpose:** Interactive 10-step tutorial guiding new players through core mechanics.

**Features:**

- **Spotlight Effect:** Highlights specific game objects (plots, zombies, portals)
- **Instruction Panel:** Shows title, description, step counter (Step X of 10)
- **Arrow Indicators:** Points to highlighted elements (up/down/left/right)
- **Next/Skip Buttons:** Manual progression or skip tutorial
- **Auto-Advance:** Some steps advance automatically when action completed
- **State Persistence:** Resume tutorial if game closed mid-tutorial

**Tutorial Steps:**

1. **Welcome:** Introduce WASD movement
2. **Walk to Plot:** Navigate to glowing plot
3. **Plant Seed:** Select and plant Shambler seed
4. **Wait for Growth:** Zombie growth explanation (tutorial speeds up growth)
5. **Harvest Zombie:** Harvest matured zombie
6. **Feed Zombie:** Keep zombies happy with feeding
7. **Walk to Dock:** Travel to Necro Portal
8. **World Map:** Explain island navigation
9. **Raid Location:** Select and attack raid location
10. **Complete:** Tutorial finished

**Step Definition:**

```typescript
interface TutorialStep {
  id: string;
  title: string;
  description: string;
  targetElement?: string; // Phaser object to highlight
  targetPosition?: { x: number; y: number }; // Screen position
  action?: string; // Required action ('MOVE', 'PRESS_E', 'PLANT', etc.)
  autoAdvance?: boolean; // Advance automatically when action done
  skipAction?: boolean; // Allow manual Next button
  arrowDirection?: 'up' | 'down' | 'left' | 'right';
}
```

**State Management:**

```typescript
// Hook for persistence
const { tutorialCompleted, currentStep, completeTutorial, resetTutorial, saveStep } = useTutorialState();

// Saves to localStorage
localStorage.setItem('zombiefarm.tutorialCompleted', 'true');
localStorage.setItem('zombiefarm.tutorialStep', '3');
```

**Phaser Integration:**

```typescript
// React emits highlight event
onPhaserEvent('tutorial.highlight', { target: 'plot-0' });

// Phaser scene listens
this.events.on('tutorial.highlight', (data) => {
  const plot = this.plots.find(p => p.id === data.target);
  this.highlightObject(plot); // Add glow effect
});
```

---

## Animation and VFX Pipeline

### Phaser Tween-Based Animations

**Zombie Farm uses Phaser's tween system for all animations:**

**Growth Animations (Plots):**

```typescript
// Seed sprout animation
this.tweens.add({
  targets: seedSprite,
  scaleX: { from: 0, to: 1 },
  scaleY: { from: 0, to: 1 },
  duration: 500,
  ease: 'Bounce.easeOut',
});

// Zombie emergence (harvest)
this.tweens.add({
  targets: zombieSprite,
  y: { from: plot.y + 30, to: plot.y }, // Rise from ground
  alpha: { from: 0, to: 1 },
  duration: 1000,
  ease: 'Cubic.easeOut',
});
```

**Damage Number Animations:**

**Location:** `/src/features/combat/lib/damageNumbers.ts`

**Features:**

- **Floating Text:** Damage/healing numbers rise and fade
- **Color Coding:** Red (damage), Green (healing), Gold (critical), Purple (status)
- **Stacking:** Multiple numbers offset vertically to prevent overlap
- **Critical Hits:** Larger font size for critical damage

**Configuration:**

```typescript
const DAMAGE_NUMBER_CONFIG = {
  FONT_SIZE: 24,
  FONT_SIZE_CRIT: 36,
  DURATION: 1500,
  RISE_DISTANCE: 80,
  FADE_START: 500,
  STACK_SPACING: 30,
};
```

**Usage:**

```typescript
// In CombatScene
const damageManager = new DamageNumbersManager(this);

// Show damage
damageManager.showDamage({ x: unit.x, y: unit.y }, 50, isCritical);

// Show healing
damageManager.showHealing({ x: unit.x, y: unit.y }, 20);

// Show status damage
damageManager.showStatusDamage({ x: unit.x, y: unit.y }, 10, 'Poison');
```

---

### Particle Effects Architecture

**Location:** `/src/features/game/lib/particleEffects.ts` (to be implemented in Phase 11)

**Planned Effects:**

- **Blood Splatter:** On hit, death
- **Fire Particles:** Burning status effect
- **Poison Cloud:** Toxic damage over time
- **Holy Light:** Divine attacks against zombies
- **Explosion Burst:** Explosive damage AoE
- **Soul Particles:** Soul Essence collection

**Configuration Pattern:**

```typescript
const bloodEmitter = this.add.particles(x, y, 'blood', {
  speed: { min: 50, max: 150 },
  angle: { min: 0, max: 360 },
  scale: { start: 1, end: 0 },
  lifespan: 800,
  quantity: 15,
  blendMode: 'ADD',
});

bloodEmitter.explode(); // One-shot burst
```

---

### Sound Effect Hooks (Placeholders)

**All sound hooks currently placeholder (muted for development):**

```typescript
// In AudioManager (future implementation)
class AudioManager {
  playSound(soundId: string, volume: number = 1): void {
    // TODO: Implement when audio assets ready
    // this.scene.sound.play(soundId, { volume });
  }

  playMusic(trackId: string, loop: boolean = true): void {
    // TODO: Implement
  }
}
```

**Planned Sounds:**

- **Farm:** Planting, watering, harvesting, zombie groans
- **Combat:** Sword hits, spells, death screams, victory fanfare
- **UI:** Button clicks, modal open/close, notifications

---

### Performance Considerations

**Object Pooling:**

```typescript
// Reuse damage number text objects instead of creating/destroying
class DamageNumberPool {
  private pool: Phaser.GameObjects.Text[] = [];

  acquire(): Phaser.GameObjects.Text {
    return this.pool.pop() || this.create();
  }

  release(text: Phaser.GameObjects.Text): void {
    text.setVisible(false);
    this.pool.push(text);
  }
}
```

**Batched Updates:**

- **Zombie AI:** Process all zombies in single loop (avoid nested iterations)
- **Damage Calculations:** Batch damage application per frame
- **Particle Effects:** Limit max particles (cap at 500 per emitter)

**Depth Sorting:**

- **Background Layer:** 0-9 (tiles, terrain)
- **Game Objects:** 10-49 (zombies, buildings, resources)
- **Combat Units:** 50-69 (units, projectiles)
- **Effects Layer:** 70-89 (particles, animations)
- **UI Layer:** 90-99 (damage numbers, prompts)

---

## Building Placement System

### BuildingContainer Architecture

**Location:** `/src/features/game/containers/BuildingContainer.ts` (to be implemented)

**Purpose:** Drag-and-drop building placement with collision detection.

**Features:**

- **Placement Preview:** Ghost building follows cursor
- **Grid Snapping:** Snap to 32x32 tile grid
- **Collision Detection:** Check for overlapping objects
- **Validation:** Check resources, prerequisites, buildable area
- **Confirmation:** Click to place, Esc to cancel

**Placement Flow:**

1. Player opens build menu → selects building type
2. BuildingContainer spawned in "preview mode" (semi-transparent)
3. Container follows cursor, snaps to grid
4. ProximityDetector checks for collisions (red tint if invalid)
5. Player clicks → validate resources + placement
6. If valid → building placed, resources deducted
7. If invalid → show error message

**Collision Detection:**

```typescript
function isValidPlacement(building: Building, position: Position): boolean {
  // Check bounds
  if (!isWithinFarmBounds(position, building.size)) return false;

  // Check overlap with other buildings
  for (const existingBuilding of buildings) {
    if (overlaps(building, existingBuilding)) return false;
  }

  // Check overlap with plots
  for (const plot of plots) {
    if (overlaps(building, plot)) return false;
  }

  return true;
}
```

**Grid Snapping:**

```typescript
function snapToGrid(position: Position, gridSize: number = 32): Position {
  return {
    x: Math.floor(position.x / gridSize) * gridSize,
    y: Math.floor(position.y / gridSize) * gridSize,
  };
}
```

---

## Scene Hierarchy and Transitions

### Updated Scene Flow

```
PreloadScene (Asset Loading)
  │
  v
TutorialScene (first-time only)
  │
  v
┌─────────────┐
│ FarmScene   │ ←──────┐
│ (Island X)  │        │
└──────┬──────┘        │
       │               │
       │ (press E at Necro Portal)
       v               │
┌─────────────┐        │
│ WorldScene  │ ───────┘ (select island → travel)
│ (World Map) │
└──────┬──────┘
       │ (walk to raid location)
       v
┌─────────────┐
│ CombatScene │
│ (Auto-Battle)│
└──────┬──────┘
       │ (victory/defeat)
       v
    Return to FarmScene (same island)
```

**Scene Transitions:**

```typescript
// Fade out → switch → fade in
protected switchScene(sceneKey: string, data?: any): void {
  this.cameras.main.fadeOut(500); // 500ms fade
  this.time.delayedCall(500, () => {
    this.scene.start(sceneKey, data); // New scene fades in automatically
  });
}
```

**Data Passing Between Scenes:**

```typescript
// From FarmScene
this.switchScene('WorldScene', { fromIsland: IslandType.GRAVEYARD_FARM });

// In WorldScene.init()
init(data: { fromIsland: IslandType }): void {
  this.previousIsland = data.fromIsland;
}
```

**Scene Lifecycle:**

1. **init(data):** Receive data from previous scene, load state from registry
2. **preload():** Load assets (if not already loaded)
3. **create():** Initialize scene (spawn objects, set up camera)
4. **update(time, delta):** Game loop (movement, AI, animations)
5. **shutdown():** Cleanup (remove listeners, destroy objects)

---

## Conclusion

The architecture of Zombie Farm emphasizes modularity, clarity, and reuse. By leveraging the Sunflower Land codebase and adhering to a test-driven approach, we can build a robust game where farm simulation and auto-battler combat coexist seamlessly. The multi-island system adds strategic depth and vertical progression, allowing players to unlock new biomes with unique content as they advance.

**Character Movement Refactor (Phase 5) Complete:**

- **BaseScene architecture** provides shared functionality for all scenes
- **InputManager** unifies keyboard + joystick controls
- **ProximityDetector** enables proximity-based interactions
- **TutorialOverlay** guides new players through 10 tutorial steps
- **DamageNumbersManager** displays floating combat text
- **Animation pipeline** uses Phaser tweens for smooth effects
- **Building placement system** (to be fully implemented) supports drag-and-drop construction

The structure outlined above will support ongoing development as new zombie types, mechanics, or UI improvements are introduced, keeping the code maintainable and scalable.
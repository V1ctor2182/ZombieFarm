# STATE_SHAPE.md - Canonical Game State Structure

**Version:** 2.5.0
**Last Updated:** 2025-11-17
**Purpose:** Authoritative documentation of the complete game state tree

---

## Overview

This document defines the **canonical structure** of the Zombie Farm game state (`GameState`). All components, agents, and systems MUST reference this document when accessing or modifying game state.

**Key Principles:**

1. This is the **single source of truth** for state structure
2. All TypeScript types MUST match this specification
3. When code and documentation conflict, **this document wins**
4. Update this document BEFORE implementing state changes

---

## Complete State Tree

```typescript
interface GameState {
  // ============================================
  // GAME MODE
  // ============================================
  mode: GameMode; // Current game state: 'loading' | 'tutorial' | 'farm' | 'combat' | 'paused' | 'gameOver'

  // ============================================
  // PLAYER STATS
  // ============================================
  player: {
    id: string;                           // Unique player identifier
    name: string;                         // Player display name ('Necromancer' by default)
    level: number;                        // Player level (1-100)
    xp: number;                          // Current XP
    xpToNextLevel: number;               // XP required for next level
    achievements: string[];              // Completed achievement IDs
    completedQuests: string[];           // Completed quest IDs
    activeQuests: string[];              // Active quest IDs
    unlockedTech: string[];              // Unlocked technology/research IDs
    tutorialFlags: {                     // Tutorial completion tracking
      hasStarted: boolean;
      completedPlanting: boolean;
      completedHarvesting: boolean;
      completedCombat: boolean;
      completedFull: boolean;
      [stepId: string]: boolean;         // Dynamic tutorial step flags
    };
    stats: {                             // Player statistics
      zombiesHarvested: number;          // Total zombies harvested (lifetime)
      zombiesLost: number;               // Total zombies lost in combat
      battlesWon: number;                // Total battles won
      battlesLost: number;               // Total battles lost
      locationsConquered: number;        // Total locations conquered
      darkCoinsEarned: number;           // Total Dark Coins earned (lifetime)
      resourcesGathered: {               // Resources gathered by type
        [resourceType: string]: number;
      };
      highestZombieLevel: number;        // Highest zombie level achieved
      totalPlayTime: number;             // Total play time in seconds
      totalZombiesRaised: number;        // Total zombies raised (for island unlock requirements)
      raidsCompleted: number;            // Total raids completed (for island unlock requirements)
    };
  };

  // ============================================
  // FARM STATE (Current Island's Farm)
  // ============================================
  farm: {
    plots: Plot[];                       // Farm plots on current island
    activeZombies: Zombie[];            // Zombies on farm (not in Crypt)
    cryptZombies: Zombie[];             // Zombies stored in Crypt (no decay, inactive)
    buildings: Building[];               // Placed buildings
    resourceNodes: ResourceNode[];       // Resource gathering points
    activeZombieCapacity: number;        // Max active zombies (default 10, expandable)
    expansionLevel: number;              // Farm expansion level
    gridSize: {                          // Farm grid dimensions
      width: number;                     // Grid width in tiles
      height: number;                    // Grid height in tiles
    };
  };

  // ============================================
  // COMBAT STATE (Null when not in combat)
  // ============================================
  combat: {
    battleId: string;                    // Unique battle ID
    locationId: string;                  // Target location being raided
    phase: BattlePhase;                  // 'preparation' | 'active' | 'victory' | 'defeat' | 'retreat'
    playerSquad: CombatUnit[];          // Player's zombie squad (in combat format)
    enemies: Enemy[];                    // Enemy units
    obstacles: Obstacle[];               // Obstacles and fortifications
    currentWave: number;                 // Current wave number
    totalWaves: number;                  // Total waves in this battle
    battleDuration: number;              // Battle duration in seconds
    activeEffects: ActiveStatusEffect[]; // Active status effects
    battleLog: BattleLogEntry[];        // Battle event log
    startedAt: number;                   // Battle start timestamp
    isRetreating: boolean;               // Is retreat in progress?
    retreatCountdown: number;            // Retreat countdown (seconds)
  } | null;

  // ============================================
  // INVENTORY (Global Across All Islands)
  // ============================================
  inventory: {
    currencies: {
      darkCoins: number;                 // Primary currency (default 100)
      soulEssence: number;               // Premium currency (default 0)
    };
    resources: {                         // Crafting/building resources
      [resourceType: string]: number;    // e.g., 'bloodWater', 'corpseDust', 'bones', etc.
    };
    items: {                             // Consumable items
      [itemId: string]: number;
    };
    seeds: {                             // Zombie seeds by type
      [seedType: string]: number;        // e.g., 'shamblerSeed', 'runnerSeed', etc.
    };
  };

  // ============================================
  // WORLD/ISLAND STATE
  // ============================================
  world: {
    // Legacy location system
    locations: Location[];               // All raidable locations
    unlockedLocations: string[];        // Unlocked location IDs
    conqueredLocations: string[];       // Conquered location IDs
    currentRegion: string;              // Current region ID
    unlockedRegions: string[];          // Unlocked region IDs

    // Multi-island system
    islands: {                           // All island states
      [islandId: string]: {              // Keyed by IslandType enum value
        id: IslandType;                  // Island type/ID
        unlocked: boolean;               // Player has paid unlock cost
        discovered: boolean;             // Player has visited at least once
        visitCount: number;              // Number of times visited
        zombiesRaised: number;          // Total zombies raised on this island
        discoveries: string[];           // Discovered locations/secrets
        unlockedAt: number | null;      // Unlock timestamp
        lastVisit: number | null;       // Last visit timestamp
      };
    };
    currentIsland: IslandType;          // Where player currently is
    unlockedIslands: IslandType[];      // Islands player can travel to
    discoveredIslands: IslandType[];    // Islands player has seen
    totalTravels: number;               // Total island travels
  };

  // ============================================
  // TIME STATE
  // ============================================
  time: {
    day: number;                         // Current in-game day (starts at 1)
    hour: number;                        // Current hour (0-23)
    minute: number;                      // Minutes within the hour (0-59)
    season: Season;                      // 'spring' | 'summer' | 'fall' | 'winter'
    isDaytime: boolean;                  // Is it daytime? (6:00-20:00)
    weather: Weather;                    // 'clear' | 'bloodRain' | 'fog' | 'brightSun'
    lastUpdate: number;                  // Timestamp of last update (for offline progress)
  };

  // ============================================
  // UI STATE
  // ============================================
  ui: {
    activeModal: {                       // Currently open modal
      type: ModalType;                   // Modal identifier
      data?: unknown;                    // Modal-specific data
      dismissible: boolean;              // Can be closed by clicking outside
      size: ModalSize;                   // 'small' | 'medium' | 'large' | 'full'
    } | null;

    notifications: Notification[];       // Active notifications
    activePanels: string[];             // Active panel IDs
    hudVisible: boolean;                // HUD visibility toggle

    tooltip: {                           // Active tooltip
      content: string | TooltipContent;
      position: { x: number; y: number };
      placement: TooltipPlacement;
      delay: number;
    } | null;

    loading: {                           // Loading state
      isLoading: boolean;
      message?: string;
      progress?: number;                 // 0-100
      cancellable: boolean;
    };

    confirmDialog: ConfirmDialog | null; // Active confirmation dialog

    // Farm-specific UI selections
    selectedZombieId: string | null;    // Selected zombie ID
    selectedPlotId: string | null;      // Selected plot ID
    selectedBuildingId: string | null;  // Selected building ID
  };

  // ============================================
  // SETTINGS (User Preferences)
  // ============================================
  settings: {
    audio: {
      musicVolume: number;               // 0-100
      sfxVolume: number;                 // 0-100
      muted: boolean;                    // Master mute toggle
    };
    graphics: {
      quality: 'low' | 'medium' | 'high';
      particles: boolean;
      shadows: boolean;
      animations: boolean;
    };
    gameplay: {
      autosave: boolean;
      notifications: boolean;
      tutorialCompleted: boolean;
    };
  };

  // ============================================
  // SAVE METADATA
  // ============================================
  meta: {
    version: string;                     // Save file version (e.g., '1.0.0')
    createdAt: number;                   // Account creation timestamp
    lastSavedAt: number;                 // Last save timestamp
    totalPlayTime: number;               // Total play time in seconds
  };
}
```

---

## Field Documentation

### Core State Fields

#### `mode: GameMode`

- **Type:** `'loading' | 'tutorial' | 'farm' | 'combat' | 'paused' | 'gameOver'`
- **Used By:** Scene transitions, UI rendering, game logic
- **Updated By:** `gameMachine` state transitions
- **Scope:** Current game mode
- **Default:** `'loading'`

#### `player.level: number`

- **Type:** `number` (1-100)
- **Used By:** Island unlock requirements, building unlocks, raid access, XP calculation
- **Updated By:** `levelUpPlayer` action when XP threshold crossed
- **Scope:** Global player progression
- **Default:** 1
- **Validation:** Clamped to 1-100

#### `player.stats.totalZombiesRaised: number`

- **Type:** `number`
- **Used By:** Island unlock requirements, player progression, achievements
- **Updated By:** `harvestZombie` action when zombie emerges from plot
- **Scope:** All-time total across all islands
- **Default:** 0
- **Validation:** Non-negative, monotonic (only increases)
- **Important:** Different from `zombiesHarvested` (harvested counts total harvests, raised counts unique zombies raised)

#### `player.stats.raidsCompleted: number`

- **Type:** `number`
- **Used By:** Island unlock requirements, achievements
- **Updated By:** `applyBattleResults` action when battle ends with victory
- **Scope:** Total raids completed
- **Default:** 0
- **Validation:** Non-negative, monotonic

---

### World State Fields

#### `world.currentIsland: IslandType`

- **Type:** `IslandType` enum (`'graveyard_farm' | 'blood_swamp' | 'cursed_forest' | 'frozen_wastes' | 'volcanic_crypts' | 'necropolis'`)
- **Used By:** TopBar island indicator, FarmScene rendering, growth modifiers, resource availability
- **Updated By:** `travelToIsland` action
- **Scope:** Current location only
- **Default:** `IslandType.GRAVEYARD_FARM`
- **Validation:** Must be in `unlockedIslands` array

#### `world.islands[islandId].unlocked: boolean`

- **Type:** `boolean`
- **Used By:** World map rendering, travel validation, island access
- **Updated By:** `unlockIsland` action
- **Scope:** Per-island unlock status
- **Default:** `false` (except GRAVEYARD_FARM which is always unlocked)

#### `world.islands[islandId].discovered: boolean`

- **Type:** `boolean`
- **Used By:** World map visibility, tooltip information
- **Updated By:** `discoverIsland` action (automatically set on first visit)
- **Scope:** Per-island discovery status
- **Default:** `false` (except GRAVEYARD_FARM)

#### `world.unlockedIslands: IslandType[]`

- **Type:** `IslandType[]`
- **Used By:** Travel validation, UI filtering
- **Updated By:** `unlockIsland` action (appends island to array)
- **Scope:** List of all accessible islands
- **Default:** `[IslandType.GRAVEYARD_FARM]`
- **Validation:** Must include GRAVEYARD_FARM

---

### Inventory Fields

#### `inventory.currencies.darkCoins: number`

- **Type:** `number`
- **Used By:** All purchasing actions, unlock costs, building costs, travel costs
- **Updated By:** `addCurrency`, `deductCurrency`, raid rewards, zombie harvesting
- **Scope:** Global across all islands
- **Default:** 100 (starting coins)
- **Validation:** Non-negative, max 999,999,999

#### `inventory.currencies.soulEssence: number`

- **Type:** `number`
- **Used By:** Premium purchases, island unlocks, special items
- **Updated By:** `addCurrency`, raid rewards (rare), special events
- **Scope:** Global across all islands
- **Default:** 0
- **Validation:** Non-negative, max 999,999

#### `inventory.seeds[seedType]: number`

- **Type:** `{ [seedType: string]: number }`
- **Used By:** PlantModal, planting validation, seed shop
- **Updated By:** `addItem`, `consumeItem` (via `plantSeed`), raid rewards, shop purchases
- **Scope:** Global across all islands
- **Keys:** Seed type IDs (e.g., 'shamblerSeed', 'runnerSeed')
- **Default:** `{ shamblerSeed: 3, runnerSeed: 1 }` (starting seeds)
- **Validation:** Non-negative, max 999 per seed type

#### `inventory.resources[resourceType]: number`

- **Type:** `{ [resourceType: string]: number }`
- **Used By:** Building construction, crafting, watering, fertilizing
- **Updated By:** Resource gathering, raid rewards, building destruction
- **Scope:** Global across all islands
- **Keys:** Resource type IDs (e.g., 'bloodWater', 'corpseDust', 'bones')
- **Validation:** Non-negative, max 9999 per resource type

---

### Farm State Fields

#### `farm.plots: Plot[]`

- **Type:** `Plot[]`
- **Used By:** FarmScene rendering, planting system, growth system
- **Updated By:** `plantSeed`, `waterPlot`, `fertilizePlot`, `harvestPlot`, `markZombieMature`
- **Scope:** Per-island (each island has its own plots array)
- **Default:** Array of 5-50 plots depending on island (GRAVEYARD_FARM starts with 5)

**Plot Structure:**
```typescript
interface Plot {
  id: string;                    // Unique plot ID (e.g., 'plot-0')
  position: { x: number; y: number }; // Position on farm grid
  state: PlotState;              // 'empty' | 'planted' | 'ready'
  plantedSeed: string | null;    // Seed type ID (e.g., 'shamblerSeed')
  plantedAt: number | null;      // Planting timestamp
  baseGrowthTime: number | null; // Base growth time in ms
  growthTimeRemaining: number | null; // Remaining growth time in ms
  isWatered: boolean;            // Has been watered (25% speed boost)
  isFertilized: boolean;         // Has been fertilized (50% speed boost)
  zombieId: string | null;       // Zombie ID when ready to harvest
}
```

#### `farm.activeZombies: Zombie[]`

- **Type:** `Zombie[]`
- **Used By:** FarmScene rendering, zombie AI, combat squad selection, decay system
- **Updated By:** `harvestZombie` (adds), combat casualties (removes), `moveToCrypt` (removes)
- **Scope:** Per-island (each island has its own active zombies)
- **Default:** 2 starter zombies on GRAVEYARD_FARM (1 Shambler, 1 Runner)
- **Validation:** Cannot exceed `farm.activeZombieCapacity`

**Zombie Structure:**
```typescript
interface Zombie {
  id: string;                    // Unique zombie ID
  type: ZombieType;              // Zombie type enum
  name: string;                  // Display name
  quality: ZombieQuality;        // 'bronze' | 'silver' | 'gold' | 'diamond'
  level: number;                 // 1-100
  xp: number;                    // Current XP
  xpToNextLevel: number;         // XP for next level
  stats: {
    hp: number;                  // Current HP
    maxHp: number;               // Max HP
    attack: number;              // Attack power
    defense: number;             // Defense/armor
    speed: number;               // Movement speed
    range: number;               // Attack range
    attackCooldown: number;      // Attack cooldown (seconds)
    decayRate: number;           // Decay rate modifier (1.0 = normal)
  };
  happiness: number;             // 0-100
  daysSinceLastFed: number;      // Days since last fed
  lastFedAt: number | null;      // Last fed timestamp
  lastPetAt: number | null;      // Last pet timestamp
  mutations: string[];           // Mutation IDs
  equipment: {
    weapon: string | null;
    armor: string | null;
    accessory: string | null;
  };
  position: { x: number; y: number } | null; // Farm position (null if in Crypt)
  aiState: ZombieAIState;        // 'idle' | 'wandering' | 'following' | 'guarding' | 'gathering' | 'training' | 'resting'
  createdAt: number;             // Creation timestamp
}
```

#### `farm.cryptZombies: Zombie[]`

- **Type:** `Zombie[]`
- **Used By:** Crypt management UI, zombie retrieval
- **Updated By:** `moveToCrypt` (adds), `retrieveFromCrypt` (removes)
- **Scope:** Per-island
- **Default:** `[]`
- **Validation:** Unlimited capacity
- **Special:** Zombies in Crypt do NOT decay, do NOT consume resources, but also cannot be used for combat or farm activities

#### `farm.activeZombieCapacity: number`

- **Type:** `number`
- **Used By:** Zombie harvesting validation, capacity warnings
- **Updated By:** Building construction (Mausoleum), research unlocks
- **Scope:** Per-island
- **Default:** 10 (from `gameConfig.CAPACITY.INITIAL_ZOMBIE_CAP`)
- **Validation:** Min 10, max ~100

---

### Combat State Fields

#### `combat: CombatState | null`

- **Type:** `CombatState | null`
- **Used By:** CombatScene, BattleHUD, combat logic
- **Updated By:** `initializeBattle` (creates), `applyBattleResults` (clears to null)
- **Scope:** Current battle only (null when not in combat)
- **Default:** `null`

**CombatState Structure:**
```typescript
interface CombatState {
  battleId: string;              // Unique battle ID
  locationId: string;            // Target location ID
  phase: BattlePhase;            // 'preparation' | 'active' | 'victory' | 'defeat' | 'retreat'
  playerSquad: CombatUnit[];    // Zombie squad (combat format)
  enemies: Enemy[];              // Enemy units
  obstacles: Obstacle[];         // Obstacles/fortifications
  currentWave: number;           // Current wave (1-based)
  totalWaves: number;            // Total waves
  battleDuration: number;        // Duration in seconds
  activeEffects: ActiveStatusEffect[]; // Active status effects
  battleLog: BattleLogEntry[];  // Event log
  startedAt: number;             // Start timestamp
  isRetreating: boolean;         // Retreat in progress
  retreatCountdown: number;      // Retreat countdown (seconds)
}
```

---

### UI State Fields

#### `ui.activeModal: ActiveModal | null`

- **Type:** `{ type: ModalType; data?: unknown; dismissible: boolean; size: ModalSize } | null`
- **Used By:** ModalLayer rendering, modal routing
- **Updated By:** `openModal`, `closeModal` actions
- **Scope:** Current UI state
- **Default:** `null`
- **Modal Types:** 'zombieDetails', 'cryptManagement', 'plotActions', 'squadSelection', 'battleResults', 'settings', etc.

#### `ui.selectedPlotId: string | null`

- **Type:** `string | null`
- **Used By:** PlantModal, plot interaction UI
- **Updated By:** `openModal` (with plot data), `closeModal` (clears)
- **Scope:** Current UI selection
- **Default:** `null`

#### `ui.selectedZombieId: string | null`

- **Type:** `string | null`
- **Used By:** Zombie details modal, equipment UI
- **Updated By:** Zombie click handlers, modal open/close
- **Scope:** Current UI selection
- **Default:** `null`

---

### Time State Fields

#### `time.day: number`

- **Type:** `number` (starts at 1)
- **Used By:** Decay calculations, time-based events, quest tracking
- **Updated By:** `updateDay` action (time system)
- **Scope:** In-game day counter
- **Default:** 1
- **Validation:** Positive integer, monotonic

#### `time.hour: number`

- **Type:** `number` (0-23)
- **Used By:** Day/night cycle rendering, time-based events
- **Updated By:** `updateHour` action (time system)
- **Scope:** Current hour (24-hour format)
- **Default:** 6 (6 AM, start of day)

#### `time.isDaytime: boolean`

- **Type:** `boolean`
- **Used By:** Scene lighting, visual effects, gameplay modifiers
- **Updated By:** `updateHour` action (calculated from hour)
- **Scope:** Current day/night state
- **Default:** `true`
- **Rule:** Daytime = 6:00-19:59, Night = 20:00-5:59

#### `time.weather: Weather`

- **Type:** `'clear' | 'bloodRain' | 'fog' | 'brightSun'`
- **Used By:** Growth speed modifiers, visual effects, resource refills
- **Updated By:** Weather system (random or triggered)
- **Scope:** Current weather condition
- **Default:** `'clear'`

---

## State Access Patterns

### Reading State

**❌ BAD - Direct access:**

```typescript
const farm = useGameSelector((state) => state.context.farm);
const world = useGameSelector((state) => state.context.world);
```

**✅ GOOD - Typed selectors:**

```typescript
import { useGameState } from '@features/game/GameProvider';

const gameState = useGameState();
const farm = gameState.farm;
const world = gameState.world;
```

**✅ BETTER - Specific selector hooks:**

```typescript
import { useGameContext } from '@features/game/hooks';

// Select specific slice with automatic re-render optimization
const darkCoins = useGameContext(s => s.inventory.currencies.darkCoins);
const currentIsland = useGameContext(s => s.world.currentIsland);
```

### Updating State

**❌ BAD - Direct mutation:**

```typescript
state.context.player.level = 5;  // NO! Immutability violation
farm.activeZombies.push(newZombie); // NO! Direct mutation
```

**✅ GOOD - Via actions:**

```typescript
import { useGameDispatch } from '@features/game/GameProvider';

const dispatch = useGameDispatch();

// Correct way to update state
dispatch({ type: 'player.levelUp', payload: { newLevel: 5 } });
dispatch({ type: 'zombie.harvested', payload: { plotId: 'plot-0', zombieId: 'zombie-123', timestamp: Date.now() } });
```

---

## Cross-Module State Sharing

### Global State (Shared Across Islands)

These state fields persist across all islands and are never reset:

- **`player`** - Player stats, level, XP, achievements, tutorial flags, all stats
- **`inventory.currencies`** - Dark Coins, Soul Essence
- **`inventory.seeds`** - All zombie seeds
- **`inventory.resources`** - All crafting/building resources
- **`inventory.items`** - All consumable items
- **`ui.settings`** - Player preferences (audio, graphics, gameplay)
- **`world.islands`** - State of all islands (unlock status, visit counts, etc.)
- **`world.unlockedIslands`** - List of accessible islands
- **`world.discoveredIslands`** - List of visited islands
- **`meta`** - Save metadata

### Per-Island State (Island-Specific)

These state fields are unique to each island:

- **`farm.plots`** - Plot configurations and zombie seeds (each island has different plots)
- **`farm.activeZombies`** - Zombies on farm (cannot transfer between islands)
- **`farm.cryptZombies`** - Zombies in Crypt (per-island storage)
- **`farm.buildings`** - Building placements (each island has separate buildings)
- **`farm.resourceNodes`** - Resource gathering points (island-specific resources)

**Key Rule:** When traveling between islands, the current island's farm state is saved and the destination island's farm state is loaded. Zombies and buildings CANNOT be transferred between islands.

### Session State (Lost on reload)

These state fields are reset when the game is closed:

- **`ui.activeModal`** - Current open modal
- **`ui.notifications`** - Active notifications
- **`ui.tooltip`** - Active tooltip
- **`ui.loading`** - Loading state
- **`ui.confirmDialog`** - Active confirmation dialog
- **`ui.selectedZombieId`** - Selected zombie
- **`ui.selectedPlotId`** - Selected plot
- **`ui.selectedBuildingId`** - Selected building
- **`combat`** - Battle in progress (battles cannot be saved mid-combat)

---

## State Migration

When updating state structure:

1. **Update this document first** with new fields and documentation
2. **Increment version** in `meta.version` (e.g., '1.0.0' → '1.1.0')
3. **Create migration function** in `src/lib/storage/stateMigration.ts`
4. **Add defaults** for new fields in migration
5. **Update TypeScript types** to match this document
6. **Test with old saves** to verify migration works correctly

**Example Migration:**

```typescript
// src/lib/storage/stateMigration.ts
function migrateV1_0toV1_1(state: any): GameState {
  return {
    ...state,
    // Add new field with default value
    world: {
      ...state.world,
      totalTravels: state.world.totalTravels || 0, // New field in v1.1
    },
    meta: {
      ...state.meta,
      version: '1.1.0',
    },
  };
}
```

---

## Validation Rules

### Player Stats

- **`level`:** 1-100 (clamped)
- **`xp`:** 0-999,999 (non-negative)
- **`stats.totalZombiesRaised`:** 0+ (non-negative, monotonic - only increases)
- **`stats.raidsCompleted`:** 0+ (non-negative, monotonic)
- **`stats.battlesWon`:** 0+ (non-negative, monotonic)
- **`stats.battlesLost`:** 0+ (non-negative, monotonic)

### Currencies

- **`darkCoins`:** 0-999,999,999 (non-negative)
- **`soulEssence`:** 0-999,999 (non-negative)

### World State

- **`currentIsland`:** Must be in `unlockedIslands` array
- **`unlockedIslands`:** Must include `IslandType.GRAVEYARD_FARM`
- **`discoveredIslands`:** Superset of `unlockedIslands` (all unlocked islands must be discovered)

### Farm State

- **`activeZombies.length`:** Cannot exceed `activeZombieCapacity`
- **`plots.length`:** Depends on island (5-50)
- **`activeZombieCapacity`:** 10-100

### Inventory

- **All item counts:** 0-999 (clamped, non-negative)
- **All resource counts:** 0-9,999 (clamped, non-negative)
- **All seed counts:** 0-999 (clamped, non-negative)

### Time State

- **`day`:** Positive integer, monotonic
- **`hour`:** 0-23
- **`minute`:** 0-59
- **`lastUpdate`:** Valid timestamp (milliseconds since epoch)

---

## Related Documentation

- **Type Definitions:** `src/types/global.ts`, `src/types/farm.ts`, `src/types/combat.ts`, `src/types/world.ts`, `src/types/ui.ts`, `src/types/island.ts`
- **State Machine:** `src/features/game/gameMachine.ts`
- **Migration Logic:** `src/lib/storage/stateMigration.ts` (to be implemented)
- **Typed Selectors:** `src/features/game/hooks.ts`
- **Architecture:** `META/ARCHITECTURE.md`
- **Domain Rules:** `META/DOMAIN-FARM.md`, `META/DOMAIN-COMBAT.md`

---

## Change Log

### Version 2.5.0 (2025-11-17)

- **Initial creation:** Complete state tree documentation
- **Documented:** All major state branches (player, world, farm, inventory, ui, combat, time, settings, meta)
- **Added:** Field usage patterns for key fields
- **Added:** State access patterns (good vs bad)
- **Added:** Cross-module sharing rules
- **Added:** Validation rules
- **Added:** Migration guidelines

---

**Document Version:** 1.0
**Status:** Authoritative
**Next Review:** Phase 3 completion

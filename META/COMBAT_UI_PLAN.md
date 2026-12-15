---
title: "Combat UI Planning - Phase 1 Prep Work"
last_updated: 2025-11-16
author: Combat Mechanics Specialist
status: Planning Document
---

# Combat UI Planning Document

This document outlines the UI component strategy for Phase 3 Combat implementation. It identifies reusable Sunflowerland components and plans the structure for all combat-related UI screens.

---

## Table of Contents

1. [Overview](#overview)
2. [Pre-Battle UI Components](#pre-battle-ui-components)
3. [Battle UI Components](#battle-ui-components)
4. [Post-Battle UI Components](#post-battle-ui-components)
5. [Component Mapping to Sunflowerland](#component-mapping-to-sunflowerland)
6. [UI State Management](#ui-state-management)
7. [Integration Points](#integration-points)

---

## Overview

### Combat UI Phases

**Phase 3 will implement:**

1. **Pre-Battle UI**
   - Target Selection Modal - Select raid location
   - Squad Selection Modal - Choose zombies for battle
   - Confirmation Screen - Review squad before battle

2. **Battle UI (CombatScene Overlays)**
   - BattleHUD - Real-time combat information
   - Damage Numbers - Floating combat text
   - Status Effect Indicators - Visual status effects
   - Retreat Button/Countdown - Retreat mechanics
   - Pause/Resume Controls - Battle pause

3. **Post-Battle UI**
   - Battle Results Modal - Victory/defeat summary
   - Rewards Display - Loot collected
   - Casualties List - Fallen zombies
   - XP Distribution - Experience gains

### Sunflowerland Component Strategy

We will **reuse and adapt** Sunflowerland components for consistent styling and proven UX patterns:

- **Box** - Item/zombie card display
- **Panel/InnerPanel/OuterPanel** - Modal containers and borders
- **Button** - Action buttons with pixel-art styling
- **Label** - Badge labels for stats and categories
- **ProgressBar** - Health bars and progress indicators
- **Tab** - Tabbed interfaces
- **Modal** - Dialog containers

---

## Pre-Battle UI Components

### 1. RaidTargetModal

**Purpose:** Display available raid targets and let player select a location to attack.

**File:** `src/features/combat/components/RaidTargetModal.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────┐
│  TARGET SELECTION (Modal)                    [X]    │
├─────────────────────────────────────────────────────┤
│  ┌─────────────────┬──────────────────────────────┐ │
│  │   World Map     │  Location Info Panel         │ │
│  │                 │  ┌──────────────────────────┐│ │
│  │  🗺️ Clickable   │  │ Forsaken Village         ││ │
│  │  Locations      │  │ Difficulty: ⭐⭐ (Easy) ││ │
│  │                 │  │ Rec Level: 3-5           ││ │
│  │  [Available]    │  │ Enemies: 8 Peasants...   ││ │
│  │  [Conquered]    │  │ Rewards: 75-100 Coins    ││ │
│  │  [Locked]       │  │                          ││ │
│  │                 │  │ [ATTACK] [CANCEL]        ││ │
│  │                 │  └──────────────────────────┘│ │
│  └─────────────────┴──────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

**Sub-Components:**
- `WorldMapSection` - Phaser map or SVG showing locations
- `LocationDetailsPanel` - Info about selected location
- `EnemyPreviewList` - Enemy composition display
- `FortificationsPreview` - Defense structures
- `RewardsDisplay` - Loot preview

**Sunflowerland Components:**
- **Panel** - Outer container with pixel borders
- **InnerPanel** - Location info card
- **Label** - Difficulty rating, enemy types
- **Button** - ATTACK and CANCEL buttons

**Data Contract:**
```typescript
interface RaidLocation {
  id: string;
  name: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  recommendedLevel: { min: number; max: number };
  enemies: EnemyUnit[];
  fortifications: Fortification[];
  rewards: {
    darkCoins: { min: number; max: number };
    resources: ResourceDrop[];
    specialItems?: string[];
  };
  conquered: boolean;
  locked: boolean;
}
```

**Interaction:**
- Player clicks location node on map
- Info panel updates with details
- Player clicks ATTACK → proceeds to SquadSelectionUI
- Emits: `raidTargetSelected` event with location ID

---

### 2. SquadSelectionUI

**Purpose:** Let player choose which zombies to deploy and confirm their order.

**File:** `src/features/combat/components/SquadSelectionModal.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────┐
│  SQUAD SELECTION (Modal)                     [X]    │
├─────────────────────────────────────────────────────┤
│  ┌──────────────────┬─────────────────────────────┐ │
│  │ AVAILABLE        │ DEPLOYMENT SLOTS            │ │
│  │ ZOMBIES          │ ┌─┬─┬─┬─┐  [5-10 Locked]   │ │
│  │                  │ │1│2│3│4│                  │ │
│  │  [⬆️Filter]      │ │🧟│🏃│💪│🤮│                  │ │
│  │  [⬇️Sort]        │ └─┴─┴─┴─┘                  │ │
│  │                  │                             │ │
│  │  [Box] Shambler  │ Formation Preview:          │ │
│  │  [Box] Runner    │ [Visual formation diagram]  │ │
│  │  [Box] Brute     │                             │ │
│  │  [Box] Spitter   │ Squad Stats:                │ │
│  │  [Box] Shambler  │ Total HP: 520               │ │
│  │  [Box] Runner    │ Avg ATK: 18                 │ │
│  │                  │ Avg DEF: 10                 │ │
│  │  [Scrollable]    │ Avg Speed: 3.5              │ │
│  │                  │                             │ │
│  │                  │ [BACK] [CLEAR] [AUTO-FILL] │ │
│  └──────────────────┴─────────────────────────────┘ │
├─────────────────────────────────────────────────────┤
│  [CANCEL] [READY FOR BATTLE]                        │
└─────────────────────────────────────────────────────┘
```

**Sub-Components:**
- `ZombieList` - Available active zombies with filters/sorting
- `DeploymentSlots` - 4-10 drag-drop or click-to-fill slots
- `FormationPreview` - Visual representation of deployment order
- `SquadStats` - Aggregated zombie stats
- `ZombieCard` - Individual zombie display

**Sunflowerland Components:**
- **Panel** - Modal container
- **InnerPanel** - Zombie list, stats panel
- **Box** - Individual zombie cards with click selection
- **Label** - Zombie type, level, status badges
- **ProgressBar** - HP bars for each zombie
- **Button** - Action buttons (Back, Clear, Auto-Fill, Ready)

**Data Contract:**
```typescript
interface SquadConfig {
  targetLocationId: string;
  deployedZombieIds: string[]; // Ordered array (slot 1-10)
  formationOrder: ZombieUnit[];
  squadStats: {
    totalHP: number;
    avgAttack: number;
    avgDefense: number;
    avgSpeed: number;
  };
}
```

**Interaction:**
- Player clicks zombie card → adds to next available slot
- Player can reorder by dragging or clicking slot buttons
- Auto-fill suggests optimal squad composition
- Emits: `squadConfigured` event with squad config

---

### 3. Pre-Battle Confirmation (Integrated into SquadSelectionUI)

**Purpose:** Final confirmation before entering battle.

**Display:**
- Summary of selected squad
- Target location name
- Enemy count
- [READY FOR BATTLE] button confirms start

---

## Battle UI Components

### 1. BattleHUD

**Purpose:** Display real-time combat information during battle.

**Location:** Overlay on CombatScene

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│ ⏱️ 00:45 │ 1x Speed ⚡ │ Wave 1/3 ████████░░         [P] │
└─────────────────────────────────────────────────────────┘
┌─ SQUAD STATUS ──────────────────────────────────────────┐
│ 🧟 Shambler Lvl 3     ████████░░ HP (95/120)            │
│ 🏃 Runner Lvl 4       ██████░░░░ HP (45/65)             │
│ 💪 Brute Lvl 3        ███████░░░ HP (80/110)            │
│ 🤮 Spitter Lvl 2      ███████░░░ HP (35/50)             │
└─────────────────────────────────────────────────────────┘
┌─ ENEMIES REMAINING ─────────────────────────────────────┐
│ 8 Peasants remaining (12 defeated)                       │
│ 🗡️ Boss: Village Elder HP: ████████░░ (45/60)          │
└─────────────────────────────────────────────────────────┘
                    Recent Actions:
               "Shambler defeated enemy!"
              "Brute took 50 damage!"
                [P] Pause [R] Retreat [1/2] Speed
```

**Sub-Components:**
- `BattleTimer` - Elapsed battle time
- `SpeedIndicator` - Current battle speed (1x/2x)
- `WaveCounter` - Current wave display
- `SquadHealthBar` - Health bars for each deployed zombie
- `EnemyCountDisplay` - Remaining enemy count
- `BossHealthBar` - Boss/structure health (if applicable)
- `ActionLog` - Recent combat events
- `ControlPanel` - Pause, Retreat, Speed toggle buttons

**Sunflowerland Components:**
- **Label** - Timer, speed indicator, wave counter
- **ProgressBar** - Health bars (type: 'health' = blue)
- **Button** - Pause, Retreat, Speed controls

**Data Contract:**
```typescript
interface BattleHUDState {
  elapsedTime: number; // seconds
  battleSpeed: 1 | 2; // speed multiplier
  currentWave: number;
  totalWaves: number;
  squadsHealth: Array<{ zombieId: string; hp: number; maxHp: number }>;
  enemyCount: { total: number; defeated: number };
  bossHealth?: { hp: number; maxHp: number };
  recentActions: string[];
}
```

**Updates:** Real-time from CombatScene game loop

---

### 2. Damage Numbers

**Purpose:** Display floating damage text during combat.

**Location:** Rendered above unit sprites

**File:** `/src/features/combat/lib/damageNumbers.ts` (Already exists per DOMAIN-COMBAT.md)

**Variants:**
- **Damage Dealt:** Red, "-50", rise 80px, 1.5s
- **Critical Damage:** Gold, "-120", larger, shake effect, 1.5s
- **Healing:** Green, "+20", rise 80px, 1.5s
- **Status Damage:** Purple, "Poison -10", rise 60px, 1.5s
- **Miss:** Gray, "MISS", drift + fade, 1s

**Implementation Note:** Already fully implemented per DOMAIN-COMBAT.md Phase 9.5

---

### 3. Status Effect Indicators

**Purpose:** Show active status effects on units.

**Location:** Above unit health bar

**Visual Components:**
- **Poisoned:** Skull with green drips, pulsing glow
- **Burning:** Flame icon, flickering fire particles
- **Stunned:** Stars circling head, rotating animation
- **Feared:** Exclamation mark, shaking effect
- **Bleeding:** Blood drop icon, periodic splatter

**Layout:** Icons stack horizontally above health bar (max 3 visible)

**Implementation:** Phaser sprites + particle effects (authority Phase 11+)

---

### 4. Retreat Controls

**Purpose:** Allow player to retreat mid-battle with consequences.

**Display:**
```
┌─────────────────────────────────┐
│  RETREAT INITIATED              │
│                                 │
│  Retreating in: 9...            │
│  ████████░░░░░░░░░░ (9/10s)    │
│                                 │
│  Keep zombies alive to escape!  │
│  [CANCEL RETREAT]               │
└─────────────────────────────────┘
```

**Sub-Components:**
- `RetreatCountdown` - Timer and progress bar
- `ReturnMessage` - Instruction text
- `CancelButton` - Abort retreat

**Rules per DOMAIN-COMBAT.md:**
- Retreating zombies glow blue
- Screen edges fade to dark red
- 10-second countdown
- Zombies killed during countdown are still lost (permadeath)

---

## Post-Battle UI Components

### 1. BattleResultsModal

**Purpose:** Display battle outcome (victory/defeat) and rewards.

**File:** `src/features/combat/components/BattleResultsModal.tsx`

**Layout (Victory):**
```
┌─────────────────────────────────────────────────────┐
│  🏆 VICTORY! 🏆                                   │
├─────────────────────────────────────────────────────┤
│  Forsaken Village Conquered!                        │
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │  SURVIVORS (4/4)                              │ │
│  │  🧟 Shambler Lvl 3   HP: 95/120   +50 XP     │ │
│  │  🏃 Runner Lvl 4     HP: 45/65    +75 XP     │ │
│  │  💪 Brute Lvl 3      HP: 80/110   +60 XP     │ │
│  │  🤮 Spitter Lvl 2    HP: 35/50    +40 XP     │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │  REWARDS                                       │ │
│  │  💰 Dark Coins: 95                            │ │
│  │  🌳 Rotten Wood: 50                           │ │
│  │  🦴 Bones: 20                                 │ │
│  │  💜 Soul Essence: 0 (rare drops)              │ │
│  │  📜 Priest Zombie Seed (first time!)          │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │  STATISTICS                                    │ │
│  │  Battle Duration: 2:35                         │ │
│  │  Enemies Defeated: 12                          │ │
│  │  Zombies Lost: 0                               │ │
│  │  Efficiency Bonus: +10% rewards                │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  [RETURN TO FARM]                                  │
└─────────────────────────────────────────────────────┘
```

**Layout (Defeat):**
```
┌─────────────────────────────────────────────────────┐
│  💀 DEFEAT 💀                                      │
├─────────────────────────────────────────────────────┤
│  The enemy stood victorious...                      │
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │  FALLEN HEROES (2/4)                           │ │
│  │  🧟 Shambler Lvl 5  - Lost in battle          │ │
│  │  🏃 Runner Lvl 3    - Lost in battle          │ │
│  │                     Permadeath - Not recoverable│ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │  SURVIVORS (2/4)                               │ │
│  │  💪 Brute Lvl 3      HP: 15/110               │ │
│  │  🤮 Spitter Lvl 2    HP: 0/50 (respawns)      │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │  No rewards on defeat                          │ │
│  │  Cooldown: 1 hour before retry                 │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  [RETURN TO FARM]                                  │
└─────────────────────────────────────────────────────┘
```

**Sub-Components:**
- `VictoryHeader` or `DefeatHeader` - Title with icon
- `SurvivorsList` - Surviving zombies with XP gains
- `CasualtiesList` - Fallen zombies (victory or defeat)
- `RewardsPanel` - Loot breakdown
- `StatisticsPanel` - Battle stats
- `ReturnButton` - Back to farm

**Sunflowerland Components:**
- **Panel** - Main modal container
- **InnerPanel** - Sections (survivors, rewards, stats)
- **Box** - Zombie cards with HP display
- **Label** - Category labels ("Survivors", "Rewards", etc.)
- **ProgressBar** - XP progress (if level-up available)
- **Button** - Return to Farm button

**Data Contract:**
```typescript
interface BattleResults {
  victory: boolean;
  targetLocationId: string;
  survivors: Array<{
    zombieId: string;
    xpGained: number;
    hpRemaining: number;
    maxHp: number;
  }>;
  casualties: string[]; // IDs of fallen zombies
  rewards?: {
    darkCoins: number;
    resources: { [key: string]: number };
    specialItems?: string[];
    soulEssence?: number;
  };
  statistics: {
    battleDuration: number;
    enemiesDefeated: number;
    efficiencyBonus?: number;
  };
}
```

---

## Component Mapping to Sunflowerland

### Components to Reuse (High Priority)

| ZF Component | Sunflowerland Base | Adaptation | Priority |
|---|---|---|---|
| **RaidTargetModal** | Modal + Panel | Location selection UI | P1 |
| **SquadSelectionModal** | Modal + Box + Panel | Zombie card display | P1 |
| **BattleHUD** | Label + ProgressBar | Status display | P1 |
| **BattleResultsModal** | Modal + Panel + Box | Rewards/results display | P1 |
| **ZombieCard** | Box | Item container reuse | P1 |
| **Zombie Health Bar** | ProgressBar | Health visualization | P1 |
| **Label Badges** | Label | Category/stat labels | P1 |
| **Retreat Countdown** | ProgressBar + Label | Timer display | P2 |
| **Tab System** | Tab | Future modal tabs | P2 |

### Adaptation Strategy

**All Sunflowerland components will:**
1. Remove blockchain/Web3 logic
2. Remap colors to zombie theme:
   - Brown (#c28569) → Dark panel (#242424)
   - Green (#3e8948) → Toxic green (#1FBF1F)
   - Red (#e43b44) → Blood red (#3A0303)
   - Blue (#1e6dd5) → Soul blue (#0EA5E9)
   - Purple (#b65389) → Necro purple (#5B21B6)
3. Replace border images with zombie-themed equivalents
4. Update icon/avatar logic to show zombies instead of bumpkins
5. Maintain accessibility and keyboard navigation

---

## UI State Management

### Combat Phase State

```typescript
type CombatPhase =
  | 'raid-target-selection'
  | 'squad-selection'
  | 'battle-start'
  | 'battle-in-progress'
  | 'battle-paused'
  | 'retreating'
  | 'battle-end'
  | 'battle-results';
```

### Event Flow

```
Start Combat
  ↓
[RaidTargetModal] → raidTargetSelected
  ↓
[SquadSelectionModal] → squadConfigured
  ↓
CombatScene Loads → battleStarted
  ↓
[BattleHUD Active] → battle-in-progress
  ├─ Player pauses → battlePaused
  ├─ Player resumes → battleResumed
  ├─ Player retreats → retreatInitiated → retreatSucceeded/Failed
  └─ Battle ends (victory/defeat) → battleEnded
  ↓
[BattleResultsModal] → resultsConfirmed
  ↓
Return to Farm
```

---

## Integration Points

### 1. Farm ↔ Combat

**When starting combat:**
- Farm scene pauses
- Selected zombies are removed from active roster (locked in squad)
- Squad selection sends config to combat scene

**When battle ends:**
- Combat emits `battleEnded` event with results
- Farm receives results and:
  - Adds survivors back to active roster
  - Removes casualties from zombie database (permadeath)
  - Adds XP to survivors
  - Adds rewards to inventory
  - Updates location as conquered
  - Updates farm morale

### 2. Core ↔ Combat

**Combat lifecycle:**
- Core requests combat start via `startCombat(raidLocationId)`
- Combat emits `battleEnded` event with BattleResults
- Core forwards event to Farm for state updates
- Core transitions scene FarmScene → CombatScene → FarmScene

### 3. UI ↔ Combat Scene

**Phaser → React:**
- BattleHUD subscribes to CombatScene events
- Updates display in real-time
- DamageNumbers managed by Phaser scene

**React → Phaser:**
- Pause button emits `pauseBattle` event
- Retreat button emits `retreatBattle` event
- Speed toggle sets `scene.time.timeScale`

---

## File Structure

```
src/features/combat/
├── components/
│   ├── RaidTargetModal.tsx           # Phase 3
│   ├── SquadSelectionModal.tsx       # Phase 3
│   ├── BattleHUD.tsx                 # Phase 3
│   ├── BattleResultsModal.tsx        # Phase 3
│   ├── ZombieCard.tsx                # Phase 3 (uses Sunflowerland Box)
│   └── index.ts
├── lib/
│   ├── damageNumbers.ts              # Phase 9.5 (Done)
│   ├── statusEffectRenderer.ts       # Phase 11+
│   └── combatUIHelpers.ts            # Phase 3
└── scenes/
    └── CombatScene.ts                # Phase 3+ (Phaser scene)
```

---

## Next Steps (Phase 3)

1. Create placeholder component files (empty exports)
2. Review Sunflowerland components in detail
3. Design zombie-themed border images or CSS fallbacks
4. Implement RaidTargetModal (first UI component)
5. Implement SquadSelectionModal
6. Implement BattleHUD
7. Integrate with CombatScene
8. Implement BattleResultsModal
9. End-to-end testing

---

## Success Criteria

- All pre-battle modals display correctly
- Zombie selection works with drag-drop or click
- BattleHUD updates in real-time during combat
- Damage numbers appear and fade correctly
- Retreat mechanics work as specified
- Battle results display all required information
- All Sunflowerland components integrated with zombie theme
- Pixel-art aesthetic consistent across all UI

---

**Document Status:** Planning Phase 1 Complete
**Next Review:** Before Phase 3 Implementation
**Author:** Combat Mechanics Specialist
**Date:** 2025-11-16

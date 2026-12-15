---
title: 'World Domain Rules - Island/Biome System'
module: World (Island Navigation & Exploration)
priority: High (Foundation for Multi-Island Gameplay)
last updated: 2025-11-16
version: 1.0
status: Phase 2 Complete
---

# World Domain Rules - Island/Biome System

This document is the **authoritative specification** for all world/island-related game mechanics in Zombie Farm. All island features, travel systems, unlock requirements, and biome mechanics must match these rules exactly.

---

## Table of Contents

1. [Overview - Island/Biome World System](#1-overview---islandbiome-world-system)
2. [Island Mechanics](#2-island-mechanics)
3. [Travel System](#3-travel-system)
4. [Island Unlocking](#4-island-unlocking)
5. [Island Discovery](#5-island-discovery)
6. [Island-Specific Features](#6-island-specific-features)
7. [Cross-Island Systems](#7-cross-island-systems)
8. [Integration with Farm/Combat](#8-integration-with-farmcombat)

---

## 1. Overview - Island/Biome World System

### Core Concept

Zombie Farm features a **multi-island world system** inspired by Sunflowerland's biome navigation. Players start on a default island (Graveyard Farm) and progressively unlock additional islands/biomes, each with unique features, resources, zombies, and challenges.

**Key Principles:**
- **Progressive Unlocking:** Islands unlock sequentially as players meet requirements
- **Biome Diversity:** Each island has unique theme, resources, and environmental effects
- **Island Persistence:** Each island maintains its own farm state (zombies, buildings, plots)
- **Strategic Travel:** Players choose which island to focus on for specific goals
- **Vertical Progression:** Islands increase in difficulty and rewards

### Total Islands

The game features **5 distinct islands**:

1. **Graveyard Farm** (starter island - always unlocked)
2. **Cursed Forest** (Level 3+ island)
3. **Blood Swamp** (Level 6+ island)
4. **Haunted Mountains** (Level 10+ island)
5. **Necropolis** (Level 15+ endgame island)

---

## 2. Island Mechanics

### 2.1 Island Properties

Each island has the following defining properties:

| Property | Description | Example |
|----------|-------------|---------|
| **Island ID** | Unique identifier | `IslandType.GRAVEYARD_FARM` |
| **Name** | Display name | "Graveyard Farm" |
| **Theme** | Visual biome theme | `IslandTheme.GRAVEYARD` |
| **Description** | Lore/flavor text | "Your humble beginnings..." |
| **Unlock Requirements** | Prerequisites to unlock | Player level, zombies raised, etc. |
| **Unlock Cost** | One-time payment to unlock | Dark Coins, Soul Essence |
| **Travel Cost** | Cost per visit (after unlock) | Dark Coins |
| **Plot Count** | Number of zombie plots | 10 (Graveyard) to 50 (Necropolis) |
| **Raid Difficulty** | Combat challenge tier | Easy to Extreme |
| **Map Position** | Location on world map | `{ x: 300, y: 400 }` |

### 2.2 Island Configuration: Graveyard Farm

**Status:** Always unlocked (starting island)

**Theme:** Forgotten Graveyard
**Description:** Your humble beginnings. A small graveyard farm where you first learned the dark arts of necromancy.

**Unlock Requirements:** None (default starting island)

**Unlock Cost:** Free

**Travel Cost:** Free (always)

**Plot Count:** 10 plots (expandable)

**Raid Difficulty:** N/A (tutorial area)

**Available Zombie Types:**
- Shambler (common)
- Runner (common)

**Available Resources:**
- Bones (from grave digging)
- Rotten Wood (from dead trees)
- Corpse Dust (from decay)

**Map Position:** `{ x: 300, y: 400 }`

**Lore:** *"The old graveyard where it all began. Simple tombstones and shallow graves, perfect for a novice necromancer."*

**Special Features:**
- Tutorial area (first-time player guidance)
- Necromancer's Hut (starter building)
- Small Crypt (3-zombie storage capacity)

**Biome Effects:**
- Standard growth rates (1.0x multiplier)
- Standard decay rates (1.0x multiplier)
- Weather: Standard distribution (33% Blood Rain, 33% Bright Sun, 33% Fog)

---

### 2.3 Island Configuration: Cursed Forest

**Status:** Unlockable after Graveyard Farm

**Theme:** Dark Woods
**Description:** A dark woodland cursed by ancient magic. Twisted trees hide rare zombie types and valuable resources.

**Unlock Requirements:**
- 5 Zombies Raised (total across all islands)

**Unlock Cost:**
- 100 Dark Coins

**Travel Cost:**
- 50 Dark Coins per visit

**Plot Count:** 15 plots (expandable)

**Raid Difficulty:** Easy

**Available Zombie Types:**
- Shambler (common)
- Runner (common)
- Brute (new - high HP tank)
- Spitter (new - ranged acid attacker)

**Available Resources:**
- Bones
- Rotten Wood
- Corpse Dust
- Grave Dirt (new - crafting material)

**Map Position:** `{ x: 550, y: 350 }`

**Lore:** *"Once a sacred grove, now corrupted by dark energies. The trees themselves seem to whisper secrets of death."*

**Special Features:**
- Ancient Tree (passive resource node - yields rare seeds)
- Witch's Hut (NPC vendor for potions - future feature)

**Biome Effects:**
- Growth speed: +15% at night (0.85x day, 1.15x night)
- Decay rate: Standard (1.0x)
- Weather: Fog bias (50% Fog, 30% Blood Rain, 20% Bright Sun)
- Mutation chance: +2% (7% base vs 5% normal)

---

### 2.4 Island Configuration: Blood Swamp

**Status:** Unlockable after Cursed Forest

**Theme:** Toxic Marshland
**Description:** A putrid swamp where blood pools instead of water. Tank zombies and rare resources await.

**Unlock Requirements:**
- 10 Zombies Raised

**Unlock Cost:**
- 500 Dark Coins

**Travel Cost:**
- 100 Dark Coins per visit

**Plot Count:** 20 plots (expandable)

**Raid Difficulty:** Medium

**Available Zombie Types:**
- All previous types (Shambler, Runner, Brute, Spitter)
- Ghoul (new - lifesteal melee attacker) *Note: TANK changed to GHOUL per codebase*

**Available Resources:**
- Bones
- Corpse Dust
- Blood Water (new - replaces regular water, +20% growth speed)
- Rotten Meat (new - zombie food)
- Tar (new - crafting material)

**Map Position:** `{ x: 750, y: 500 }`

**Lore:** *"A fetid swamp where the stench of decay is overwhelming. Blood bubbles up from underground springs, perfect for raising the toughest zombies."*

**Special Features:**
- Toxic Refinery (building - processes Toxic Sludge into materials)
- Swamp Gas Collector (building - passive resource generation)
- Blood Altar (sacrifice zombies for Soul Essence)

**Biome Effects:**
- Water efficiency: +20% (zombies need less watering)
- Growth speed: Standard (1.0x)
- Decay rate: +10% faster (1.1x multiplier - harsh environment)
- Weather: Blood Rain bias (60% Blood Rain, 30% Fog, 10% Bright Sun)
- Mutation chance: +5% (10% base - toxic environment encourages mutations)
- Toxic zombies common (poison damage trait more frequent)

---

### 2.5 Island Configuration: Haunted Mountains

**Status:** Unlockable after Blood Swamp

**Theme:** High-Altitude Haunted Peaks
**Description:** Towering peaks shrouded in mist. Home to legendary undead and precious Soul Fragments.

**Unlock Requirements:**
- 20 Zombies Raised
- Player Level 15

**Unlock Cost:**
- 2,000 Dark Coins

**Travel Cost:**
- 200 Dark Coins per visit

**Plot Count:** 25 plots (expandable)

**Raid Difficulty:** Hard

**Available Zombie Types:**
- All previous types
- Abomination (new - fused zombie with multiple abilities)
- Lich (new - powerful magic caster)

**Available Resources:**
- Bones
- Corpse Dust
- Soul Fragments (new - high-value crafting material)
- Tar
- Iron Scraps (new - equipment crafting)

**Map Position:** `{ x: 900, y: 250 }`

**Lore:** *"Ancient peaks where fallen warriors rest. The souls of heroes linger here, waiting to be bound to undead vessels."*

**Special Features:**
- Mountain Shrine (grants XP bonuses to zombies)
- Ice Cavern (yields rare mutation reagents)
- Soul Forge (endgame crafting station)

**Biome Effects:**
- Growth speed: -10% (cold environment slows growth to 0.9x)
- Decay rate: -20% (cold preserves zombies, 0.8x decay)
- Weather: Fog/Snow bias (60% Fog, 30% Snow, 10% Bright Sun)
- Ice zombies common (frost damage trait more frequent)
- Soul Fragment drops from natural events

---

### 2.6 Island Configuration: Necropolis

**Status:** Endgame island (unlockable after Haunted Mountains)

**Theme:** Ancient Undead City
**Description:** The legendary city of the dead. All zombie types and the toughest raids await the master necromancer.

**Unlock Requirements:**
- 50 Zombies Raised
- 10 Raids Completed
- Player Level 25

**Unlock Cost:**
- 5,000 Dark Coins
- 200 Soul Essence

**Travel Cost:**
- 500 Dark Coins per visit

**Plot Count:** 50 plots (expandable to 100)

**Raid Difficulty:** Extreme

**Available Zombie Types:**
- **All zombie types available** (including all previous types)

**Available Resources:**
- **All resource types available**

**Map Position:** `{ x: 1100, y: 400 }`

**Lore:** *"A vast city entirely populated by the undead. Here, the most powerful necromancers conduct their darkest experiments."*

**Special Features:**
- Necromancer's Tower (endgame building - unlocks special research)
- Soul Forge (craft legendary items)
- PvE Boss Arena (weekly boss fights for rare loot)
- Undead Library (lore/story content)
- Master Crypt (massive zombie storage - 100+ capacity)

**Biome Effects:**
- Growth speed: +30% (necromantic energy accelerates growth to 1.3x)
- Decay rate: Standard (1.0x - balanced by advanced preservation)
- Weather: Dark sky permanent (no weather variation, always nightfall aesthetic)
- Mutation chance: +10% (15% base - peak necromantic power)
- Legendary zombie mutations possible (unique to Necropolis)

---

### 2.7 Island Unlock Order (Linear Progression)

Islands unlock **sequentially** in this fixed order:

```
1. Graveyard Farm (Always Unlocked)
         ↓
2. Cursed Forest (Unlock: 5 zombies, 100 coins)
         ↓
3. Blood Swamp (Unlock: 10 zombies, 500 coins)
         ↓
4. Haunted Mountains (Unlock: 20 zombies, Level 15, 2000 coins)
         ↓
5. Necropolis (Unlock: 50 zombies, 10 raids, Level 25, 5000 coins + 200 Soul Essence)
```

**Note:** Players cannot skip islands. To unlock Necropolis, all previous islands must be unlocked first (though this is guaranteed by meeting the unlock requirements).

---

## 3. Travel System

### 3.1 How Travel Works

**Travel Trigger:**
- Player clicks **TravelButton** in HUD (bottom bar)
- OR player interacts with **Necro Portal** on world map (E key when near dock)

**Travel Flow:**

```
1. User clicks TravelButton → TravelModal opens
2. User selects destination island from list
3. User clicks "Travel to Island" button
4. Confirmation dialog appears: "Travel to [Island] for [Cost]?"
5. User confirms travel
6. Deduct travel cost from inventory
7. Save current island state (autosave)
8. Update `world.currentIsland` to target island
9. Scene transition: WorldScene → FadeOut → FarmScene (new island) → FadeIn
10. Player spawns on new island's farm
```

**Important:** Travel is a **one-way action** - once confirmed, player is on the new island. To return, they must travel again (and pay travel cost).

### 3.2 Travel Restrictions

**Cannot travel if:**
- Target island is **locked** (unlock requirements not met)
- Player has **insufficient travel cost** (not enough Dark Coins)
- Player is **in combat** (must finish or retreat first)
- **Unsaved changes detected** (autosave triggers before travel)

**Can travel to:**
- **Any unlocked island** (including current island - but no cost for "staying")
- **First travel to newly unlocked island is FREE** (encourages exploration)

### 3.3 State Persistence Per Island

Each island maintains its **own independent farm state**:

**What persists per island:**
- **Plot states** (planted seeds, growth progress, fertilizer/water applied)
- **Active zombies** (zombies currently on the farm)
- **Building placement** (structures placed on this island)
- **Resource nodes** (harvestable resources on the island)

**What is shared across all islands (global):**
- **Inventory** (seeds, resources, items, currencies)
- **Player stats** (level, XP, total zombies raised, raids won)
- **Crypt contents** (zombies in storage are global - can deploy to any island)
- **Unlocked islands** (once unlocked, stays unlocked)
- **Achievements and quests** (global progression)

**Example:**
- Player has 5 zombies on Graveyard Farm and 3 zombies on Cursed Forest
- Player travels from Graveyard → Cursed Forest
- Graveyard Farm's 5 zombies are saved and "frozen" (no decay while away)
- Cursed Forest's 3 zombies are loaded and active
- Player's inventory (seeds, coins) remains the same

### 3.4 Travel Cost

**First-time travel:**
- **FREE** - When traveling to a newly unlocked island for the first time, no travel cost is charged (encourages exploration and discovery)

**Subsequent travels:**
- **Cost varies by island** (see island configurations above)
- **Graveyard Farm:** Always free (home base)
- **Cursed Forest:** 50 Dark Coins per visit
- **Blood Swamp:** 100 Dark Coins per visit
- **Haunted Mountains:** 200 Dark Coins per visit
- **Necropolis:** 500 Dark Coins per visit

**Cost Deduction:**
- Travel cost is deducted from `inventory.currencies.darkCoins`
- If insufficient funds, travel button is disabled with error message: "Need [amount] Dark Coins (you have [current])"

### 3.5 Travel UI Flow

**TravelModal Structure:**

```
┌─────────────────────────────────────────┐
│  Necro Portal                    [X]    │
├─────────────────────────────────────────┤
│ LEFT COLUMN      │ RIGHT COLUMN         │
│ (Island List)    │ (Island Details)     │
│                  │                      │
│ ✓ Graveyard Farm │ Cursed Forest        │
│ ► Cursed Forest  │ [Island Image]       │
│ 🔒 Blood Swamp   │                      │
│ 🔒 Haunted Mtns  │ Description:         │
│ 🔒 Necropolis    │ "Dark woods..."      │
│                  │                      │
│                  │ Travel Cost: 50 DC   │
│                  │                      │
│                  │ [Travel to Island]   │
└─────────────────────────────────────────┘
```

**Island List States:**
- ✓ **Current Island:** Green highlight, "You are here" text
- ► **Unlocked Island:** White text, clickable, shows travel cost
- 🔒 **Locked Island:** Gray text, shows unlock requirements

---

## 4. Island Unlocking

### 4.1 Unlock Requirements

Each island (except Graveyard Farm) has **prerequisites** that must be met before unlocking:

**Requirement Types:**

| Requirement Type | Description | Example |
|------------------|-------------|---------|
| **zombiesRaised** | Total zombies harvested across all islands | 5, 10, 20, 50 |
| **raidsCompleted** | Total raids won | 10 (Necropolis) |
| **playerLevel** | Necromancer level | 15 (Haunted Mountains), 25 (Necropolis) |
| **buildings** | Required buildings constructed (future) | "Crypt Built" |
| **zombieTypes** | Required zombie types raised (future) | "Raised a Brute" |
| **unlockedIslands** | Other islands that must be unlocked first | N/A (linear progression) |

**How Requirements are Checked:**

```typescript
function checkIslandUnlockable(island: IslandType, gameState: GameState): boolean {
  const prereqs = island.unlockRequirements;

  // Check zombies raised
  if (prereqs.zombiesRaised && gameState.player.stats.totalZombiesRaised < prereqs.zombiesRaised) {
    return false;
  }

  // Check raids completed
  if (prereqs.raidsCompleted && gameState.player.stats.raidsWon < prereqs.raidsCompleted) {
    return false;
  }

  // Check player level
  if (prereqs.playerLevel && gameState.player.level < prereqs.playerLevel) {
    return false;
  }

  // All requirements met
  return true;
}
```

### 4.2 Unlock Cost

After meeting requirements, players must **pay an unlock cost** to permanently unlock the island:

**Cost Structure:**

| Island | Unlock Cost | Note |
|--------|-------------|------|
| Graveyard Farm | Free | Always unlocked |
| Cursed Forest | 100 Dark Coins | First unlock |
| Blood Swamp | 500 Dark Coins | Mid-tier |
| Haunted Mountains | 2,000 Dark Coins | High-tier |
| Necropolis | 5,000 Dark Coins + 200 Soul Essence | Endgame |

**Cost Deduction Flow:**

```
1. User clicks "Unlock Island" button in TravelModal
2. Confirmation dialog: "Unlock [Island] for [Cost]?"
3. User confirms
4. Deduct unlock cost from inventory
5. Set island.unlocked = true
6. Emit island.unlocked event
7. Show success notification: "[Island] unlocked!"
8. Update TravelModal (island now shows "Travel" button)
```

**Error Handling:**
- If insufficient resources → Button disabled with tooltip: "Not enough Dark Coins (need 500, have 250)"

### 4.3 Unlock Rewards

Upon unlocking a new island, players receive **unlock rewards**:

**Immediate Rewards:**
- Access to new island (can now travel there)
- Access to island-specific features (zombie types, resources, buildings)

**Discovery Rewards (first visit):**
- **Dark Coins:** Bonus currency (varies by island)
  - Cursed Forest: +50 Dark Coins
  - Blood Swamp: +100 Dark Coins
  - Haunted Mountains: +200 Dark Coins
  - Necropolis: +500 Dark Coins
- **Soul Essence:** Bonus currency (endgame islands only)
  - Haunted Mountains: +10 Soul Essence
  - Necropolis: +50 Soul Essence
- **Starter Seeds:** 1-3 island-specific zombie seeds (to encourage planting on new island)

### 4.4 Unlock Notifications

**When island becomes unlockable (requirements met):**
- Notification toast: "You can now unlock Cursed Forest! Visit the Necro Portal."
- Island glow effect on world map (yellow pulsing glow around island node)

**When island is unlocked:**
- Modal notification: "[Island Name] Unlocked!"
- Display unlock rewards
- "Visit Island" button to immediately travel (free first-time travel)

---

## 5. Island Discovery

### 5.1 Discovery vs. Unlocking

**Discovery** and **Unlocking** are **separate concepts**:

- **Discovery:** Player learns about the island's existence (reveals on world map)
- **Unlocking:** Player gains access to travel to the island (after meeting requirements and paying cost)

**Discovery Triggers:**

| Trigger | Description | Example |
|---------|-------------|---------|
| **Automatic (default)** | All 5 islands are visible from the start | Player sees all islands on world map (but most are locked) |
| **Quest Completion** | Quest rewards reveal islands (future feature) | "Complete 'Dark Forest Quest' to discover Cursed Forest" |
| **Exploration** | Finding island markers on current island (future) | "Found a map fragment on Graveyard Farm → Cursed Forest discovered" |
| **Combat Victory** | Defeating specific raid locations (future) | "Defeated Haunted Manor boss → Haunted Mountains discovered" |

**Current Implementation:**
- All 5 islands are **discovered by default** (visible on world map from game start)
- Future updates may add hidden islands that require discovery triggers

### 5.2 Discovery Tracking

**Island State Properties:**

```typescript
interface IslandState {
  id: IslandType;
  unlocked: boolean;        // Has player unlocked this island?
  discovered: boolean;      // Has player learned about this island?
  visitCount: number;       // Number of times visited
  zombiesRaised: number;    // Total zombies raised on this island
  discoveries: string[];    // Secrets/locations found on this island
  unlockedAt: number | null;     // Timestamp of unlock
  lastVisit: number | null;      // Timestamp of last visit
}
```

**Discovery Percentage:**
- Each island has **hidden secrets** to discover (future feature)
- Exploration progress: `discoveries.length / totalSecrets * 100`
- Examples of discoveries:
  - Hidden resource nodes
  - Secret building locations
  - Lore fragments
  - Rare zombie spawn locations
  - NPC encounters

**Example:**
- Cursed Forest has 10 total secrets
- Player found 3 secrets → 30% discovery progress
- Unlocking all secrets grants achievement and bonus rewards

---

## 6. Island-Specific Features

### 6.1 Resources Per Island

Each island provides **unique resources** not available on other islands:

**Resource Availability Table:**

| Resource | Graveyard | Cursed Forest | Blood Swamp | Haunted Mtns | Necropolis |
|----------|-----------|---------------|-------------|--------------|------------|
| **Bones** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Rotten Wood** | ✅ | ✅ | - | - | ✅ |
| **Corpse Dust** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Grave Dirt** | - | ✅ | - | - | ✅ |
| **Blood Water** | - | - | ✅ | - | ✅ |
| **Rotten Meat** | - | - | ✅ | - | ✅ |
| **Tar** | - | - | ✅ | ✅ | ✅ |
| **Soul Fragments** | - | - | - | ✅ | ✅ |
| **Iron Scraps** | - | - | - | ✅ | ✅ |

**Note:** Necropolis has access to all resources (endgame island).

### 6.2 Buildings Per Island

Each island has **unique buildings** that provide special benefits:

**Graveyard Farm Buildings:**
- Necromancer's Hut (starter building - sleep/save)
- Small Crypt (3-zombie storage)
- Blood Well (water collection - 10 Blood Water per day)
- Bone Pile (passive bone generation)

**Cursed Forest Buildings:**
- Ancient Tree (resource node - rare seeds)
- Witch's Hut (NPC shop - potions, future feature)
- Dark Altar (sacrifice zombies for XP)

**Blood Swamp Buildings:**
- Toxic Refinery (processes Toxic Sludge → usable materials)
- Swamp Gas Collector (passive resource generation - 5 Swamp Gas per day)
- Blood Altar (sacrifice zombies → Soul Essence conversion)

**Haunted Mountains Buildings:**
- Mountain Shrine (grants +10% XP to all zombies on island)
- Ice Cavern (yields mutation reagents - future feature)
- Soul Forge (endgame crafting - combines Soul Fragments)

**Necropolis Buildings:**
- Necromancer's Tower (unlocks special research/tech tree)
- Soul Forge (craft legendary items)
- Master Crypt (100+ zombie storage)
- Undead Library (lore content)
- Boss Arena (weekly boss battles)

### 6.3 Zombie Types Per Island

Different zombie types are available on different islands:

**Zombie Availability:**

| Zombie Type | Availability | Special Notes |
|-------------|--------------|---------------|
| **Shambler** | All islands | Basic melee zombie |
| **Runner** | All islands | Fast melee zombie |
| **Brute** | Cursed Forest+ | High HP tank |
| **Spitter** | Cursed Forest+ | Ranged acid attacker |
| **Ghoul** | Blood Swamp+ | Lifesteal melee |
| **Abomination** | Haunted Mtns+ | Multi-attack fused zombie |
| **Lich** | Haunted Mtns+ | Magic caster, resurrects allies |
| **All Types** | Necropolis | Endgame - all zombies available |

**How to Obtain Zombie Seeds:**
- **Starter Seeds:** Given on first island visit (discovery reward)
- **Raid Drops:** Defeat raid locations to earn rare seeds
- **Crafting:** Combine resources to craft seeds (requires specific buildings)
- **Shop:** Purchase from island-specific shops (future feature)

### 6.4 Environmental Effects

Each island has **environmental modifiers** that affect gameplay:

**Growth Speed Modifiers:**

| Island | Growth Modifier | Notes |
|--------|----------------|-------|
| Graveyard Farm | 1.0x (standard) | Baseline |
| Cursed Forest | 0.85x day / 1.15x night | +15% faster at night |
| Blood Swamp | 1.0x (standard) | Balanced by water efficiency |
| Haunted Mountains | 0.9x (slower) | Cold slows growth |
| Necropolis | 1.3x (faster) | Necromantic energy accelerates |

**Decay Rate Modifiers:**

| Island | Decay Modifier | Notes |
|--------|---------------|-------|
| Graveyard Farm | 1.0x (standard) | Baseline |
| Cursed Forest | 1.0x (standard) | No change |
| Blood Swamp | 1.1x (faster) | Harsh toxic environment |
| Haunted Mountains | 0.8x (slower) | Cold preserves zombies |
| Necropolis | 1.0x (standard) | Balanced by advanced tech |

**Weather Bias:**

| Island | Weather Distribution |
|--------|---------------------|
| Graveyard Farm | 33% Blood Rain, 33% Bright Sun, 33% Fog |
| Cursed Forest | 50% Fog, 30% Blood Rain, 20% Bright Sun |
| Blood Swamp | 60% Blood Rain, 30% Fog, 10% Bright Sun |
| Haunted Mountains | 60% Fog/Snow, 30% Snow, 10% Bright Sun |
| Necropolis | 100% Dark Sky (permanent nightfall, no weather) |

**Water Efficiency:**

| Island | Water Usage | Effect |
|--------|------------|--------|
| Graveyard Farm | Standard (1.0x) | Normal watering needs |
| Cursed Forest | Standard (1.0x) | No change |
| Blood Swamp | +20% efficient (0.8x) | Blood pools reduce watering needs |
| Haunted Mountains | Standard (1.0x) | No change |
| Necropolis | +10% efficient (0.9x) | Necromantic moisture |

**Mutation Chance:**

| Island | Mutation % | Base + Modifier |
|--------|-----------|----------------|
| Graveyard Farm | 5% | Base rate |
| Cursed Forest | 7% | +2% (cursed energy) |
| Blood Swamp | 10% | +5% (toxic environment) |
| Haunted Mountains | 8% | +3% (soul energy) |
| Necropolis | 15% | +10% (peak necromancy) |

---

## 7. Cross-Island Systems

### 7.1 Global Inventory

**What is shared across all islands:**

```typescript
interface GlobalInventory {
  currencies: {
    darkCoins: number;      // Shared across all islands
    soulEssence: number;    // Shared across all islands
  };
  seeds: Record<ZombieType, number>;    // Shared seed inventory
  resources: Record<Resource, number>;  // Shared resource inventory
  items: Item[];                        // Shared items (equipment, consumables)
}
```

**Examples:**
- Player has 1,000 Dark Coins → Can spend on any island
- Player has 5 Shambler Seeds → Can plant on any island
- Player collects 10 Bones on Cursed Forest → Available on all islands

### 7.2 Player Progression (Global)

**Shared Player Stats:**

```typescript
interface PlayerStats {
  level: number;              // Global player level
  xp: number;                 // Total XP earned
  totalZombiesRaised: number; // Across all islands
  totalZombiesLost: number;   // Across all islands (permadeath)
  raidsWon: number;           // Across all islands
  raidsLost: number;          // Across all islands
  achievements: string[];     // Global achievements
  questsCompleted: string[];  // Global quest tracking
}
```

**Level Progression:**
- Player gains XP from all sources (harvesting, combat, quests) regardless of island
- Leveling up grants global benefits (unlocks, stat boosts)

### 7.3 Crypt Storage (Global)

**Crypt Mechanics:**
- **Crypt is global** - All zombies in Crypt can be deployed to any island
- **No decay in Crypt** - Zombies in storage do not decay
- **No resource consumption** - Zombies in Crypt don't eat/drink
- **Unlimited capacity** - Crypt can hold all zombies (or very high limit like 1000)

**Example Flow:**
1. Player raises 5 Shamblers on Graveyard Farm
2. Player stores 3 Shamblers in Crypt
3. Player travels to Cursed Forest
4. Player opens Crypt → sees 3 Shamblers available
5. Player deploys 1 Shambler to Cursed Forest farm
6. Shambler now active on Cursed Forest (no longer in Crypt)

### 7.4 What is NOT Shared (Per-Island)

**Island-Specific State:**

```typescript
interface IslandFarmState {
  plots: PlotState[];              // Zombie plots on this island
  activeZombies: Zombie[];         // Zombies currently on this farm
  buildings: Building[];           // Structures placed on this island
  resourceNodes: ResourceNode[];   // Harvestable nodes on this island
}
```

**Examples:**
- Player has 5 zombies on Graveyard → These stay on Graveyard when traveling
- Player builds Crypt on Cursed Forest → Only exists on Cursed Forest
- Player plants 10 plots on Blood Swamp → These plots only exist on Blood Swamp

---

## 8. Integration with Farm/Combat

### 8.1 Integration with Farm Module

**How Islands Affect Farm Mechanics:**

1. **Plot Availability:**
   - Each island has different plot counts (10 to 50)
   - Player must unlock plots on each island separately
   - Plots persist per island

2. **Growth Modifiers:**
   - Island applies growth speed modifier (see Environmental Effects)
   - Calculated in `growthCalculator.ts`:
     ```typescript
     const islandModifier = ISLAND_CONFIG[currentIsland].growthSpeedModifier;
     const finalGrowthTime = baseGrowthTime / islandModifier;
     ```

3. **Decay Modifiers:**
   - Island applies decay rate modifier
   - Calculated in `decaySystem.ts`:
     ```typescript
     const islandModifier = ISLAND_CONFIG[currentIsland].decayRateModifier;
     const finalDecayRate = baseDecayRate * islandModifier;
     ```

4. **Resource Availability:**
   - Only island-specific resources can be gathered on each island
   - Checked in `resourceGathering.ts`:
     ```typescript
     const availableResources = ISLAND_CONFIG[currentIsland].availableResources;
     if (!availableResources.includes(resourceType)) {
       throw new Error("Resource not available on this island");
     }
     ```

### 8.2 Integration with Combat Module

**How Islands Affect Combat:**

1. **Raid Locations:**
   - Each island has 3-5 unique raid locations
   - Raid difficulty scales with island tier
   - Configured in `raidLocations.ts` (future feature)

2. **Enemy Types:**
   - Island determines which enemies appear in raids
   - Example: Blood Swamp has Toxic Beasts, Swamp Monsters

3. **Raid Rewards:**
   - Island tier affects loot quality
   - Higher-tier islands drop better rewards (rare seeds, more coins, Soul Essence)

4. **Raid Prerequisites:**
   - Some raids require island to be unlocked
   - Checked in `raidManager.ts`:
     ```typescript
     const raidLocation = RAID_LOCATIONS[locationId];
     const requiredIsland = raidLocation.requiredIsland;
     if (!gameState.world.islands[requiredIsland].unlocked) {
       throw new Error("Island not unlocked");
     }
     ```

### 8.3 Scene Transitions

**FarmScene ↔ WorldScene:**

1. **From Farm to World Map:**
   - Player clicks "Travel" button in HUD
   - FarmScene pauses
   - WorldScene loads (shows island map)
   - Player sees all islands and can select destination

2. **From World Map to Farm:**
   - Player selects island in TravelModal
   - Pays travel cost (if applicable)
   - WorldScene stops
   - FarmScene loads with target island data
   - Camera fades in on new island's farm

**Scene Data Passing:**

```typescript
// From FarmScene to WorldScene
this.scene.start('WorldScene', {
  fromIsland: IslandType.GRAVEYARD_FARM
});

// From WorldScene to FarmScene
this.scene.start('FarmScene', {
  island: IslandType.CURSED_FOREST,
  firstVisit: false
});
```

### 8.4 Save/Load Per Island

**Saving Island State:**

```typescript
function saveIslandState(island: IslandType, farmState: FarmState): void {
  // Save to gameState.islands[island].farmState
  gameState.islands[island] = {
    ...gameState.islands[island],
    farmState: {
      plots: farmState.plots,
      activeZombies: farmState.activeZombies,
      buildings: farmState.buildings,
      resourceNodes: farmState.resourceNodes,
    },
    lastVisit: Date.now(),
    visitCount: gameState.islands[island].visitCount + 1,
  };
}
```

**Loading Island State:**

```typescript
function loadIslandState(island: IslandType): FarmState {
  const islandData = gameState.islands[island];

  // If first visit, create default farm state
  if (islandData.visitCount === 0) {
    return createDefaultFarmState(island);
  }

  // Load saved farm state
  return islandData.farmState;
}
```

---

## Authority and Consistency

This document (DOMAIN-WORLD.md) is the **authoritative source** for all island/world mechanics. All implementations must match these specifications exactly.

**If implementation differs from this document:**
1. The implementation is incorrect (unless documented deviation)
2. Update code to match this specification
3. If specification is wrong, update this document first, then code

**Cross-Document References:**
- DOMAIN-FARM.md (for farm mechanics on each island)
- DOMAIN-COMBAT.md (for raid locations per island)
- LAYOUT-WORLD.md (for UI/UX of island navigation)
- ARCHITECTURE.md (for island state management)

---

**Document Version:** 1.0
**Last Updated:** 2025-11-16
**Status:** Phase 2 Complete - Island System Specification
**Next Update:** Phase 3 (when raid locations are implemented)

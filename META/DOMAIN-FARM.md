---
title: "Farm Domain Rules"
last updated: 2025-11-12
author: Solo Dev
---

# Farm Domain Rules

This document defines the game mechanics and rules that govern the **Farm** part of Zombie Farm. The farm is the player's base of operations where zombies are grown and managed. All behavior described here is derived from the game design document (Zombie Farm GDD) and represents what the Farm AI agent should enforce in code. 

## Zombie Lifecycle on the Farm
**Planting:** Players plant **zombie seeds** in **plots** (think of plots as haunted soil patches). A zombie seed is an item (like "Shambler Seed") that can be obtained or purchased. Planting a seed in an empty plot begins the growth process. Key rules:
- A plot must be available (empty) to plant a seed. If all plots are occupied, the player must build or free a plot.
- Upon planting, the seed is consumed and the plot enters a "growing" state. An initial sprout or grave marker appears on the plot as visual feedback.
- **Growth Time:** Each zombie type has a base growth duration (e.g., a basic Shambler might take 5 minutes to grow). This can be modified by factors like watering or fertilizer. For example, watering the seed with **Blood Water** (the dark equivalent of water) speeds up growth – the first tutorial seed grows almost instantly after watering for demonstration.
- The game should allow the player to water/fertilize a growing zombie to reduce its remaining time (subject to resource availability and perhaps a limit on how often).
- Growth continues even if the player is offline. When the player returns, any seeds that have completed their timer become ready to harvest.

**Harvesting:** When a zombie finishes growing, the plot changes to indicate a ready state (e.g., an undead hand reaching out of the soil). The player can then **harvest** it:
- Harvesting a zombie means the zombie emerges from the plot and joins the player's active collection on the farm. Visually, the zombie character climbs out of the ground.
- After harvest, the plot becomes empty (or fallow) again, requiring replanting for another zombie.
- A harvested zombie is now a **living undead** on the farm. It will wander around the farm autonomously unless given commands (creating that “living farm” feel).
- Harvesting yields not only the zombie itself but sometimes by-products. According to design, certain zombies or actions might drop resources on harvest (e.g. a chance to get **Rotten Wood** or **Bones** when a zombie crawls out, as flavor). Such drops feed into the resource system (see Resources section).

**Living Zombies on the Farm:** Once active, farm zombies follow AI behavior patterns:
- They roam the farm area freely (though generally staying within the farm boundaries). Some personality variations exist (aggressive ones patrol, lazy ones idle more) – see "Zombie AI Behavior" section for details.
- Zombies will automatically perform minor tasks if available: e.g., they might attack intruding enemies (like wild animals or an invading human raider) if that system is in scope, or help in resource gathering (design suggests possible small resource finds when happy).
- The player can interact with active zombies using the **character-controlled interaction model**:
  - **Proximity-Based Interaction:** Walk your Necromancer near a zombie (within 32 pixels)
  - **Interaction Prompt:** When close enough, an action button appears ("Press E to Feed")
  - **Petting:** Walk near and press E to "pet" or otherwise affectionately interact with a zombie. This increases the zombie's **Happiness** (see Happiness section) but has a cooldown (e.g., each zombie can be pet once per in-game day).
  - **Feeding:** Walk near and press E to feed a zombie with a resource (usually **Rotten Meat** or similar). Feeding immediately satisfies the zombie's hunger for the day, preventing stat decay (covered below) and boosting happiness.
  - **Commands:** Walk near and press E to give simple commands. Commands include "Follow me" (zombie follows the player character), "Go to Crypt" (stow the zombie away), or context-specific tasks like "Guard this area" or "Train at dummy". These interactions don't change core rules but allow the player to organize zombies. For instance, a commanded zombie to guard will stay near a spot (useful if raids happen).

**Death on Farm:** It’s actually difficult for a zombie to die while on the farm under normal conditions (since battles happen off-farm). However:
- If a raid or wild threat occurs on the farm and a zombie’s HP hits zero, that zombie is destroyed (true death). Farm defense mechanics (like base defense structures) are being considered, but currently, we assume minimal lethal threats on the farm.
- A zombie that decays completely (see Decay below) does not die outright but becomes extremely weak (to the point of being useless until restored or fed). We do not let them decay to 0% stats on the farm automatically (there’s a decay floor).
- The player can intentionally “sacrifice” or remove a zombie via certain structures or actions (not in initial scope, but e.g., converting a zombie into resources via a compost might be a future mechanic).

## Decay and Maintenance
Zombies are undead but **not immortal** – they **decay** if neglected. Decay represents the gradual loss of a zombie’s effectiveness (their flesh rots further, they get sluggish). The farm gameplay involves mitigating decay through care:
- **Stat Decay:** Each zombie has an internal integrity or freshness value (which influences their stats like health and damage). Every in-game day a zombie goes without care, a portion of its stats are reduced. For example, a common zombie might lose ~1% of its max health and damage per day of neglect. Stronger or higher-tier zombies decay faster proportionally (because they are more “unstable”).
- **Happiness Decay:** Neglect also lowers the zombie’s Happiness metric daily. Happiness and decay are linked; an unhappy zombie might exhibit slightly worse performance.
- **Feeding:** The primary way to prevent decay is feeding the zombie once per day. If a zombie is fed (with the appropriate item, e.g., a portion of rotten meat or brain), its daily stat decay is **fully prevented for that day**. Essentially, feeding resets the decay counter and can even restore a small amount of any stats lost to decay. This keeps the zombie “fresh”. 
  - Upkeep cost: Each zombie consumes one unit of feed per day for optimal maintenance. The player must manage to have enough feed resources for the horde or let some go hungry (and thus weaken).
- **Rest and Shelter:** Zombies that have shelter decay slower. If a zombie is placed in a **Crypt** (basically removed from active duty and stored, see capacity section), its decay is paused entirely:contentReference[oaicite:58]{index=58}. On the farm, if you have built structures like gazebos or resting areas, zombies using them might have reduced decay rate (e.g., 50% less) since they’re quite literally resting in a controlled environment. This encourages building shelters.
- **Other Decay Reducers:** Special items can reduce decay. The design mentions things like embalming fluid or magical seals that could be equipped to a zombie to slow its decay. In gameplay terms, these would be rare upgrades the farm agent would check: if a zombie has a “Preservation Talisman”, maybe apply only 0.5% decay instead of 1%.
- **Decay Floor:** A zombie’s stats won’t decay below a certain threshold from neglect alone (they won’t decay to absolute 0 strength just by not feeding). For instance, we might say stats bottom out at 50% of their original value if never fed. This ensures zombies aren’t permanently useless if you skip feeding, but they’ll be much weaker until cared for.
- **Recovery:** If a zombie has decayed and then you resume feeding it daily, it will stop further decay. Some slight recovery of stats might occur (design suggests feeding could even restore a small amount of lost stats, perhaps slowly over multiple feedings). However, major decay might only be reversible through special items or leveling up the zombie (if RPG-like progression is included).

**Happiness:** Separate from physical decay, each zombie has a **Happiness** meter (mood):
- Happiness ranges from very unhappy to very happy. In design, this is tied to face icons/colors (e.g., green happy, yellow neutral, red unhappy).
- Factors that increase happiness: 
  - Petting the zombie (+ small boost, with cooldown).
  - Feeding (in addition to preventing decay, a fed zombie gets a happiness boost because it’s not hungry).
  - A clean, safe environment – if the farm is kept clear of gore/trash and has decorations, zombies are happier.
  - Social & Entertainment – zombies are happier if not alone. Keeping at least a few zombies out on the farm means they mingle (in their own undead way) and stay more content.
- Factors that decrease happiness:
  - Not feeding (hunger) makes them grumpy (one day unfed might drop happiness significantly).
  - Being attacked or injured (a zombie that got hurt in a raid might lose happiness).
  - Boredom or loneliness – if only one zombie is active and the rest are in storage, that zombie can become lonely over time.
  - Unpleasant environment – e.g., if the farm is littered with corpses or holy artifacts causing discomfort, zombies get unhappy.
- **Effects of Happiness:** Happiness directly impacts productivity and performance:
  - A happy zombie fights better (we interpret this as a small buff to combat stats or faster attack rate when happiness is high).
  - Happy zombies might occasionally yield bonus resources on the farm – design suggests a happy zombie might find a bone and give it to you, whereas an unhappy one definitely won’t.
  - Unhappy zombies can develop negative behaviors: an extremely unhappy zombie might ignore commands or be slower to respond (there’s mention of potential “cowardly” trait or refusal to fight if morale is low:contentReference[oaicite:74]{index=74}).
- The farm gameplay loop encourages keeping zombies at least neutral to happy. It’s a soft mechanic – unhappy zombies don’t die (unless through combat or extreme neglect), but they become less useful.
- **Recovery of Happiness:** It naturally recovers if conditions improve. If you start feeding and caring for an unhappy zombie, each day its mood will step up. Petting gives an immediate small jump. We cap how quickly it can change – e.g., it might take a few days of good care to go from very unhappy to very happy.

## Capacity and the Crypt
Managing the number of zombies is a key farm rule:
- **Active Zombie Cap:** There is a limit to how many zombies can wander on your farm at once. This starts at a base value (e.g., **10 active zombies** at game start). The cap exists for both game balance and performance reasons.
- **Exceeding Cap - Crypt Storage:** If the player has more zombies than the active cap (through continuous harvesting), any extra zombies are automatically placed into **storage** in the **Crypt**. The Crypt is analogous to a barn or stable in farming games – an off-screen storage for your surplus undead. A message will inform the player: “Too many zombies! Zombie sent to Crypt.” when this happens.
  - Zombies in the Crypt are inactive: they do not roam, do not decay, and do not consume resources:contentReference[oaicite:79]{index=79}. It’s essentially suspended animation (the crypt’s magic preserves them).
  - The player can manage which zombies are in the Crypt via a UI (likely a Crypt menu listing all stored zombies). They can **deploy** a zombie from the Crypt back to the farm (if there is free cap space) or **dismiss** an active zombie to the Crypt to free space.
  - Example use: Before a battle, the player might swap specific zombies out of the Crypt to have them available for combat.
- **Increasing Capacity:** The active zombie cap can be increased by investing in the farm:
  - **Structures:** Building more housing like **Mausoleums** or Crypt expansions increases the cap. Each structure might say “+5 zombie capacity”.
  - **Upgrades/Research:** The player can research necromancy techniques or upgrade their Command Center (a key building) to support a larger horde. E.g., a tech “Advanced Reanimation” might permanently +10 capacity.
  - **Farm Expansion:** Expanding the farm’s land area inherently allows more roaming space, potentially increasing cap slightly by providing more space.
  - By endgame, with all upgrades, the cap might reach around **100 active zombies**, truly a horde, which the game will support via simplified AI and performance optimizations.
- **Crypt Usage Strategy:** The design encourages players to not simply keep all zombies active. Storing some in Crypt (especially high-value ones you can’t feed due to resource limits or you want to protect from raids) is a valid strategy. The game rules reflect that by not penalizing crypt storage (no decay there). It’s essentially pausing those zombies. However, stored zombies provide no benefit until reactivated (they can’t defend or produce anything while stored).

## Resources and Structures on the Farm
The farm is also the place where players gather and utilize resources for progression:
- **Primary Farm Resources:** 
  - **Rotten Wood** – Sourced by chopping down dead trees on the farm or from destroyed wooden structures. It serves as a basic building material (used to construct new plots, build simple buildings like fences). It’s effectively the wood of this world.
  - **Bones** – Obtained by digging graves, defeating skeleton enemies, or finding bone piles. Used as a building material and in fertilizers (ground bones = bone meal). Functions akin to stone/metal in early game.
  - **Blood Water** – Collected from **Blood Wells** (which refill over time) or barrels during blood rain events. Used for watering zombie crops (speeds growth, analogous to water) and as an ingredient in certain potions.
  - **Corpse Dust** – Produced by the **Corpse Composter** structure (which decomposes spare body parts) or found in ancient crypts. Acts as a potent fertilizer to boost zombie growth or quality, and in crafting dark potions.
  - **Soul Fragments** – Gained from defeated human enemies (each human might release a fragment) or high-quality zombie harvests. Used for magical purposes: high-end fertilizer, mutation catalysts, or crafting dark spells. In late game, might also upgrade structures with soul energy.
  - *(Other resources exist like Iron Scraps, Cloth, Brains, etc., as listed in design, but the above are central farm resources.)*
- **Resource Gathering Mechanics:** On the farm, the player performs actions to gather resources:
  - **Chopping Deadwood:** Clicking on a dead tree obstacle will remove it (possibly after a short progress bar) and yield Rotten Wood. Trees might respawn over days or be limited per land expansion.
  - **Digging & Clearing:** Removing debris or grave mounds can yield Bones or other materials. For example, clearing a ruin might give cloth or metal scraps occasionally.
  - **Blood Well Collection:** The farm starts with or can build a Blood Well. It accumulates Blood Water over time (say 1 unit per 5 minutes). The player can collect from it (which resets it to empty). A UI indicator shows when it’s ready.
  - **Composting:** Using a Corpse Composter structure allows conversion of organic waste (spare zombie parts, rotten meat) into Corpse Dust over several hours. The player must load it with input and later retrieve the output.
  - The farm agent will have to implement timers for resource nodes (like wells refilling, composting taking time) and ensure resources can’t be exploited infinitely without time.
- **Building & Construction:**
  - Players can construct buildings on their farm grid. Buildings require resources (and often Dark Coins).
  - Construction is initiated via a build mode (the player selects a structure to build and places it on a valid location). When placed, either it is built instantly if small or has a build timer for larger structures.
  - Example structures and their gameplay effects:
    - **Zombie Plot:** The most basic “structure,” a plot costs some Rotten Wood and Bones to build and allows planting a zombie. Increasing plot count is essential to grow more zombies simultaneously.
    - **Crypt Upgrade/Mausoleum:** Increases zombie storage capacity (as discussed in capacity section). May also cosmetically change the Crypt building on the farm.
    - **Training Dummy:** Allows zombies to train/idle there, possibly converting idle time into a bit of XP or satisfying an entertainment need. (Design mentions training dummies as both decoration and minor combat training).
    - **Defensive Structures:** e.g., wooden spikes, walls, or a Guard Tower. These would play a role if/when raids on your farm occur, damaging or slowing enemies automatically. For now, they mainly serve as preparation (increasing your defense stat in raid calculations).
    - **Decorations:** Non-functional but can boost happiness (design suggests zombies gather around spooky decorations for socializing). E.g., a bonfire or pumpkin scarecrow might mildly improve nearby zombies’ happiness.
  - Building rules: The player must have enough resources and possibly meet prerequisites (e.g., need Command Center built to unlock advanced buildings). Once placed, a building usually occupies a certain number of grid tiles and cannot overlap other objects.
  - Some buildings can be upgraded to higher levels for improved effects (e.g., a Level 2 Bone Mill yields bone meal faster).
- **Farm Expansion:**
  - The player can spend Dark Coins and resources to expand the farm’s boundaries. Each expansion adds new land tiles at the edges, potentially unlocking new biomes (design mentions different regions like swamp or ruins with unique resources).
  - Expanding the farm is a major progression milestone: it increases buildable area, might slightly raise zombie capacity, and reveals resource nodes (e.g., a swamp expansion might have a **Bog of Decay** resource that yields tar).
  - Domain-wise, expansion requires a substantial investment (e.g., 100 Dark Coins, 50 Wood, 50 Stone for the first expansion) and has a build time. Once completed, the new area becomes available for use.

## Time and Progression

### Day/Night Cycle System (IMPLEMENTED - Phase 8)

The farm operates on a **30-minute real-time cycle** divided into 4 phases:

**Time Phases:**
- **Dawn:** 5 minutes (6:00-7:00 game time)
  - Normal growth speed (1.0x)
  - Normal zombie activity (1.0x)
  - Transitional lighting (50% ambient light)
  - Purple/pink sunrise sky colors

- **Day:** 10 minutes (7:00-17:00 game time)
  - Slower growth speed (0.95x / -5%) - bright sunlight
  - Reduced zombie activity (0.9x / -10%) - zombies are lazy in daylight
  - Bright lighting (100% ambient light)
  - Bright blue sky

- **Dusk:** 5 minutes (17:00-20:00 game time)
  - Normal growth speed (1.0x)
  - Normal zombie activity (1.0x)
  - Transitional lighting (50% ambient light)
  - Orange/red sunset sky colors

- **Night:** 10 minutes (20:00-6:00 game time)
  - Faster growth speed (1.1x / +10%) - undead prefer darkness
  - Increased zombie activity (1.2x / +20%) - more active at night
  - Low lighting (20% ambient light)
  - Dark blue/black sky

**Implementation:**
- Location: `/src/features/farm/services/timeSystem.ts`
- State tracked: current phase, progress through phase/cycle, visual state (sky color, light level)
- Real-time to game-time: 1:1 ratio (30 min real = 30 min game for one full cycle)
- Integration: modifiers apply to growth speed and zombie AI behavior
- Offline support: time progresses during offline periods
- Visual state ready for Phaser integration (Phase 11)

### Weather System (IMPLEMENTED - Phase 8)

Five weather types with distinct gameplay effects:

**1. Clear (40% probability) - Default**
- No special effects
- Normal conditions for all systems
- Duration: 20-40 minutes

**2. Blood Rain (20% probability)**
- Auto-waters all plots (same effect as manual watering)
- Speeds growth by +25% (1.25x multiplier)
- Increases zombie happiness by +5 points
- Duration: 10-20 minutes
- Zombies love blood rain!

**3. Bright Sunlight (15% probability)**
- Slows growth by -10% (0.9x multiplier)
- Decreases zombie happiness by -5 points
- Increases decay rate by +0.5% (dehydration effect)
- Duration: 15-30 minutes
- Too bright for undead comfort

**4. Fog (15% probability)**
- Increases mutation chance by +5%
- No effect on growth or happiness
- Duration: 20-40 minutes
- Mysterious atmospheric effect

**5. Bone Storm (10% probability) - Rare**
- **Prevents all farming actions** (cannot plant/water/harvest)
- Decreases zombie happiness by -10 points (frightened)
- Active zombies automatically seek shelter
- Duration: 5-10 minutes (rare and short)
- Dangerous weather event

**Weather Mechanics:**
- Smooth 2-minute transitions between weather types
- Deterministic forecast system (next N weather events)
- Weather effects stack with time-of-day effects (multiplicative)
- State persists through save/load
- Offline progress applies weather effects correctly

**Implementation:**
- Location: `/src/features/farm/services/weatherSystem.ts`
- RNG-based generation using probabilities
- Effects integrate with growth, happiness, decay, and planting systems
- Provides hooks for Phaser visual effects (Phase 11)

### Combined Time + Weather Effects

Time and weather modifiers stack multiplicatively:
- Night + Blood Rain = maximum growth speed (1.1 × 1.25 = 1.375x)
- Day + Bright Sunlight = minimum growth speed (0.95 × 0.9 = 0.855x)
- Dawn/Dusk + Clear = normal growth speed (1.0 × 1.0 = 1.0x)

**Integration Points:**
- Growth system: time/weather modifiers affect growth speed
- Happiness system: weather affects zombie mood
- Decay system: Bright Sunlight increases decay rate
- Planting system: Bone Storm blocks farming actions
- Zombie AI: time affects activity levels, weather affects behavior
- Offline progress: both systems apply during offline periods

### Offline Progress

- **Day/Night Cycle:** Time progresses while offline. When player returns, time state reflects elapsed time (modulo 30-min cycles).
- **Weather:** Weather transitions happen during offline time. Offline progress system applies weather effects to growth/decay.
- **7-Day Cap:** Offline progress capped at 7 days to prevent exploitation (inherited from Phase 7).

No severe penalties imposed, but players can optimize by timing activities:
- Plant during Blood Rain for fastest growth
- Avoid Bone Storms for farming activities
- Night is better for growth speed
- Day is worse for both growth and zombie activity
- **Player Progression:** While primarily covered in player progression docs, as it pertains to farm:
  - **Necromancer Level:** The player gains XP for farm actions (harvesting zombies, building structures, completing farm quests). Leveling up can unlock new buildings or increase cap. For example, reaching Necro Level 5 might unlock the Crypt upgrade structure.
  - **Quests:** The farm will have quests (possibly delivered by NPCs or a quest board) like "Harvest 10 zombies" or "Collect 100 Rotten Wood." Completing these yields rewards (resources, Dark Coins, maybe a unique seed) and guides the early game.
  - **Achievements:** Long-term goals like "Harvest 1000 zombies" give cosmetic rewards or small boosts. This encourages continued farm engagement even in late game.
  - **Tech Tree / Research:** The Command Center building could allow researching improvements (like faster growth rituals, improved fertilizers, etc.), which the Farm agent would implement as passive bonuses once unlocked.

---

## Island-Specific Mechanics

### Multi-Island System Overview

Zombie Farm features a **multi-island progression system** where players unlock and travel between 5 distinct biomes, each with unique farm characteristics. This system adds vertical progression, strategic resource management, and content gating.

**Island List (in unlock order):**

1. **Graveyard Farm** - Starter island (always unlocked)
2. **Cursed Forest** - Level 3+ (dark woods)
3. **Blood Swamp** - Level 6+ (toxic marshland)
4. **Haunted Mountains** - Level 10+ (snowy peaks)
5. **Necropolis** - Level 15+ (endgame undead city)

### Island-Specific Zombie Types

**Restriction:** Only certain zombie types can be planted on each island.

**Rationale:**
- **Progression Gating:** Early-game players can't access powerful zombie types until they unlock later islands
- **Strategic Choices:** Players must travel to specific islands to grow certain zombie types
- **Island Identity:** Each island has a unique "roster" of zombies

**Zombie Type Availability:**

| Zombie Type     | Graveyard Farm | Cursed Forest | Blood Swamp | Haunted Mountains | Necropolis |
| --------------- | -------------- | ------------- | ----------- | ----------------- | ---------- |
| Shambler        | ✓              | ✓             | ✓           | ✓                 | ✓          |
| Runner          | ✓              | ✓             | ✓           | ✓                 | ✓          |
| Brute           | ✗              | ✓             | ✓           | ✓                 | ✓          |
| Spitter         | ✗              | ✓             | ✓           | ✓                 | ✓          |
| Ghoul           | ✗              | ✗             | ✓           | ✓                 | ✓          |
| Bloater         | ✗              | ✗             | ✓           | ✓                 | ✓          |
| Wraith          | ✗              | ✗             | ✗           | ✓                 | ✓          |
| Bone Giant      | ✗              | ✗             | ✗           | ✓                 | ✓          |
| Lich            | ✗              | ✗             | ✗           | ✗                 | ✓          |
| Abomination     | ✗              | ✗             | ✗           | ✗                 | ✓          |
| Reaper          | ✗              | ✗             | ✗           | ✗                 | ✓          |

**Implementation:**

- **Seed Availability:** Only zombie seeds for available types appear in shop/loot when on that island
- **Planting Validation:** Attempting to plant an unavailable seed type shows error: "This zombie cannot grow on [Island Name]"
- **Cross-Island Transfer:** Zombies themselves (after harvest) cannot be transferred between islands (each island has separate active zombie roster)

### Island-Specific Resource Nodes

**Restriction:** Each island has unique resource gathering points.

**Rationale:**
- **Resource Variety:** Different islands yield different materials
- **Strategic Travel:** Players travel to specific islands to gather needed resources
- **Economy Balance:** Prevents resource flooding (can't get all resources on one island)

**Resource Availability:**

| Resource         | Graveyard Farm | Cursed Forest | Blood Swamp    | Haunted Mountains | Necropolis     |
| ---------------- | -------------- | ------------- | -------------- | ----------------- | -------------- |
| Bones            | ✓              | ✓             | ✓              | ✓                 | ✓              |
| Rotten Wood      | ✓              | ✓             | ✓              | ✓                 | ✓              |
| Cursed Timber    | ✗              | ✓             | ✗              | ✗                 | ✗              |
| Witch Moss       | ✗              | ✓             | ✗              | ✗                 | ✗              |
| Blood Berries    | ✗              | ✓             | ✓              | ✗                 | ✗              |
| Blood Water      | ✗              | ✗             | ✓              | ✗                 | ✗              |
| Corpse Mud       | ✗              | ✗             | ✓              | ✗                 | ✗              |
| Swamp Gas        | ✗              | ✗             | ✓              | ✗                 | ✗              |
| Soul Crystals    | ✗              | ✗             | ✗              | ✓                 | ✓              |
| Frozen Bones     | ✗              | ✗             | ✗              | ✓                 | ✗              |
| Mountain Herbs   | ✗              | ✗             | ✗              | ✓                 | ✗              |
| Obsidian Shards  | ✗              | ✗             | ✗              | ✗                 | ✓              |
| Ancient Scrolls  | ✗              | ✗             | ✗              | ✗                 | ✓              |

**Common Resources:** Bones and Rotten Wood are available on all islands (basic materials).

**Unique Resources:** Each island has 2-3 exclusive resources that incentivize travel.

**Implementation:**

- **Resource Nodes:** When FarmScene loads for an island, resource nodes are spawned based on `islandConfig.availableResources`
- **Gathering Actions:** Players can only gather resources present on their current island
- **Inventory Pooling:** Resources are stored in a **global inventory** (shared across all islands), so gathered resources travel with the player

### Plot Count Scaling Per Island

**Rule:** Each island has base plot count and maximum expandable plot count.

**Rationale:**
- **Progression Reward:** Unlocking new islands grants access to more plots (more zombie production)
- **Farm Expansion:** Players can expand plot count on each island separately (using expansion purchases)
- **Strategic Choices:** Players decide which island's farm to expand based on needs

**Plot Count Limits:**

| Island             | Base Plots | Maximum Plots | Expansion Cost Scaling        |
| ------------------ | ---------- | ------------- | ----------------------------- |
| Graveyard Farm     | 10         | 20            | 50 Coins per +5 plots         |
| Cursed Forest      | 15         | 30            | 100 Coins per +5 plots        |
| Blood Swamp        | 20         | 40            | 200 Coins per +5 plots        |
| Haunted Mountains  | 25         | 50            | 400 Coins per +5 plots        |
| Necropolis         | 30         | 100           | 1000 Coins per +10 plots      |

**Base Plots:** Number of plots available when island is first unlocked/visited.

**Maximum Plots:** Hard cap for plot expansion on that island.

**Expansion Cost Scaling:** Cost increases with each expansion purchase (exponential scaling).

**Implementation:**

- **Farm State:** Each island's `farmState` tracks `plotCount` (current) and `maxPlotCount` (limit)
- **Expansion Action:** `expandFarm(island, numPlots)` validates against max limit and deducts cost
- **Cross-Island Independence:** Expanding Graveyard Farm does not affect Cursed Forest plot count (each island is separate)

### Travel System Rules

**Rule:** Players can travel between unlocked islands using the World Map.

**Costs:**

- **Unlock Cost:** One-time payment to unlock a new island (e.g., 500 Dark Coins for Cursed Forest)
- **Travel Cost:** Recurring cost each time you travel to an island (e.g., 100 Dark Coins per trip)
- **Free Returns:** Traveling back to Graveyard Farm is always free (home island)

**Travel Costs by Island:**

| Island             | Unlock Cost                     | Travel Cost (per trip) |
| ------------------ | ------------------------------- | ---------------------- |
| Graveyard Farm     | Free (starter island)           | Free (always)          |
| Cursed Forest      | 500 Dark Coins                  | 100 Dark Coins         |
| Blood Swamp        | 1,000 Dark Coins + 50 Soul Essence | 150 Dark Coins      |
| Haunted Mountains  | 2,500 Dark Coins + 100 Soul Essence | 200 Dark Coins     |
| Necropolis         | 5,000 Dark Coins + 200 Soul Essence | 250 Dark Coins     |

**Unlock Prerequisites:**

Each island (except Graveyard Farm) has prerequisites that must be met before it can be unlocked:

- **Cursed Forest:** 5 Zombies Raised + Level 3 Necromancer
- **Blood Swamp:** 10 Zombies Raised + 5 Raids Completed + Level 6 Necromancer
- **Haunted Mountains:** 20 Zombies Raised + 15 Raids Completed + Level 10 Necromancer + Crypt Built (on any island)
- **Necropolis:** 50 Zombies Raised + 30 Raids Completed + Level 15 Necromancer + Mutation Lab Built

**Travel Flow:**

1. Player walks to Necro Portal (dock) on their current farm
2. Proximity prompt appears: "Press E to Travel"
3. TravelModal opens, showing world map with all islands
4. Player selects destination island:
   - If locked: Shows unlock requirements and cost
   - If unlockable: "Unlock Island" button (deducts unlock cost)
   - If unlocked: "Travel to Island" button (deducts travel cost)
5. After confirmation:
   - Current farm state is saved
   - Player's current island changes
   - Scene transitions to new island's farm
   - Destination farm state is loaded (or initialized if first visit)

**Implementation:**

- **Validation:** Travel action validates unlock status and sufficient resources before allowing travel
- **Autosave:** Game autosaves before scene transition (preserves current farm state)
- **Scene Transition:** WorldScene fades out → FarmScene (new island) fades in

### Active vs Inactive Island Farms

**Rule:** Only the farm on the player's **current island** is active. All other island farms are inactive (paused).

**Active Farm Behavior:**

- **Time Progression:** Day/night cycle advances, weather changes, zombie growth timers tick
- **Decay:** Active zombies decay normally (daily decay percentage applies)
- **Interaction:** Player can plant, harvest, feed zombies, build structures
- **Resource Generation:** Resource nodes respawn after gathering (e.g., every 6 hours)

**Inactive Farm Behavior (Preservation Mode):**

- **Time Frozen:** No time progression (growth timers paused, no day/night changes)
- **No Decay:** Zombies on inactive islands do NOT decay (preserved in stasis)
- **No Interaction:** Player cannot interact with inactive farms (must travel to island first)
- **State Preserved:** Farm state is saved exactly as it was when player left

**Rationale:**

- **Prevents Exploitation:** Players can't run multiple farms simultaneously to maximize zombie production
- **Simplifies Management:** Players don't need to micromanage 5 farms at once
- **Encourages Strategic Travel:** Players travel to specific islands for specific tasks (gather Blood Water, grow Brutes, etc.)
- **Prevents Decay Punishment:** Inactive farms don't decay (fair since player can't interact with them)

**Implementation:**

- **Farm State Storage:** Each island's farm state is stored in `world.islands[islandType].farmState`
- **Active Farm Selector:** `gameState.world.currentIsland` determines which farm state receives time updates
- **Travel Action:** When traveling, current farm state is saved, new farm state is loaded and becomes active
- **Offline Progress:** Only applies to the farm that was active when player went offline (inactive farms remain frozen)

### Island-Specific Environmental Effects

**Rule:** Some islands have passive bonuses or effects that modify farm mechanics.

**Environmental Bonuses by Island:**

| Island             | Environmental Effect                                             |
| ------------------ | ---------------------------------------------------------------- |
| **Graveyard Farm** | No special effects (balanced baseline)                           |
| **Cursed Forest**  | +10% zombie growth speed at night                                |
| **Blood Swamp**    | Plots auto-water once per day + +15% mutation chance            |
| **Haunted Mountains** | +20% XP from harvests + rare artifact finds from resource nodes |
| **Necropolis**     | +25% Soul Essence from all sources + Crypt storage doubled      |

**Implementation:**

- **Growth Speed Modifier:** Applied in zombie growth calculation based on `islandConfig.specialFeatures`
- **Auto-Water:** Blood Swamp has a daily event that waters all plots automatically (saves player action)
- **Mutation Chance:** Blood Swamp zombies roll mutation chance at 15% (instead of base 5%)
- **XP Bonus:** Haunted Mountains multiplies XP rewards by 1.2x when harvesting zombies
- **Soul Essence Bonus:** Necropolis multiplies Soul Essence drops by 1.25x

**Balance Consideration:** These bonuses incentivize players to use specific islands for specific tasks:

- **Graveyard Farm:** General-purpose, balanced
- **Cursed Forest:** Best for fast zombie production (night farming)
- **Blood Swamp:** Best for mutations (experimental zombie breeding)
- **Haunted Mountains:** Best for leveling up Necromancer (XP farming)
- **Necropolis:** Best for endgame resource grinding (Soul Essence)

### Farm Module Responsibilities for Island System

**Farm Agent must implement:**

1. **Island Context Awareness:**
   - Read `gameState.world.currentIsland` to determine which island player is on
   - Load `islandConfig` for current island to apply island-specific rules

2. **Zombie Type Validation:**
   - Check `islandConfig.availableZombieTypes` before allowing seed planting
   - Show error if player tries to plant unavailable zombie type

3. **Resource Node Spawning:**
   - Generate resource nodes based on `islandConfig.availableResources`
   - Different islands have different resource node placements

4. **Plot Count Management:**
   - Respect `plotCount.max` limit for current island when expanding farm
   - Track plot expansions separately per island

5. **Environmental Effect Application:**
   - Apply island-specific bonuses (growth speed, mutation chance, XP, etc.)
   - Check time/weather interaction with island effects (e.g., Cursed Forest night bonus)

6. **Farm State Isolation:**
   - Each island's `farmState` is independent (separate zombie rosters, separate plot states, separate buildings)
   - No cross-island data sharing (except global inventory for resources)

7. **Active/Inactive Farm Handling:**
   - Only update active farm's state (time, decay, growth)
   - Freeze inactive farms (no state changes when player is on different island)

**Integration with World Module:**

- **Travel Events:** Listen for `TRAVEL_COMPLETED` event to switch active farm
- **Save/Load Hooks:** Save current farm state before travel, load new farm state after travel
- **Island Config Access:** Read from `src/lib/config/islands.ts` for island-specific parameters

---

## Character Interaction Model

### Proximity-Based Interaction System

**Authority:** Implemented in Phase 5 - Character Movement Refactor V2

**Core Concept:** All farm interactions use a **character-controlled, proximity-based** model (adapted from Sunflower Land). The player controls the Necromancer character with WASD/arrow keys and interacts with nearby objects by pressing E or Space.

**Interaction Workflow:**

1. **Movement:** Player moves Necromancer character around farm using WASD/arrow keys
2. **Proximity Detection:** System detects interactable objects within **32-pixel radius**
3. **Interaction Prompt:** When near an object, UI shows prompt ("Press E to Plant", "Press E to Harvest", etc.)
4. **Action Execution:** Player presses E or Space → action executes

**Interactable Object Types:**

- **Plots:** Plant, Water, Harvest
- **Zombies:** Feed, Pet, Give Command
- **Buildings:** Enter, Upgrade, Collect Resources
- **Resource Nodes:** Gather (Chop wood, Dig bones, Collect Blood Water)
- **NPCs:** Talk, Trade
- **Necro Portal:** Travel to World Map

**Interaction Radius:**

- **Standard:** 32 pixels (1 tile)
- **Large Buildings:** May use larger radius (48-64 pixels)
- **Mobile Touch:** Virtual joystick + larger tap zones

**Interaction Priority:**

- If multiple objects within radius, **nearest object** takes priority
- Ties broken by object type priority: Zombies > Plots > Buildings > Resources

**Visual Feedback:**

- **Highlighted Object:** Nearest interactable glows or has outline
- **Prompt Display:** "Press E to [Action]" appears above object or in HUD
- **Out of Range:** Prompt disappears when player moves away

**Implementation:**

- **InputManager:** Handles WASD/arrows + E/Space inputs
- **ProximityDetector:** Finds nearest interactable within radius
- **BaseScene:** Coordinates movement, proximity checks, action handling

---

## Zombie AI Behavior

**Authority:** `/src/features/farm/services/zombieAI.ts` (Implemented Phase 7)

### AI State Machine

Each zombie has an **AI state** that determines behavior:

**AI States:**

- **IDLE:** Standing still, occasionally playing idle animations (yawn, scratch, look around)
- **WANDERING:** Roaming farm randomly (default state for most zombies)
- **FOLLOWING:** Following player character ("Follow me" command)
- **GUARDING:** Standing watch at designated position ("Guard this area" command)
- **WORKING:** Performing task (gathering resources, training at dummy)
- **FLEEING:** Running away (during Bone Storm weather or low happiness)

**State Transitions:**

```
IDLE → WANDERING (after idle timeout: 3-8 seconds)
WANDERING → IDLE (random chance: 20% every 5 seconds)
ANY STATE → FOLLOWING (player gives "Follow me" command)
ANY STATE → GUARDING (player gives "Guard" command)
FOLLOWING → IDLE (player cancels command or moves too far)
GUARDING → IDLE (player cancels command)
ANY STATE → FLEEING (Bone Storm weather event triggers)
FLEEING → IDLE (Bone Storm ends)
```

### Roaming Behavior (WANDERING state)

**Movement Pattern:**

- Pick random destination within farm bounds
- Walk toward destination at zombie's movement speed
- Upon reaching destination, switch to IDLE for 3-8 seconds
- Then pick new random destination

**Speed Variations by Zombie Type:**

- **Shambler:** 30 pixels/second (slow shuffle)
- **Runner:** 80 pixels/second (fast sprint)
- **Brute:** 20 pixels/second (lumbering walk)
- **Ghoul:** 50 pixels/second (medium pace)
- **Default:** 40 pixels/second

**Boundary Constraints:**

- Zombies stay within farm boundaries (defined by tilemap)
- If zombie reaches edge, pick new destination toward farm center
- Zombies avoid water/obstacles (basic pathfinding)

### Idle Behaviors

**Idle Animations (play randomly while in IDLE state):**

- **Yawn:** Zombie opens mouth wide (2 seconds)
- **Scratch:** Zombie scratches head or belly (1.5 seconds)
- **Look Around:** Zombie turns head left/right (2 seconds)
- **Groan:** Zombie emits sound effect + speech bubble (1 second)

**Frequency:** Every 5-10 seconds while IDLE

**Purpose:** Make zombies feel alive and characterful

### Social Clustering Behavior

**Clustering Rule:** Zombies prefer to stay near other zombies (optional, not always active)

**Implementation:**

- If zombie is alone (no other zombies within 100 pixels), bias movement toward nearest zombie
- If zombie is in cluster (2+ zombies within 50 pixels), bias movement to stay in cluster
- 30% weight on clustering, 70% weight on random roaming

**Result:** Zombies naturally form small groups around farm, creating "horde clusters"

### Personality Variations

**Personality Types (assigned at harvest based on zombie type):**

- **Aggressive:** Prefers patrol routes, moves in straight lines, more alert
- **Lazy:** Idles more often (50% longer idle times), slower movement
- **Curious:** Wanders more, explores edges of farm, investigates new buildings
- **Social:** Strong clustering behavior, follows other zombies
- **Solitary:** Avoids clusters, wanders to empty areas

**Assignment:**

- **Brutes:** Aggressive
- **Shamblers:** Lazy or Social
- **Runners:** Curious
- **Ghouls:** Solitary
- **Others:** Random

**Effect:** Subtle visual differences in behavior (not major gameplay impact)

### Command System

**Player Commands:**

1. **Follow Me:** Zombie enters FOLLOWING state
   - Follows player within 50-pixel distance
   - Stops if player stops
   - Returns to IDLE if player goes too far (200+ pixels) or cancels command

2. **Guard [Location]:** Zombie enters GUARDING state
   - Moves to designated location
   - Faces outward (alternates left/right every 5 seconds)
   - Attacks any enemies that come within 100 pixels
   - Returns to IDLE if command canceled

3. **Go to Crypt:** Zombie is removed from active farm (moved to storage)

4. **Work at [Building]:** Zombie enters WORKING state (future feature)
   - Moves to building (training dummy, resource node, etc.)
   - Plays working animation
   - Gains XP or produces resources over time

**Command UI:**

- Walk near zombie → Press E → Command wheel appears (Follow, Guard, Crypt, Cancel)
- Select command → Zombie acknowledges (animation + sound)
- Icon appears above zombie head showing current command

### AI Performance Optimization

**Batched Updates:**

- All zombie AI processed in single loop per frame (not individual callbacks)
- AI updates capped at 10 FPS (AI thinks every 100ms, not every frame)
- Pathfinding only recalculates every 500ms

**State Caching:**

- Nearest zombie/building positions cached per zombie
- Recalculate only when zombie changes state or every 1 second

**Culling:**

- Zombies outside camera view have reduced AI update rate (5 FPS instead of 10 FPS)

---

## Building Placement Mechanics

**Authority:** Phase 5 (partially implemented), to be completed Phase 11

### Placement Flow

1. **Open Build Menu:** Player presses B or clicks Build button
2. **Select Building:** Choose from available building types (plots, mausoleums, training dummies, etc.)
3. **Placement Mode:** Building "ghost" (semi-transparent sprite) follows cursor/player
4. **Grid Snapping:** Ghost snaps to 32x32 tile grid
5. **Validation:** System checks placement validity
6. **Confirmation:** Player clicks or presses E to place, Esc to cancel

### Grid Snapping

**Grid Size:** 32x32 pixels (1 tile)

**Snapping Logic:**

```
snappedX = Math.floor(cursorX / 32) * 32;
snappedY = Math.floor(cursorY / 32) * 32;
```

**Multi-Tile Buildings:**

- **Size 1x1:** Zombie plot, training dummy (single tile)
- **Size 2x2:** Crypt entrance, blood well (4 tiles)
- **Size 3x3:** Mausoleum, corpse composter (9 tiles)

**Origin Point:** Top-left corner of building snaps to grid

### Placement Validation Rules

**Checks Performed:**

1. **Bounds Check:** Is building fully within farm boundaries?
2. **Collision Check:** Does building overlap with existing buildings, plots, or zombies?
3. **Resource Check:** Does player have required resources (Dark Coins, Wood, Bones)?
4. **Prerequisite Check:** Are required buildings/research unlocked?
5. **Terrain Check:** Is terrain suitable? (Can't place on water, rocks)

**Visual Feedback:**

- **Valid Placement:** Ghost building tinted **green** (semi-transparent)
- **Invalid Placement:** Ghost building tinted **red** (semi-transparent)
- **Error Message:** "Cannot place here: [reason]" (overlapping, insufficient resources, etc.)

### Collision Detection

**Overlap Check:**

```typescript
function overlaps(buildingA: Building, buildingB: Building): boolean {
  return !(
    buildingA.x + buildingA.width <= buildingB.x ||
    buildingA.x >= buildingB.x + buildingB.width ||
    buildingA.y + buildingA.height <= buildingB.y ||
    buildingA.y >= buildingB.y + buildingB.height
  );
}
```

**Exclusion Zones:**

- **Plots:** 32-pixel exclusion zone (can't place buildings too close)
- **Necro Portal:** 64-pixel exclusion zone (keep dock area clear)
- **Farm Edges:** 16-pixel buffer from boundaries

### Resource Requirements

**Example Building Costs:**

| Building            | Dark Coins | Rotten Wood | Bones | Prerequisites          |
| ------------------- | ---------- | ----------- | ----- | ---------------------- |
| Zombie Plot         | 50         | 10          | 5     | None                   |
| Crypt Expansion     | 500        | 50          | 50    | 10 Zombies Raised      |
| Mausoleum           | 1,000      | 100         | 100   | Level 5 Necromancer    |
| Training Dummy      | 200        | 20          | 10    | None                   |
| Corpse Composter    | 300        | 30          | 30    | Command Center Built   |
| Blood Well          | 150        | 15          | 15    | None                   |

### Drag-and-Drop (Desktop)

**Mouse Controls:**

- **Left Click:** Select building type from menu
- **Move Mouse:** Ghost building follows cursor
- **Left Click:** Confirm placement
- **Right Click / Esc:** Cancel placement

### Touch Controls (Mobile)

**Touch Gestures:**

- **Tap Building Icon:** Select building type
- **Drag Finger:** Ghost building follows finger
- **Tap:** Confirm placement
- **Swipe Up:** Cancel placement

### Placement Confirmation

**On Successful Placement:**

1. Resources deducted from inventory
2. Building sprite spawned at position
3. Building registered as interactable
4. Construction animation plays (building "rises from ground")
5. Confirmation sound + particle effect
6. Building menu closes

**On Failed Placement:**

1. Error message displayed
2. Ghost building remains in placement mode
3. Player can adjust position or cancel

---

## Resource Gathering System

**Authority:** Partially implemented Phase 6, fully detailed here

### Resource Node Types

**Resource Nodes:** Interactable objects on farm that yield resources when gathered.

**Node Types:**

1. **Dead Trees:** Yield Rotten Wood (chopping)
2. **Bone Piles:** Yield Bones (digging)
3. **Blood Wells:** Yield Blood Water (collecting)
4. **Corpse Mounds:** Yield Corpse Dust (excavating)
5. **Soul Fragments:** Yield Soul Essence (rare, random spawns)

### Gathering Flow

1. **Locate Node:** Player walks to resource node
2. **Proximity Prompt:** "Press E to Chop Wood" appears when within 32 pixels
3. **Action Initiation:** Player presses E
4. **Animation:** Necromancer plays gathering animation (swing axe, dig, collect)
5. **Progress Bar:** 2-5 second progress bar (depending on resource)
6. **Yield Collection:** Resources added to inventory
7. **Node Depletion:** Node either disappears or enters cooldown

### Gathering Animations

**Animation Types:**

- **Chopping:** Necromancer swings axe (2 seconds)
- **Digging:** Necromancer uses shovel (3 seconds)
- **Collecting:** Necromancer reaches out and absorbs resource (1 second)
- **Excavating:** Necromancer clears debris (4 seconds)

**Interruptible:** Player can cancel by moving away (loses progress)

### Resource Yields

**Yield Amounts (per gathering action):**

| Resource       | Min Yield | Max Yield | Average |
| -------------- | --------- | --------- | ------- |
| Rotten Wood    | 5         | 15        | 10      |
| Bones          | 3         | 10        | 6       |
| Blood Water    | 1         | 3         | 2       |
| Corpse Dust    | 1         | 5         | 3       |
| Soul Fragments | 1         | 1         | 1       |

**Yield Variation:** Random within range (uniform distribution)

### Node Depletion and Regeneration

**Depletion:**

- **Dead Trees:** Disappear after chopping, respawn after **6 hours** (real-time)
- **Bone Piles:** Disappear after 3 gatherings, respawn after **12 hours**
- **Blood Wells:** Refill continuously (1 Blood Water per **30 minutes**)
- **Corpse Mounds:** Disappear after digging, respawn after **24 hours**
- **Soul Fragments:** Disappear after collection, spawn randomly (low chance)

**Regeneration Mechanics:**

- Nodes regenerate even when player offline (offline progress applies)
- Maximum 5 of each node type can exist on farm at once
- New nodes spawn at random valid locations when count < 5

### Gathering Bonuses

**Happiness Bonus:** Happy zombies occasionally "find" bonus resources while roaming

- 5% chance per day per zombie with Happiness > 75%
- Yields 1-3 random resources (Bones, Wood, or Corpse Dust)
- Notification: "[Zombie Name] found 2 Bones!"

**Weather Bonus:**

- **Blood Rain:** +50% resource yields from all gathering
- **Clear:** Normal yields
- **Fog:** +10% rare resource chance (Soul Fragments)

**Island Bonus:**

- **Cursed Forest:** +20% Rotten Wood yields
- **Blood Swamp:** +30% Blood Water yields
- **Haunted Mountains:** +50% Bone yields

---

Each of these rules will be enforced by the Farm systems in code. The Farm AI agent uses this document as the authoritative reference when implementing features or validating game state. Consistency with these rules ensures that the farm gameplay in Zombie Farm matches the design vision: a blend of a farming sim (with undead twists) and a strategic management game where preparing and maintaining your horde is key to overall success.

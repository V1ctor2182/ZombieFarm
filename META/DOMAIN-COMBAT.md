---
title: "Combat Domain Rules"
last updated: 2025-11-12
author: Solo Dev
---

# Combat Domain Rules

This document outlines the rules and mechanics governing the **Combat** portion of Zombie Farm – specifically the castle siege raids the player sends their zombies on. The combat system is an auto-battler style engagement with minimal direct player control. These domain rules ensure the Combat AI agent implements battles consistent with the game design document.

## Battle Preparation and Deployment

**Initiating a Raid (Character-Controlled):**

Per Phase 5 Character Movement Refactor, combat entry now uses character-controlled interaction:

1. **Walk to Raid Location:** Player walks Necromancer to raid icon on World Map or farm
2. **Proximity Prompt:** "Press E to Attack" appears when within 32 pixels
3. **Target Selection UI:** Opens modal showing available raid targets
4. **Difficulty Display:** Each location shows recommended difficulty, prerequisites
5. **Confirmation:** Player selects target → raid begins

**Old Flow (Deprecated):** Click-based modal spawn → select target → load combat scene

**New Flow:** Walk to location → Press E → Select target → Walk to battlefield entrance → Load combat scene

Starting a raid consumes **Stamina** (if implemented) or simply begins when the player confirms.

**Squad Selection:** Before combat, the player chooses which zombies to send into battle (their **squad**). There is a limit to squad size based on progression:
- Early game battles might allow only **3 zombies** to be deployed, increasing as the Command Center is upgraded. Late-game raids could allow 10 or more zombies at once.
- The UI shows available zombies (active on farm, not in Crypt) and the player fills the deployment slots. They should consider zombie types and synergy (e.g., include some tanks like Brutes to protect fragile high-damage units).
- Deployment Order: The order in which zombies are placed in the slots often matters, as it determines their starting formation on the battlefield. By default, slot 1 (leftmost) might start at the front. The player can thereby put a Brute in slot 1 to lead the charge, with ranged or weaker units in later slots so they spawn slightly behind.
- Once confirmed, those zombies are committed. They effectively leave the farm for the duration of the battle (so they won’t defend the farm or be available for other tasks until the battle ends).

**Enemy Composition:** Each human location has a predefined set of enemy units and possibly defenses:
- **Enemy Types:** These include peasant militia, armed soldiers, archers, knights (heavily armored), mages/priests (with holy attacks), and sometimes special bosses. For example, a Village might have mostly peasants with a couple archers, while a Castle has many knights, archers on battlements, and a Paladin boss.
- **Enemy Stats:** Human enemies have stats like HP, Attack, Defense, etc. They are generally weaker individually than zombies but appear in greater numbers. Enemies with **Holy** abilities (priests, paladins) are particularly dangerous to zombies (see Damage Types below).
- **Fortifications:** Some battles include static defenses: walls, gates, towers or traps:
  - **Gates/Walls:** Obstacles that zombies must destroy to progress. They have high HP and armor, stalling the horde. Brute-type zombies do extra damage to structures, making them valuable to break through.
  - **Traps:** Pre-placed hazards such as spike pits or fire traps that trigger when a zombie reaches them. A trap might instantly kill one zombie or deal significant damage (bypassing armor). Zombies cannot directly attack traps; they trigger and then are expended.
  - **Towers:** Enemy archers or siege equipment may be on towers, dealing damage at range until zombies move into range or destroy the tower (if destructible).

**Beginning of Battle:** Once the battle starts:
- Zombies spawn on the left side of the 2D battlefield, typically in the order selected (frontliner first) and line up.
- Enemies spawn or are present on the right side. Some enemies might start farther back (e.g., archers behind footmen).
- If there are multiple waves, initially only the first wave is present. Subsequent waves spawn after a timer or when the previous wave is largely defeated (the domain rules for this could be location-specific; e.g., “after 30 seconds, reinforcements arrive” or “when only 2 enemies of wave 1 remain, spawn wave 2”).

## Real-Time Combat Mechanics
Once battle begins, it plays out in real time without active input (aside from possibly a rare ultimate ability trigger). The core mechanics:

**Movement and Formation:**
- Zombies continuously **advance to the right** (toward the enemy’s side). Enemies move to the left when they decide to engage (melee units will march out to meet the horde, ranged units may hang back at their position).
- Movement speed differs: e.g., Runners move fast, Brutes slowly. This can cause formation changes (fast zombies may surge ahead if not managed).
- By default, zombies will stay in a loose formation based on their deploy order, but terrain or obstacles can funnel them (e.g., a narrow bridge might force them single-file, affecting who fights first).
- If a zombie reaches the far right (where presumably a key structure or boss is) and no enemies remain, the battle ends in victory (breached the defense fully).

**Engagement & Targeting:**
- Each unit (zombie or human) has an **attack range**. Melee units have range ~1 (adjacent), meaning they engage only when face-to-face. Ranged units have a larger range and will stop advancing once a target is within that range.
- When an enemy comes within range, a zombie will stop advancing and **attack** that target. Likewise, enemies target the closest or highest threat zombie within range.
- **Target Priority (Zombies):** By default, zombies attack the nearest enemy in front of them. However, AI profiles make certain types behave differently:
  - **Brutes/Aggressive**: target the first enemy in front (or structures if present).
  - **Runners/Flankers**: attempt to bypass front-line enemies and go for vulnerable backline units (archers, mages). Implementation: they might run past a fighting enemy if there's an opening and head straight for an archer behind.
  - **Spitters/Ranged**: stop at max range and pick targets (possibly weakest or lowest HP first).
  - **Necromancer/Support Zombies**: target according to their support role (e.g., a Lich might focus on buffing allies or debuffing a strong enemy rather than raw damage).
- **Target Priority (Enemies):** Humans often prioritize closest undead, but some have special behavior:
  - Archers target the least armored or most vulnerable-looking zombie (e.g., go after Runners or ranged zombies first).
  - Priests might focus healing on allies or target the most “evil” looking zombie (maybe the one with highest attack, to eliminate big threats).
  - If the player’s Necromancer were present (usually not in these raids), enemies would prioritize them (like a hero unit).
- Once engaged in melee, units generally stick to that fight until one side is defeated or another higher threat interrupts (e.g., a zombie might break off if a holy unit is blasting it from afar causing major damage).

**Attack and Damage:**
- Combat is resolved in discrete time steps or intervals. Each unit has an **attack cooldown** (rate of attack). For example, a Shambler attacks once every 1.5 seconds, a Runner every 1.0 sec, a Brute every 2 sec with higher damage, etc.
- On an attack, the sequence is:
  1. Attack roll (in our simplified design, we assume attacks always hit; no RNG unless we add crits or dodge).
  2. **Damage Calculation:** Determine damage based on attacker’s Attack stat and damage type versus defender’s Defense or resistance:
     - Basic formula: `Damage = Attack - Defense` (not below a minimum of e.g. 1). If an attacker’s Attack is 50 and defender’s Defense (armor) is 20, then 30 damage dealt.
     - If the target has resistance to the damage type, modify accordingly (see Damage Types below).
     - Some attacks have randomness or extra effects (a chance to crit for double damage, etc., if designed).
  3. Subtract damage from defender’s HP.
  4. If HP drops to 0 or below, the defender dies. Remove that unit from battle. Units attacking it will acquire new targets.
- **Damage Types & Effects:** Different attack types interact uniquely:
  - **Physical Damage:** Standard damage from bites, claws, swords, etc.. Effective against unarmored foes, but reduced by armor. Physical hits can sometimes **knock back** small enemies slightly due to force.
  - **Toxic Damage:** Caused by acid spit or poison. Bypasses some armor (corrodes it) and often inflicts a **Poisoned** status. Poisoned units take continuous damage over time (DOT) for a duration, which is usually long but low DPS. Living enemies (humans) are very susceptible, while undead (if they exist as enemies) might be immune or take reduced toxic damage.
  - **Fire Damage:** From explosions or flame attacks. Often does **Area of Effect (AoE)** splash damage and sets targets **Burning**. Burning units take ongoing damage and fire can spread to adjacent units (e.g., one zombie on fire could ignite another if very close). Armor provides some protection but fire still hurts armored knights, and can destroy wooden structures quickly.
  - **Dark Damage (Psychic):** Used by occult units (like a Lich or certain curses). Ignores physical armor entirely (hits mind or soul). Extremely effective against humans with weak will (peasants), less so against trained knights or priests (who may have spiritual protection). Dark damage might cause **Fear** in human units – a status where a human might flee temporarily instead of fighting.
  - **Explosive Damage:** A subtype of physical/fire (like grenades or zombies that explode). This deals heavy AoE damage and can demolish obstacles. Explosions hurt all units in radius, including your zombies if they’re caught. Usually non-discriminatory.
  - **Holy Damage:** Used by enemies only (priests, paladins). Extremely potent against undead – often dealing double or more damage to zombies. Holy attacks can also **Stun** undead or apply **Weakening** debuffs (reducing their attack for a short time):contentReference[oaicite:123]{index=123}. Zombies generally have no direct resistance to holy damage, so avoiding or quickly eliminating holy attackers is key.
- **Status Effects:** As alluded:
  - **Poisoned:** Target takes continuous damage over time (e.g., -2% HP per second for 10 seconds). Stacks from multiple applications might either refresh duration or increase rate slightly, depending on design. Poison is shown via a green bubbling icon.
  - **Burning:** Target takes DOT (higher burst than poison, e.g., -5% HP per second for 5 seconds) and can spread if near others. A burning unit might also have reduced defense (busy patting flames). Indicated by a fire icon; can be quenched early by certain actions or just ends after duration.
  - **Stunned:** Target is unable to move or attack for a short duration (say 2 seconds):contentReference[oaicite:126]{index=126}. Indicated by stars or a shock icon. Caused by heavy blunt attacks, some traps, or holy flashes. Stun can be resisted by high-tier zombies occasionally.
  - **Fear:** A status mostly affecting human enemies (some may flee if things look bad). If we implement fear, a feared unit runs away from the fight for a brief period (or cowers), effectively removing them temporarily.
  - **Bleeding:** Not explicitly detailed in design but often paired with physical damage. A bleed could be a minor DOT like poison but shorter.
  - The Combat agent should handle applying these effects and their durations. Multiple statuses can stack (a zombie could be both poisoned and stunned at once, etc.).

**Unit Special Abilities:**
- Some units have one-off abilities:
  - E.g., a **Zombie Brute** might have a smash attack cooldown that deals AoE damage in melee.
  - A **Paladin** enemy might have a once-per-battle heal or shield for allies when his health drops low.
  - A **Necromancer Zombie** (if any) could potentially resurrect one fallen ally mid-battle (rare).
- Domain rules for these: they typically trigger automatically under conditions (no player input in auto-battle). The Combat agent will include logic for when to fire these. For instance, every 10 seconds a Mage enemy casts a fireball (ranged AoE).

**Victory Condition:**
- The battle is won when all enemies are defeated and any key structures (like a castle gate or boss) are destroyed. Practically, this means no active enemy units remain. If enemy reinforcements were scheduled but you already met victory conditions, those reinforcements might retreat or not appear.
- Some locations might have an alternate win condition, such as reaching a certain point on the map. But generally in sieges, it's eliminate all opposition.
- After victory, any surviving zombies will **loot** the area (see Rewards section). Surviving zombies carry over their remaining HP back to the farm (they do not automatically heal between battles except via farm mechanics or time).
- If a particular objective was present (like "destroy the catapult"), victory also requires that objective is done. But again, usually killing all enemies achieves that because zombies would naturally break obstacles to get to the last enemies.

**Defeat Condition:**
- The battle is lost if all deployed zombies are destroyed or if a condition like a time limit runs out (if the design had timed missions, though generally not mentioned).
- When defeat happens, any zombies that were destroyed are **permanently lost** (permadeath – they will not return to the farm). This consequence is what makes sending your horde to battle risky.
- If any zombies somehow remained alive but you choose to retreat manually, those survivors return (retreat is a voluntary loss to save troops).
- On defeat, no loot is gained. The location remains unconquered and the player may try again after rebuilding forces. There’s no additional penalty beyond lost units, though the game might narratively require the player to attempt easier targets if they fail repeatedly.

**Retreat:** 
- The player may have the option to retreat mid-battle (if things are going poorly). Domain rule: retreat can be initiated if at least one zombie is still alive. When triggered, the battle ends 10 seconds later (to prevent instant escape from a bad hit) – during which enemies might get a few last hits in.
- All zombies still alive at retreat end will escape and return to the farm (likely with injuries). Any zombies that died before or during the retreat countdown are lost.
- Retreat counts as a defeat (no rewards). To discourage abuse, we might impose a small Dark Coin cost or a cooldown on reattempting that location.
- This mechanic allows players to save part of their horde if a battle clearly cannot be won.

## Permanent Loss and Post-Battle
**Permadeath of Zombies:** As stated, any zombie whose HP reaches 0 in combat is gone for good. The Combat agent must mark those units as deceased so the Farm state can remove them. The player might get some consolation lore (e.g., “Zombie X fell in battle and its remains are lost”).

**Experience Gain:** Surviving zombies can gain **XP** from combat. Domain rules:
- Each zombie gains a base amount of XP for participating, plus bonus XP proportional to damage dealt or number of enemies killed (if we track that).
- For example, 50 XP for participating, +10 XP per kill, +1 XP per 100 damage dealt.
- Level-ups from XP should be processed after battle. A zombie that levels up gets stat increases (which will be reflected next time).
- This encourages taking lower-level zombies to battles to train them (at some risk).

**Rewards for Victory:** Winning a battle yields loot as designed:
- **Dark Coins:** The primary reward. Each location has a coin reward range. A small village might yield, say, 50–100 Dark Coins, a castle 500+. The reward can be fixed or partly random within a range, and possibly boosted by how efficiently you won (e.g., bonus for no casualties).
- **Resources:** Many battles provide resources relevant to that region:
  - E.g., victory at a Lumber Mill might yield a large batch of Rotten Wood.
  - A Mine might yield Iron Scraps or Coal.
  - A Cathedral (holy site) might drop **Holy Water** and scriptures (which interestingly you use to empower zombies in dark rituals).
- **New Zombie Seeds or Blueprints:** Often, conquering a location unlocks new content:
  - The first time you defeat a **Cathedral**, you might obtain a **Priest Zombie Seed** (allowing you to grow a zombie with holy powers).
  - Defeating a **Military Camp** could grant a blueprint for a new structure (like a training ground to improve zombie attack).
  - These special drops are typically guaranteed on first win, and perhaps not given on repeats.
- **Soul Essence:** Rarely, difficult battles or boss fights grant **Soul Essence**. This is a premium currency used for powerful upgrades. It’s not given every time; maybe each major boss or capital conquered yields 1-2 Soul Essence.
- The Combat agent will output a summary of loot (coins amount, resource items, any special items or unlock flags). The Farm logic will then add those to the player’s inventory/unlock list. (E.g., mark Priest Zombie as now available to plant).

**Post-Battle State:**
- Any zombies that survived return to the farm. Their HP remains whatever it was at battle end. Typically, they will heal back on the farm over time or can be healed via resources (e.g., a **Stitching Station** building could be used to heal injured zombies using resources).
- Zombies that died are removed. The player might get a log entry of fallen zombies. (Optionally, we could spawn a grave decoration on the farm as a memorial, but that’s cosmetic.)
- If the battle was part of a campaign (e.g., beating a certain castle unlocks a new region), the game should unlock that content now. The domain flag for the location is set to “conquered” – possibly enabling passive income or new shop items.
- There may be a **cooldown** for replaying or raiding the same location again if repeatable (to prevent farming it continuously). Domain rule: minor locations can be raided repeatedly but with diminishing returns or a cooldown of e.g. 1 day. Major story locations may only be conquered once (then marked cleared).
- **Farm Morale:** A victory could slightly raise happiness of all zombies on the farm (news of triumph boosts morale), whereas a defeat might drop happiness a bit (especially for zombies who saw allies perish). This is a subtle effect to give consequence beyond the lost units.

In essence, the combat domain rules ensure that battles in Zombie Farm are strategic, automated encounters where the player's preparation in the farm phase pays off. The Combat AI controls the flow per these rules: zombies and enemies engage in real-time according to their AI profiles, damage and special effects are applied fairly, and the outcome (with permanent losses and valuable rewards) feeds back into the overall game loop.

---

## Combat Visual Effects

**Authority:** Phase 5 (damage numbers), Phase 11+ (particles, camera effects)

### Attack Animations

**Unit Attack Patterns:**

**Melee Attacks (Zombies):**

- **Shambler:** Slow lunge forward + bite animation (1.5 seconds)
- **Brute:** Heavy swing + ground pound (2 seconds)
- **Runner:** Fast slash + dash animation (0.8 seconds)
- **Ghoul:** Claw swipe + leap (1 second)

**Ranged Attacks (Zombies):**

- **Spitter:** Spit projectile animation (acid ball travels to target, 0.5 seconds)
- **Lich:** Magic orb projectile + spell casting gesture (1 second)

**Melee Attacks (Enemies):**

- **Peasant:** Pitchfork jab (1 second)
- **Knight:** Sword slash with shield bash (1.5 seconds)
- **Paladin:** Holy sword strike with glow effect (2 seconds)

**Ranged Attacks (Enemies):**

- **Archer:** Arrow projectile (flies to target, 0.3 seconds)
- **Mage:** Fireball projectile + explosion on impact (0.8 seconds)
- **Priest:** Holy light beam (instant, 0.5 second duration)

**Visual Components:**

- **Wind-up:** Unit sprite leans back/charges (0.2-0.5 seconds)
- **Strike:** Weapon/attack animation plays
- **Impact:** Damage number + particle effect spawns
- **Recoil:** Defender sprite flashes + knockback (if applicable)

---

### Damage Numbers (Floating Combat Text)

**Implementation:** `/src/features/combat/lib/damageNumbers.ts` (Fully implemented Phase 9.5)

**Visual Design:**

**Damage Dealt (Red):**
- Color: `#ff0000` (red)
- Font Size: 24px
- Format: "-50" (negative number)
- Animation: Rise 80px + fade over 1.5 seconds

**Critical Damage (Gold):**
- Color: `#ffd700` (gold)
- Font Size: 36px (larger)
- Format: "-120" with subtle shake
- Animation: Rise 80px + fade over 1.5 seconds

**Healing Received (Green):**
- Color: `#00ff00` (green)
- Font Size: 24px
- Format: "+20" (positive number)
- Animation: Rise 80px + fade over 1.5 seconds

**Status Effect Damage (Purple):**
- Color: `#ff00ff` (magenta)
- Font Size: 20px
- Format: "Poison -10" (label + amount)
- Animation: Rise 60px + fade over 1.5 seconds

**Miss (Gray):**
- Color: `#888888` (gray)
- Font Size: 24px
- Text: "MISS"
- Animation: Slight drift + fade over 1 second

**Stacking:** Multiple damage numbers at same location offset vertically by 30 pixels to prevent overlap

**Example Usage:**

```typescript
// Critical hit
damageManager.showDamage({ x: enemy.x, y: enemy.y }, 120, true);

// Normal damage
damageManager.showDamage({ x: zombie.x, y: zombie.y }, 35, false);

// Poison tick
damageManager.showStatusDamage({ x: unit.x, y: unit.y }, 8, 'Poison');

// Healing
damageManager.showHealing({ x: ally.x, y: ally.y }, 15);
```

---

### Status Effect Indicators

**Visual Icons (displayed above unit sprite):**

**Poisoned:**
- Icon: Skull with green drips
- Animation: Pulsing green glow
- Position: Above health bar
- Duration: Shows for entire poison duration

**Burning:**
- Icon: Flame symbol
- Animation: Flickering fire particles around unit
- Position: Above health bar
- Duration: Shows for entire burn duration

**Stunned:**
- Icon: Stars circling head
- Animation: Rotating stars around unit sprite
- Position: Directly above head
- Duration: Shows for stun duration (1-2 seconds)

**Feared:**
- Icon: Exclamation mark
- Animation: Shaking/trembling effect on unit sprite
- Position: Above health bar
- Duration: Shows for fear duration

**Bleeding:**
- Icon: Blood drop
- Animation: Periodic blood splatter particles
- Position: Below unit sprite (on ground)
- Duration: Shows for bleed duration

**Multiple Effects:** Icons stack horizontally above health bar (max 3 visible)

---

### Death Animations

**Zombie Death:**

1. Unit sprite freezes (briefly)
2. Falls backward or forward (random)
3. Fades to 50% opacity
4. Disintegrates into ash particles (gray smoke)
5. Sprite removed after 2 seconds

**Enemy Death:**

1. Unit sprite plays "death" animation (collapse, explode, etc.)
2. Blood splatter particles (if melee death)
3. Fades to 30% opacity
4. Disappears after 1.5 seconds

**Boss Death:**

1. Dramatic slow-motion effect (50% speed for 1 second)
2. Screen shake (medium intensity)
3. Large explosion particles
4. Fade to white flash → fade to black
5. Victory screen appears

---

### Particle Effects

**Authority:** Phase 11+ (to be fully implemented)

**Blood Splatter (Physical Damage):**

```typescript
const bloodEmitter = scene.add.particles(x, y, 'blood-particle', {
  speed: { min: 50, max: 150 },
  angle: { min: 0, max: 360 },
  scale: { start: 1, end: 0 },
  lifespan: 800,
  quantity: 10-20 (based on damage amount),
  blendMode: 'NORMAL',
  tint: 0x8B0000, // Dark red
});
```

**Fire Particles (Burning):**

```typescript
const fireEmitter = scene.add.particles(x, y, 'fire-particle', {
  speed: { min: 20, max: 60 },
  angle: { min: -100, max: -80 }, // Upward
  scale: { start: 0.8, end: 0.2 },
  alpha: { start: 1, end: 0 },
  lifespan: 1000,
  frequency: 50, // Continuous emission
  blendMode: 'ADD',
  tint: 0xFF4500, // Orange-red
});
```

**Poison Cloud (Toxic Damage):**

```typescript
const poisonEmitter = scene.add.particles(x, y, 'smoke-particle', {
  speed: { min: 10, max: 30 },
  angle: { min: 0, max: 360 },
  scale: { start: 0.5, end: 1.5 },
  alpha: { start: 0.8, end: 0 },
  lifespan: 2000,
  quantity: 5,
  blendMode: 'NORMAL',
  tint: 0x228B22, // Toxic green
});
```

**Holy Light (Holy Damage against undead):**

```typescript
const holyEmitter = scene.add.particles(x, y, 'light-particle', {
  speed: { min: 0, max: 10 },
  angle: { min: 0, max: 360 },
  scale: { start: 2, end: 0 },
  alpha: { start: 1, end: 0 },
  lifespan: 1000,
  quantity: 20,
  blendMode: 'ADD',
  tint: 0xFFD700, // Golden glow
});
```

**Explosion Burst (Explosive Damage):**

```typescript
const explosionEmitter = scene.add.particles(x, y, 'explosion-particle', {
  speed: { min: 100, max: 300 },
  angle: { min: 0, max: 360 },
  scale: { start: 1.5, end: 0 },
  alpha: { start: 1, end: 0 },
  lifespan: 600,
  quantity: 30,
  blendMode: 'ADD',
  tint: 0xFF6600, // Orange
});
```

**Soul Essence Collection (Victory Rewards):**

```typescript
const soulEmitter = scene.add.particles(x, y, 'soul-particle', {
  speed: { min: 50, max: 100 },
  angle: { min: -110, max: -70 }, // Upward toward player
  scale: { start: 0.8, end: 0.3 },
  alpha: { start: 1, end: 0 },
  lifespan: 1500,
  quantity: 5,
  blendMode: 'ADD',
  tint: 0x9370DB, // Purple
});
```

**Performance:** Max 500 particles per emitter, destroy emitters after lifespan ends

---

### Camera Effects

**Authority:** Phase 11+ (to be implemented)

**Camera Shake (Heavy Hits, Explosions):**

```typescript
// Medium shake (explosion, boss attack)
scene.cameras.main.shake(300, 0.01); // 300ms, intensity 0.01

// Heavy shake (boss death)
scene.cameras.main.shake(500, 0.02); // 500ms, intensity 0.02
```

**Screen Flash (Holy Attacks, Victory):**

```typescript
// White flash (holy attack)
scene.cameras.main.flash(200, 255, 255, 255); // 200ms white flash

// Red flash (massive damage taken)
scene.cameras.main.flash(150, 255, 0, 0); // 150ms red flash
```

**Slow Motion (Boss Death, Critical Moments):**

```typescript
// Slow-mo effect
scene.time.timeScale = 0.5; // Half speed for 1 second
scene.time.delayedCall(1000, () => {
  scene.time.timeScale = 1; // Restore normal speed
});
```

**Zoom Effects (Unit Spawn, Special Abilities):**

```typescript
// Zoom in slightly
scene.tweens.add({
  targets: scene.cameras.main,
  zoom: 1.2,
  duration: 300,
  yoyo: true, // Zoom back out
  ease: 'Cubic.easeInOut',
});
```

---

## Combat Controls and Shortcuts

**Authority:** Phase 5 implementation

### Keyboard Controls

**Combat-Specific Keys:**

- **P Key:** Pause/Resume battle
- **R Key:** Retreat (abort battle, save surviving zombies)
- **1 Key:** Set battle speed to 1x (normal)
- **2 Key:** Set battle speed to 2x (fast forward)
- **Esc:** Open pause menu / Cancel action

**General Controls (still active):**

- **E / Space:** Interact (during pre-battle / post-battle phases)
- **WASD / Arrows:** Move character (in pre-battle squad selection area)

### Battle Speed Control

**Speed Settings:**

- **1x (Normal):** Default speed, animations play at normal rate
- **2x (Fast):** All animations and combat calculations run at double speed
  - Useful for farming easy battles or skipping long fights

**Toggle:** Press 1 or 2 during battle to change speed

**Visual Indicator:** "2x Speed" icon in top-right HUD

**Restrictions:** Cannot change speed during retreat countdown

### Pause/Resume Mechanics

**Pause (P Key):**

1. Battle freezes (all unit movements, animations, damage calculations pause)
2. Pause overlay appears: "PAUSED" text + Resume/Retreat buttons
3. Battle timer stops
4. Player can view unit stats, plan strategy

**Resume (P Key or Resume Button):**

1. Countdown: "3... 2... 1... FIGHT!" (1 second per count)
2. Battle resumes from exact state it was paused

**Auto-Pause Events:**

- Unit permadeath (brief pause + notification)
- Boss phase transition (2-second dramatic pause)

### Retreat System

**Retreat Initiation (R Key or Retreat Button):**

1. **Confirmation Prompt:** "Retreat? You will lose all loot and any zombies that die before escaping."
2. **Countdown:** 10-second timer starts (displayed prominently)
3. **Ongoing Battle:** Enemies continue attacking during countdown
4. **Survival Goal:** Keep zombies alive until countdown ends
5. **Escape:** After 10 seconds, all surviving zombies teleport back to farm

**Retreat Countdown Visual:**

- Large red timer in center: "Retreating in: 9..."
- Progress bar at top of screen
- Zombies glow blue (indicating escape state)
- Screen edges fade to dark red

**Retreat Consequences:**

- **No Loot:** No Dark Coins, resources, or rewards
- **Casualties:** Any zombies that died before or during countdown are lost (permadeath)
- **Location State:** Raid location remains unconquered
- **Cooldown:** Cannot re-attempt same location for 1 hour (to prevent exploit)

**Cannot Retreat:**

- During first 10 seconds of battle (prevent instant retreat)
- During boss cutscene/phase transition
- If all zombies already dead

### Battle HUD Overlay

**HUD Elements (visible during combat):**

**Top Bar:**

- **Timer:** Battle duration (MM:SS)
- **Speed Indicator:** 1x or 2x icon
- **Wave Counter:** "Wave 2/5"

**Left Side:**

- **Zombie Squad Status:** Mini health bars for each deployed zombie
- **Active Buffs/Debuffs:** Icons for squad-wide effects

**Right Side:**

- **Enemy Count:** "Enemies Remaining: 12"
- **Boss Health Bar:** (if boss battle)

**Bottom Center:**

- **Action Log:** Recent events ("Shambler defeated!", "Brute took 50 damage!")

**Top-Right Corner:**

- **Pause Button (P)**
- **Retreat Button (R)**
- **Speed Toggle (1/2)**

---

## Updated Battle Flow (Character-Controlled)

**Pre-Battle Phase:**

1. **Walk to Raid Location:** Player walks to raid icon on World Map
2. **Proximity Prompt:** "Press E to Attack [Village Name]"
3. **Target Selection UI:** Modal opens with raid details (enemies, difficulty, rewards)
4. **Squad Selection UI:** Modal opens with zombie roster → drag zombies to deployment slots
5. **Confirmation:** Player confirms squad → transition to CombatScene

**Battle Phase:**

1. **Battlefield Entrance:** Camera pans across battlefield (2 seconds)
2. **Zombie Deployment:** Zombies spawn on left side (walking in from off-screen)
3. **Enemy Spawn:** Enemies spawn on right side (or present already)
4. **Auto-Battle:** Units engage automatically per AI rules
5. **Player Control:** Can pause (P), retreat (R), change speed (1/2)
6. **Victory/Defeat:** Battle ends when conditions met

**Post-Battle Phase:**

1. **Victory/Defeat Screen:** Summary of results (kills, survivors, loot)
2. **Loot Collection:** Animate Dark Coins + resources flying to player
3. **XP Distribution:** Show XP gained per surviving zombie
4. **Return to Farm:** Fade out → transition back to FarmScene (same island)

---
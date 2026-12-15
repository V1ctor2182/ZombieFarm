/**
 * Raid Locations Configuration
 *
 * Defines all raid locations across all islands.
 * Each island has 3-5 raid locations with unique enemies, rewards, and difficulty.
 *
 * @module lib/config
 */

import { RaidDifficulty, type RaidLocation } from '@/features/combat/components/TargetSelectionUI';
import { IslandType } from '@/types/island';

/**
 * Extended Raid Location
 *
 * Adds island association and progression requirements.
 */
export interface ExtendedRaidLocation extends RaidLocation {
  /** Island this location is on */
  readonly island: IslandType;

  /** Prerequisites to unlock this location */
  readonly prerequisites?: {
    /** Required locations to defeat first */
    readonly defeatedLocations?: readonly string[];

    /** Minimum player level */
    readonly playerLevel?: number;

    /** Required island unlocked */
    readonly islandUnlocked?: boolean;
  };
}

// ============================================================================
// GRAVEYARD FARM RAID LOCATIONS (Starter Island)
// ============================================================================

const GRAVEYARD_FARM_LOCATIONS: ExtendedRaidLocation[] = [
  {
    id: 'graveyard_abandoned_village',
    name: 'Abandoned Village',
    description: 'A small farming village with minimal defenses. Perfect for new necromancers.',
    lore: 'The sleepy hamlet of Willowbrook has no idea what terror approaches from the graveyard...',
    levelRange: { min: 1, max: 3 },
    difficulty: RaidDifficulty.WEAK,
    isScouted: true, // Starting location is pre-scouted
    enemies: [
      { type: 'Bandit', count: 5, level: 1 },
      { type: 'Wild Dog', count: 3, level: 2 },
    ],
    rewards: {
      darkCoins: { min: 50, max: 100 },
      soulEssence: { min: 0, max: 1 },
      loot: ['Rotten Wood', 'Blood Water', 'Simple Blueprint'],
    },
    scoutCost: 0,
    island: IslandType.GRAVEYARD_FARM,
    prerequisites: {
      islandUnlocked: true, // Already unlocked (starter island)
    },
  },

  {
    id: 'graveyard_old_cemetery',
    name: 'Old Cemetery',
    description: 'An ancient burial ground. Ghosts and grave robbers haunt the crumbling tombs.',
    lore: 'Centuries of the dead rest here, disturbed only by thieves and the occasional restless spirit.',
    levelRange: { min: 3, max: 5 },
    difficulty: RaidDifficulty.MEDIUM,
    isScouted: false,
    enemies: [
      { type: 'Ghost', count: 4, level: 4 },
      { type: 'Grave Robber', count: 3, level: 4 },
      { type: 'Bandit', count: 2, level: 3 },
    ],
    rewards: {
      darkCoins: { min: 100, max: 200 },
      soulEssence: { min: 1, max: 2 },
      loot: ['Bones', 'Corpse Dust', 'Soul Fragment', 'Rare Seed'],
    },
    scoutCost: 50,
    island: IslandType.GRAVEYARD_FARM,
    prerequisites: {
      defeatedLocations: ['graveyard_abandoned_village'],
    },
  },

  {
    id: 'graveyard_haunted_manor',
    name: 'Haunted Manor',
    description: 'A decrepit mansion where dark cultists perform forbidden rituals.',
    lore: 'Once the estate of a noble family, now a den of dark magic and sinister plots.',
    levelRange: { min: 5, max: 8 },
    difficulty: RaidDifficulty.HARD,
    isScouted: false,
    enemies: [
      { type: 'Dark Cultist', count: 5, level: 7 },
      { type: 'Ghost', count: 3, level: 6 },
      { type: 'Grave Robber', count: 2, level: 6 },
    ],
    rewards: {
      darkCoins: { min: 200, max: 400 },
      soulEssence: { min: 2, max: 4 },
      loot: ['Soul Fragment', 'Dark Tome', 'Cultist Robes', 'Epic Blueprint'],
    },
    scoutCost: 100,
    island: IslandType.GRAVEYARD_FARM,
    prerequisites: {
      defeatedLocations: ['graveyard_old_cemetery'],
      playerLevel: 5,
    },
  },

  {
    id: 'graveyard_ruined_church',
    name: 'Ruined Church',
    description: 'A desecrated temple where undead priests guard unholy relics.',
    lore: 'Faith has long abandoned this place. Now only darkness dwells within.',
    levelRange: { min: 6, max: 9 },
    difficulty: RaidDifficulty.HARD,
    isScouted: false,
    enemies: [
      { type: 'Dark Cultist', count: 4, level: 8 },
      { type: 'Ghost', count: 4, level: 7 },
      { type: 'Bandit', count: 3, level: 7 },
    ],
    rewards: {
      darkCoins: { min: 250, max: 500 },
      soulEssence: { min: 3, max: 5 },
      loot: ['Soul Fragment', 'Holy Relic (Corrupted)', 'Ancient Scripture', 'Legendary Seed'],
    },
    scoutCost: 150,
    island: IslandType.GRAVEYARD_FARM,
    prerequisites: {
      defeatedLocations: ['graveyard_haunted_manor'],
      playerLevel: 6,
    },
  },

  {
    id: 'graveyard_forgotten_crypt',
    name: 'Forgotten Crypt',
    description: 'Deep catacombs housing ancient guardians and powerful undead.',
    lore: 'The oldest burial site in the region. What sleeps below has not been disturbed in centuries.',
    levelRange: { min: 8, max: 12 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Dark Cultist', count: 6, level: 10 },
      { type: 'Ghost', count: 5, level: 10 },
      { type: 'Grave Robber', count: 4, level: 9 },
    ],
    rewards: {
      darkCoins: { min: 400, max: 800 },
      soulEssence: { min: 5, max: 10 },
      loot: ['Soul Fragment (Large)', 'Ancient Artifact', 'Legendary Blueprint', 'Elite Zombie Seed'],
    },
    scoutCost: 200,
    island: IslandType.GRAVEYARD_FARM,
    prerequisites: {
      defeatedLocations: ['graveyard_ruined_church'],
      playerLevel: 8,
    },
  },
];

// ============================================================================
// BLOOD SWAMP RAID LOCATIONS
// ============================================================================

const BLOOD_SWAMP_LOCATIONS: ExtendedRaidLocation[] = [
  {
    id: 'swamp_ruins',
    name: 'Swamp Ruins',
    description: 'Crumbling stone structures infested with toxic beasts and rats.',
    lore: 'An ancient civilization fell here. Now only corruption remains.',
    levelRange: { min: 5, max: 8 },
    difficulty: RaidDifficulty.MEDIUM,
    isScouted: true, // First location on island is pre-scouted
    enemies: [
      { type: 'Toxic Beast', count: 4, level: 6 },
      { type: 'Corrupted Zombie', count: 3, level: 6 },
    ],
    rewards: {
      darkCoins: { min: 100, max: 250 },
      soulEssence: { min: 1, max: 3 },
      loot: ['Blood Water', 'Tar', 'Toxic Seed', 'Swamp Blueprint'],
    },
    scoutCost: 0,
    island: IslandType.BLOOD_SWAMP,
    prerequisites: {
      islandUnlocked: true,
    },
  },

  {
    id: 'swamp_toxic_pool',
    name: 'Toxic Pool',
    description: 'A bubbling pit of poison where corrupted zombies gather.',
    lore: 'The swamp water here has become pure poison. Mutated horrors dwell within.',
    levelRange: { min: 7, max: 10 },
    difficulty: RaidDifficulty.MEDIUM,
    isScouted: false,
    enemies: [
      { type: 'Corrupted Zombie', count: 6, level: 8 },
      { type: 'Poison Spitter', count: 4, level: 8 },
      { type: 'Toxic Beast', count: 2, level: 7 },
    ],
    rewards: {
      darkCoins: { min: 200, max: 400 },
      soulEssence: { min: 2, max: 4 },
      loot: ['Tar', 'Blood Water', 'Toxic Sludge', 'Mutation Seed'],
    },
    scoutCost: 100,
    island: IslandType.BLOOD_SWAMP,
    prerequisites: {
      defeatedLocations: ['swamp_ruins'],
    },
  },

  {
    id: 'swamp_corrupted_grove',
    name: 'Corrupted Grove',
    description: 'A twisted forest where swamp monsters lurk among dead trees.',
    lore: 'Once a sacred grove, now a nightmare of corruption and decay.',
    levelRange: { min: 9, max: 13 },
    difficulty: RaidDifficulty.HARD,
    isScouted: false,
    enemies: [
      { type: 'Swamp Monster', count: 1, level: 12 },
      { type: 'Toxic Beast', count: 5, level: 10 },
      { type: 'Poison Spitter', count: 3, level: 10 },
    ],
    rewards: {
      darkCoins: { min: 400, max: 700 },
      soulEssence: { min: 4, max: 7 },
      loot: ['Soul Fragment', 'Tar (Large)', 'Swamp Heart', 'Epic Mutation Seed'],
    },
    scoutCost: 150,
    island: IslandType.BLOOD_SWAMP,
    prerequisites: {
      defeatedLocations: ['swamp_toxic_pool'],
      playerLevel: 9,
    },
  },

  {
    id: 'swamp_abandoned_lab',
    name: 'Abandoned Laboratory',
    description: 'A ruined research facility where experiments went terribly wrong.',
    lore: 'Scientists once tried to harness the swamp\'s power. They created only monsters.',
    levelRange: { min: 10, max: 14 },
    difficulty: RaidDifficulty.HARD,
    isScouted: false,
    enemies: [
      { type: 'Corrupted Zombie', count: 8, level: 12 },
      { type: 'Poison Spitter', count: 5, level: 12 },
      { type: 'Toxic Beast', count: 3, level: 11 },
    ],
    rewards: {
      darkCoins: { min: 500, max: 900 },
      soulEssence: { min: 5, max: 9 },
      loot: ['Experiment Notes', 'Mutagen Sample', 'Advanced Blueprint', 'Rare Mutation Seed'],
    },
    scoutCost: 200,
    island: IslandType.BLOOD_SWAMP,
    prerequisites: {
      defeatedLocations: ['swamp_corrupted_grove'],
      playerLevel: 10,
    },
  },

  {
    id: 'swamp_fungal_colony',
    name: 'Fungal Colony',
    description: 'A massive growth of toxic fungi guarded by the Swamp Hag.',
    lore: 'The hag tends her fungal garden, brewing potions of unspeakable power.',
    levelRange: { min: 12, max: 16 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Swamp Hag', count: 1, level: 15 },
      { type: 'Swamp Monster', count: 2, level: 14 },
      { type: 'Poison Spitter', count: 4, level: 13 },
    ],
    rewards: {
      darkCoins: { min: 800, max: 1500 },
      soulEssence: { min: 8, max: 15 },
      loot: ['Soul Fragment (Large)', 'Hag\'s Potion', 'Legendary Blueprint', 'Elite Swamp Seed'],
    },
    scoutCost: 300,
    island: IslandType.BLOOD_SWAMP,
    prerequisites: {
      defeatedLocations: ['swamp_abandoned_lab'],
      playerLevel: 12,
    },
  },
];

// ============================================================================
// CURSED FOREST RAID LOCATIONS
// ============================================================================

const CURSED_FOREST_LOCATIONS: ExtendedRaidLocation[] = [
  {
    id: 'forest_dark_shrine',
    name: 'Dark Shrine',
    description: 'An altar to forgotten gods, guarded by dark spirits.',
    lore: 'Sacrifices were made here long ago. The spirits still hunger.',
    levelRange: { min: 8, max: 12 },
    difficulty: RaidDifficulty.MEDIUM,
    isScouted: true,
    enemies: [
      { type: 'Dark Spirit', count: 5, level: 10 },
      { type: 'Shadow Wolf', count: 3, level: 9 },
    ],
    rewards: {
      darkCoins: { min: 250, max: 500 },
      soulEssence: { min: 3, max: 6 },
      loot: ['Soul Shard', 'Dark Wood', 'Cursed Seed', 'Forest Blueprint'],
    },
    scoutCost: 0,
    island: IslandType.CURSED_FOREST,
    prerequisites: {
      islandUnlocked: true,
    },
  },

  {
    id: 'forest_witch_hut',
    name: 'Witch Hut',
    description: 'A crooked hut where a powerful witch brews dark magic.',
    lore: 'The witch knows secrets of the forest. She shares them with no one.',
    levelRange: { min: 10, max: 14 },
    difficulty: RaidDifficulty.HARD,
    isScouted: false,
    enemies: [
      { type: 'Witch', count: 2, level: 13 },
      { type: 'Dark Spirit', count: 4, level: 12 },
      { type: 'Shadow Wolf', count: 3, level: 11 },
    ],
    rewards: {
      darkCoins: { min: 500, max: 900 },
      soulEssence: { min: 5, max: 10 },
      loot: ['Soul Shard', 'Witch\'s Brew', 'Hex Scroll', 'Rare Dark Seed'],
    },
    scoutCost: 150,
    island: IslandType.CURSED_FOREST,
    prerequisites: {
      defeatedLocations: ['forest_dark_shrine'],
      playerLevel: 10,
    },
  },

  {
    id: 'forest_beast_lair',
    name: 'Beast Lair',
    description: 'A den of werewolves and shadow creatures.',
    lore: 'The pack hunts these woods. Few who enter the lair survive.',
    levelRange: { min: 12, max: 16 },
    difficulty: RaidDifficulty.HARD,
    isScouted: false,
    enemies: [
      { type: 'Werewolf', count: 3, level: 15 },
      { type: 'Shadow Wolf', count: 6, level: 14 },
    ],
    rewards: {
      darkCoins: { min: 700, max: 1200 },
      soulEssence: { min: 7, max: 13 },
      loot: ['Soul Fragment', 'Lycanthrope Fang', 'Beast Pelt', 'Epic Beast Seed'],
    },
    scoutCost: 200,
    island: IslandType.CURSED_FOREST,
    prerequisites: {
      defeatedLocations: ['forest_witch_hut'],
      playerLevel: 12,
    },
  },

  {
    id: 'forest_haunted_grove',
    name: 'Haunted Grove',
    description: 'Trees twisted by dark magic, home to vengeful spirits.',
    lore: 'The trees here are alive with malevolence. They remember every death.',
    levelRange: { min: 13, max: 17 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Dark Spirit', count: 8, level: 16 },
      { type: 'Witch', count: 2, level: 16 },
      { type: 'Shadow Wolf', count: 4, level: 15 },
    ],
    rewards: {
      darkCoins: { min: 900, max: 1600 },
      soulEssence: { min: 10, max: 18 },
      loot: ['Soul Fragment (Large)', 'Ancient Root', 'Spirit Essence', 'Legendary Grove Seed'],
    },
    scoutCost: 250,
    island: IslandType.CURSED_FOREST,
    prerequisites: {
      defeatedLocations: ['forest_beast_lair'],
      playerLevel: 13,
    },
  },

  {
    id: 'forest_ritual_circle',
    name: 'Ritual Circle',
    description: 'A demonic summoning site where the Demon Summoner commands dark forces.',
    lore: 'At the heart of the forest, demons are called from beyond. This must be stopped.',
    levelRange: { min: 15, max: 20 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Demon Summoner', count: 1, level: 19 },
      { type: 'Werewolf', count: 2, level: 18 },
      { type: 'Witch', count: 2, level: 17 },
      { type: 'Dark Spirit', count: 4, level: 17 },
    ],
    rewards: {
      darkCoins: { min: 1500, max: 2500 },
      soulEssence: { min: 15, max: 30 },
      loot: ['Soul Fragment (Epic)', 'Demon Core', 'Legendary Blueprint', 'Demon Seed'],
    },
    scoutCost: 400,
    island: IslandType.CURSED_FOREST,
    prerequisites: {
      defeatedLocations: ['forest_haunted_grove'],
      playerLevel: 15,
    },
  },
];

// ============================================================================
// FROZEN WASTES RAID LOCATIONS (HAUNTED_MOUNTAINS)
// ============================================================================

const FROZEN_WASTES_LOCATIONS: ExtendedRaidLocation[] = [
  {
    id: 'frozen_ice_cavern',
    name: 'Ice Cavern',
    description: 'Frozen caves inhabited by ice elementals and frozen zombies.',
    lore: 'The cold here is unnatural. Even the dead freeze solid.',
    levelRange: { min: 12, max: 16 },
    difficulty: RaidDifficulty.MEDIUM,
    isScouted: true,
    enemies: [
      { type: 'Ice Elemental', count: 4, level: 14 },
      { type: 'Ice Wraith', count: 3, level: 13 },
    ],
    rewards: {
      darkCoins: { min: 500, max: 1000 },
      soulEssence: { min: 5, max: 10 },
      loot: ['Frost Crystal', 'Ice Bone', 'Frozen Seed', 'Ice Blueprint'],
    },
    scoutCost: 0,
    island: IslandType.HAUNTED_MOUNTAINS,
    prerequisites: {
      islandUnlocked: true,
    },
  },

  {
    id: 'frozen_fortress',
    name: 'Frozen Fortress',
    description: 'An ancient stronghold now occupied by frost giants and ice warriors.',
    lore: 'Once a military bastion, now an icy tomb for those who dare enter.',
    levelRange: { min: 14, max: 18 },
    difficulty: RaidDifficulty.HARD,
    isScouted: false,
    enemies: [
      { type: 'Frost Giant', count: 3, level: 17 },
      { type: 'Ice Elemental', count: 4, level: 16 },
      { type: 'Ice Wraith', count: 3, level: 15 },
    ],
    rewards: {
      darkCoins: { min: 800, max: 1500 },
      soulEssence: { min: 8, max: 15 },
      loot: ['Frost Crystal (Large)', 'Giant Bone', 'Frozen Artifact', 'Epic Ice Seed'],
    },
    scoutCost: 200,
    island: IslandType.HAUNTED_MOUNTAINS,
    prerequisites: {
      defeatedLocations: ['frozen_ice_cavern'],
      playerLevel: 14,
    },
  },

  {
    id: 'frozen_yeti_den',
    name: 'Yeti Den',
    description: 'The lair of the alpha yeti and its pack.',
    lore: 'The yeti are the apex predators of the frozen wastes. They bow to no one.',
    levelRange: { min: 16, max: 20 },
    difficulty: RaidDifficulty.HARD,
    isScouted: false,
    enemies: [
      { type: 'Yeti', count: 5, level: 19 },
      { type: 'Ice Elemental', count: 3, level: 18 },
    ],
    rewards: {
      darkCoins: { min: 1000, max: 2000 },
      soulEssence: { min: 10, max: 20 },
      loot: ['Soul Fragment', 'Yeti Fur', 'Frost Heart', 'Rare Yeti Seed'],
    },
    scoutCost: 250,
    island: IslandType.HAUNTED_MOUNTAINS,
    prerequisites: {
      defeatedLocations: ['frozen_fortress'],
      playerLevel: 16,
    },
  },

  {
    id: 'frozen_glacial_ruins',
    name: 'Glacial Ruins',
    description: 'Ruins of an ancient civilization, haunted by ice wraiths.',
    lore: 'A forgotten empire fell here. Their ghosts still wander the frozen halls.',
    levelRange: { min: 17, max: 22 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Ice Wraith', count: 8, level: 20 },
      { type: 'Ice Elemental', count: 5, level: 20 },
      { type: 'Frost Giant', count: 2, level: 21 },
    ],
    rewards: {
      darkCoins: { min: 1500, max: 2500 },
      soulEssence: { min: 15, max: 25 },
      loot: ['Soul Fragment (Large)', 'Ancient Ice Relic', 'Glacial Core', 'Legendary Ice Seed'],
    },
    scoutCost: 350,
    island: IslandType.HAUNTED_MOUNTAINS,
    prerequisites: {
      defeatedLocations: ['frozen_yeti_den'],
      playerLevel: 17,
    },
  },

  {
    id: 'frozen_avalanche_pass',
    name: 'Avalanche Pass',
    description: 'The domain of the Ice Dragon, where eternal winter reigns.',
    lore: 'The dragon has ruled these peaks for centuries. Challenge it at your peril.',
    levelRange: { min: 20, max: 25 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Ice Dragon', count: 1, level: 24 },
      { type: 'Frost Giant', count: 3, level: 23 },
      { type: 'Yeti', count: 3, level: 22 },
      { type: 'Ice Wraith', count: 5, level: 22 },
    ],
    rewards: {
      darkCoins: { min: 2500, max: 5000 },
      soulEssence: { min: 25, max: 50 },
      loot: ['Soul Fragment (Epic)', 'Dragon Scale', 'Legendary Blueprint', 'Dragon Seed'],
    },
    scoutCost: 500,
    island: IslandType.HAUNTED_MOUNTAINS,
    prerequisites: {
      defeatedLocations: ['frozen_glacial_ruins'],
      playerLevel: 20,
    },
  },
];

// ============================================================================
// VOLCANIC CRYPTS RAID LOCATIONS (Endgame)
// ============================================================================

const VOLCANIC_CRYPTS_LOCATIONS: ExtendedRaidLocation[] = [
  {
    id: 'volcanic_lava_chamber',
    name: 'Lava Chamber',
    description: 'A scorching cave filled with fire elementals and magma oozes.',
    lore: 'The heat is unbearable. Only the strongest zombies survive here.',
    levelRange: { min: 15, max: 20 },
    difficulty: RaidDifficulty.HARD,
    isScouted: true,
    enemies: [
      { type: 'Fire Elemental', count: 5, level: 18 },
      { type: 'Lesser Demon', count: 3, level: 17 },
    ],
    rewards: {
      darkCoins: { min: 1000, max: 2000 },
      soulEssence: { min: 10, max: 20 },
      loot: ['Magma Core', 'Lava Stone', 'Fire Seed', 'Volcanic Blueprint'],
    },
    scoutCost: 0,
    island: IslandType.HAUNTED_MOUNTAINS, // Using HAUNTED_MOUNTAINS as proxy since VOLCANIC_CRYPTS not in IslandType
    prerequisites: {
      islandUnlocked: true,
    },
  },

  {
    id: 'volcanic_demon_gate',
    name: 'Demon Gate',
    description: 'A portal to the underworld guarded by lesser demons and imps.',
    lore: 'The gate must never open fully. But perhaps you can use it...',
    levelRange: { min: 18, max: 23 },
    difficulty: RaidDifficulty.HARD,
    isScouted: false,
    enemies: [
      { type: 'Lesser Demon', count: 6, level: 21 },
      { type: 'Fire Elemental', count: 4, level: 20 },
    ],
    rewards: {
      darkCoins: { min: 1500, max: 3000 },
      soulEssence: { min: 15, max: 30 },
      loot: ['Soul Fragment', 'Demon Horn', 'Hellfire Essence', 'Epic Demon Seed'],
    },
    scoutCost: 250,
    island: IslandType.HAUNTED_MOUNTAINS,
    prerequisites: {
      defeatedLocations: ['volcanic_lava_chamber'],
      playerLevel: 18,
    },
  },

  {
    id: 'volcanic_inferno_peak',
    name: 'Inferno Peak',
    description: 'The highest volcano, home to the Fire Dragon.',
    lore: 'At the summit, the fire dragon reigns supreme. None have challenged it and lived.',
    levelRange: { min: 22, max: 28 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Fire Dragon', count: 1, level: 27 },
      { type: 'Fire Elemental', count: 6, level: 25 },
      { type: 'Lesser Demon', count: 4, level: 24 },
    ],
    rewards: {
      darkCoins: { min: 3000, max: 6000 },
      soulEssence: { min: 30, max: 60 },
      loot: ['Soul Fragment (Epic)', 'Dragon Heart', 'Legendary Fire Seed', 'Dragon Blueprint'],
    },
    scoutCost: 400,
    island: IslandType.HAUNTED_MOUNTAINS,
    prerequisites: {
      defeatedLocations: ['volcanic_demon_gate'],
      playerLevel: 22,
    },
  },

  {
    id: 'volcanic_obsidian_temple',
    name: 'Obsidian Temple',
    description: 'A temple of fire where phoenixes and cultists worship the flames.',
    lore: 'The phoenix dies and is reborn endlessly. Can you break the cycle?',
    levelRange: { min: 20, max: 26 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Phoenix', count: 2, level: 25 },
      { type: 'Fire Elemental', count: 5, level: 24 },
      { type: 'Lesser Demon', count: 3, level: 23 },
    ],
    rewards: {
      darkCoins: { min: 2500, max: 5000 },
      soulEssence: { min: 25, max: 50 },
      loot: ['Soul Fragment (Large)', 'Phoenix Feather', 'Resurrection Ash', 'Legendary Phoenix Seed'],
    },
    scoutCost: 350,
    island: IslandType.HAUNTED_MOUNTAINS,
    prerequisites: {
      defeatedLocations: ['volcanic_lava_chamber'],
      playerLevel: 20,
    },
  },

  {
    id: 'volcanic_lair',
    name: 'Volcanic Lair',
    description: 'The deepest chamber where the Magma Titan sleeps.',
    lore: 'The titan has slumbered for ages. Your arrival will wake it.',
    levelRange: { min: 24, max: 30 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Magma Titan', count: 1, level: 29 },
      { type: 'Fire Dragon', count: 1, level: 28 },
      { type: 'Fire Elemental', count: 8, level: 27 },
    ],
    rewards: {
      darkCoins: { min: 5000, max: 10000 },
      soulEssence: { min: 50, max: 100 },
      loot: ['Soul Fragment (Mythic)', 'Titan Core', 'Legendary Blueprint', 'Ultimate Fire Seed'],
    },
    scoutCost: 600,
    island: IslandType.HAUNTED_MOUNTAINS,
    prerequisites: {
      defeatedLocations: ['volcanic_inferno_peak', 'volcanic_obsidian_temple'],
      playerLevel: 24,
    },
  },
];

// ============================================================================
// NECROPOLIS RAID LOCATIONS (Ultimate Endgame)
// ============================================================================

const NECROPOLIS_LOCATIONS: ExtendedRaidLocation[] = [
  {
    id: 'necropolis_bone_citadel',
    name: 'Bone Citadel',
    description: 'A fortress built entirely of bones, defended by elite skeleton warriors.',
    lore: 'The architecture of death. Every bone a trophy, every skull a warning.',
    levelRange: { min: 20, max: 25 },
    difficulty: RaidDifficulty.HARD,
    isScouted: true,
    enemies: [
      { type: 'Skeleton Warrior', count: 8, level: 23 },
      { type: 'Death Knight', count: 2, level: 24 },
    ],
    rewards: {
      darkCoins: { min: 2000, max: 4000 },
      soulEssence: { min: 20, max: 40 },
      loot: ['Soul Fragment (Large)', 'Ancient Bone', 'Necropolis Seed', 'Epic Blueprint'],
    },
    scoutCost: 0,
    island: IslandType.NECROPOLIS,
    prerequisites: {
      islandUnlocked: true,
    },
  },

  {
    id: 'necropolis_soul_vault',
    name: 'Soul Vault',
    description: 'A repository of captured souls guarded by Soul Reapers and a Lich.',
    lore: 'Every soul ever taken by the necropolis is stored here. The power is immeasurable.',
    levelRange: { min: 24, max: 30 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Lich', count: 1, level: 29 },
      { type: 'Soul Reaper', count: 6, level: 28 },
      { type: 'Skeleton Warrior', count: 4, level: 27 },
    ],
    rewards: {
      darkCoins: { min: 4000, max: 8000 },
      soulEssence: { min: 40, max: 80 },
      loot: ['Soul Fragment (Epic)', 'Lich Phylactery', 'Soul Crystal', 'Legendary Undead Seed'],
    },
    scoutCost: 400,
    island: IslandType.NECROPOLIS,
    prerequisites: {
      defeatedLocations: ['necropolis_bone_citadel'],
      playerLevel: 24,
    },
  },

  {
    id: 'necropolis_catacombs',
    name: 'Catacombs',
    description: 'Ancient burial chambers housing mummies and ancient undead.',
    lore: 'Kings and queens of old empires rest here. They do not rest peacefully.',
    levelRange: { min: 22, max: 28 },
    difficulty: RaidDifficulty.HARD,
    isScouted: false,
    enemies: [
      { type: 'Skeleton Warrior', count: 10, level: 26 },
      { type: 'Soul Reaper', count: 4, level: 26 },
      { type: 'Death Knight', count: 2, level: 27 },
    ],
    rewards: {
      darkCoins: { min: 3000, max: 6000 },
      soulEssence: { min: 30, max: 60 },
      loot: ['Soul Fragment (Large)', 'Royal Tomb Treasure', 'Ancient Relic', 'Epic Ancient Seed'],
    },
    scoutCost: 300,
    island: IslandType.NECROPOLIS,
    prerequisites: {
      defeatedLocations: ['necropolis_bone_citadel'],
      playerLevel: 22,
    },
  },

  {
    id: 'necropolis_throne_of_dead',
    name: 'Throne of the Dead',
    description: 'The seat of power in the Necropolis, defended by Death Knights.',
    lore: 'The Necromancer King once ruled from here. His servants still guard the throne.',
    levelRange: { min: 26, max: 32 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Death Knight', count: 5, level: 31 },
      { type: 'Lich', count: 2, level: 30 },
      { type: 'Soul Reaper', count: 4, level: 30 },
    ],
    rewards: {
      darkCoins: { min: 6000, max: 12000 },
      soulEssence: { min: 60, max: 120 },
      loot: ['Soul Fragment (Mythic)', 'Throne Fragment', 'Crown of the Dead', 'Legendary King Seed'],
    },
    scoutCost: 500,
    island: IslandType.NECROPOLIS,
    prerequisites: {
      defeatedLocations: ['necropolis_soul_vault', 'necropolis_catacombs'],
      playerLevel: 26,
    },
  },

  {
    id: 'necropolis_apocalypse_gate',
    name: 'Apocalypse Gate',
    description: 'The final battle. Face the Harbinger of Death and end the darkness.',
    lore: 'Beyond this gate lies the end of all things. Are you prepared to face oblivion?',
    levelRange: { min: 30, max: 35 },
    difficulty: RaidDifficulty.EXTREME,
    isScouted: false,
    enemies: [
      { type: 'Harbinger of Death', count: 1, level: 35 },
      { type: 'Death Knight', count: 4, level: 33 },
      { type: 'Lich', count: 2, level: 32 },
      { type: 'Soul Reaper', count: 6, level: 32 },
    ],
    rewards: {
      darkCoins: { min: 10000, max: 20000 },
      soulEssence: { min: 100, max: 200 },
      loot: [
        'Soul Fragment (Divine)',
        'Harbinger\'s Scythe',
        'Ultimate Blueprint',
        'Mythic Death Seed',
        'Game Completion Token',
      ],
    },
    scoutCost: 1000,
    island: IslandType.NECROPOLIS,
    prerequisites: {
      defeatedLocations: ['necropolis_throne_of_dead'],
      playerLevel: 30,
    },
  },
];

// ============================================================================
// COMBINED RAID LOCATIONS DATABASE
// ============================================================================

export const RAID_LOCATIONS: ExtendedRaidLocation[] = [
  ...GRAVEYARD_FARM_LOCATIONS,
  ...BLOOD_SWAMP_LOCATIONS,
  ...CURSED_FOREST_LOCATIONS,
  ...FROZEN_WASTES_LOCATIONS,
  ...VOLCANIC_CRYPTS_LOCATIONS,
  ...NECROPOLIS_LOCATIONS,
];

/**
 * Get raid location by ID
 */
export const getRaidLocationById = (id: string): ExtendedRaidLocation | undefined => {
  return RAID_LOCATIONS.find((loc) => loc.id === id);
};

/**
 * Get raid locations by difficulty
 */
export const getRaidLocationsByDifficulty = (difficulty: RaidDifficulty): ExtendedRaidLocation[] => {
  return RAID_LOCATIONS.filter((loc) => loc.difficulty === difficulty);
};

/**
 * Get raid locations by island
 */
export const getRaidLocationsByIsland = (island: IslandType): ExtendedRaidLocation[] => {
  return RAID_LOCATIONS.filter((loc) => loc.island === island);
};

/**
 * Get unlocked raid locations (based on game state)
 */
export const getUnlockedRaidLocations = (
  conqueredIds: string[],
  playerLevel: number,
  unlockedIslands: IslandType[]
): ExtendedRaidLocation[] => {
  return RAID_LOCATIONS.filter((location) => {
    // Check if island is unlocked
    if (location.prerequisites?.islandUnlocked && !unlockedIslands.includes(location.island)) {
      return false;
    }

    // Check player level requirement
    if (location.prerequisites?.playerLevel && playerLevel < location.prerequisites.playerLevel) {
      return false;
    }

    // Check defeated locations requirement
    if (location.prerequisites?.defeatedLocations) {
      const hasDefeatedAll = location.prerequisites.defeatedLocations.every((reqId) =>
        conqueredIds.includes(reqId)
      );
      if (!hasDefeatedAll) {
        return false;
      }
    }

    return true;
  });
};

/**
 * Get next available raid locations for player
 */
export const getAvailableRaidLocations = (
  conqueredIds: string[],
  playerLevel: number,
  unlockedIslands: IslandType[]
): ExtendedRaidLocation[] => {
  return getUnlockedRaidLocations(conqueredIds, playerLevel, unlockedIslands).filter(
    (loc) => !conqueredIds.includes(loc.id)
  );
};

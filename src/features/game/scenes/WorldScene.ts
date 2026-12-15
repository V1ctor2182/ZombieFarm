/**
 * WorldScene - Island Navigation Map
 *
 * Phaser scene for the world map where players navigate between islands.
 * Shows 5 islands as interactive nodes with unlock states.
 *
 * Adapted from Sunflowerland's World.tsx and world scenes.
 *
 * Features:
 * - Dark ocean background with animated waves and fog
 * - 5 island nodes (clickable/interactive)
 * - Visual states: locked, unlockable, unlocked, current
 * - NecromancerContainer walks on world map
 * - Dock/portal interaction points
 * - Camera follows player
 *
 * @module features/game/scenes
 */

import Phaser from 'phaser';
import { BaseScene, Interactable } from './BaseScene';
import { IslandType } from '@/types/island';
import { ISLAND_CONFIG } from '@/lib/config/islands';
import { getIslandUnlockStatus } from '../lib/islandManager';

/**
 * Raid Location Node Container
 *
 * Visual representation of a raid location (enemy camp) on the world map.
 */
class RaidLocationNode extends Phaser.GameObjects.Container {
  public readonly locationId: string;
  private background: Phaser.GameObjects.Graphics;
  private iconText: Phaser.GameObjects.Text;
  private nameText: Phaser.GameObjects.Text;
  private difficultyText: Phaser.GameObjects.Text;
  private glowGraphics?: Phaser.GameObjects.Graphics;
  private lockIcon?: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    locationId: string,
    data: {
      name: string;
      difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
      levelRange?: string;
      state: 'locked' | 'unlocked' | 'completed';
    }
  ) {
    super(scene, x, y);

    this.locationId = locationId;

    // Background circle (camp node)
    this.background = new Phaser.GameObjects.Graphics(scene);
    this.add(this.background);

    // Camp icon (skull emoji for raid locations)
    this.iconText = new Phaser.GameObjects.Text(scene, 0, -10, '💀', {
      fontSize: '32px',
    });
    this.iconText.setOrigin(0.5, 0.5);
    this.add(this.iconText);

    // Name text
    this.nameText = new Phaser.GameObjects.Text(scene, 0, 60, data.name, {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'monospace',
      align: 'center',
    });
    this.nameText.setOrigin(0.5, 0.5);
    this.add(this.nameText);

    // Difficulty text (below name)
    this.difficultyText = new Phaser.GameObjects.Text(scene, 0, 80, '', {
      fontSize: '12px',
      color: '#aaaaaa',
      fontFamily: 'monospace',
      align: 'center',
    });
    this.difficultyText.setOrigin(0.5, 0.5);
    this.add(this.difficultyText);

    // Update visual state
    this.updateState(data.state, data.difficulty, data.levelRange);

    // Make interactive
    this.setSize(100, 100);
    this.setInteractive();

    scene.add.existing(this);
  }

  /**
   * Update raid location visual state
   */
  updateState(
    state: 'locked' | 'unlocked' | 'completed',
    difficulty: 'easy' | 'medium' | 'hard' | 'extreme',
    levelRange?: string
  ): void {
    this.background.clear();

    // Remove glow if exists
    if (this.glowGraphics) {
      this.glowGraphics.destroy();
      this.glowGraphics = undefined;
    }

    // Remove lock icon if exists
    if (this.lockIcon) {
      this.lockIcon.destroy();
      this.lockIcon = undefined;
    }

    // Difficulty colors
    const difficultyColors = {
      easy: 0x4caf50, // Green
      medium: 0xffa500, // Orange
      hard: 0xff4500, // Red-orange
      extreme: 0x8b0000, // Dark red
    };

    const difficultyColor = difficultyColors[difficulty];

    switch (state) {
      case 'locked':
        // Grayscale circle with lock
        this.background.fillStyle(0x666666, 1);
        this.background.fillCircle(0, 0, 50);
        this.background.lineStyle(3, 0x333333, 1);
        this.background.strokeCircle(0, 0, 50);

        // Lock icon (emoji)
        this.lockIcon = new Phaser.GameObjects.Text(this.scene, 0, -10, '🔒', {
          fontSize: '32px',
        });
        this.lockIcon.setOrigin(0.5, 0.5);
        this.add(this.lockIcon);

        // Hide camp icon
        this.iconText.setVisible(false);

        this.difficultyText.setText('Locked');
        this.difficultyText.setColor('#666666');
        break;

      case 'unlocked':
        // Full color with difficulty-based color
        this.background.fillStyle(difficultyColor, 1);
        this.background.fillCircle(0, 0, 50);
        this.background.lineStyle(3, 0x8b0000, 1); // Blood red border
        this.background.strokeCircle(0, 0, 50);

        // Show camp icon
        this.iconText.setVisible(true);

        // Red glow to indicate danger
        this.glowGraphics = new Phaser.GameObjects.Graphics(this.scene);
        this.glowGraphics.lineStyle(6, 0xff0000, 0.5);
        this.glowGraphics.strokeCircle(0, 0, 55);
        this.add(this.glowGraphics);

        // Pulsing animation
        this.scene.tweens.add({
          targets: this.glowGraphics,
          alpha: { from: 0.3, to: 0.7 },
          duration: 1500,
          yoyo: true,
          repeat: -1,
        });

        this.difficultyText.setText(
          `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}${levelRange ? ` (${levelRange})` : ''}`
        );
        this.difficultyText.setColor(this.getDifficultyTextColor(difficulty));
        break;

      case 'completed':
        // Grayed out with checkmark
        this.background.fillStyle(0x4a4a4a, 1);
        this.background.fillCircle(0, 0, 50);
        this.background.lineStyle(3, 0x4caf50, 1); // Green border
        this.background.strokeCircle(0, 0, 50);

        // Show camp icon (dimmed)
        this.iconText.setVisible(true);
        this.iconText.setAlpha(0.5);

        this.difficultyText.setText('✅ Completed');
        this.difficultyText.setColor('#4caf50');
        break;
    }
  }

  /**
   * Get difficulty text color
   */
  private getDifficultyTextColor(difficulty: 'easy' | 'medium' | 'hard' | 'extreme'): string {
    const colors = {
      easy: '#4caf50',
      medium: '#ffa500',
      hard: '#ff4500',
      extreme: '#ff0000',
    };
    return colors[difficulty];
  }

  /**
   * Destroy node
   */
  destroy(): void {
    if (this.glowGraphics) {
      this.glowGraphics.destroy();
    }
    if (this.lockIcon) {
      this.lockIcon.destroy();
    }
    super.destroy();
  }
}

/**
 * Island Node Container
 *
 * Visual representation of an island on the world map.
 */
class IslandNode extends Phaser.GameObjects.Container {
  public readonly islandId: IslandType;
  private background: Phaser.GameObjects.Graphics;
  private nameText: Phaser.GameObjects.Text;
  private statusText: Phaser.GameObjects.Text;
  private glowGraphics?: Phaser.GameObjects.Graphics;
  private lockIcon?: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    islandId: IslandType,
    state: 'locked' | 'unlockable' | 'unlocked' | 'current'
  ) {
    super(scene, x, y);

    this.islandId = islandId;
    const config = ISLAND_CONFIG[islandId];

    // Background circle (island node)
    this.background = new Phaser.GameObjects.Graphics(scene);
    this.add(this.background);

    // Name text
    this.nameText = new Phaser.GameObjects.Text(scene, 0, 80, config.name, {
      fontSize: '16px',
      color: '#ffffff',
      fontFamily: 'monospace',
      align: 'center',
    });
    this.nameText.setOrigin(0.5, 0.5);
    this.add(this.nameText);

    // Status text (below name)
    this.statusText = new Phaser.GameObjects.Text(scene, 0, 100, '', {
      fontSize: '12px',
      color: '#aaaaaa',
      fontFamily: 'monospace',
      align: 'center',
    });
    this.statusText.setOrigin(0.5, 0.5);
    this.add(this.statusText);

    // Update visual state
    this.updateState(state);

    // Make interactive
    this.setSize(120, 120);
    this.setInteractive();

    scene.add.existing(this);
  }

  /**
   * Update island visual state
   */
  updateState(state: 'locked' | 'unlockable' | 'unlocked' | 'current'): void {
    this.background.clear();

    // Remove glow if exists
    if (this.glowGraphics) {
      this.glowGraphics.destroy();
      this.glowGraphics = undefined;
    }

    // Remove lock icon if exists
    if (this.lockIcon) {
      this.lockIcon.destroy();
      this.lockIcon = undefined;
    }

    switch (state) {
      case 'locked':
        // Grayscale circle with lock
        this.background.fillStyle(0x666666, 1);
        this.background.fillCircle(0, 0, 60);
        this.background.lineStyle(3, 0x333333, 1);
        this.background.strokeCircle(0, 0, 60);

        // Lock icon (emoji)
        this.lockIcon = new Phaser.GameObjects.Text(this.scene, 0, -10, '🔒', {
          fontSize: '32px',
        });
        this.lockIcon.setOrigin(0.5, 0.5);
        this.add(this.lockIcon);

        this.statusText.setText('???');
        this.statusText.setColor('#666666');
        break;

      case 'unlockable':
        // Full color with yellow glow
        this.background.fillStyle(0x4caf50, 1);
        this.background.fillCircle(0, 0, 60);
        this.background.lineStyle(3, 0xffeb3b, 1);
        this.background.strokeCircle(0, 0, 60);

        // Yellow glow
        this.glowGraphics = new Phaser.GameObjects.Graphics(this.scene);
        this.glowGraphics.lineStyle(6, 0xffeb3b, 0.5);
        this.glowGraphics.strokeCircle(0, 0, 65);
        this.add(this.glowGraphics);

        this.statusText.setText('Can Unlock');
        this.statusText.setColor('#ffeb3b');
        break;

      case 'unlocked':
        // Full color with checkmark
        this.background.fillStyle(0x2196f3, 1);
        this.background.fillCircle(0, 0, 60);
        this.background.lineStyle(3, 0x1976d2, 1);
        this.background.strokeCircle(0, 0, 60);

        this.statusText.setText('✅ Unlocked');
        this.statusText.setColor('#4caf50');
        break;

      case 'current':
        // Green glow, pulsing animation
        this.background.fillStyle(0x6b8e23, 1);
        this.background.fillCircle(0, 0, 60);
        this.background.lineStyle(3, 0x4caf50, 1);
        this.background.strokeCircle(0, 0, 60);

        // Pulsing glow
        this.glowGraphics = new Phaser.GameObjects.Graphics(this.scene);
        this.glowGraphics.lineStyle(8, 0x4caf50, 0.7);
        this.glowGraphics.strokeCircle(0, 0, 70);
        this.add(this.glowGraphics);

        // Pulsing animation
        this.scene.tweens.add({
          targets: this.glowGraphics,
          alpha: { from: 0.3, to: 0.9 },
          duration: 1000,
          yoyo: true,
          repeat: -1,
        });

        this.statusText.setText('You are here');
        this.statusText.setColor('#4caf50');
        break;
    }
  }

  /**
   * Destroy node
   */
  destroy(): void {
    if (this.glowGraphics) {
      this.glowGraphics.destroy();
    }
    if (this.lockIcon) {
      this.lockIcon.destroy();
    }
    super.destroy();
  }
}

/**
 * Raid location configuration
 */
interface RaidLocationConfig {
  id: string;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  levelRange: string;
  nearIsland: IslandType;
  offsetX: number; // Offset from island X
  offsetY: number; // Offset from island Y
  unlockRequirements?: {
    islandUnlocked?: IslandType;
    playerLevel?: number;
  };
}

/**
 * Static raid location configurations
 */
const RAID_LOCATIONS: RaidLocationConfig[] = [
  {
    id: 'village_1',
    name: 'Small Village',
    difficulty: 'easy',
    levelRange: '1-3',
    nearIsland: IslandType.GRAVEYARD_FARM,
    offsetX: 100,
    offsetY: -80,
  },
  {
    id: 'outpost_1',
    name: 'Guard Outpost',
    difficulty: 'easy',
    levelRange: '3-5',
    nearIsland: IslandType.CURSED_FOREST,
    offsetX: -120,
    offsetY: 60,
    unlockRequirements: { islandUnlocked: IslandType.CURSED_FOREST },
  },
  {
    id: 'lumber_mill',
    name: 'Lumber Mill',
    difficulty: 'medium',
    levelRange: '5-8',
    nearIsland: IslandType.CURSED_FOREST,
    offsetX: 80,
    offsetY: -100,
    unlockRequirements: { islandUnlocked: IslandType.CURSED_FOREST },
  },
  {
    id: 'swamp_fortress',
    name: 'Swamp Fortress',
    difficulty: 'medium',
    levelRange: '8-12',
    nearIsland: IslandType.BLOOD_SWAMP,
    offsetX: -100,
    offsetY: 80,
    unlockRequirements: { islandUnlocked: IslandType.BLOOD_SWAMP },
  },
  {
    id: 'mountain_keep',
    name: 'Mountain Keep',
    difficulty: 'hard',
    levelRange: '12-18',
    nearIsland: IslandType.HAUNTED_MOUNTAINS,
    offsetX: 90,
    offsetY: -70,
    unlockRequirements: { islandUnlocked: IslandType.HAUNTED_MOUNTAINS },
  },
  {
    id: 'cathedral',
    name: 'Cathedral',
    difficulty: 'hard',
    levelRange: '15-20',
    nearIsland: IslandType.HAUNTED_MOUNTAINS,
    offsetX: -110,
    offsetY: 90,
    unlockRequirements: { islandUnlocked: IslandType.HAUNTED_MOUNTAINS, playerLevel: 15 },
  },
  {
    id: 'necropolis_gates',
    name: 'Necropolis Gates',
    difficulty: 'extreme',
    levelRange: '20-25',
    nearIsland: IslandType.NECROPOLIS,
    offsetX: -130,
    offsetY: -60,
    unlockRequirements: { islandUnlocked: IslandType.NECROPOLIS },
  },
  {
    id: 'royal_castle',
    name: 'Royal Castle',
    difficulty: 'extreme',
    levelRange: '25+',
    nearIsland: IslandType.NECROPOLIS,
    offsetX: 100,
    offsetY: 100,
    unlockRequirements: { islandUnlocked: IslandType.NECROPOLIS, playerLevel: 25 },
  },
];

/**
 * WorldScene
 *
 * Main world map scene for island navigation.
 */
export class WorldScene extends BaseScene {
  private islands: Map<IslandType, IslandNode> = new Map();
  private raidLocations: Map<string, RaidLocationNode> = new Map();
  private connectionLines: Phaser.GameObjects.Graphics;
  private oceanBackground?: Phaser.GameObjects.TileSprite;
  private fogLayers: Phaser.GameObjects.Graphics[] = [];

  constructor() {
    super('WorldScene');
  }

  /**
   * Preload assets
   */
  preload(): void {
    // TODO: Load island sprites, ocean texture, etc.
    // For now, using procedural graphics
  }

  /**
   * Create scene
   */
  create(): void {
    super.create();

    // Set world bounds (larger than camera for scrolling)
    const worldWidth = 1400;
    const worldHeight = 800;
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);

    // Create ocean background
    this.createOceanBackground(worldWidth, worldHeight);

    // Create fog effects
    this.createFogLayers(worldWidth, worldHeight);

    // Create connection lines between islands
    this.connectionLines = this.add.graphics();
    this.drawConnectionLines();

    // Create island nodes
    this.createIslandNodes();

    // Create raid location nodes
    this.createRaidLocationNodes();

    // Create player character (placeholder until NecromancerContainer ready)
    this.createPlayer();

    // Set camera bounds and follow player
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
    if (this.player) {
      this.setCameraFollow(this.player);
    }

    // Register dock/portal interactables at each island
    this.registerIslandPortals();
  }

  /**
   * Create dark ocean background
   */
  private createOceanBackground(width: number, height: number): void {
    // Create dark blue ocean
    const oceanGraphics = this.add.graphics();
    oceanGraphics.fillStyle(0x0d1b2a, 1); // Dark blue
    oceanGraphics.fillRect(0, 0, width, height);

    // Add wave pattern (tiled sprite for animation)
    // TODO: Replace with actual ocean texture when available
    const waveGraphics = this.make.graphics({ x: 0, y: 0 });
    waveGraphics.fillStyle(0x1b263b, 0.3);
    for (let i = 0; i < 10; i++) {
      waveGraphics.fillCircle(
        Math.random() * width,
        Math.random() * height,
        20 + Math.random() * 30
      );
    }

    // Animate waves (simple parallax scroll)
    this.tweens.add({
      targets: waveGraphics,
      alpha: { from: 0.2, to: 0.5 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
    });
  }

  /**
   * Create fog layers
   */
  private createFogLayers(width: number, height: number): void {
    // Create 3 fog layers with different speeds for parallax
    for (let i = 0; i < 3; i++) {
      const fog = this.add.graphics();
      fog.fillStyle(0x415a77, 0.1 + i * 0.05);

      // Draw fog patches
      for (let j = 0; j < 5; j++) {
        fog.fillCircle(Math.random() * width, Math.random() * height, 100 + Math.random() * 200);
      }

      this.fogLayers.push(fog);

      // Animate fog (slow drift)
      this.tweens.add({
        targets: fog,
        x: -width,
        duration: 20000 + i * 5000,
        repeat: -1,
        onRepeat: () => {
          fog.x = width;
        },
      });
    }
  }

  /**
   * Draw connection lines between islands
   */
  private drawConnectionLines(): void {
    this.connectionLines.clear();
    this.connectionLines.lineStyle(2, 0x415a77, 0.5);
    this.connectionLines.setDepth(-1); // Behind islands

    const order = [
      IslandType.GRAVEYARD_FARM,
      IslandType.CURSED_FOREST,
      IslandType.BLOOD_SWAMP,
      IslandType.HAUNTED_MOUNTAINS,
      IslandType.NECROPOLIS,
    ];

    // Draw dotted lines connecting islands in sequence
    for (let i = 0; i < order.length - 1; i++) {
      const from = ISLAND_CONFIG[order[i]].mapPosition;
      const to = ISLAND_CONFIG[order[i + 1]].mapPosition;

      // Draw dotted line
      const steps = 20;
      for (let j = 0; j < steps; j += 2) {
        const t1 = j / steps;
        const t2 = (j + 1) / steps;
        const x1 = from.x + (to.x - from.x) * t1;
        const y1 = from.y + (to.y - from.y) * t1;
        const x2 = from.x + (to.x - from.x) * t2;
        const y2 = from.y + (to.y - from.y) * t2;

        this.connectionLines.moveTo(x1, y1);
        this.connectionLines.lineTo(x2, y2);
      }
    }

    this.connectionLines.strokePath();
  }

  /**
   * Create island nodes
   */
  private createIslandNodes(): void {
    const currentIsland =
      this.gameState?.world?.islands?.currentIsland || IslandType.GRAVEYARD_FARM;
    const unlockedIslands = this.gameState?.world?.islands?.unlockedIslands || [
      IslandType.GRAVEYARD_FARM,
    ];

    for (const islandType of Object.values(IslandType)) {
      const config = ISLAND_CONFIG[islandType];
      const { x, y } = config.mapPosition;

      // Determine visual state
      let state: 'locked' | 'unlockable' | 'unlocked' | 'current';
      if (islandType === currentIsland) {
        state = 'current';
      } else if (unlockedIslands.includes(islandType)) {
        state = 'unlocked';
      } else {
        // Check if unlockable
        const status = getIslandUnlockStatus(islandType, this.gameState);
        state = status.meetsRequirements && status.canAffordUnlock ? 'unlockable' : 'locked';
      }

      const node = new IslandNode(this, x, y, islandType, state);
      this.islands.set(islandType, node);

      // Handle click on island node
      node.on('pointerdown', () => {
        this.onIslandClicked(islandType);
      });

      // Hover effects
      node.on('pointerover', () => {
        if (state !== 'locked') {
          this.input.setDefaultCursor('pointer');
        }
      });

      node.on('pointerout', () => {
        this.input.setDefaultCursor('default');
      });
    }
  }

  /**
   * Create raid location nodes
   */
  private createRaidLocationNodes(): void {
    const unlockedIslands = this.gameState?.world?.islands?.unlockedIslands || [
      IslandType.GRAVEYARD_FARM,
    ];
    const playerLevel = this.gameState?.player?.level || 1;
    const completedRaids = this.gameState?.combat?.completedRaids || [];

    RAID_LOCATIONS.forEach((config) => {
      // Get island position
      const islandConfig = ISLAND_CONFIG[config.nearIsland];
      const islandPos = islandConfig.mapPosition;

      // Calculate raid location position (offset from island)
      const x = islandPos.x + config.offsetX;
      const y = islandPos.y + config.offsetY;

      // Determine state
      let state: 'locked' | 'unlocked' | 'completed';
      if (completedRaids.includes(config.id)) {
        state = 'completed';
      } else {
        // Check unlock requirements
        const requirements = config.unlockRequirements;
        let isUnlocked = true;

        if (requirements) {
          if (requirements.islandUnlocked && !unlockedIslands.includes(requirements.islandUnlocked)) {
            isUnlocked = false;
          }
          if (requirements.playerLevel && playerLevel < requirements.playerLevel) {
            isUnlocked = false;
          }
        }

        state = isUnlocked ? 'unlocked' : 'locked';
      }

      // Create raid location node
      const node = new RaidLocationNode(this, x, y, config.id, {
        name: config.name,
        difficulty: config.difficulty,
        levelRange: config.levelRange,
        state,
      });

      this.raidLocations.set(config.id, node);

      // Handle click on raid location
      node.on('pointerdown', () => {
        if (state !== 'locked') {
          this.onRaidLocationClicked(config.id, config);
        }
      });

      // Hover effects
      node.on('pointerover', () => {
        if (state !== 'locked') {
          this.input.setDefaultCursor('pointer');
        }
      });

      node.on('pointerout', () => {
        this.input.setDefaultCursor('default');
      });
    });
  }

  /**
   * Handle raid location click
   */
  private onRaidLocationClicked(locationId: string, config: RaidLocationConfig): void {
    console.log(`Raid location clicked: ${locationId}`);

    // Dispatch to React UI to open TargetSelectionUI
    if (this.gameService) {
      this.gameService.send({
        type: 'ui.openTargetSelection',
        payload: {
          locationId,
          name: config.name,
          difficulty: config.difficulty,
          levelRange: config.levelRange,
        },
      });
    }
  }

  /**
   * Create player character (placeholder)
   */
  private createPlayer(): void {
    const currentIsland =
      this.gameState?.world?.islands?.currentIsland || IslandType.GRAVEYARD_FARM;
    const config = ISLAND_CONFIG[currentIsland];
    const { x, y } = config.mapPosition;

    // Create placeholder player (simple circle)
    // TODO: Replace with NecromancerContainer when Phase 2 complete
    const playerGraphics = this.add.graphics();
    playerGraphics.fillStyle(0x8b0000, 1); // Blood red
    playerGraphics.fillCircle(0, 0, 15);
    playerGraphics.lineStyle(2, 0xffffff, 1);
    playerGraphics.strokeCircle(0, 0, 15);

    const playerContainer = this.add.container(x, y - 100, [playerGraphics]);
    this.player = playerContainer;

    // Add physics body for movement
    this.physics.world.enable(playerContainer);
  }

  /**
   * Register portal interactables at each island and raid locations
   */
  private registerIslandPortals(): void {
    // Register island portals
    for (const [islandType, node] of this.islands) {
      this.registerInteractable({
        id: `portal_${islandType}`,
        type: 'portal',
        x: node.x,
        y: node.y,
        sprite: node,
      });
    }

    // Register raid locations as interactables
    for (const [locationId, node] of this.raidLocations) {
      this.registerInteractable({
        id: `raid_${locationId}`,
        type: 'npc', // Using 'npc' type for raid locations (enemy camps)
        x: node.x,
        y: node.y,
        sprite: node,
      });
    }
  }

  /**
   * Handle island node click
   */
  private onIslandClicked(islandId: IslandType): void {
    console.log(`Island clicked: ${islandId}`);

    // Dispatch to React UI to open TravelModal
    // This will be handled by the game service
    if (this.gameService) {
      this.gameService.send({
        type: 'ui.openTravelModal',
        payload: { island: islandId },
      });
    }
  }

  /**
   * Show interaction prompt (override from BaseScene)
   */
  protected showInteractionPrompt(interactable: Interactable): void {
    let action = 'Travel';
    if (interactable.type === 'npc' && interactable.id.startsWith('raid_')) {
      action = 'Attack';
    }

    // Emit to React UI to show prompt
    if (this.gameService) {
      this.gameService.send({
        type: 'ui.showProximityPrompt',
        payload: {
          action,
          interactableId: interactable.id,
        },
      });
    }
  }

  /**
   * Hide interaction prompt (override from BaseScene)
   */
  protected hideInteractionPrompt(): void {
    // Emit to React UI to hide prompt
    if (this.gameService) {
      this.gameService.send({
        type: 'ui.hideProximityPrompt',
      });
    }
  }

  /**
   * Handle interaction with portal or raid location
   */
  protected onInteract(interactable: Interactable): void {
    if (interactable.type === 'portal') {
      const islandId = interactable.id.replace('portal_', '') as IslandType;
      this.onIslandClicked(islandId);
    } else if (interactable.type === 'npc' && interactable.id.startsWith('raid_')) {
      const locationId = interactable.id.replace('raid_', '');
      const config = RAID_LOCATIONS.find((r) => r.id === locationId);
      if (config) {
        this.onRaidLocationClicked(locationId, config);
      }
    }
  }

  /**
   * Update scene
   */
  update(time: number, delta: number): void {
    super.update(time, delta);

    // Update island states (if unlocked status changed)
    // This would be triggered by game state changes
  }

  /**
   * Cleanup on shutdown
   */
  shutdown(): void {
    super.shutdown();

    // Clear islands
    for (const node of this.islands.values()) {
      node.destroy();
    }
    this.islands.clear();

    // Clear raid locations
    for (const node of this.raidLocations.values()) {
      node.destroy();
    }
    this.raidLocations.clear();

    // Clear fog
    for (const fog of this.fogLayers) {
      fog.destroy();
    }
    this.fogLayers = [];

    if (this.connectionLines) {
      this.connectionLines.destroy();
    }
  }
}

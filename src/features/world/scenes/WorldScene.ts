/**
 * WorldScene - Island Map View
 *
 * Phaser scene that displays the world map showing all 5 islands.
 * Players can select and travel between unlocked islands from this view.
 *
 * Scene Lifecycle:
 * - Entered when: Player clicks TravelButton in BottomBar (switches to WORLD mode)
 * - Shows: Island map with 5 island nodes, unlock status, and travel UI
 * - Exited when: Player selects an island and confirms travel → returns to FARM mode
 *
 * Island System:
 * 1. GRAVEYARD_FARM (starter island - always unlocked)
 * 2. CURSED_FOREST (unlocked via progression)
 * 3. BLOOD_SWAMP (unlocked via progression)
 * 4. HAUNTED_MOUNTAINS (unlocked via progression)
 * 5. NECROPOLIS (final island - highest unlock requirements)
 *
 * Visual Design:
 * - Dark background with fog/mist effects
 * - 5 island nodes positioned across the map
 * - Paths connecting unlocked islands
 * - Locked islands shown as silhouettes/fog
 * - Current island highlighted
 *
 * Interactions:
 * - Click island node → show TravelModal (React UI overlay)
 * - TravelModal displays island info, unlock requirements, travel cost
 * - Confirm travel → emit world.travelToIsland event → return to FARM mode
 *
 * @see LAYOUT-CORE.md for scene transition architecture
 * @see META/PHASE-2.5-TECHNICAL-CLEANUP.md for WORLD mode integration
 * @see Zombie-Farm-PRD.md Section 8.2 for island unlock progression
 *
 * TODO Phase 3: Implement full world map rendering
 * - Load island map tilemap/sprites
 * - Render island nodes with unlock states
 * - Add path connections between islands
 * - Implement island selection UI
 * - Add ambient effects (fog, particles)
 * - Implement camera pan/zoom
 */

import Phaser from 'phaser';

export class WorldScene extends Phaser.Scene {
  constructor() {
    super({ key: 'WorldScene' });
  }

  /**
   * Preload Phase
   *
   * Load assets needed for world map.
   *
   * TODO Phase 3:
   * - Load world map background
   * - Load island node sprites (locked/unlocked states)
   * - Load path/connection sprites
   * - Load ambient effect textures
   */
  preload() {
    console.log('[WorldScene] Preloading world map assets...');

    // TODO: Load world map assets
    // this.load.image('worldMapBg', 'assets/world/world-map-bg.png');
    // this.load.atlas('islandNodes', 'assets/world/island-nodes.png', 'assets/world/island-nodes.json');
    // this.load.image('islandPath', 'assets/world/island-path.png');
  }

  /**
   * Create Phase
   *
   * Initialize world map scene.
   *
   * TODO Phase 3:
   * - Render world map background
   * - Create island nodes at positions
   * - Add path connections
   * - Set up click handlers for island selection
   * - Add ambient effects
   * - Position camera
   */
  create() {
    console.log('[WorldScene] Creating world map scene...');

    // Get scene dimensions
    const { width, height } = this.scale;
    const centerX = width / 2;
    const centerY = height / 2;

    // Placeholder: Dark background
    this.cameras.main.setBackgroundColor('#1a1a2e');

    // Placeholder: Title text
    const titleText = this.add
      .text(centerX, 100, 'World Map - Island Travel', {
        fontSize: '48px',
        color: '#00ff00',
        fontFamily: 'Arial',
      })
      .setOrigin(0.5);

    // Placeholder: Instructions
    const instructionsText = this.add
      .text(centerX, 200, 'Coming in Phase 3\n\nClick to return to farm', {
        fontSize: '24px',
        color: '#aaaaaa',
        fontFamily: 'Arial',
        align: 'center',
      })
      .setOrigin(0.5);

    // Placeholder: Island positions (for future implementation)
    const islandPositions = [
      { x: centerX - 400, y: centerY, label: 'Graveyard Farm' },
      { x: centerX - 200, y: centerY - 150, label: 'Cursed Forest' },
      { x: centerX, y: centerY + 100, label: 'Blood Swamp' },
      { x: centerX + 200, y: centerY - 100, label: 'Haunted Mountains' },
      { x: centerX + 400, y: centerY, label: 'Necropolis' },
    ];

    // Placeholder: Simple island markers
    islandPositions.forEach((pos, index) => {
      const circle = this.add.circle(pos.x, pos.y, 40, 0x00ff00, 0.5);
      const text = this.add
        .text(pos.x, pos.y + 60, pos.label, {
          fontSize: '16px',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      // Make interactive
      circle.setInteractive({ useHandCursor: true });
      circle.on('pointerdown', () => {
        console.log(`[WorldScene] Island clicked: ${pos.label}`);
        // TODO: Emit event to show TravelModal
        // TODO: Handle island selection and travel
      });
    });

    // Temporary: Click anywhere to return to farm
    this.input.on('pointerdown', () => {
      console.log('[WorldScene] Returning to farm (placeholder)');
      // TODO Phase 3: Remove this and implement proper island selection
      // For now, just log - game mode transition handled by GameProvider
    });
  }

  /**
   * Update Phase
   *
   * Update world map each frame.
   *
   * TODO Phase 3:
   * - Update ambient animations (fog, particles)
   * - Update island node animations (pulse effects for available islands)
   * - Handle camera movement if applicable
   *
   * @param time - Total elapsed time (ms)
   * @param delta - Time since last frame (ms)
   */
  update(time: number, delta: number) {
    // TODO Phase 3: Update animations and effects
  }

  /**
   * Shutdown Phase
   *
   * Clean up when leaving world scene.
   */
  shutdown() {
    console.log('[WorldScene] Shutting down world map scene...');

    // Clean up event listeners
    this.input.removeAllListeners();

    // TODO Phase 3: Clean up any resources
  }
}

/**
 * ProximityDetector
 *
 * Detects when the player is near interactable objects.
 * Returns the nearest interactable within interaction radius.
 *
 * @module features/game/lib
 */

export interface Position {
  x: number;
  y: number;
}

export interface Interactable {
  id: string;
  type: string;
  x: number;
  y: number;
  [key: string]: any;
}

/**
 * ProximityDetector Class
 *
 * Finds nearest interactable object within interaction radius.
 */
export class ProximityDetector {
  private interactionRadius: number;

  /**
   * @param interactionRadius - Maximum distance for interaction (in pixels)
   */
  constructor(interactionRadius: number = 32) {
    this.interactionRadius = interactionRadius;
  }

  /**
   * Find nearest interactable object to player
   *
   * @param playerPos - Player position
   * @param interactables - List of interactable objects
   * @returns Nearest interactable or undefined if none within radius
   */
  findNearest(playerPos: Position, interactables: Interactable[]): Interactable | undefined {
    let nearest: Interactable | undefined;
    let minDistance = Infinity;

    for (const obj of interactables) {
      const distance = this.getDistance(playerPos, obj);

      if (distance < minDistance && distance <= this.interactionRadius) {
        minDistance = distance;
        nearest = obj;
      }
    }

    return nearest;
  }

  /**
   * Check if position is within interaction radius of target
   *
   * @param pos1 - First position
   * @param pos2 - Second position
   * @returns True if within interaction radius
   */
  isWithinRange(pos1: Position, pos2: Position): boolean {
    const distance = this.getDistance(pos1, pos2);
    return distance <= this.interactionRadius;
  }

  /**
   * Get distance between two positions (Euclidean distance)
   *
   * @param pos1 - First position
   * @param pos2 - Second position
   * @returns Distance in pixels
   */
  private getDistance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Get all interactables within radius
   *
   * @param playerPos - Player position
   * @param interactables - List of interactable objects
   * @returns Array of interactables within radius
   */
  findAllInRange(playerPos: Position, interactables: Interactable[]): Interactable[] {
    return interactables.filter((obj) => {
      const distance = this.getDistance(playerPos, obj);
      return distance <= this.interactionRadius;
    });
  }

  /**
   * Update interaction radius
   */
  setRadius(radius: number): void {
    this.interactionRadius = radius;
  }

  /**
   * Get current interaction radius
   */
  getRadius(): number {
    return this.interactionRadius;
  }
}

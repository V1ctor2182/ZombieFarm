/**
 * Typed Selector Hooks
 *
 * Type-safe convenience hooks for accessing specific branches of the game state.
 * These hooks provide cleaner, more maintainable access patterns compared to
 * direct useGameSelector calls.
 *
 * All hooks are re-exported from GameProvider for backward compatibility.
 * This file serves as the canonical documentation for typed selectors.
 *
 * @see META/PHASE-2.5-TECHNICAL-CLEANUP.md for migration plan
 * @see src/features/game/GameProvider.tsx for hook implementations
 */

import { useGameSelector } from '../GameProvider';
import type { CombatState } from '@/types/combat';
import type { UIState } from '@/types/ui';
import { IslandType } from '@/types/island';

// Re-export existing hooks from GameProvider for centralized access
export {
  usePlayer,
  useInventory,
  useFarm,
  useFarmState,
  useCombat,
  useTime,
  useUIState,
  useWorldState,
  useGameMode,
} from '../GameProvider';

/**
 * useCurrencies Hook
 *
 * Returns currencies from inventory.
 * Convenience hook for quick currency access.
 *
 * @returns Currencies (darkCoins, soulEssence)
 *
 * @example
 * ```tsx
 * function CurrencyDisplay() {
 *   const { darkCoins, soulEssence } = useCurrencies();
 *   return (
 *     <div>
 *       <p>Dark Coins: {darkCoins}</p>
 *       <p>Soul Essence: {soulEssence}</p>
 *     </div>
 *   );
 * }
 * ```
 */
export function useCurrencies() {
  return useGameSelector((state) => state.context.inventory.currencies);
}

/**
 * useDarkCoins Hook
 *
 * Returns current Dark Coins amount.
 *
 * @returns Dark Coins count
 *
 * @example
 * ```tsx
 * function CoinDisplay() {
 *   const darkCoins = useDarkCoins();
 *   return <div>Dark Coins: {darkCoins}</div>;
 * }
 * ```
 */
export function useDarkCoins(): number {
  return useGameSelector((state) => state.context.inventory.currencies.darkCoins);
}

/**
 * useSoulEssence Hook
 *
 * Returns current Soul Essence amount.
 *
 * @returns Soul Essence count
 *
 * @example
 * ```tsx
 * function EssenceDisplay() {
 *   const soulEssence = useSoulEssence();
 *   return <div>Soul Essence: {soulEssence}</div>;
 * }
 * ```
 */
export function useSoulEssence(): number {
  return useGameSelector((state) => state.context.inventory.currencies.soulEssence);
}

/**
 * useCurrentIsland Hook
 *
 * Returns the current island the player is on.
 *
 * @returns Current island type
 *
 * @example
 * ```tsx
 * function IslandDisplay() {
 *   const island = useCurrentIsland();
 *   return <div>Current Island: {island}</div>;
 * }
 * ```
 */
export function useCurrentIsland(): IslandType {
  return useGameSelector((state) => state.context.world.currentIsland);
}

/**
 * usePlayerLevel Hook
 *
 * Returns the player's current level.
 *
 * @returns Player level
 *
 * @example
 * ```tsx
 * function LevelDisplay() {
 *   const level = usePlayerLevel();
 *   return <div>Level: {level}</div>;
 * }
 * ```
 */
export function usePlayerLevel(): number {
  return useGameSelector((state) => state.context.player.level);
}

/**
 * usePlayerXP Hook
 *
 * Returns player's current XP and XP to next level.
 *
 * @returns { xp, xpToNextLevel }
 *
 * @example
 * ```tsx
 * function XPBar() {
 *   const { xp, xpToNextLevel } = usePlayerXP();
 *   const progress = (xp / xpToNextLevel) * 100;
 *   return <ProgressBar value={progress} />;
 * }
 * ```
 */
export function usePlayerXP() {
  return useGameSelector((state) => ({
    xp: state.context.player.xp,
    xpToNextLevel: state.context.player.xpToNextLevel,
  }));
}

/**
 * useActiveModal Hook
 *
 * Returns the currently active modal (if any).
 *
 * @returns Active modal or null
 *
 * @example
 * ```tsx
 * function ModalLayer() {
 *   const modal = useActiveModal();
 *   if (!modal) return null;
 *   return <Modal type={modal.type} data={modal.data} />;
 * }
 * ```
 */
export function useActiveModal() {
  return useGameSelector((state) => state.context.ui.activeModal);
}

/**
 * useNotifications Hook
 *
 * Returns current notification list.
 *
 * @returns Array of active notifications
 *
 * @example
 * ```tsx
 * function NotificationContainer() {
 *   const notifications = useNotifications();
 *   return (
 *     <div>
 *       {notifications.map(n => <Notification key={n.id} {...n} />)}
 *     </div>
 *   );
 * }
 * ```
 */
export function useNotifications() {
  return useGameSelector((state) => state.context.ui.notifications);
}

/**
 * useIsDaytime Hook
 *
 * Returns whether it's currently daytime.
 *
 * @returns True if daytime, false if nighttime
 *
 * @example
 * ```tsx
 * function TimeIndicator() {
 *   const isDaytime = useIsDaytime();
 *   return <div>{isDaytime ? '☀️ Day' : '🌙 Night'}</div>;
 * }
 * ```
 */
export function useIsDaytime(): boolean {
  return useGameSelector((state) => state.context.time.isDaytime);
}

/**
 * useWeather Hook
 *
 * Returns the current weather condition.
 *
 * @returns Current weather
 *
 * @example
 * ```tsx
 * function WeatherDisplay() {
 *   const weather = useWeather();
 *   return <div>Weather: {weather}</div>;
 * }
 * ```
 */
export function useWeather() {
  return useGameSelector((state) => state.context.time.weather);
}

/**
 * useActivePanels Hook
 *
 * Returns list of currently active UI panels.
 *
 * @returns Array of active panel IDs
 *
 * @example
 * ```tsx
 * function PanelManager() {
 *   const panels = useActivePanels();
 *   return (
 *     <div>
 *       {panels.map(id => <Panel key={id} panelId={id} />)}
 *     </div>
 *   );
 * }
 * ```
 */
export function useActivePanels() {
  return useGameSelector((state) => state.context.ui.activePanels);
}

/**
 * useZombieCapacity Hook
 *
 * Returns current zombie capacity info (active count, max capacity).
 *
 * @returns { current, max }
 *
 * @example
 * ```tsx
 * function CapacityDisplay() {
 *   const { current, max } = useZombieCapacity();
 *   return <div>Zombies: {current} / {max}</div>;
 * }
 * ```
 */
export function useZombieCapacity() {
  return useGameSelector((state) => ({
    current: state.context.farm.activeZombieIds.length,
    max: state.context.farm.capacity.max,
  }));
}

/**
 * useCryptZombies Hook
 *
 * Returns list of zombie IDs stored in the Crypt.
 *
 * @returns Array of zombie IDs in Crypt
 *
 * @example
 * ```tsx
 * function CryptDisplay() {
 *   const cryptZombies = useCryptZombies();
 *   return <div>Crypt Storage: {cryptZombies.length}</div>;
 * }
 * ```
 */
export function useCryptZombies() {
  return useGameSelector((state) => state.context.farm.cryptZombieIds);
}

/**
 * useSettings Hook
 *
 * Returns game settings (audio, graphics, gameplay).
 *
 * @returns Settings state
 *
 * @example
 * ```tsx
 * function SettingsPanel() {
 *   const settings = useSettings();
 *   return (
 *     <div>
 *       <p>Music: {settings.audio.musicVolume}%</p>
 *       <p>Quality: {settings.graphics.quality}</p>
 *     </div>
 *   );
 * }
 * ```
 */
export function useSettings() {
  return useGameSelector((state) => state.context.settings);
}

/**
 * Type Guards and Helpers
 */

/**
 * isCombatActive
 *
 * Type guard to check if combat state is active (not null).
 *
 * @param combat - Combat state from useCombat()
 * @returns True if combat is active
 *
 * @example
 * ```tsx
 * function BattleUI() {
 *   const combat = useCombat();
 *
 *   if (!isCombatActive(combat)) {
 *     return <div>No active battle</div>;
 *   }
 *
 *   // TypeScript now knows combat is CombatState (not null)
 *   return <div>Battle ID: {combat.battleId}</div>;
 * }
 * ```
 */
export function isCombatActive(combat: CombatState | null): combat is CombatState {
  return combat !== null;
}

/**
 * hasActiveModal
 *
 * Type guard to check if a modal is active.
 *
 * @param modal - Modal from useActiveModal()
 * @returns True if modal is active
 */
export function hasActiveModal(modal: UIState['activeModal']): modal is NonNullable<UIState['activeModal']> {
  return modal !== null;
}

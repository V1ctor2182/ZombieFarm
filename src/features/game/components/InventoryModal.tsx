/**
 * InventoryModal Component
 *
 * Full-screen modal for viewing and managing inventory.
 * Shows all items organized by category (seeds, resources, items).
 *
 * Features:
 * - Tab system for categories (Seeds, Resources, Items)
 * - Item grid display with counts
 * - Search/filter functionality (future)
 * - Item details on click (future)
 *
 * @module features/game/components
 */

import React, { useState } from 'react';
import { Modal } from '@components/ui/Modal';
import { Tabs } from '@components/ui/Tabs';
import { Box } from '@components/ui/Box';
import { Label } from '@components/ui/Label';
import { useInventory } from '../GameProvider';
import { Resource, Currency, SeedType } from '@types/resources';

export interface InventoryModalProps {
  /** Is modal open? */
  open: boolean;
  /** Close modal callback */
  onClose: () => void;
}

/**
 * InventoryModal component
 */
export const InventoryModal: React.FC<InventoryModalProps> = ({ open, onClose }) => {
  const inventory = useInventory();
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  // Format resource/seed names for display
  const formatName = (key: string): string => {
    return key
      .replace(/([A-Z])/g, ' $1') // Add space before capitals
      .replace(/^./, (str) => str.toUpperCase()) // Capitalize first letter
      .trim();
  };

  // Seeds Tab
  const seedsTab = (
    <div className="grid grid-cols-4 gap-4 p-4">
      {Object.entries(inventory.seeds).map(([seedType, count]) => {
        if (count === 0) return null;
        return (
          <div
            key={seedType}
            className="flex flex-col items-center space-y-2 p-4 bg-dark-surface rounded hover:bg-dark-bg cursor-pointer"
            onClick={() => setSelectedItem(seedType)}
          >
            <div className="text-4xl">🌱</div>
            <Label type="default">{count}</Label>
            <span className="text-xs text-dark-text text-center">{formatName(seedType)}</span>
          </div>
        );
      })}
      {Object.values(inventory.seeds).every((v) => v === 0) && (
        <div className="col-span-4 text-center text-dark-textDim p-8">No seeds in inventory</div>
      )}
    </div>
  );

  // Resources Tab
  const resourcesTab = (
    <div className="grid grid-cols-4 gap-4 p-4">
      {Object.entries(inventory.resources).map(([resource, count]) => {
        if (count === 0) return null;

        // Get icon for resource type
        const getResourceIcon = (res: string): string => {
          if (res.includes('wood')) return '🪵';
          if (res.includes('bone')) return '🦴';
          if (res.includes('water')) return '💧';
          if (res.includes('dust') || res.includes('dirt')) return '🪨';
          if (res.includes('soul') || res.includes('fragment')) return '✨';
          if (res.includes('meat')) return '🍖';
          if (res.includes('brain')) return '🧠';
          return '📦';
        };

        return (
          <div
            key={resource}
            className="flex flex-col items-center space-y-2 p-4 bg-dark-surface rounded hover:bg-dark-bg cursor-pointer"
            onClick={() => setSelectedItem(resource)}
          >
            <div className="text-4xl">{getResourceIcon(resource)}</div>
            <Label type="default">{count}</Label>
            <span className="text-xs text-dark-text text-center">{formatName(resource)}</span>
          </div>
        );
      })}
      {Object.values(inventory.resources).every((v) => v === 0) && (
        <div className="col-span-4 text-center text-dark-textDim p-8">
          No resources in inventory
        </div>
      )}
    </div>
  );

  // Currencies Tab (merged with resources for simplicity)
  const currenciesSection = (
    <div className="flex justify-center space-x-8 p-4 mb-4 bg-dark-surface rounded">
      <div className="flex items-center space-x-2">
        <span className="text-2xl">💰</span>
        <Label type="warning">Dark Coins: {inventory.currencies.darkCoins.toLocaleString()}</Label>
      </div>
      <div className="flex items-center space-x-2">
        <span className="text-2xl">👻</span>
        <Label type="necro">Soul Essence: {inventory.currencies.soulEssence.toLocaleString()}</Label>
      </div>
    </div>
  );

  // Items Tab (future)
  const itemsTab = (
    <div className="p-4 text-center text-dark-textDim">
      <p>No special items yet</p>
      <p className="text-sm mt-2">(Equipment and collectibles will appear here)</p>
    </div>
  );

  return (
    <Modal open={open} onClose={onClose} title="Inventory" size="xl">
      {/* Currencies at top */}
      {currenciesSection}

      {/* Tabbed inventory */}
      <Tabs
        tabs={[
          { id: 'seeds', label: 'Seeds', content: seedsTab },
          { id: 'resources', label: 'Resources', content: resourcesTab },
          { id: 'items', label: 'Items', content: itemsTab },
        ]}
        defaultTab="seeds"
      />

      {/* Item Details (future) */}
      {selectedItem && (
        <div className="mt-4 p-4 bg-dark-surface rounded">
          <h3 className="text-dark-text font-bold mb-2">{formatName(selectedItem)}</h3>
          <p className="text-sm text-dark-textDim">
            Item details will be shown here (description, uses, actions).
          </p>
        </div>
      )}
    </Modal>
  );
};

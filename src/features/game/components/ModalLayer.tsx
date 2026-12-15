/**
 * ModalLayer Component
 *
 * Portal layer for rendering modals outside the main DOM tree.
 * Subscribes to UIState.activeModal to determine which modal to render.
 *
 * @module features/game/components
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */

import React from 'react';
import { createPortal } from 'react-dom';
import { useUIState } from '../GameProvider';
import { PlantModal } from '@features/farm/components/PlantModal';

/**
 * ModalLayer component - renders active modals via portal.
 */
export const ModalLayer: React.FC = () => {
  const uiState = useUIState();
  const activeModal = uiState.activeModal;

  // Create portal container
  const portalRoot = React.useMemo(() => {
    if (!document.body) {
      return null;
    }
    let root = document.body.querySelector('[data-modal-layer]');
    if (!root) {
      root = document.createElement('div');
      root.setAttribute('data-modal-layer', 'true');
      root.setAttribute('role', 'region');
      root.setAttribute('aria-label', 'Modal Layer');
      const computedZIndex = '50';
      root.setAttribute('style', `z-index: ${computedZIndex}`);
      document.body.appendChild(root);
    }
    return root;
  }, []);

  // Cleanup portal on unmount
  React.useEffect(() => {
    return () => {
      const root = document.body?.querySelector('[data-modal-layer]');
      if (root && root.childNodes.length === 0) {
        root.remove();
      }
    };
  }, []);

  // Can't render portal without container
  if (!portalRoot) {
    return null;
  }

  // Render nothing if no active modal
  if (!activeModal) {
    return createPortal(null, portalRoot);
  }

  // Render appropriate modal based on type
  const renderModal = () => {
    switch (activeModal) {
      case 'plant':
        return <PlantModal />;
      // Future modals:
      // case 'zombieDetails': return <ZombieDetailsModal />;
      // case 'settings': return <SettingsModal />;
      default:
        return null;
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">{renderModal()}</div>,
    portalRoot
  );
};

/**
 * NotificationStack Component
 *
 * Portal layer for rendering notification toasts outside the main DOM tree.
 * Subscribes to UIState.notifications to render active toasts.
 * Positioned at top-right of viewport with vertical stacking.
 *
 * @module features/game/components
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */

import React from 'react';
import { createPortal } from 'react-dom';
import { useUIState } from '../GameProvider';
import { Toast } from '@components/ui/Toast';

/**
 * NotificationStack component - renders notifications via portal.
 */
export const NotificationStack: React.FC = () => {
  const uiState = useUIState();
  const notifications = uiState.notifications;

  // Create portal container
  const portalRoot = React.useMemo(() => {
    if (!document.body) {
      return null;
    }
    let root = document.body.querySelector('[data-notification-stack]');
    if (!root) {
      root = document.createElement('div');
      root.setAttribute('data-notification-stack', 'true');
      root.setAttribute('class', 'fixed top-20 right-4 z-50 space-y-2');
      root.setAttribute('aria-live', 'polite');
      root.setAttribute('aria-label', 'Notifications');
      document.body.appendChild(root);
    }
    return root;
  }, []);

  // Cleanup portal on unmount
  React.useEffect(() => {
    return () => {
      const root = document.body?.querySelector('[data-notification-stack]');
      if (root && root.childNodes.length === 0) {
        root.remove();
      }
    };
  }, []);

  // Can't render portal without container
  if (!portalRoot) {
    return null;
  }

  // Limit to max 5 notifications
  const visibleNotifications = notifications.slice(0, 5);

  return createPortal(
    <>
      {visibleNotifications.map((notification) => (
        <Toast
          key={notification.id}
          id={notification.id}
          message={notification.message}
          title={notification.title}
          variant={notification.type}
          duration={notification.duration}
          icon={notification.icon}
          onClose={() => {
            // TODO: Dispatch event to remove notification from state
          }}
        />
      ))}
    </>,
    portalRoot
  );
};

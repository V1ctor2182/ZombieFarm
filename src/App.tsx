/**
 * Main App Component
 *
 * Root component of the Zombie Farm application.
 * Wraps the game in providers and renders the main game container.
 */

import { GameProvider } from '@features/game/GameProvider';
import { GameContainer } from '@features/game/components/GameContainer';

export const App = () => {
  return (
    <GameProvider>
      <GameContainer />
    </GameProvider>
  );
};

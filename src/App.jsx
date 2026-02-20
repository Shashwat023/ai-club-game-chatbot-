// ─── App Shell ────────────────────────────────────────────────────────────────
// Routes between screens based on game state.
// EventOverlay renders above all screens as a portal-like fixed overlay.

import { GameProvider, useGame } from './store/gameStore';
import LandingScreen from './screens/LandingScreen';
import JoinScreen from './screens/JoinScreen';
import GameScreen from './screens/GameScreen';
import EventOverlay from './components/EventOverlay';

function AppContent() {
  const { state } = useGame();

  return (
    <>
      {state.screen === 'landing' && <LandingScreen />}
      {state.screen === 'join' && <JoinScreen />}
      {state.screen === 'game' && <GameScreen />}
      {/* EventOverlay renders above all screens */}
      <EventOverlay />
    </>
  );
}

export default function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}

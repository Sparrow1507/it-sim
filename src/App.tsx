// @ts-nocheck
// APP ENTRY POINT. This file decides which screen is visible:
// loading -> main menu -> character -> company -> career -> interview -> game.
import { useCallback, useEffect } from 'react';
import * as Store from './game/store';
import { useGame, getState, setState, tick, saveGame, setSetting } from './game/store';
import { live } from './game/systems/live';
import { CONFIG } from './game/config';
import { setAudioEnabled } from './game/systems/audio';
import LoadingScreen from './components/ui/LoadingScreen';
import MainMenu from './components/ui/MainMenu';
import CharacterCreation from './components/ui/CharacterCreation';
import CompanySelect from './components/ui/CompanySelect';
import CareerSelect from './components/ui/CareerSelect';
import InterviewScreen from './components/ui/InterviewScreen';
import GameScreen from './components/game/GameScreen';
import Toasts from './components/ui/Toasts';

// Checks whether this browser can show 3D graphics.
function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch (e) {
    return false;
  }
}

export default function App() {
  const screen = useGame((s) => s.screen);
  const audioOn = useGame((s) => s.audioOn);

  const onLoaded = useCallback(() => {
    setState({ screen: 'menu', webgl: hasWebGL() });
  }, []);

  // The game clock (speed is set in config.js).
  useEffect(() => {
    const id = window.setInterval(() => tick(0.5), 500);
    return () => window.clearInterval(id);
  }, []);

  // Autosave every few seconds while playing.
  useEffect(() => {
    if (screen !== 'game') return undefined;
    const id = window.setInterval(() => saveGame(true), CONFIG.AUTOSAVE_MS);
    return () => window.clearInterval(id);
  }, [screen]);

  // Save when the browser tab is closed or refreshed.
  useEffect(() => {
    const onUnload = () => {
      if (getState().screen === 'game') saveGame(true);
    };
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, []);

  // Debug helper for testing: open the game with ?debug in the address to enable it.
  useEffect(() => {
    if (window.location.search.includes('debug')) window.__ITLIFE__ = { store: Store, live };
  }, []);

  // Keep the sound engine in sync with the saved setting.
  useEffect(() => {
    setAudioEnabled(audioOn);
  }, [audioOn]);

  // M key toggles sound while walking around.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = getState();
      if (e.code === 'KeyM' && !e.repeat && s.screen === 'game' && s.uiMode === 'none') {
        setSetting('audioOn', !s.audioOn);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  let content;
  switch (screen) {
    case 'loading':
      content = <LoadingScreen onDone={onLoaded} />;
      break;
    case 'character':
      content = <CharacterCreation />;
      break;
    case 'company':
      content = <CompanySelect />;
      break;
    case 'career':
      content = <CareerSelect />;
      break;
    case 'interview':
      content = <InterviewScreen />;
      break;
    case 'game':
      content = <GameScreen />;
      break;
    default:
      content = <MainMenu />;
  }

  return (
    <div className="app-root">
      {content}
      <Toasts />
    </div>
  );
}

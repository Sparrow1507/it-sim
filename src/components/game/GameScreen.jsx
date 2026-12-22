// The game screen: the 3D world plus whichever overlay is open (desktop, store, talk, pause...).
import { useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { DoorOpen } from 'lucide-react';
import { useGame, getState, setUi, endDay, finishAction } from '../../game/store';
import GameCanvas from '../3d/GameCanvas';
import HUD, { InteractPrompt } from '../ui/HUD';
import WebGLFallback from '../ui/WebGLFallback';
import DialogueBox from '../ui/DialogueBox';
import StoreModal from '../ui/StoreModal';
import CafeMenu from '../ui/CafeMenu';
import BiometricModal from '../ui/BiometricModal';
import ProfileModal from '../ui/ProfileModal';
import PauseMenu from '../ui/PauseMenu';
import SettingsPanel from '../ui/SettingsPanel';
import DayEndModal from '../ui/DayEndModal';
import OnboardingOverlay from '../ui/OnboardingOverlay';
import EventModal from '../ui/EventModal';
import QuizModal from '../ui/QuizPanel';
import ActionOverlay from '../ui/ActionOverlay';
import { Modal, Button } from '../ui/primitives';
import Win11Desktop from '../os/Win11Desktop';

function lockMouse() {
  const s = getState();
  if (s.uiMode !== 'none' || s.paused || !s.webgl || document.pointerLockElement) return;
  const canvas = document.querySelector('.game-root canvas');
  if (!canvas || !canvas.requestPointerLock) return;
  try {
    const p = canvas.requestPointerLock();
    if (p && p.catch) p.catch(() => {});
  } catch (e) {
    // The browser refused (for example right after pressing Esc). A click will lock it.
  }
}

function LeaveDialog() {
  const clockedIn = useGame((s) => s.clockedIn);
  const open = useGame((s) => s.tickets.filter((t) => t.status === 'open').length);
  return (
    <Modal title="Go home for today?" icon={DoorOpen} width="max-w-md" onClose={() => setUi('none')}>
      <p className="text-sm text-white/80">The day ends and tomorrow starts with a new ticket queue.</p>
      {clockedIn && <p className="mt-2 text-sm text-amber-200">You have not clocked out. Leaving now clocks you out at the current time.</p>}
      {open > 0 && <p className="mt-2 text-sm text-rose-200">{open} ticket{open > 1 ? 's are' : ' is'} still open and will be missed (-3 performance each).</p>}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="ghost" onClick={() => setUi('none')}>Stay</Button>
        <Button onClick={() => endDay()}>Go home</Button>
      </div>
    </Modal>
  );
}

export default function GameScreen() {
  const uiMode = useGame((s) => s.uiMode);
  const hudVisible = useGame((s) => s.hudVisible);
  const webgl = useGame((s) => s.webgl);
  const action = useGame((s) => s.action);
  const prevMode = useRef(uiMode);

  // A menu opened: release the mouse so you can click. A menu closed: take the mouse back.
  useEffect(() => {
    if (uiMode !== 'none' && uiMode !== 'action' && document.pointerLockElement) document.exitPointerLock();
    if (uiMode === 'none' && prevMode.current !== 'none' && prevMode.current !== 'action') lockMouse();
    prevMode.current = uiMode;
  }, [uiMode]);

  // Without 3D there is no animation loop, so finish short actions with a simple timer.
  useEffect(() => {
    if (webgl || !action) return undefined;
    const t = window.setTimeout(() => finishAction(), 700);
    return () => window.clearTimeout(t);
  }, [webgl, action]);

  let overlay = null;
  switch (uiMode) {
    case 'os':
      overlay = <Win11Desktop key="os" />;
      break;
    case 'store':
      overlay = <StoreModal key="store" />;
      break;
    case 'cafe':
      overlay = <CafeMenu key="cafe" />;
      break;
    case 'dialogue':
      overlay = <DialogueBox key="dialogue" />;
      break;
    case 'bio':
      overlay = <BiometricModal key="bio" />;
      break;
    case 'profile':
      overlay = <ProfileModal key="profile" />;
      break;
    case 'pause':
      overlay = <PauseMenu key="pause" />;
      break;
    case 'settings':
      overlay = (
        <Modal key="settings" title="Settings" onClose={() => setUi('pause')} width="max-w-xl">
          <SettingsPanel />
        </Modal>
      );
      break;
    case 'dayend':
      overlay = <DayEndModal key="dayend" />;
      break;
    case 'controls':
      overlay = <OnboardingOverlay key="controls" />;
      break;
    case 'event':
      overlay = <EventModal key="event" />;
      break;
    case 'quiz':
      overlay = <QuizModal key="quiz" />;
      break;
    case 'leave':
      overlay = <LeaveDialog key="leave" />;
      break;
    case 'action':
      overlay = <ActionOverlay key="action" />;
      break;
    default:
      overlay = null;
  }

  return (
    <div className="game-root relative h-screen w-screen overflow-hidden bg-black" onClick={lockMouse}>
      {webgl ? <GameCanvas /> : <WebGLFallback />}
      {webgl && uiMode === 'none' && hudVisible && <HUD />}
      {webgl && uiMode === 'none' && <InteractPrompt />}
      <AnimatePresence>{overlay}</AnimatePresence>
    </div>
  );
}

// Pause menu (Esc): resume, save, settings, profile, main menu and reset.
import { useEffect, useState } from 'react';
import { Play, Save, Settings, UserRound, LogOut, RotateCcw } from 'lucide-react';
import { setState, setUi, saveGame, resetProgress } from '../../game/store';
import { Modal, Button, ConfirmDialog } from './primitives';

export default function PauseMenu() {
  const [confirmReset, setConfirmReset] = useState(false);

  const resume = () => {
    setState({ paused: false, uiMode: 'none' });
    const canvas = document.querySelector('.game-root canvas');
    if (canvas && canvas.requestPointerLock) canvas.requestPointerLock();
  };

  useEffect(() => {
    // Esc closes the menu. Mouse lock is NOT requested here because browsers only allow it after a click.
    const onKey = (e) => {
      if (e.code === 'Escape' && !confirmReset) setState({ paused: false, uiMode: 'none' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmReset]);

  const item = (label, Icon, onClick, variant = 'ghost') => (
    <Button variant={variant} className="w-full justify-start" onClick={onClick}>
      <Icon size={16} /> {label}
    </Button>
  );

  return (
    <>
      <Modal title="Paused" subtitle="Your office keeps running in the background… well, mostly paused." width="max-w-sm" onClose={resume}>
        <div className="flex flex-col gap-2">
          {item('Resume', Play, resume, 'primary')}
          {item('Save game', Save, () => saveGame(false))}
          {item('Career profile', UserRound, () => setUi('profile'))}
          {item('Settings', Settings, () => setUi('settings'))}
          {item('Exit to main menu', LogOut, () => {
            saveGame(true);
            setState({ screen: 'menu', uiMode: 'none', paused: false, nearby: null, dialogue: null });
          })}
          {item('Reset progress', RotateCcw, () => setConfirmReset(true))}
        </div>
        <p className="mt-4 text-center text-xs text-white/45">Tip: press Esc to resume.</p>
      </Modal>
      {confirmReset && (
        <ConfirmDialog
          title="Reset all progress?"
          message="Your character, money, purchases and completed tickets will be deleted from this browser."
          confirmLabel="Reset"
          danger
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            resetProgress();
            setConfirmReset(false);
          }}
        />
      )}
    </>
  );
}

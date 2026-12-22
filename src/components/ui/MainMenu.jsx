// The main menu: title, New Game, Continue, Settings and Reset.
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, RotateCcw, Settings, Save, Briefcase } from 'lucide-react';
import { useGame, setScreen, loadGame, resetProgress, hasSaveData, notify, setDraft } from '../../game/store';
import { ConfirmDialog, Modal } from './primitives';
import SettingsPanel from './SettingsPanel';
import { DEFAULT_LOOK } from '../../game/data/looks';

export default function MainMenu() {
  const hasSave = useGame((s) => s.hasSave);
  const [showSettings, setShowSettings] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const startNew = () => {
    if (hasSaveData()) {
      setConfirm('new');
      return;
    }
    setDraft({ name: '', look: { ...DEFAULT_LOOK }, companyId: null, careerId: null });
    setScreen('character');
  };

  const cont = () => {
    if (!loadGame()) notify('No saved game found on this browser.', 'warn');
  };

  const doReset = () => {
    resetProgress();
    setConfirm(null);
    notify('Progress reset. Start a new game when ready.', 'info');
  };

  const menuButton = (label, Icon, onClick, disabled = false, variant = 'ghost') => (
    <motion.div whileHover={disabled ? {} : { x: 6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }} className="w-full">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`menu-btn ${variant === 'primary' ? 'menu-btn-primary' : ''} ${disabled ? 'opacity-40' : ''}`}
      >
        <Icon size={18} />
        <span>{label}</span>
      </button>
    </motion.div>
  );

  return (
    <div className="screen-bg flex min-h-screen flex-col">
      <div className="grid-floor" />
      <div className="sun" />
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-10">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center">
          <p className="mb-2 text-xs uppercase tracking-[0.5em] text-cyan-200/80">3D IT Career Simulation</p>
          <h1 className="neon-title text-6xl font-black tracking-[0.12em] md:text-8xl">IT LIFE</h1>
          <p className="mx-auto mt-4 max-w-md text-sm text-white/65">
            Start as a fresher. Walk the office, learn real IT work, earn your salary and climb the career ladder.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="glass mt-10 w-full max-w-sm rounded-2xl p-4"
        >
          <div className="flex flex-col gap-2">
            {menuButton('New Game', Play, startNew, false, 'primary')}
            {menuButton('Continue', Briefcase, cont, !hasSave)}
            {menuButton('Settings', Settings, () => setShowSettings(true))}
            {hasSave && menuButton('Reset Progress', RotateCcw, () => setConfirm('reset'))}
          </div>
          {!hasSave && <p className="mt-3 text-center text-xs text-white/45">No saved game yet. Start a new game to create one.</p>}
        </motion.div>
      </div>
      <p className="relative z-10 pb-4 text-center text-xs text-white/40">
        <Save size={12} className="mr-1 inline" /> Progress saves in this browser. Free to play · Fictional companies
      </p>

      {showSettings && (
        <Modal title="Settings" icon={Settings} onClose={() => setShowSettings(false)} width="max-w-xl">
          <SettingsPanel />
        </Modal>
      )}
      {confirm === 'new' && (
        <ConfirmDialog
          title="Start a new game?"
          message="Your saved progress will be erased. This cannot be undone."
          confirmLabel="Erase and start"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            resetProgress();
            setConfirm(null);
            setDraft({ name: '', look: { ...DEFAULT_LOOK }, companyId: null, careerId: null });
            setScreen('character');
          }}
        />
      )}
      {confirm === 'reset' && (
        <ConfirmDialog
          title="Reset all progress?"
          message="Money, XP, completed tasks, purchases and your character will be deleted from this browser."
          confirmLabel="Reset progress"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={doReset}
        />
      )}
    </div>
  );
}

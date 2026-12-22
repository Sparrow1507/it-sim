// The first time you arrive at the office: a short control guide.
import { motion } from 'framer-motion';
import { Keyboard } from 'lucide-react';
import { setState } from '../../game/store';
import { Button } from './primitives';

export default function OnboardingOverlay() {
  const rows = [
    ['W A S D', 'Walk'],
    ['Mouse', 'Look around'],
    ['Shift', 'Run'],
    ['Space', 'Jump'],
    ['E', 'Talk to people and use objects'],
    ['H / M', 'Hide the HUD / sound on or off'],
    ['Esc', 'Pause menu (save, settings)'],
  ];
  return (
    <motion.div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass w-full max-w-md rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <div className="icon-box">
            <Keyboard size={18} />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Your first day</h2>
            <p className="text-xs text-white/55">8:50 AM · You are standing outside the office</p>
          </div>
        </div>
        <div className="mt-5 space-y-2">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-center gap-3 text-sm">
              <span className="keycap min-w-[5.5rem] justify-center">{k}</span>
              <span className="text-white/80">{v}</span>
            </div>
          ))}
        </div>
        <ol className="mt-5 list-decimal space-y-1 pl-5 text-sm text-white/75">
          <li>Walk through the sliding doors and clock in at the biometric stand.</li>
          <li>Meet your manager, Ananya Iyer, in the glass cabin.</li>
          <li>Sit at your desk and close today's tickets before they are due.</li>
        </ol>
        <p className="mt-3 text-xs text-white/50">Follow the floating marker and the minimap. The objective is always shown at the top left.</p>
        <div className="mt-6 flex justify-end">
          <Button onClick={() => setState({ uiMode: 'none' })}>Start my first day</Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

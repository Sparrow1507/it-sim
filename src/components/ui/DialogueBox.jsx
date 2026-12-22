// Talk to people: a bottom panel with the speaker's name and a typewriter text effect.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useGame, setState } from '../../game/store';
import { finishDialogue } from '../../game/systems/interactions';

export default function DialogueBox() {
  const dialogue = useGame((s) => s.dialogue);
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState('');
  const lines = dialogue ? dialogue.lines : [];
  const line = lines[index];
  const full = line ? line.text : '';
  const speaker = (line && line.speaker) || (dialogue && dialogue.speaker) || 'Colleague';

  // Typewriter effect: letters appear one by one.
  useEffect(() => {
    setShown('');
    if (!full) return undefined;
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      setShown(full.slice(0, i));
      if (i >= full.length) window.clearInterval(id);
    }, 16);
    return () => window.clearInterval(id);
  }, [index, full]);

  const advance = () => {
    if (shown.length < full.length) {
      setShown(full);
      return;
    }
    if (index < lines.length - 1) setIndex(index + 1);
    else finishDialogue();
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat) return;
      if (['KeyE', 'Space', 'Enter'].includes(e.code)) {
        e.preventDefault();
        advance();
      } else if (e.code === 'Escape') {
        finishDialogue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!dialogue) return null;
  const initials = speaker
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const last = index >= lines.length - 1 && shown.length >= full.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-6 left-1/2 z-30 w-[min(720px,92vw)] -translate-x-1/2"
    >
      <div className="glass rounded-2xl p-5 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="avatar">{initials}</div>
          <div>
            <p className="font-semibold text-pink-200">{speaker}</p>
            <p className="text-[11px] text-white/45">{index + 1} / {lines.length}</p>
          </div>
        </div>
        <p className="mt-3 min-h-[3.5rem] text-[15px] leading-relaxed text-white/90" aria-live="polite">
          {shown}
          <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-pink-300 align-middle" />
        </p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-white/45">
            <span className="keycap">E</span> / <span className="keycap">Enter</span> to continue · <span className="keycap">Esc</span> to skip
          </span>
          <button type="button" className="btn btn-primary btn-sm-inline" onClick={advance}>
            {last ? 'Close' : 'Next'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// Re-exported so other screens can close dialogue explicitly if needed.
export function closeDialogue() {
  setState({ uiMode: 'none', dialogue: null });
}

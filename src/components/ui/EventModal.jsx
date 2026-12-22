// A random workplace event: something happens and you choose how to respond.
import { Bell } from 'lucide-react';
import { useGame, resolveEvent } from '../../game/store';
import { getEvent } from '../../game/data/events';
import { Modal } from './primitives';

const LABELS = { performance: 'Performance', reputation: 'Reputation', energy: 'Energy', happiness: 'Happiness', money: '₹', xp: 'XP' };

export default function EventModal() {
  const id = useGame((s) => s.activeEvent);
  const ev = getEvent(id);
  if (!ev) return null;
  return (
    <Modal title={ev.title} subtitle={`From: ${ev.from}`} icon={Bell} width="max-w-xl">
      <p className="text-sm text-white/85">{ev.text}</p>
      <p className="mb-2 mt-5 text-xs uppercase tracking-widest text-white/45">How do you respond?</p>
      <div className="grid gap-2">
        {ev.choices.map((c, i) => (
          <button key={c.label} type="button" className="option-btn" onClick={() => resolveEvent(i)}>
            <span className="block font-medium">{c.label}</span>
            <span className="mt-1 flex flex-wrap gap-2 text-[11px] text-white/55">
              {Object.keys(c.effects || {}).map((k) => (
                <span key={k} className={c.effects[k] >= 0 ? 'text-emerald-300/90' : 'text-rose-300/90'}>
                  {LABELS[k]} {c.effects[k] > 0 ? '+' : ''}{c.effects[k]}
                </span>
              ))}
            </span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

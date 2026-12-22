// Service Desk app: today's ticket queue. Pick a ticket, read it, then solve it in the right app.
import { useEffect, useState } from 'react';
import { Ticket, CircleCheck, Clock, Gift, Star, CircleAlert, Play } from 'lucide-react';
import { useGame, selectTicket, answerChoice } from '../../game/store';
import { formatClock, formatRupees } from '../../game/format';
import { Stars } from '../ui/primitives';

const APP_LABEL = { terminal: 'Terminal', network: 'Network Settings', records: 'Customer Records', accounts: 'Users & Accounts', software: 'Software Center', topology: 'Network Planner', sheet: 'Sheets' };
const PRIO = { Critical: 'bg-rose-500/25 text-rose-200 border-rose-400/40', High: 'bg-amber-500/20 text-amber-200 border-amber-400/40', Medium: 'bg-sky-500/20 text-sky-200 border-sky-400/40', Low: 'bg-white/10 text-white/70 border-white/15' };

function ResultCard({ r }) {
  return (
    <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 font-semibold text-emerald-200">
          <CircleCheck size={16} /> Ticket closed {r.onTime ? 'on time' : 'late'}
        </p>
        <Stars count={r.rating} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="chip chip-on"><Gift size={12} className="mr-1 inline" /> +{formatRupees(r.money)}</span>
        <span className="chip chip-on"><Star size={12} className="mr-1 inline" /> +{r.xp} XP</span>
        <span className="chip">Mistakes: {r.mistakes}</span>
        <span className="chip">Performance {r.perfDelta >= 0 ? '+' : ''}{r.perfDelta}</span>
        {r.tired && <span className="chip">Tired: -20% XP</span>}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-white/85"><b>What you learned:</b> {r.explanation}</p>
    </div>
  );
}

export default function TicketsApp({ onOpenApp }) {
  const tickets = useGame((s) => s.tickets);
  const activeId = useGame((s) => s.assignedTaskId);
  const runtime = useGame((s) => s.runtime);
  const minutes = useGame((s) => s.minutes);
  const metManager = useGame((s) => s.flags.metManager);
  const [selId, setSelId] = useState(activeId);

  // Follow the active ticket; after closing one, stay on it to show the result.
  useEffect(() => {
    if (activeId) setSelId(activeId);
  }, [activeId]);

  const sorted = [...tickets].sort((a, b) => a.due - b.due);
  const sel = tickets.find((t) => t.id === selId) || sorted.find((t) => t.status === 'open') || sorted[0] || null;
  const openCount = tickets.filter((t) => t.status === 'open').length;

  if (tickets.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center text-sm text-white/65">
        <Ticket size={34} className="mb-3 text-white/35" />
        <p className="text-base font-semibold text-white/85">No tickets in your queue</p>
        <p className="mt-1 max-w-sm text-xs text-white/50">
          {metManager ? 'New tickets arrive each morning when you clock in.' : 'Meet your manager, Ananya Iyer, in the glass cabin to receive your first tickets.'}
        </p>
      </div>
    );
  }

  const statusOf = (t) => {
    if (t.status === 'done') return ['Closed', 'text-emerald-300'];
    if (t.status === 'missed') return ['Missed', 'text-rose-300'];
    if (t.id === activeId) return ['In progress', 'text-sky-300'];
    if (minutes > t.due) return ['Overdue', 'text-rose-300'];
    return ['Open', 'text-white/70'];
  };

  return (
    <div className="flex h-full gap-4 text-sm">
      {/* Queue */}
      <div className="flex w-[38%] min-w-[220px] flex-col">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs uppercase tracking-widest text-white/45">Today's queue</p>
          <span className="chip">{openCount} open</span>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {sorted.map((t) => {
            const [label, cls] = statusOf(t);
            return (
              <button key={t.id} type="button" onClick={() => setSelId(t.id)} className={`w-full rounded-xl border p-3 text-left transition-colors ${sel && sel.id === t.id ? 'border-sky-400/70 bg-sky-500/10' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${PRIO[t.priority]}`}>{t.priority}</span>
                  <span className={`text-[11px] ${cls}`}>{label}</span>
                </div>
                <p className={`mt-1.5 text-[13px] font-medium ${t.status === 'done' ? 'text-white/50 line-through' : 'text-white/90'}`}>{t.title}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-white/50">
                  <Clock size={11} /> Due {formatClock(t.due)} · {t.difficulty}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Details */}
      {sel && (
        <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-white/10 bg-white/5 p-4">
          <div>
            <p className="text-base font-semibold">{sel.title}</p>
            <p className="text-xs text-white/55">From: {sel.from} · Due {formatClock(sel.due)} · Reward {formatRupees(sel.reward)} · {sel.xp} XP</p>
          </div>
          <p className="text-white/85">{sel.description}</p>
          <div>
            <p className="mb-1 text-xs uppercase tracking-widest text-white/45">How to solve it</p>
            <ol className="list-decimal space-y-1 pl-5 text-xs text-white/80">
              {sel.steps.map((st) => (
                <li key={st}>{st}</li>
              ))}
            </ol>
          </div>

          {sel.status === 'done' && sel.result && <ResultCard r={sel.result} />}
          {sel.status === 'missed' && (
            <p className="flex items-center gap-2 rounded-lg bg-rose-500/15 p-3 text-xs text-rose-100">
              <CircleAlert size={14} /> This ticket was not closed before the day ended (-3 performance).
            </p>
          )}

          {sel.status === 'open' && sel.id !== activeId && (
            <button type="button" className="btn btn-primary btn-sm-inline" onClick={() => selectTicket(sel.id)}>
              <Play size={14} /> Start working on this ticket
            </button>
          )}

          {sel.status === 'open' && sel.id === activeId && sel.type === 'choice' && runtime && runtime.questions && (
            <div className="space-y-3 border-t border-white/10 pt-3">
              {runtime.answered < runtime.questions.length && (
                <>
                  <p className="text-xs text-white/50">Question {runtime.answered + 1} of {runtime.questions.length}</p>
                  <p className="font-medium">{runtime.questions[runtime.answered].prompt}</p>
                  <div className="grid gap-2">
                    {runtime.questions[runtime.answered].options.map((opt, i) => (
                      <button key={opt} type="button" className="option-btn" onClick={() => answerChoice(i)}>
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {runtime.feedback && (
                <p className={`rounded-lg p-3 text-xs ${runtime.feedback.ok ? 'bg-emerald-500/15 text-emerald-100' : 'bg-rose-500/15 text-rose-100'}`}>{runtime.feedback.text}</p>
              )}
            </div>
          )}

          {sel.status === 'open' && sel.id === activeId && sel.type !== 'choice' && (
            <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
              <button type="button" className="btn btn-cyan btn-sm-inline" onClick={() => onOpenApp(sel.app)}>
                Open {APP_LABEL[sel.app] || 'app'}
              </button>
              <span className="text-xs text-white/50">The ticket closes by itself when the work is done. Mistakes so far: {(runtime && runtime.mistakes) || 0}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

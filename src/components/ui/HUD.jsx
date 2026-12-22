// The in-game HUD. Small panels in the corners so the 3D view stays clear:
// who you are, what to do next, the time and schedule, money/XP/energy, and a minimap.
import { useEffect, useRef } from 'react';
import { Wallet, Zap, Trophy, Volume2, VolumeX, Clock, Ticket, MousePointerClick } from 'lucide-react';
import { useGame, setSetting } from '../../game/store';
import { getCareer, CAREERS } from '../../game/data/careers';
import { getCompany } from '../../game/data/companies';
import { WALLS, CLUSTERS } from '../../game/data/layout';
import { NPCS } from '../../game/data/npcs';
import { CONFIG } from '../../game/config';
import { objectiveFor, scheduleNow } from '../../game/systems/objective';
import { live } from '../../game/systems/live';
import { formatClock, formatRupees, weekdayFor } from '../../game/format';
import CompanyLogo from './CompanyLogo';
import { Bar } from './primitives';

const ROOM_LABELS = [['Manager', -16, -10.6], ['Meeting', 16, -10.6], ['Café', 14.5, 9.4], ['Server', -16.5, 9.8], ['WC', -17, -2.2], ['Lobby', 0, 11.6], ['Desks', -1.8, -7.2]];

// Top-down map. The player arrow and people dots are moved directly (no React re-render).
function Minimap({ objective, accent }) {
  const arrow = useRef();
  const dots = useRef([]);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (arrow.current) arrow.current.setAttribute('transform', `translate(${live.x.toFixed(2)} ${live.z.toFixed(2)}) rotate(${((-live.yaw * 180) / Math.PI).toFixed(1)})`);
      NPCS.forEach((n, i) => {
        const p = live.npcs[n.id];
        const el = dots.current[i];
        if (p && el) {
          el.setAttribute('cx', p.x.toFixed(2));
          el.setAttribute('cy', p.z.toFixed(2));
        }
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <svg viewBox="-21 -16 42 39.5" className="h-[168px] w-[180px]" aria-label="Office map">
      <rect x="-20" y="-15" width="40" height="30" fill="rgba(148,163,184,0.16)" />
      <rect x="-11" y="15" width="22" height="7" fill="rgba(148,163,184,0.1)" />
      {CLUSTERS.map((c) => (
        <rect key={c.id} x={c.xs[0] - 0.8} y={c.z1 - 0.4} width={c.xs[c.xs.length - 1] - c.xs[0] + 1.6} height={c.z0 - c.z1 + 0.8} fill="rgba(100,116,139,0.7)" />
      ))}
      {WALLS.filter((w) => w.y0 === 0).map((w, i) => {
        const ww = Math.max(w.w, 0.4);
        const dd = Math.max(w.d, 0.4);
        return <rect key={i} x={w.x - ww / 2} y={w.z - dd / 2} width={ww} height={dd} fill={w.kind === 'glass' || w.kind === 'frosted' ? '#67e8f9' : '#e2e8f0'} opacity={w.kind === 'glass' ? 0.75 : 0.95} />;
      })}
      {ROOM_LABELS.map(([t, x, z]) => (
        <text key={t} x={x} y={z} textAnchor="middle" fontSize="1.9" fill="rgba(255,255,255,0.6)">{t}</text>
      ))}
      {NPCS.map((n, i) => (
        <circle key={n.id} ref={(el) => (dots.current[i] = el)} r="0.5" fill="#fde68a" opacity="0.85" />
      ))}
      <g transform={`translate(${objective.x} ${objective.z})`}>
        <circle r="1.1" fill="none" stroke={accent} strokeWidth="0.35" className="map-pulse" />
        <circle r="0.55" fill={accent} />
      </g>
      <g ref={arrow}>
        <path d="M 0 -1.5 L 1.05 1.1 L 0 0.55 L -1.05 1.1 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="0.2" />
      </g>
    </svg>
  );
}

// "Press E" prompt. Always shown when something is nearby, even if the HUD is hidden.
export function InteractPrompt() {
  const nearby = useGame((s) => s.nearby);
  if (!nearby) return null;
  return (
    <div className="interact-prompt pointer-events-none fixed bottom-24 left-1/2 z-20 -translate-x-1/2">
      <span className="keycap keycap-lg">E</span>
      <span className="text-sm font-medium">{nearby.label}</span>
    </div>
  );
}

export default function HUD() {
  const s = useGame((st) => st);
  const career = getCareer(s.careerId) || CAREERS[0];
  const company = getCompany(s.companyId);
  const accent = company ? company.accent : '#ff3ea5';
  const level = s.designationLevel;
  const xpNext = CONFIG.XP_LEVELS[level + 1];
  const xpPrev = CONFIG.XP_LEVELS[level] || 0;
  const xpPct = xpNext ? ((s.xp - xpPrev) / (xpNext - xpPrev)) * 100 : 100;
  const objective = objectiveFor(s);
  const sched = scheduleNow(s.minutes);
  const done = s.tickets.filter((t) => t.status === 'done').length;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      <div className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/85 shadow-[0_0_6px_rgba(0,0,0,0.9)]" />
      {!s.locked && (
        <div className="absolute left-1/2 top-[58%] flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-xs text-white/90">
          <MousePointerClick size={14} /> Click anywhere to look around
        </div>
      )}

      {/* Top-left: who you are and what to do */}
      <div className="absolute left-4 top-4 flex w-[19rem] flex-col gap-2">
        <div className="hud-panel flex items-center gap-3">
          {company && <CompanyLogo company={company} size={40} />}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{s.profile.name || 'Employee'}</p>
            <p className="truncate text-xs text-white/80">{career.designations[level]}</p>
            <p className="truncate text-[11px] text-white/50">{company ? company.name : ''}</p>
          </div>
        </div>
        <div className="hud-panel">
          <p className="text-[10px] uppercase tracking-[0.25em]" style={{ color: accent }}>Objective</p>
          <p className="mt-1 text-xs leading-snug text-white/90">{objective.text}</p>
        </div>
      </div>

      {/* Top-right: time, day, schedule */}
      <div className="hud-panel absolute right-4 top-4 w-[17rem]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-lg font-bold tabular-nums">
              <Clock size={14} className="text-cyan-300" /> {formatClock(s.minutes)}
            </p>
            <p className="text-[11px] text-white/60">Day {s.day} · {weekdayFor(s.day)}</p>
          </div>
          <div className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${s.clockedIn ? 'bg-emerald-500/25 text-emerald-200' : 'bg-white/10 text-white/60'}`}>
            {s.clockedIn ? (s.minutes > CONFIG.SHIFT_END_MIN ? '● Overtime' : '● On shift') : s.todayRecord.outMin !== null ? 'Shift done' : 'Not clocked in'}
          </div>
          <button type="button" onClick={() => setSetting('audioOn', !s.audioOn)} className="icon-btn pointer-events-auto" aria-label={s.audioOn ? 'Mute sound' : 'Turn sound on'} title="Sound (M)">
            {s.audioOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
        <div className="mt-2 border-t border-white/10 pt-2 text-[11px] leading-snug">
          <p className="text-white/85"><span className="text-white/45">Now:</span> {sched.now.label}</p>
          {sched.next && <p className="text-white/55"><span className="text-white/35">Next {formatClock(sched.next.from)}:</span> {sched.next.label}</p>}
        </div>
      </div>

      {/* Bottom-left: money, XP, energy, tickets */}
      <div className="hud-panel absolute bottom-4 left-4 w-72 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs text-white/70"><Wallet size={14} className="text-emerald-300" /> Bank</span>
          <span className="font-semibold tabular-nums text-emerald-200">{formatRupees(s.bank)}</span>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-xs text-white/70">
            <span className="flex items-center gap-2"><Trophy size={14} className="text-amber-300" /> Experience</span>
            <span className="tabular-nums">{s.xp} XP{xpNext ? ` / ${xpNext}` : ' · max'}</span>
          </div>
          <Bar value={Math.max(0, Math.min(100, xpPct))} color="bg-amber-300" />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-xs text-white/70">
            <span className="flex items-center gap-2"><Zap size={14} className="text-cyan-300" /> Energy</span>
            <span className="tabular-nums">{Math.round(s.energy)}%</span>
          </div>
          <Bar value={s.energy} color={s.energy < 25 ? 'bg-rose-400' : 'bg-cyan-300'} />
        </div>
        <div className="flex items-center justify-between text-xs text-white/70">
          <span className="flex items-center gap-2"><Ticket size={14} className="text-pink-300" /> Tickets today</span>
          <span className="tabular-nums">{s.tickets.length ? `${done} / ${s.tickets.length} closed` : 'none yet'}</span>
        </div>
      </div>

      {/* Bottom-right: minimap and key hints */}
      <div className="hud-panel absolute bottom-4 right-4 !p-2">
        <Minimap objective={objective} accent={accent} />
        <p className="mt-1 text-center text-[10px] text-white/55">
          <span className="keycap">E</span> use · <span className="keycap">Shift</span> run · <span className="keycap">Space</span> jump · <span className="keycap">Esc</span> menu
        </p>
      </div>
    </div>
  );
}

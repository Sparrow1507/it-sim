// A simulated Windows 11 desktop shown on your monitor. You are sitting at your desk:
// the 3D office stays visible around the screen. Windows can be dragged, minimized and maximized.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Ticket, Terminal, Wifi, FileSpreadsheet, Users, Package, Network, Table2, Mail, Minus, X, Square, Search, Power, Volume2, BatteryFull, FingerprintPattern, LogOut } from 'lucide-react';
import { useGame, setUi } from '../../game/store';
import { formatClock, weekdayFor } from '../../game/format';
import TicketsApp from './TicketsApp';
import TerminalApp from './TerminalApp';
import NetworkApp from './NetworkApp';
import RecordsApp from './RecordsApp';
import AccountsApp from './AccountsApp';
import SoftwareApp from './SoftwareApp';
import TopologyApp from './TopologyApp';
import SheetApp from './SheetApp';
import MailApp from './MailApp';

const APPS = [
  { id: 'tickets', name: 'Service Desk', icon: Ticket, C: TicketsApp, w: 900, h: 600, color: 'from-sky-400 to-blue-600' },
  { id: 'terminal', name: 'Terminal', icon: Terminal, C: TerminalApp, w: 780, h: 500, color: 'from-zinc-500 to-zinc-900', flush: true },
  { id: 'network', keyed: true, name: 'Network Settings', icon: Wifi, C: NetworkApp, w: 620, h: 540, color: 'from-cyan-400 to-teal-600' },
  { id: 'accounts', keyed: true, name: 'Users & Accounts', icon: Users, C: AccountsApp, w: 880, h: 580, color: 'from-indigo-400 to-indigo-700' },
  { id: 'software', keyed: true, name: 'Software Center', icon: Package, C: SoftwareApp, w: 780, h: 580, color: 'from-orange-400 to-rose-600' },
  { id: 'topology', keyed: true, name: 'Network Planner', icon: Network, C: TopologyApp, w: 860, h: 600, color: 'from-emerald-400 to-teal-700' },
  { id: 'sheet', keyed: true, name: 'Sheets', icon: Table2, C: SheetApp, w: 860, h: 560, color: 'from-green-400 to-green-700' },
  { id: 'records', keyed: true, name: 'Customer Records', icon: FileSpreadsheet, C: RecordsApp, w: 960, h: 540, color: 'from-fuchsia-400 to-purple-700' },
  { id: 'mail', name: 'Mail', icon: Mail, C: MailApp, w: 780, h: 540, color: 'from-blue-400 to-sky-700' },
];

function WinLogo({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden="true">
      {[[0, 0], [12, 0], [0, 12], [12, 12]].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="10" height="10" rx="1" fill="#4cc2ff" />
      ))}
    </svg>
  );
}

export default function Win11Desktop() {
  const name = useGame((s) => s.profile.name);
  const minutes = useGame((s) => s.minutes);
  const day = useGame((s) => s.day);
  const activeId = useGame((s) => s.assignedTaskId);
  const lastResult = useGame((s) => s.lastResult);
  const [booted, setBooted] = useState(false);
  const [wins, setWins] = useState({ tickets: { min: false, max: false, z: 1, x: 0, y: 0 } });
  const [startOpen, setStartOpen] = useState(false);
  const [query, setQuery] = useState('');
  const zTop = useRef(1);
  const drag = useRef(null);

  // Sign-in animation, like a real PC waking up.
  useEffect(() => {
    const t = window.setTimeout(() => setBooted(true), 1300);
    return () => window.clearTimeout(t);
  }, []);

  const standUp = () => setUi('none');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (startOpen) setStartOpen(false);
        else standUp();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [startOpen]);

  const front = () => {
    zTop.current += 1;
    return zTop.current;
  };
  const openApp = (id) => {
    setStartOpen(false);
    const n = Object.keys(wins).length;
    setWins((w) => ({ ...w, [id]: w[id] ? { ...w[id], min: false, z: front() } : { min: false, max: false, z: front(), x: (n % 4) * 26 - 30, y: (n % 4) * 20 - 20 } }));
  };
  const patch = (id, p) => setWins((w) => (w[id] ? { ...w, [id]: { ...w[id], ...p } } : w));
  const closeApp = (id) =>
    setWins((w) => {
      const c = { ...w };
      delete c[id];
      return c;
    });
  const taskbarClick = (id) => {
    const w = wins[id];
    if (!w) return openApp(id);
    const top = Object.entries(wins).filter(([, v]) => !v.min).sort((a, b) => b[1].z - a[1].z)[0];
    if (!w.min && top && top[0] === id) return patch(id, { min: true });
    return patch(id, { min: false, z: front() });
  };

  // When a ticket is closed, bring the Service Desk forward to show the result.
  useEffect(() => {
    if (lastResult) openApp('tickets');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastResult && lastResult.ticketId]);

  // Dragging a window by its title bar.
  const onDragStart = (e, id) => {
    if (wins[id].max) return;
    drag.current = { id, sx: e.clientX, sy: e.clientY, ox: wins[id].x, oy: wins[id].y };
    patch(id, { z: front() });
    const move = (ev) => {
      const d = drag.current;
      if (d) patch(d.id, { x: d.ox + ev.clientX - d.sx, y: d.oy + ev.clientY - d.sy });
    };
    const up = () => {
      drag.current = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const filtered = useMemo(() => APPS.filter((a) => a.name.toLowerCase().includes(query.trim().toLowerCase())), [query]);
  const taskbarApps = APPS.filter((a) => ['tickets', 'terminal', 'mail'].includes(a.id) || wins[a.id]);

  return (
    <motion.div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black/45 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <div className="monitor-bezel">
        <div className="win-wallpaper relative h-full w-full overflow-hidden rounded-[6px] text-white" style={{ fontFamily: 'Segoe UI, system-ui, sans-serif' }}>
          <AnimatePresence>
            {!booted && (
              <motion.div key="boot" exit={{ opacity: 0 }} className="absolute inset-0 z-[80] flex flex-col items-center justify-center bg-[#0b1220]">
                <motion.div animate={{ scale: [0.9, 1.05, 0.9] }} transition={{ duration: 1.4, repeat: Infinity }}>
                  <WinLogo size={56} />
                </motion.div>
                <p className="mt-6 text-sm text-white/75">Welcome back, {name || 'employee'}</p>
                <p className="mt-2 flex items-center gap-2 text-xs text-emerald-300">
                  <FingerprintPattern size={14} /> Signed in with Windows Hello
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Desktop icons */}
          <div className="absolute left-3 top-3 grid max-h-[calc(100%-70px)] grid-flow-col grid-rows-5 gap-1">
            {APPS.map((app) => (
              <button key={app.id} type="button" onDoubleClick={() => openApp(app.id)} onClick={() => openApp(app.id)} className="flex w-[84px] flex-col items-center gap-1 rounded-md p-1.5 text-center text-[11px] hover:bg-white/15">
                <span className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${app.color} shadow-lg`}>
                  <app.icon size={19} />
                </span>
                <span className="leading-tight text-white drop-shadow">{app.name}</span>
              </button>
            ))}
          </div>

          {/* Windows */}
          {APPS.map((app) => {
            const w = wins[app.id];
            if (!w) return null;
            const style = w.max
              ? { left: 0, top: 0, width: '100%', height: 'calc(100% - 52px)', zIndex: w.z }
              : { left: `calc(50% + ${w.x}px)`, top: `calc(46% + ${w.y}px)`, width: `min(${app.w}px, 96%)`, height: `min(${app.h}px, 84%)`, transform: 'translate(-50%, -50%)', zIndex: w.z };
            return (
              <div key={app.id} className={`win-window absolute flex flex-col overflow-hidden ${w.min ? 'pointer-events-none opacity-0' : ''} ${w.max ? '!rounded-none' : ''}`} style={style} onPointerDown={() => patch(app.id, { z: front() })}>
                <div className="win-titlebar flex select-none items-center justify-between pl-3" onPointerDown={(e) => onDragStart(e, app.id)} onDoubleClick={() => patch(app.id, { max: !w.max })}>
                  <div className="flex items-center gap-2 py-2 text-xs text-white/85">
                    <app.icon size={14} /> {app.name}
                  </div>
                  <div className="flex items-center" onPointerDown={(e) => e.stopPropagation()}>
                    <button type="button" onClick={() => patch(app.id, { min: true })} className="win-btn" aria-label={`Minimize ${app.name}`}>
                      <Minus size={14} />
                    </button>
                    <button type="button" onClick={() => patch(app.id, { max: !w.max })} className="win-btn" aria-label={`Maximize ${app.name}`}>
                      <Square size={11} />
                    </button>
                    <button type="button" onClick={() => closeApp(app.id)} className="win-btn win-btn-close" aria-label={`Close ${app.name}`}>
                      <X size={14} />
                    </button>
                  </div>
                </div>
                <div className={`flex-1 overflow-auto ${app.flush ? 'bg-[#0c0c0c]' : 'bg-[#1f2126] p-4'}`}>
                  <app.C key={app.keyed ? activeId || 'none' : app.id} onOpenApp={openApp} />
                </div>
              </div>
            );
          })}

          {/* Start menu */}
          <AnimatePresence>
            {startOpen && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.15 }} className="win-acrylic absolute bottom-[58px] left-1/2 z-[70] w-[500px] max-w-[94%] -translate-x-1/2 rounded-xl p-5 shadow-2xl">
                <div className="relative mb-4">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
                  <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for apps" className="w-full rounded-full bg-black/30 py-2 pl-9 pr-3 text-sm outline-none placeholder:text-white/45 focus:ring-2 focus:ring-sky-400/60" aria-label="Search apps" />
                </div>
                <p className="mb-2 text-xs font-semibold text-white/80">Pinned</p>
                <div className="grid grid-cols-5 gap-1">
                  {filtered.map((app) => (
                    <button key={app.id} type="button" onClick={() => openApp(app.id)} className="flex flex-col items-center gap-1.5 rounded-lg p-2 text-center text-[11px] hover:bg-white/10">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${app.color}`}>
                        <app.icon size={17} />
                      </span>
                      {app.name}
                    </button>
                  ))}
                  {filtered.length === 0 && <p className="col-span-5 py-4 text-center text-xs text-white/50">No apps match your search.</p>}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <div className="flex items-center gap-2 text-xs text-white/80">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-[11px] font-bold">{(name || 'E').slice(0, 1).toUpperCase()}</span>
                    {name || 'Employee'}
                  </div>
                  <button type="button" onClick={standUp} className="win-btn-round" aria-label="Lock the PC and stand up" title="Lock and stand up">
                    <Power size={15} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Taskbar */}
          <div className="win-acrylic absolute inset-x-0 bottom-0 z-[60] flex h-[50px] items-center justify-center gap-1 border-x-0 border-b-0">
            <button type="button" onClick={() => setStartOpen((v) => !v)} className={`win-taskbar-btn ${startOpen ? 'win-taskbar-active' : ''}`} aria-label="Start" title="Start">
              <WinLogo size={20} />
            </button>
            {taskbarApps.map((app) => {
              const w = wins[app.id];
              return (
                <button key={app.id} type="button" onClick={() => taskbarClick(app.id)} className={`win-taskbar-btn relative ${w && !w.min ? 'win-taskbar-active' : ''}`} aria-label={app.name} title={app.name}>
                  <span className={`flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br ${app.color}`}>
                    <app.icon size={15} />
                  </span>
                  {w && <span className="absolute bottom-0.5 left-1/2 h-[3px] w-3.5 -translate-x-1/2 rounded-full bg-sky-300" />}
                </button>
              );
            })}
            <div className="absolute right-3 flex items-center gap-3 text-[11px] text-white/85">
              <Wifi size={14} />
              <Volume2 size={14} />
              <BatteryFull size={14} />
              <div className="text-right leading-tight">
                <p>{formatClock(minutes)}</p>
                <p className="text-white/60">{weekdayFor(day)}, Day {day}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="monitor-stand" />
      <button type="button" onClick={standUp} className="mt-3 flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-4 py-1.5 text-xs text-white/85 hover:bg-black/70">
        <LogOut size={13} /> Stand up from desk <span className="keycap">Esc</span>
      </button>
    </motion.div>
  );
}

// Software Center: install approved software. Outdated or unapproved packages are a mistake.
import { useEffect, useState } from 'react';
import { Package, Download, CircleCheck, ShieldCheck, CircleAlert } from 'lucide-react';
import { useGame, installSoftware } from '../../game/store';

const STATUS = {
  approved: ['Approved', 'chip chip-on'],
  outdated: ['Outdated version', 'chip border-amber-400/50 text-amber-200'],
  blocked: ['Not approved', 'chip border-rose-400/50 text-rose-200'],
};

export default function SoftwareApp() {
  const runtime = useGame((s) => s.runtime);
  const [busy, setBusy] = useState(null); // { id, pct }
  const [msg, setMsg] = useState(null);

  // Progress bar, then the real install check.
  useEffect(() => {
    if (!busy) return undefined;
    if (busy.pct >= 100) {
      setMsg(installSoftware(busy.id));
      setBusy(null);
      return undefined;
    }
    const t = window.setTimeout(() => setBusy({ id: busy.id, pct: busy.pct + 10 }), 130);
    return () => window.clearTimeout(t);
  }, [busy]);

  if (!runtime || !runtime.catalog) {
    return <div className="rounded-xl bg-white/5 p-6 text-center text-sm text-white/65">No software request is open. Start a software ticket in the Service Desk, then come back here.</div>;
  }

  return (
    <div className="space-y-3 text-sm">
      <p className="flex items-center gap-2 text-white/75"><ShieldCheck size={15} className="text-emerald-300" /> Install only approved software from a verified publisher, in its latest version.</p>
      <div className="grid gap-3 md:grid-cols-2">
        {runtime.catalog.map((c) => {
          const installed = runtime.installed.includes(c.id);
          const [label, cls] = STATUS[c.status];
          const mine = busy && busy.id === c.id;
          return (
            <div key={c.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600"><Package size={18} /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{c.name}</p>
                  <p className="text-[11px] text-white/55">Version {c.version} · {c.publisher}</p>
                  <span className={`${cls} mt-1.5`}>{label}</span>
                </div>
              </div>
              {mine ? (
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full bg-sky-400 transition-all" style={{ width: `${busy.pct}%` }} />
                </div>
              ) : installed ? (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-300"><CircleCheck size={14} /> Installed</p>
              ) : (
                <button type="button" disabled={!!busy} className="btn btn-ghost btn-sm-inline mt-3" onClick={() => { setMsg(null); setBusy({ id: c.id, pct: 0 }); }}>
                  <Download size={13} /> Install
                </button>
              )}
            </div>
          );
        })}
      </div>
      {msg && (
        <p className={`flex items-center gap-2 rounded-lg p-2.5 text-xs ${msg.ok ? 'bg-emerald-500/15 text-emerald-100' : 'bg-rose-500/15 text-rose-100'}`}>
          {!msg.ok && <CircleAlert size={14} />} {msg.ok ? 'Installation complete.' : `Installation stopped: ${msg.message}`}
        </p>
      )}
    </div>
  );
}

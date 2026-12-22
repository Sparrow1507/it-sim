// Sheets: audit an invoice spreadsheet. Flag every row with a problem, then submit.
import { useState } from 'react';
import { Flag } from 'lucide-react';
import { useGame, toggleFlag, submitSheet } from '../../game/store';
import { formatRupees } from '../../game/format';

export default function SheetApp() {
  const runtime = useGame((s) => s.runtime);
  const [msg, setMsg] = useState(null);

  if (!runtime || !runtime.rows) {
    return <div className="rounded-xl bg-white/5 p-6 text-center text-sm text-white/65">No spreadsheet is open. Start an audit ticket in the Service Desk, then come back here.</div>;
  }

  return (
    <div className="space-y-3 text-sm">
      <p className="text-white/75">Rule check: <b>Total = Qty × Unit price</b>, quantity is never negative, and customer is never empty.</p>
      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-emerald-700/60 text-white">
            <tr>
              {['', 'A · Invoice', 'B · Customer', 'C · Qty', 'D · Unit price', 'E · Total', 'Audit'].map((h) => (
                <th key={h} className="px-3 py-2 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {runtime.rows.map((r, i) => {
              const flagged = runtime.flagged.includes(i);
              return (
                <tr key={r.inv} className={`border-t border-white/10 ${flagged ? 'bg-rose-500/15' : i % 2 ? 'bg-white/[0.03]' : ''}`}>
                  <td className="px-3 py-2 text-white/40">{i + 2}</td>
                  <td className="px-3 py-2 font-mono">{r.inv}</td>
                  <td className="px-3 py-2">{r.customer || <span className="text-white/30">(empty)</span>}</td>
                  <td className="px-3 py-2 tabular-nums">{r.qty}</td>
                  <td className="px-3 py-2 tabular-nums">{formatRupees(r.price)}</td>
                  <td className="px-3 py-2 tabular-nums">{formatRupees(r.total)}</td>
                  <td className="px-3 py-2">
                    <button type="button" onClick={() => { toggleFlag(i); setMsg(null); }} className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 ${flagged ? 'border-rose-400 bg-rose-500/30 text-rose-100' : 'border-white/15 text-white/70 hover:bg-white/10'}`}>
                      <Flag size={12} /> {flagged ? 'Flagged' : 'Flag'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary btn-sm-inline" onClick={() => setMsg(submitSheet())}>
          Submit audit
        </button>
        <span className="text-xs text-white/50">{runtime.flagged.length} row{runtime.flagged.length === 1 ? '' : 's'} flagged</span>
        {msg && <span className={`rounded-md px-2 py-1 text-xs ${msg.ok ? 'bg-emerald-500/15 text-emerald-100' : 'bg-rose-500/15 text-rose-100'}`}>{msg.message}</span>}
      </div>
    </div>
  );
}

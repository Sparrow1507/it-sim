// Customer Records app: verify KYC records by fixing invalid fields and pressing Verify.
import { useState } from 'react';
import { CircleCheck, CircleAlert } from 'lucide-react';
import { useGame, updateRecord, verifyRecord } from '../../game/store';
import { playSound } from '../../game/systems/audio';

export default function RecordsApp() {
  const runtime = useGame((s) => s.runtime);
  const [errors, setErrors] = useState({});

  if (!runtime || !runtime.records) {
    return (
      <div className="rounded-xl bg-white/5 p-6 text-center text-sm text-white/65">
        No customer records are open. Start a verification ticket in the Service Desk, then come back here.
      </div>
    );
  }

  const verifiedCount = runtime.records.filter((r) => r.verified).length;
  const onKey = () => playSound('key');

  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-center justify-between">
        <p className="text-white/75">Fix invalid fields using the customer note, then press Verify.</p>
        <span className="chip">{verifiedCount}/{runtime.records.length} verified</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-separate border-spacing-y-2 text-left text-xs">
          <thead className="text-white/50">
            <tr>
              <th className="px-2 font-medium">ID</th>
              <th className="px-2 font-medium">Name</th>
              <th className="px-2 font-medium">Phone</th>
              <th className="px-2 font-medium">Email</th>
              <th className="px-2 font-medium">PIN</th>
              <th className="px-2 font-medium">Customer note</th>
              <th className="px-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {runtime.records.map((r, i) => (
              <tr key={r.id} className={r.verified ? 'opacity-70' : ''}>
                <td className="rounded-l-lg bg-white/5 px-2 py-2 font-mono">{r.id}</td>
                <td className="bg-white/5 px-2 py-2">{r.name}</td>
                <td className="bg-white/5 px-2 py-2">
                  <input
                    value={r.phone}
                    disabled={r.verified}
                    onKeyDown={onKey}
                    onChange={(e) => updateRecord(i, 'phone', e.target.value)}
                    className="field-os w-full py-1.5 text-xs"
                    aria-label={`Phone for ${r.id}`}
                  />
                </td>
                <td className="bg-white/5 px-2 py-2">
                  <input
                    value={r.email}
                    disabled={r.verified}
                    onKeyDown={onKey}
                    onChange={(e) => updateRecord(i, 'email', e.target.value)}
                    className="field-os w-full py-1.5 text-xs"
                    aria-label={`Email for ${r.id}`}
                  />
                </td>
                <td className="bg-white/5 px-2 py-2">
                  <input
                    value={r.pin}
                    disabled={r.verified}
                    onKeyDown={onKey}
                    onChange={(e) => updateRecord(i, 'pin', e.target.value)}
                    className="field-os w-20 py-1.5 text-xs"
                    aria-label={`PIN for ${r.id}`}
                  />
                </td>
                <td className="max-w-[180px] bg-white/5 px-2 py-2 text-white/60">{r.note}</td>
                <td className="rounded-r-lg bg-white/5 px-2 py-2">
                  {r.verified ? (
                    <span className="flex items-center gap-1 text-emerald-300"><CircleCheck size={14} /> Verified</span>
                  ) : (
                    <button type="button" className="btn btn-cyan btn-sm-inline" onClick={() => {
                      const res = verifyRecord(i);
                      setErrors((e) => ({ ...e, [r.id]: res.ok ? '' : res.message }));
                    }}>
                      Verify
                    </button>
                  )}
                  {errors[r.id] && (
                    <p className="mt-1 flex items-start gap-1 text-[11px] text-rose-300"><CircleAlert size={12} className="mt-0.5 shrink-0" /> {errors[r.id]}</p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

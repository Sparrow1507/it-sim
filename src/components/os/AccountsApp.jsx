// Users & Accounts app: unlock accounts, reset passwords, disable leavers and manage groups.
import { useState } from 'react';
import { Lock, UserX, UserCheck, KeyRound, X } from 'lucide-react';
import { useGame, accountsOp } from '../../game/store';
import { ALL_GROUPS } from '../../game/data/tasks';

export default function AccountsApp() {
  const runtime = useGame((s) => s.runtime);
  const [sel, setSel] = useState(null);
  const [pw, setPw] = useState('');
  const [must, setMust] = useState(false);
  const [group, setGroup] = useState('Users');
  const [msg, setMsg] = useState(null);

  if (!runtime || !runtime.users) {
    return <div className="rounded-xl bg-white/5 p-6 text-center text-sm text-white/65">No account request is open. Start an account ticket in the Service Desk, then come back here.</div>;
  }
  const user = runtime.users.find((u) => u.login === sel) || null;
  const run = (op, payload) => setMsg(accountsOp(user.login, op, payload));

  return (
    <div className="flex h-full gap-4 text-sm">
      <div className="w-[44%] overflow-y-auto">
        <p className="mb-2 text-xs uppercase tracking-widest text-white/45">corp.local › Users</p>
        <div className="space-y-1.5">
          {runtime.users.map((u) => (
            <button key={u.login} type="button" onClick={() => { setSel(u.login); setMsg(null); setPw(''); setMust(false); }} className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left ${sel === u.login ? 'border-sky-400/70 bg-sky-500/10' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-600 text-xs font-bold">{u.name.split(' ').map((w) => w[0]).join('')}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{u.name}</span>
                <span className="block truncate text-[11px] text-white/50">{u.login} · {u.dept}</span>
              </span>
              {u.locked && <Lock size={14} className="text-amber-300" />}
              {!u.enabled && <UserX size={14} className="text-rose-300" />}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto rounded-xl border border-white/10 bg-white/5 p-4">
        {!user && <p className="text-white/55">Select a user to manage the account.</p>}
        {user && (
          <div className="space-y-4">
            <div>
              <p className="text-base font-semibold">{user.name}</p>
              <p className="text-xs text-white/55">{user.login}@corp.local · {user.dept}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className={`chip ${user.enabled ? 'chip-on' : ''}`}>{user.enabled ? 'Enabled' : 'Disabled'}</span>
                <span className={`chip ${user.locked ? '' : 'chip-on'}`}>{user.locked ? 'Locked out' : 'Not locked'}</span>
                {user.pwdReset && <span className="chip chip-on">Password reset{user.mustChange ? ' · must change' : ''}</span>}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-ghost btn-sm-inline" disabled={!user.locked} onClick={() => run('unlock')}>
                <Lock size={13} /> Unlock account
              </button>
              {user.enabled ? (
                <button type="button" className="btn btn-ghost btn-sm-inline" onClick={() => run('disable')}>
                  <UserX size={13} /> Disable account
                </button>
              ) : (
                <button type="button" className="btn btn-ghost btn-sm-inline" onClick={() => run('enable')}>
                  <UserCheck size={13} /> Enable account
                </button>
              )}
            </div>

            <div className="rounded-lg bg-black/20 p-3">
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold"><KeyRound size={13} /> Reset password</p>
              <input value={pw} onChange={(e) => setPw(e.target.value)} placeholder="New temporary password" className="field-os" aria-label="New password" spellCheck={false} />
              <label className="mt-2 flex items-center gap-2 text-xs text-white/75">
                <input type="checkbox" checked={must} onChange={(e) => setMust(e.target.checked)} className="accent-sky-400" />
                User must change password at next sign-in
              </label>
              <button type="button" className="btn btn-cyan btn-sm-inline mt-3" onClick={() => run('reset', { password: pw, mustChange: must })}>
                Reset password
              </button>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold">Member of</p>
              <div className="flex flex-wrap gap-2">
                {user.groups.length === 0 && <span className="text-xs text-white/50">No groups</span>}
                {user.groups.map((g) => (
                  <span key={g} className={`chip ${g === 'Administrators' ? 'border-rose-400/50 text-rose-200' : ''}`}>
                    {g}
                    <button type="button" className="ml-1.5 text-white/60 hover:text-white" aria-label={`Remove from ${g}`} onClick={() => run('removeGroup', { group: g })}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <select value={group} onChange={(e) => setGroup(e.target.value)} className="field-os w-44" aria-label="Group to add">
                  {ALL_GROUPS.map((g) => (
                    <option key={g} value={g} className="bg-slate-800">{g}</option>
                  ))}
                </select>
                <button type="button" className="btn btn-ghost btn-sm-inline" onClick={() => run('addGroup', { group })}>
                  Add to group
                </button>
              </div>
            </div>

            {msg && <p className={`rounded-lg p-2.5 text-xs ${msg.ok ? 'bg-emerald-500/15 text-emerald-100' : 'bg-rose-500/15 text-rose-100'}`}>{msg.message}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

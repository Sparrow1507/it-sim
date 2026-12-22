// Network Planner: click a device, then click a switch port to plug it in.
import { useState } from 'react';
import { useGame, connectLink } from '../../game/store';

const VLAN = {
  staff: { label: 'Staff · VLAN 10', color: '#38bdf8' },
  finance: { label: 'Finance · VLAN 20', color: '#a78bfa' },
  guest: { label: 'Guest', color: '#94a3b8' },
  uplink: { label: 'Uplink', color: '#fbbf24' },
};
const W = 760;
const portX = (n) => 110 + (n - 1) * 78;
const devX = (i, total) => W / 2 + (i - (total - 1) / 2) * 170;

export default function TopologyApp() {
  const runtime = useGame((s) => s.runtime);
  const [sel, setSel] = useState(null);
  const [msg, setMsg] = useState(null);

  if (!runtime || !runtime.ports) {
    return <div className="rounded-xl bg-white/5 p-6 text-center text-sm text-white/65">No cabling job is open. Start a cabling ticket in the Service Desk, then come back here.</div>;
  }
  const { devices, ports, links } = runtime;
  const clickPort = (n) => {
    if (!sel) return setMsg({ ok: false, message: 'Select a device first.' });
    setMsg(connectLink(sel, n));
    return null;
  };

  return (
    <div className="space-y-3 text-sm">
      <p className="text-white/75">Click a device below, then click a port on the switch. Green cable = link up in the right VLAN.</p>
      <svg viewBox={`0 0 ${W} 330`} className="w-full rounded-xl border border-white/10 bg-[#11151c]">
        {/* Cables */}
        {devices.map((d, i) => {
          const n = links[d.id];
          if (!n) return null;
          const p = ports.find((x) => x.n === n);
          const ok = !p.faulty && p.vlan === d.need;
          return <path key={d.id} d={`M ${devX(i, devices.length)} 232 C ${devX(i, devices.length)} 170, ${portX(n)} 170, ${portX(n)} 104`} stroke={ok ? '#34d399' : '#fb7185'} strokeWidth="4" fill="none" strokeLinecap="round" />;
        })}
        {/* Switch */}
        <rect x="60" y="34" width={W - 120} height="74" rx="10" fill="#1f2937" stroke="#374151" />
        <text x="76" y="54" fill="#9ca3af" fontSize="11">SW-2F-01 · 8-port managed switch</text>
        {ports.map((p) => {
          const used = Object.values(links).includes(p.n);
          return (
            <g key={p.n} onClick={() => clickPort(p.n)} style={{ cursor: 'pointer' }}>
              <rect x={portX(p.n) - 24} y="62" width="48" height="36" rx="5" fill={used ? '#0f172a' : '#111827'} stroke={VLAN[p.vlan].color} strokeWidth="2" />
              <text x={portX(p.n)} y="85" textAnchor="middle" fill="#e5e7eb" fontSize="14" fontWeight="700">{p.n}</text>
              <circle cx={portX(p.n) + 16} cy="69" r="3.5" fill={p.faulty ? '#f59e0b' : used ? '#34d399' : '#4b5563'} />
              <text x={portX(p.n)} y="124" textAnchor="middle" fill={p.faulty ? '#fbbf24' : VLAN[p.vlan].color} fontSize="10">{p.faulty ? 'FAULTY' : VLAN[p.vlan].label.split(' ·')[0]}</text>
            </g>
          );
        })}
        {/* Devices */}
        {devices.map((d, i) => {
          const x = devX(i, devices.length);
          const active = sel === d.id;
          return (
            <g key={d.id} onClick={() => { setSel(d.id); setMsg(null); }} style={{ cursor: 'pointer' }}>
              <rect x={x - 68} y="232" width="136" height="70" rx="10" fill={active ? '#0c4a6e' : '#1f2937'} stroke={active ? '#38bdf8' : '#374151'} strokeWidth="2" />
              <text x={x} y="260" textAnchor="middle" fill="#f3f4f6" fontSize="13" fontWeight="700">{d.name}</text>
              <text x={x} y="280" textAnchor="middle" fill={VLAN[d.need].color} fontSize="11">needs: {VLAN[d.need].label}</text>
              <text x={x} y="295" textAnchor="middle" fill="#9ca3af" fontSize="10">{links[d.id] ? `port ${links[d.id]}` : 'not connected'}</text>
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-ghost btn-sm-inline" disabled={!sel || !links[sel]} onClick={() => setMsg(connectLink(sel, null))}>
          Unplug selected device
        </button>
        <span className="text-xs text-white/50">{sel ? `Selected: ${devices.find((d) => d.id === sel).name}` : 'No device selected'}</span>
        {msg && <span className={`rounded-md px-2 py-1 text-xs ${msg.ok ? 'bg-emerald-500/15 text-emerald-100' : 'bg-rose-500/15 text-rose-100'}`}>{msg.message}</span>}
      </div>
    </div>
  );
}

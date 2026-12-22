// Network Settings app: edit the computer's IPv4 settings and press Save.
import { useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useGame, saveNetwork } from '../../game/store';
import { hasValidIp } from '../../game/systems/terminal';

export default function NetworkApp() {
  const machine = useGame((s) => s.machine);
  const [form, setForm] = useState({
    ip: machine.ip || '',
    mask: machine.mask || '',
    gateway: machine.gateway || '',
    dns: machine.dns || '',
  });
  const [msg, setMsg] = useState(null);

  const field = (key, label, placeholder) => (
    <label className="block">
      <span className="mb-1 block text-xs text-white/60">{label}</span>
      <input
        value={form[key]}
        placeholder={placeholder}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="field-os"
        spellCheck={false}
        aria-label={label}
      />
    </label>
  );

  const submit = () => {
    const r = saveNetwork(form);
    setMsg(r);
  };

  return (
    <div className="space-y-5 text-sm">
      <div className="flex items-center justify-between rounded-xl bg-white/5 p-4">
        <div className="flex items-center gap-3">
          {machine.linkUp ? <Wifi size={20} className="text-emerald-300" /> : <WifiOff size={20} className="text-rose-300" />}
          <div>
            <p className="font-semibold">Ethernet</p>
            <p className="text-xs text-white/55">{machine.linkUp ? 'Connected' : 'Cable connected, adapter disabled (no link)'}</p>
          </div>
        </div>
        <span className={`chip ${hasValidIp(machine) ? 'chip-on' : ''}`}>{hasValidIp(machine) ? 'IP assigned' : 'No valid IP'}</span>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold">IP assignment: Manual (IPv4)</p>
        <div className="grid gap-4 md:grid-cols-2">
          {field('ip', 'IP address', 'e.g. 192.168.10.25')}
          {field('mask', 'Subnet mask', 'e.g. 255.255.255.0')}
          {field('gateway', 'Default gateway', 'e.g. 192.168.10.1')}
          {field('dns', 'Preferred DNS', 'e.g. 192.168.1.10')}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" className="btn btn-primary btn-sm-inline" onClick={submit}>
          Save configuration
        </button>
        <button type="button" className="btn btn-ghost btn-sm-inline" onClick={() => setForm({ ip: machine.ip, mask: machine.mask, gateway: machine.gateway || '', dns: machine.dns || '' })}>
          Undo changes
        </button>
      </div>

      {msg && (
        <p className={`rounded-lg p-3 text-xs ${msg.ok ? 'bg-emerald-500/15 text-emerald-100' : 'bg-rose-500/15 text-rose-100'}`}>
          {msg.ok ? 'Configuration saved. Check the Service Desk ticket for your result.' : `Could not save: ${msg.message}`}
        </p>
      )}
    </div>
  );
}

// Settings: sound, mouse sensitivity, graphics quality, HUD and the control guide.
import { Volume2, VolumeX, Eye, Mouse, Gauge, Keyboard } from 'lucide-react';
import { useGame, setSetting } from '../../game/store';
import { Toggle } from './primitives';

function Row({ icon: Icon, title, desc, children }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 py-4 last:border-0">
      <div className="flex items-start gap-3">
        <div className="icon-box mt-0.5">
          <Icon size={16} />
        </div>
        <div>
          <p className="font-medium">{title}</p>
          <p className="text-xs text-white/55">{desc}</p>
        </div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

const QUALITY = [
  ['low', 'Low'],
  ['medium', 'Medium'],
  ['high', 'High'],
];

export default function SettingsPanel() {
  const audioOn = useGame((s) => s.audioOn);
  const sensitivity = useGame((s) => s.sensitivity);
  const quality = useGame((s) => s.quality);
  const hudVisible = useGame((s) => s.hudVisible);

  return (
    <div>
      <Row icon={audioOn ? Volume2 : VolumeX} title="Sound effects & office ambience" desc="Off by default. Footsteps, typing, notifications, salary and task sounds.">
        <Toggle checked={audioOn} onChange={(v) => setSetting('audioOn', v)} label="Toggle sound" />
      </Row>
      <Row icon={Gauge} title="Graphics quality" desc="Low: no shadows or glow, fewer cars (fastest). Medium: shadows and glow. High: sharper image and shadows.">
        <div className="flex gap-1.5">
          {QUALITY.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setSetting('quality', id)} className={`tab-btn !px-3 !py-1.5 ${quality === id ? 'tab-btn-active' : ''}`}>
              {label}
            </button>
          ))}
        </div>
      </Row>
      <Row icon={Mouse} title="Mouse sensitivity" desc={`Current: ${sensitivity.toFixed(1)}x`}>
        <input type="range" min="0.4" max="2" step="0.1" value={sensitivity} onChange={(e) => setSetting('sensitivity', Number(e.target.value))} className="w-40 accent-pink-500" aria-label="Mouse sensitivity" />
      </Row>
      <Row icon={Eye} title="Show HUD" desc="Press H in the game to hide or show the HUD.">
        <Toggle checked={hudVisible} onChange={(v) => setSetting('hudVisible', v)} label="Toggle HUD" />
      </Row>
      <Row icon={Keyboard} title="Controls" desc="W A S D move · Mouse look · Shift run · Space jump · E interact · H HUD · M sound · Esc menu">
        <span className="keycap">Esc</span>
      </Row>
    </div>
  );
}

// Shown if this browser cannot run 3D graphics (WebGL). The game still works through menus.
import { useGame, setUi, clockIn, clockOut, managerAssign, endDay, notify } from '../../game/store';
import { formatClock, formatRupees } from '../../game/format';
import { Button } from './primitives';

export default function WebGLFallback() {
  const clockedIn = useGame((s) => s.clockedIn);
  const met = useGame((s) => s.flags.metManager);
  const minutes = useGame((s) => s.minutes);
  const day = useGame((s) => s.day);
  const bank = useGame((s) => s.bank);
  const openDesk = () => (clockedIn ? setUi('os') : notify('Clock in first.', 'warn'));
  return (
    <div className="screen-bg flex min-h-screen items-center justify-center p-6">
      <div className="glass max-w-lg rounded-2xl p-6">
        <h2 className="text-xl font-bold">3D view unavailable</h2>
        <p className="mt-2 text-sm text-white/70">
          Your browser or graphics driver does not support WebGL, so the 3D office cannot be shown. You can still play from this menu. For the full game, update your graphics driver or use a recent Chrome or Edge.
        </p>
        <p className="mt-3 text-sm text-white/85">Day {day} · {formatClock(minutes)} · Bank {formatRupees(bank)}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant={clockedIn ? 'ghost' : 'primary'} onClick={() => (clockedIn ? clockOut() : clockIn())}>{clockedIn ? 'Clock out' : 'Clock in'}</Button>
          <Button variant="ghost" disabled={met} onClick={() => managerAssign()}>{met ? 'Manager met ✓' : 'Meet your manager'}</Button>
          <Button variant="cyan" onClick={openDesk}>Workstation</Button>
          <Button variant="ghost" onClick={() => setUi('cafe')}>Cafeteria</Button>
          <Button variant="ghost" onClick={() => setUi('store')}>IT Store</Button>
          <Button variant="ghost" onClick={() => setUi('profile')}>Career dashboard</Button>
          <Button variant="ghost" onClick={() => setUi('pause')}>Pause menu</Button>
          <Button variant="ghost" onClick={() => endDay()}>Go home</Button>
        </div>
      </div>
    </div>
  );
}

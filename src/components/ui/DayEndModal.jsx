// Shown when you go home (or the office closes at 8 PM): a summary of the day,
// plus a salary slip when a pay cycle ends.
import { Moon, CircleCheck, CircleX } from 'lucide-react';
import { useGame, beginNextDay } from '../../game/store';
import { formatClock, formatRupees } from '../../game/format';
import { CONFIG } from '../../game/config';
import { Modal, Button } from './primitives';

export default function DayEndModal() {
  const recap = useGame((s) => s.dayRecap);
  const energy = useGame((s) => s.energy);
  const day = useGame((s) => s.day);
  const periodDays = useGame((s) => s.periodDays);
  if (!recap) return null;
  const hours = recap.inMin !== null && recap.outMin !== null ? ((recap.outMin - recap.inMin) / 60).toFixed(1) : '0';
  const left = CONFIG.PAY_PERIOD_DAYS - periodDays;

  return (
    <Modal
      title={`End of day ${recap.day}`}
      subtitle="You head home. Tomorrow brings a fresh ticket queue."
      icon={Moon}
      width="max-w-xl"
      footer={
        <div className="flex justify-end">
          <Button onClick={beginNextDay}>Sleep and start day {day + 1}</Button>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-white/5 p-4">
          <p className="text-white/55">Attendance</p>
          <p className={`mt-1 flex items-center gap-2 font-semibold ${recap.present ? 'text-emerald-300' : 'text-rose-300'}`}>
            {recap.present ? <CircleCheck size={16} /> : <CircleX size={16} />}
            {recap.present ? 'Present' : 'Absent (never clocked in)'}
          </p>
          <p className="mt-1 text-xs text-white/55">
            {recap.present ? `${formatClock(recap.inMin)} – ${recap.outMin !== null ? formatClock(recap.outMin) : '—'} · ${hours} h${recap.late ? ' · late' : ''}` : 'An absent day is unpaid and costs 6 performance.'}
          </p>
        </div>
        <div className="rounded-xl bg-white/5 p-4">
          <p className="text-white/55">Tickets</p>
          <p className="mt-1 text-xl font-bold">{recap.tasksDone} closed</p>
          <p className={`text-xs ${recap.missed ? 'text-rose-300' : 'text-white/55'}`}>{recap.missed ? `${recap.missed} missed (-${recap.missed * 3} performance)` : 'Nothing left open. Clean queue!'}</p>
        </div>
        <div className="rounded-xl bg-white/5 p-4">
          <p className="text-white/55">Ticket incentives</p>
          <p className="mt-1 text-xl font-bold text-emerald-200">{formatRupees(recap.earned)}</p>
          <p className="text-xs text-white/55">Energy now {Math.round(energy)}% (sleep restores {CONFIG.ENERGY_DAY_RESTORE})</p>
        </div>
        <div className="rounded-xl bg-white/5 p-4">
          <p className="text-white/55">Salary cycle</p>
          <p className="mt-1 font-semibold">{recap.slip ? 'Salary credited today' : `Pay day in ${left} day${left === 1 ? '' : 's'}`}</p>
          <p className="text-xs text-white/55">{recap.slip ? `Net ${formatRupees(recap.slip.net)} added to your bank` : 'Be present every day to earn the full amount.'}</p>
        </div>
      </div>
      {recap.slip && (
        <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm">
          <p className="font-semibold text-emerald-200">Salary slip</p>
          <p className="mt-1 text-white/85">
            Gross {formatRupees(recap.slip.gross)} + bonus {formatRupees(recap.slip.bonus)} + overtime {formatRupees(recap.slip.overtime)} − PF {formatRupees(recap.slip.pf)} − tax {formatRupees(recap.slip.tax)} − late fines {formatRupees(recap.slip.lateFine)} = <b>{formatRupees(recap.slip.net)}</b>
          </p>
          <p className="mt-1 text-xs text-white/60">Rent {formatRupees(recap.slip.rent)} and food {formatRupees(recap.slip.food)} were paid from your bank.</p>
        </div>
      )}
    </Modal>
  );
}

// Biometric attendance: scan your fingerprint to clock in at the start and out at the end of the day.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FingerprintPattern, CircleCheck } from 'lucide-react';
import { useGame, setUi, clockIn, clockOut } from '../../game/store';
import { formatClock } from '../../game/format';
import { Modal, Button } from './primitives';

export default function BiometricModal() {
  const clockedIn = useGame((s) => s.clockedIn);
  const todayRecord = useGame((s) => s.todayRecord);
  const name = useGame((s) => s.profile.name);
  const minutes = useGame((s) => s.minutes);
  const [phase, setPhase] = useState('idle'); // idle | scanning | done
  const [result, setResult] = useState('');

  const mode = clockedIn ? 'out' : 'in';
  const shiftDone = todayRecord.outMin !== null;

  useEffect(() => {
    if (phase !== 'scanning') return undefined;
    const t = window.setTimeout(() => {
      if (mode === 'in') {
        clockIn();
        setResult(`Verified. Welcome, ${name || 'employee'}. Clocked in at ${formatClock(minutes)}.`);
      } else {
        clockOut();
        setResult(`Verified. Clocked out at ${formatClock(minutes)}. See you tomorrow.`);
      }
      setPhase('done');
    }, 1800);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  return (
    <Modal
      title="Biometric Attendance"
      subtitle="Scan your finger to mark when your shift starts and ends."
      icon={FingerprintPattern}
      onClose={phase === 'scanning' ? undefined : () => setUi('none')}
      width="max-w-md"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-cyan-300/60"
            animate={phase === 'scanning' ? { scale: [1, 1.15, 1], opacity: [0.4, 1, 0.4] } : { scale: 1, opacity: 0.5 }}
            transition={{ duration: 1, repeat: phase === 'scanning' ? Infinity : 0 }}
          />
          <motion.div
            className="absolute inset-3 rounded-full border border-cyan-300/30"
            animate={phase === 'scanning' ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 1.6, repeat: phase === 'scanning' ? Infinity : 0, ease: 'linear' }}
          />
          {phase === 'done' ? (
            <CircleCheck size={64} className="text-emerald-300" />
          ) : (
            <FingerprintPattern size={64} className={phase === 'scanning' ? 'text-cyan-200' : 'text-white/70'} />
          )}
        </div>

        <p className="mt-4 text-sm text-white/75">
          {shiftDone
            ? 'Your shift is complete for today. Good work!'
            : mode === 'in'
              ? 'Status: not clocked in. Scan to START your shift.'
              : 'Status: on shift. Scan to END your shift.'}
        </p>
        {todayRecord.inMin !== null && (
          <p className="mt-1 text-xs text-white/50">
            In: {formatClock(todayRecord.inMin)}
            {todayRecord.late ? ' (late)' : ''}
            {todayRecord.outMin !== null ? ` · Out: ${formatClock(todayRecord.outMin)}` : ''}
          </p>
        )}

        {result && <p className="mt-4 rounded-xl bg-emerald-500/15 px-4 py-2 text-sm text-emerald-100">{result}</p>}

        <div className="mt-6 flex gap-3">
          {!shiftDone && phase !== 'done' && (
            <Button disabled={phase === 'scanning'} onClick={() => setPhase('scanning')}>
              {phase === 'scanning' ? 'Scanning…' : mode === 'in' ? 'Scan to clock in' : 'Scan to clock out'}
            </Button>
          )}
          <Button variant="ghost" onClick={() => setUi('none')}>
            {phase === 'done' ? 'Done' : 'Close'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

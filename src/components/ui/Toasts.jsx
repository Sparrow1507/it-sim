// Small pop-up messages (salary credited, task closed, mistakes, etc.).
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleCheck, TriangleAlert, Info } from 'lucide-react';
import { useGame, dismissNotification } from '../../game/store';

function Toast({ item }) {
  useEffect(() => {
    const t = window.setTimeout(() => dismissNotification(item.id), 4200);
    return () => window.clearTimeout(t);
  }, [item.id]);

  const styles = {
    success: 'border-emerald-400/40 text-emerald-100',
    warn: 'border-amber-400/50 text-amber-100',
    error: 'border-rose-400/50 text-rose-100',
    info: 'border-cyan-300/40 text-cyan-50',
  };
  const Icon = item.tone === 'success' ? CircleCheck : item.tone === 'info' ? Info : TriangleAlert;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      className={`glass pointer-events-auto flex max-w-sm items-start gap-2 rounded-xl border px-4 py-3 text-sm shadow-xl ${styles[item.tone] || styles.info}`}
      role="status"
    >
      <Icon size={16} className="mt-0.5 shrink-0" />
      <span>{item.message}</span>
    </motion.div>
  );
}

export default function Toasts() {
  const items = useGame((s) => s.notifications);
  return (
    <div className="pointer-events-none fixed right-4 top-28 z-50 flex flex-col items-end gap-2">
      <AnimatePresence>
        {items.map((n) => (
          <Toast key={n.id} item={n} />
        ))}
      </AnimatePresence>
    </div>
  );
}

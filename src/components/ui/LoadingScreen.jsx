// The first screen: a short loading animation, then the main menu.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const TIPS = [
  'Tip: Press E near people and objects to interact.',
  'Tip: Clock in at the biometric stand before you start work.',
  'Tip: Your bank balance pays rent and food every pay cycle.',
  'Tip: A new ticket queue arrives every morning. Urgent tickets first!',
];

export default function LoadingScreen({ onDone }) {
  const [progress, setProgress] = useState(0);
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    let timer = 0;
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / 1800);
      setProgress(Math.round(t * 100));
      if (t < 1) raf = requestAnimationFrame(step);
      else timer = window.setTimeout(onDone, 250);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [onDone]);

  return (
    <div className="screen-bg flex min-h-screen flex-col items-center justify-center px-6">
      <div className="grid-floor" />
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex w-full max-w-md flex-col items-center text-center"
      >
        <div className="logo-cube mb-6">
          <span />
          <span />
          <span />
          <span />
        </div>
        <h1 className="neon-title text-4xl font-extrabold tracking-[0.2em]">IT LIFE</h1>
        <p className="mt-2 text-xs uppercase tracking-[0.35em] text-white/55">Loading your office</p>
        <div className="mt-8 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-pink-500 via-fuchsia-400 to-cyan-300" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-3 text-xs text-white/50">{progress}%</p>
        <p className="mt-8 text-sm text-white/60">{tip}</p>
      </motion.div>
    </div>
  );
}

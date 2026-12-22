// Reusable UI building blocks shared by every screen and overlay.
import { motion } from 'framer-motion';
import { X, ArrowLeft, Star } from 'lucide-react';

export function Button({ children, variant = 'primary', className = '', small = false, ...props }) {
  const size = small ? 'px-3 py-1.5 text-xs' : 'px-5 py-2.5 text-sm';
  const styles = {
    primary: 'btn-primary',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
    cyan: 'btn-cyan',
  };
  return (
    <button type="button" className={`btn ${styles[variant] || styles.primary} ${size} ${className}`} {...props}>
      {children}
    </button>
  );
}

// A glass-style panel that appears over the 3D world or the menus.
export function Modal({ title, subtitle, icon: Icon, onClose, children, width = 'max-w-3xl', footer }) {
  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        initial={{ scale: 0.96, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className={`glass flex max-h-[88vh] w-full ${width} flex-col overflow-hidden rounded-2xl`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="icon-box">
                <Icon size={18} />
              </div>
            )}
            <div>
              <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
              {subtitle && <p className="text-xs text-white/55">{subtitle}</p>}
            </div>
          </div>
          {onClose && (
            <button type="button" onClick={onClose} className="icon-btn" aria-label="Close">
              <X size={18} />
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
        {footer && <div className="border-t border-white/10 px-6 py-4">{footer}</div>}
      </motion.div>
    </motion.div>
  );
}

// Full-screen page used by the menus (character, company, career).
export function ScreenShell({ title, subtitle, step, total = 3, onBack, children, footer }) {
  return (
    <div className="screen-bg flex min-h-screen flex-col">
      <div className="grid-floor" />
      <div className="relative z-10 flex flex-1 flex-col px-6 py-6 md:px-10">
        <div className="mb-6 flex items-center justify-between">
          {onBack ? (
            <button type="button" onClick={onBack} className="btn btn-ghost btn-sm-inline">
              <ArrowLeft size={16} /> Back
            </button>
          ) : (
            <span />
          )}
          {step && (
            <div className="flex items-center gap-2 text-xs text-white/60">
              {Array.from({ length: total }).map((_, i) => (
                <span key={i} className={`h-1.5 w-8 rounded-full ${i < step ? 'bg-pink-400' : 'bg-white/15'}`} />
              ))}
            </div>
          )}
        </div>
        <div className="mb-6">
          <p className="text-xs uppercase tracking-[0.3em] text-pink-300/80">IT LIFE</p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-sm text-white/65">{subtitle}</p>}
        </div>
        <div className="flex-1">{children}</div>
        {footer && <div className="mt-8 flex justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = 'Confirm', onConfirm, onCancel, danger = false }) {
  return (
    <Modal title={title} onClose={onCancel} width="max-w-md">
      <p className="text-sm text-white/75">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-pink-500' : 'bg-white/20'}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`}
      />
    </button>
  );
}

export function Bar({ value, max = 100, color = 'bg-pink-400', className = '' }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-white/10 ${className}`}>
      <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Stars({ count = 0, max = 5 }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star key={i} size={14} className={i < count ? 'fill-amber-300 text-amber-300' : 'text-white/25'} />
      ))}
    </div>
  );
}

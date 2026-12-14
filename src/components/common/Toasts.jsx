import { useLang } from '../../i18n/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, ShieldAlert, Sparkles, X } from 'lucide-react';
import { EASE } from '../../utils/ui';

export function Toasts({ toasts, dismiss }) {
  const { t: tr } = useLang();
  const tone = {
    critical: 'border-rose-500/40 text-rose-200',
    warning: 'border-amber-400/40 text-amber-200',
    success: 'border-emerald-400/40 text-emerald-200',
    info: 'border-cyan-400/40 text-cyan-200',
  };
  const icon = { critical: ShieldAlert, warning: AlertTriangle, success: CheckCircle2, info: Sparkles };
  return (
    <div className="no-print pointer-events-none fixed bottom-4 right-4 z-[90] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = icon[t.kind] || Sparkles;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.35, ease: EASE }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-[#0D101A]/95 p-3.5 shadow-2xl backdrop-blur-xl ${tone[t.kind]}`}
            >
              <Icon size={18} className="mt-0.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold">{tr(t.title.key, t.title.vars)}</div>
                {t.body && <div className="mt-0.5 text-[12px] leading-snug text-slate-400">{tr(t.body.key, t.body.vars)}</div>}
              </div>
              <button onClick={() => dismiss(t.id)} className="text-slate-500 hover:text-white" aria-label={tr('toast.dismiss')}>
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

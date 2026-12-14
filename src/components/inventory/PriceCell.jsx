import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { fmt } from '../../utils/format';

export function PriceCell({ value, base }) {
  const d = value / base - 1;
  const show = Math.abs(d) > 0.0005;
  return (
    <div className="text-right">
      <div className="tabular whitespace-nowrap text-[13px] text-slate-100">{fmt(value)}</div>
      <AnimatePresence>
        {show && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`tabular inline-flex items-center gap-0.5 font-mono text-[10px] ${d > 0 ? 'text-amber-300' : 'text-emerald-300'}`}>
            {d > 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}{d > 0 ? '+' : ''}{(d * 100).toFixed(1)}%
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

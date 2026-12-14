import { useLang } from '../../i18n/LanguageContext';
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Clock, Layers, Zap } from 'lucide-react';
import { CATEGORIES } from '../../data/constants';
import { fmtCompact } from '../../utils/format';
import { costAt, velocityOf, daysLeftOf, productNames } from '../../utils/inventory';
import { CARD, CARD_HOVER, EASE } from '../../utils/ui';

export function TurnoverCard({ products, pricing }) {
  const { t, L, lang } = useLang();
  const stats = useMemo(() => {
    const byCat = Object.keys(CATEGORIES).map((key) => {
      const items = products.filter((p) => p.category === key);
      const value = items.reduce((s, p) => s + p.stock * costAt(p, pricing.rate), 0);
      const dailyOut = items.reduce((s, p) => s + velocityOf(p) * costAt(p, pricing.rate), 0);
      return { key, value, days: value / Math.max(dailyOut, 1), turns: (dailyOut * 365) / Math.max(value, 1) };
    });
    const total = byCat.reduce((s, c) => s + c.value, 0);
    const sorted = [...products].sort((a, b) => daysLeftOf(a) - daysLeftOf(b));
    return { byCat, total, fast: sorted.slice(0, 4), slow: sorted.slice(-3).reverse() };
  }, [products, pricing.rate]);
  const maxDays = Math.max(...stats.fast.concat(stats.slow).map(daysLeftOf), 1);

  return (
    <div className={`${CARD} ${CARD_HOVER} flex flex-col p-5 sm:p-6`}>
      <div className="flex items-center gap-2 text-[13px] font-medium text-slate-300"><Layers size={15} className="text-violet-400" /> {t('turn.title')}</div>
      <div className="mt-1 text-[12px] text-slate-500">{t('turn.desc')}</div>

      <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-white/5">
        {stats.byCat.map((c) => (
          <motion.div key={c.key} className="h-full" style={{ background: CATEGORIES[c.key].color }} initial={{ width: 0 }} animate={{ width: `${(c.value / stats.total) * 100}%` }} transition={{ duration: 0.9, ease: EASE }} />
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {stats.byCat.map((c) => (
          <div key={c.key} className="flex items-center justify-between text-[12px]">
            <span className="flex items-center gap-2 text-slate-400"><span className="h-2 w-2 rounded-full" style={{ background: CATEGORIES[c.key].color }} />{L(CATEGORIES[c.key].short)}</span>
            <span className="tabular text-slate-300">{fmtCompact(c.value, lang)} · <b className="text-white">{c.turns.toFixed(1)}×</b>{t('turn.perYr')}</span>
          </div>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 border-t border-white/5 pt-4">
        <div>
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-emerald-300"><Zap size={11} /> {t('turn.fast')}</div>
          {stats.fast.map((p) => (
            <div key={p.id} className="mb-1.5">
              <div className="flex justify-between text-[11.5px] text-slate-400"><span className="truncate pr-2">{L(productNames(p))}</span><span className="tabular text-slate-200">{t('days.short', { n: daysLeftOf(p).toFixed(1) })}</span></div>
              <div className="mt-1 h-1.5 rounded-full bg-white/5"><motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" animate={{ width: `${Math.max(4, (daysLeftOf(p) / maxDays) * 100)}%` }} transition={{ duration: 0.6, ease: EASE }} /></div>
            </div>
          ))}
        </div>
        <div>
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-amber-300"><Clock size={11} /> {t('turn.slow')}</div>
          {stats.slow.map((p) => (
            <div key={p.id} className="mb-1.5">
              <div className="flex justify-between text-[11.5px] text-slate-400"><span className="truncate pr-2">{L(productNames(p))}</span><span className="tabular text-slate-200">{t('days.short', { n: daysLeftOf(p).toFixed(0) })}</span></div>
              <div className="mt-1 h-1.5 rounded-full bg-white/5"><motion.div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-violet-500" animate={{ width: `${Math.max(4, (daysLeftOf(p) / maxDays) * 100)}%` }} transition={{ duration: 0.6, ease: EASE }} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

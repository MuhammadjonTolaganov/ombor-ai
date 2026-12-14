import { useLang } from '../../i18n/LanguageContext';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Boxes, Minus, Plus, Search } from 'lucide-react';
import { DEFAULT_PRICING, CATEGORIES, UNITS } from '../../data/constants';
import { fmt, fmtQty } from '../../utils/format';
import { costAt, pricesFor, daysLeftOf, healthOf, HEALTH, productNames } from '../../utils/inventory';
import { CARD, CARD_HOVER, EASE, fadeUp } from '../../utils/ui';
import { AnimatedNumber } from '../common/AnimatedNumber';
import { SectionHeader } from '../common/SectionHeader';
import { PriceCell } from './PriceCell';
import { PricingSimulator } from './PricingSimulator';

export function InventorySection({ products, pricing, setPricing, moveStock, ledger }) {
  const { t, L } = useLang();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const filters = [
    { id: 'all', label: t('inv.all') },
    { id: 'construction', label: L(CATEGORIES.construction.label) },
    { id: 'plumbing', label: L(CATEGORIES.plumbing.label) },
    { id: 'household', label: L(CATEGORIES.household.label) },
    { id: 'low', label: t('inv.low') },
  ];
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (filter === 'low' && healthOf(p) === 'healthy') return false;
      if (filter !== 'all' && filter !== 'low' && p.category !== filter) return false;
      if (!q) return true;
      return p.sku.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.uz.toLowerCase().includes(q) || p.ru.toLowerCase().includes(q);
    });
  }, [products, query, filter]);
  const lowCount = products.filter((p) => healthOf(p) !== 'healthy').length;
  const totalValue = products.reduce((s, p) => s + p.stock * costAt(p, pricing.rate), 0);

  return (
    <section id="inventory" className="scroll-mt-24 py-20">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHeader eyebrow={t('inv.eyebrow')} icon={Boxes} title={t('inv.title')} desc={t('inv.desc')} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className={`${CARD} overflow-hidden`}>
            <div className="flex flex-col gap-3 border-b border-white/5 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('inv.search')}
                    className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-9 pr-3 text-[13px] text-white placeholder:text-slate-600 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/10"
                  />
                </div>
                <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-right">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">{t('inv.value')}</div>
                  <div className="tabular font-mono text-[13px] text-white"><AnimatedNumber value={totalValue} duration={0.6} /> {t('cur')}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {filters.map((f) => (
                  <button key={f.id} onClick={() => setFilter(f.id)} className={`relative rounded-lg px-3 py-1.5 text-[12px] transition ${filter === f.id ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}>
                    {filter === f.id && <motion.span layoutId="inv-filter" className="absolute inset-0 rounded-lg border border-cyan-400/30 bg-cyan-400/10" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                    <span className="relative flex items-center gap-1.5">
                      {f.label}
                      {f.id === 'low' && lowCount > 0 && <span className="rounded-full bg-amber-400/20 px-1.5 font-mono text-[10px] text-amber-300">{lowCount}</span>}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left">
                <thead>
                  <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3 font-medium">{t('th.item')}</th>
                    <th className="px-3 py-3 font-medium">{t('th.stock')}</th>
                    <th className="px-3 py-3 text-right font-medium">{t('th.cover')}</th>
                    <th className="px-3 py-3 text-right font-medium">{t('th.cost')}</th>
                    <th className="px-3 py-3 text-right font-medium">{t('th.wholesale')}</th>
                    <th className="px-3 py-3 text-right font-medium">{t('th.retail')}</th>
                    <th className="px-5 py-3 text-center font-medium">{t('th.moves')}</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {rows.map((p) => {
                      const now = pricesFor(p, pricing);
                      const base = pricesFor(p, DEFAULT_PRICING);
                      const h = healthOf(p);
                      const fill = Math.min(1, p.stock / (p.minStock * 3));
                      return (
                        <motion.tr
                          key={p.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="group border-b border-white/[0.04] transition-colors hover:bg-white/[0.025]"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <span className="h-8 w-1 rounded-full" style={{ background: CATEGORIES[p.category].color }} />
                              <div className="min-w-0">
                                <div className="truncate text-[13px] font-medium text-slate-100">{L(productNames(p))}</div>
                                <div className="font-mono text-[10.5px] text-slate-500">{p.sku} · {L(CATEGORIES[p.category].short)}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3.5">
                            <div className="flex items-center gap-2">
                              <span className={`h-1.5 w-1.5 rounded-full ${HEALTH[h].dot}`} />
                              <motion.span key={p.stock} initial={{ scale: 1.25, color: '#fff' }} animate={{ scale: 1, color: '#e2e8f0' }} className="tabular font-mono text-[13px]">{fmtQty(p.stock)}</motion.span>
                              <span className="text-[11px] text-slate-500">{L(UNITS[p.unit])}</span>
                            </div>
                            <div className="mt-1.5 h-1 w-28 rounded-full bg-white/5">
                              <motion.div className="h-full rounded-full" style={{ background: HEALTH[h].bar }} animate={{ width: `${fill * 100}%` }} transition={{ duration: 0.5, ease: EASE }} />
                            </div>
                          </td>
                          <td className="px-3 py-3.5 text-right">
                            <span className={`tabular rounded-md border px-2 py-0.5 font-mono text-[11px] ${HEALTH[h].ring} ${HEALTH[h].text}`}>{t('days.short', { n: daysLeftOf(p).toFixed(1) })}</span>
                          </td>
                          <td className="px-3 py-3.5"><PriceCell value={now.cost} base={base.cost} /></td>
                          <td className="px-3 py-3.5"><PriceCell value={now.wholesale} base={base.wholesale} /></td>
                          <td className="px-3 py-3.5"><PriceCell value={now.retail} base={base.retail} /></td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-center gap-1.5">
                              <motion.button whileTap={{ scale: 0.9 }} onClick={() => moveStock(p.id, p.step, { key: 'src.manualIn' })} className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1.5 font-mono text-[11px] text-emerald-300 transition hover:bg-emerald-400/20" title={`+${p.step} ${L(UNITS[p.unit])}`}>
                                <Plus size={12} /> {fmt(p.step)}
                              </motion.button>
                              <motion.button whileTap={{ scale: 0.9 }} disabled={p.stock === 0} onClick={() => moveStock(p.id, -p.step, { key: 'src.manualOut' })} className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-rose-400/25 bg-rose-400/10 px-2.5 py-1.5 font-mono text-[11px] text-rose-300 transition hover:bg-rose-400/20 disabled:cursor-not-allowed disabled:opacity-30" title={`−${p.step} ${L(UNITS[p.unit])}`}>
                                <Minus size={12} /> {fmt(p.step)}
                              </motion.button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
              {rows.length === 0 && (
                <div className="p-10 text-center text-sm text-slate-500">{t('inv.empty', { q: query })} <span className="font-mono text-slate-300">PPR-PN20-25</span>.</div>
              )}
            </div>
          </motion.div>

          <div className="flex flex-col gap-4">
            <PricingSimulator pricing={pricing} setPricing={setPricing} products={products} />
            <div className={`${CARD} ${CARD_HOVER} flex-1 p-5`}>
              <div className="mb-3 flex items-center justify-between text-[13px] font-medium text-slate-300">
                <span className="flex items-center gap-2"><Activity size={15} className="text-violet-400" /> {t('ledger.title')}</span>
                <span className="font-mono text-[10px] text-slate-500">stock_movements</span>
              </div>
              <ul className="space-y-1.5">
                <AnimatePresence initial={false}>
                  {ledger.slice(0, 7).map((m) => (
                    <motion.li key={m.id} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2.5 rounded-lg border border-white/[0.04] bg-black/20 px-2.5 py-2">
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${m.qty > 0 ? 'bg-emerald-400/10 text-emerald-300' : 'bg-rose-400/10 text-rose-300'}`}>
                        {m.qty > 0 ? <Plus size={12} /> : <Minus size={12} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12px] text-slate-200">{L(m.names)}</div>
                        <div className="font-mono text-[10px] text-slate-500">{m.time} · {t(m.source.key, m.source.vars)}</div>
                      </div>
                      <span className={`tabular font-mono text-[12px] ${m.qty > 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{m.qty > 0 ? '+' : '−'}{fmtQty(Math.abs(m.qty))}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

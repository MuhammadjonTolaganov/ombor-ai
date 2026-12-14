import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Cpu, FileText, Plus, RefreshCw, ShieldAlert, Sparkles, Truck } from 'lucide-react';
import { fmt, fmtCompact, fmtQty } from '../../utils/format';
import { velocityOf, daysLeftOf, reorderQtyOf } from '../../utils/inventory';
import { CARD, CARD_HOVER, EASE, fadeUp } from '../../utils/ui';
import { ForecastSpark } from './ForecastSpark';
import { PulseDot } from '../common/PulseDot';
import { SectionHeader } from '../common/SectionHeader';

export function AlertsSection({ products, pricing, orders, onDraftPO, pos, receivePO, onInvoice }) {
  const flagged = useMemo(() => products.filter((p) => daysLeftOf(p) < 10).sort((a, b) => daysLeftOf(a) - daysLeftOf(b)), [products]);
  const invoices = orders.filter((o) => o.status === 'invoice_ready' || o.status === 'dispatched');
  const pendingFor = (id) => pos.find((po) => po.productId === id && po.status !== 'received');

  return (
    <section id="alerts" className="scroll-mt-24 py-20">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHeader eyebrow="AI Low-Stock Sentinel & Invoices" icon={ShieldAlert} title="The AI watches velocity, lead time and stock, then drafts the fix" desc="Days-to-stockout use a rolling 14-day velocity that updates with every dispatch. Reorder quantities cover supplier lead time plus a 6-day safety buffer." />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.35fr_1fr]">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className={`${CARD} p-5 sm:p-6`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13px] font-medium text-slate-300"><Cpu size={15} className="text-rose-400" /> AI Sentinel · {flagged.length} active alerts</div>
              <span className="flex items-center gap-2 font-mono text-[10px] text-slate-500"><PulseDot color="bg-rose-500" /> model: velocity-14d + lead-time</span>
            </div>
            <ul className="mt-4 space-y-2.5">
              <AnimatePresence initial={false}>
                {flagged.map((p) => {
                  const d = daysLeftOf(p);
                  const critical = d < 5;
                  const qty = reorderQtyOf(p);
                  const pending = pendingFor(p.id);
                  return (
                    <motion.li key={p.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.4, ease: EASE }} className={`rounded-xl border p-4 ${critical ? 'border-rose-500/30 bg-rose-500/[0.06]' : 'border-amber-400/25 bg-amber-400/[0.04]'}`}>
                      <div className="flex flex-wrap items-start gap-4">
                        <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${critical ? 'bg-rose-500/15 text-rose-300' : 'bg-amber-400/15 text-amber-300'}`}>
                          {critical ? <ShieldAlert size={16} /> : <AlertTriangle size={16} />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] leading-snug text-slate-200">
                            <b className={critical ? 'text-rose-300' : 'text-amber-300'}>{critical ? 'Critical' : 'Warning'}:</b>{' '}
                            {p.name} will stock out in <b className="tabular text-white">{d.toFixed(1)} days</b> based on 14-day velocity ({velocityOf(p).toFixed(1)} {p.unit}/day) — Recommended Reorder: <b className="tabular text-white">{fmt(qty)} {p.unit}</b>
                          </p>
                          <div className="mt-1 font-mono text-[10.5px] text-slate-500">{p.sku} · on hand {fmtQty(p.stock)} · lead time {p.leadTime}d · {p.supplier}</div>
                        </div>
                        <ForecastSpark p={p} />
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2 pl-12">
                        {pending ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-400/10 px-3 py-1.5 text-[11.5px] text-violet-200">
                            <Truck size={13} /> {pending.id} {pending.status === 'sent' ? 'sent to supplier' : 'in transit'} · {fmt(pending.qty)} {p.unit}
                          </span>
                        ) : (
                          <button onClick={() => onDraftPO(p)} className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-600 px-3 py-1.5 text-[11.5px] font-semibold text-white shadow-[0_0_24px_-8px_rgba(124,58,237,0.8)] transition hover:brightness-110">
                            <Sparkles size={13} /> Auto-Draft Supplier PO
                          </button>
                        )}
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
              {flagged.length === 0 && (
                <li className="flex items-center gap-3 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.05] p-5 text-[13px] text-emerald-200"><CheckCircle2 size={18} /> All SKUs have more than 10 days of cover. The sentinel is idle.</li>
              )}
            </ul>
          </motion.div>

          <div className="flex flex-col gap-4">
            <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className={`${CARD} ${CARD_HOVER} p-5`}>
              <div className="flex items-center justify-between text-[13px] font-medium text-slate-300">
                <span className="flex items-center gap-2"><Truck size={15} className="text-violet-400" /> Supplier Purchase Orders</span>
                <span className="font-mono text-[10px] text-slate-500">{pos.length} total</span>
              </div>
              <ul className="mt-3 space-y-2">
                <AnimatePresence initial={false}>
                  {pos.map((po) => {
                    const p = products.find((x) => x.id === po.productId);
                    return (
                      <motion.li key={po.id} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-black/20 p-3">
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-[11.5px] text-white">{po.id}</div>
                          <div className="truncate text-[11.5px] text-slate-400">{p.name} · {fmt(po.qty)} {p.unit}</div>
                          <div className="font-mono text-[10px] text-slate-500">ETA {po.eta} · {fmtCompact(po.total)} UZS</div>
                        </div>
                        {po.status === 'received' ? (
                          <span className="flex items-center gap-1 text-[11px] text-emerald-300"><CheckCircle2 size={13} /> Received</span>
                        ) : (
                          <button onClick={() => receivePO(po.id)} disabled={po.status === 'sent'} className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1.5 text-[11px] text-emerald-200 transition hover:bg-emerald-400/20 disabled:opacity-40" title={po.status === 'sent' ? 'Waiting for supplier confirmation' : 'Receive goods'}>
                            {po.status === 'sent' ? <RefreshCw size={12} className="animate-spin" /> : <Plus size={12} />} {po.status === 'sent' ? 'Confirming' : 'Receive · Kirim'}
                          </button>
                        )}
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
                {pos.length === 0 && <li className="rounded-lg border border-dashed border-white/10 p-4 text-center text-[12px] text-slate-500">No POs yet. Use “Auto-Draft Supplier PO” on an alert.</li>}
              </ul>
            </motion.div>

            <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className={`${CARD} ${CARD_HOVER} flex-1 p-5`}>
              <div className="flex items-center justify-between text-[13px] font-medium text-slate-300">
                <span className="flex items-center gap-2"><FileText size={15} className="text-cyan-400" /> Hisob-faktura · Invoices</span>
                <span className="font-mono text-[10px] text-slate-500">QQS 12%</span>
              </div>
              <ul className="mt-3 space-y-2">
                {invoices.slice(0, 5).map((o) => (
                  <li key={o.id} className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-black/20 p-3">
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[11.5px] text-white">OMB-2026-{o.id.replace('TG-', '')}</div>
                      <div className="truncate text-[11.5px] text-slate-400">{o.buyer.name} · {fmt(o.total)} UZS</div>
                    </div>
                    <button onClick={() => onInvoice(o)} className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1.5 text-[11px] text-cyan-200 transition hover:bg-cyan-400/20">
                      <FileText size={12} /> Generate Invoice
                    </button>
                  </li>
                ))}
                {invoices.length === 0 && <li className="rounded-lg border border-dashed border-white/10 p-4 text-center text-[12px] text-slate-500">Invoices appear here once an order is processed.</li>}
              </ul>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

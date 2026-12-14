import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Code2, Cpu, Database, RefreshCw, Send, Server, Terminal, Gauge } from 'lucide-react';
import { SQL_SCHEMA, FORECAST_PY } from '../../data/snippets';
import { pricesFor, velocityOf, daysLeftOf, reorderQtyOf, healthOf } from '../../utils/inventory';
import { CARD, EASE, fadeUp } from '../../utils/ui';
import { SectionHeader } from '../common/SectionHeader';

export function ArchitectureSection({ products, pricing, orders }) {
  const [tab, setTab] = useState('endpoints');
  const [endpoint, setEndpoint] = useState(0);
  const [loading, setLoading] = useState(false);

  const endpoints = useMemo(() => [
    {
      method: 'GET', path: '/api/v1/inventory', desc: 'Paginated stock levels with live FX-adjusted prices',
      body: () => ({
        rate_usd_uzs: pricing.rate,
        count: products.length,
        items: products.slice(0, 3).map((p) => {
          const pr = pricesFor(p, pricing);
          return { sku: p.sku, name: p.name, on_hand: p.stock, unit: p.unit, price_wholesale_uzs: Math.round(pr.wholesale), price_retail_uzs: Math.round(pr.retail), health: healthOf(p) };
        }),
        next: '/api/v1/inventory?offset=3&limit=3',
      }),
    },
    {
      method: 'POST', path: '/api/v1/webhook/telegram', desc: 'Telegram Bot API update → order + stock reservation',
      body: () => {
        const o = orders[0];
        return o ? {
          ok: true,
          order_id: o.id,
          status: o.status,
          lines: o.lines.map((l) => ({ sku: l.sku, qty: l.qty, price_uzs: Math.round(l.price) })),
          subtotal_uzs: Math.round(o.subtotal),
          vat_uzs: Math.round(o.vat),
          total_uzs: Math.round(o.total),
          stock_reserved: true,
        } : { ok: true, orders: 0 };
      },
    },
    {
      method: 'GET', path: '/api/v1/ai/predictions', desc: 'Days-to-stockout and reorder recommendations',
      body: () => ({
        model: 'velocity-14d + lead-time-buffer',
        generated_at: new Date().toISOString(),
        predictions: [...products].sort((a, b) => daysLeftOf(a) - daysLeftOf(b)).slice(0, 4).map((p) => ({
          sku: p.sku, days_to_stockout: Number(daysLeftOf(p).toFixed(1)), velocity_per_day: Number(velocityOf(p).toFixed(2)), recommended_reorder: reorderQtyOf(p), severity: daysLeftOf(p) < 5 ? 'critical' : daysLeftOf(p) < 10 ? 'warning' : 'ok',
        })),
      }),
    },
    {
      method: 'POST', path: '/api/v1/stock/movements', desc: 'Kirim / Chiqim ledger write (append-only)',
      body: () => ({ id: 88412, product_sku: 'CEM-M500-50', qty: -50, source: 'manual', on_hand_after: products[0].stock, created_at: new Date().toISOString() }),
    },
  ], [products, pricing, orders]);

  const run = (i) => {
    setEndpoint(i);
    setLoading(true);
    setTimeout(() => setLoading(false), 450);
  };
  const ep = endpoints[endpoint];

  const nodes = [
    { x: 70, label: 'Telegram Bot API', sub: 'B2B buyers', icon: Send, color: '#38BDF8' },
    { x: 260, label: 'FastAPI', sub: 'webhook + REST', icon: Server, color: '#06B6D4' },
    { x: 450, label: 'PostgreSQL 16', sub: 'ledger · orders', icon: Database, color: '#7C3AED' },
    { x: 640, label: 'AI Forecast Worker', sub: 'Celery · 15 min', icon: Cpu, color: '#A78BFA' },
    { x: 830, label: 'React Dashboard', sub: 'WebSocket push', icon: Gauge, color: '#10B981' },
  ];

  return (
    <section id="architecture" className="scroll-mt-24 py-20">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHeader eyebrow="Backend Architecture" icon={Code2} title="Python FastAPI + PostgreSQL + Telegram webhook + AI forecasting" desc="The pipeline behind the dashboard. Inspect the schema, read the forecasting service, or call an endpoint to see a response built from the live state on this page." />

        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className={`${CARD} overflow-hidden p-5 sm:p-6`}>
          <div className="overflow-x-auto">
            <svg viewBox="0 0 900 150" className="h-auto w-full min-w-[720px]">
              <defs>
                <linearGradient id="g-pipe" x1="0" x2="1">
                  <stop offset="0" stopColor="#38BDF8" /><stop offset="0.5" stopColor="#7C3AED" /><stop offset="1" stopColor="#10B981" />
                </linearGradient>
              </defs>
              <path id="pipe" d="M 70 60 L 830 60" stroke="url(#g-pipe)" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 6" fill="none" />
              {[0, 1, 2, 3].map((i) => (
                <circle key={i} r="4" fill="#67E8F9" style={{ filter: 'drop-shadow(0 0 6px #22D3EE)' }}>
                  <animateMotion dur="4s" repeatCount="indefinite" begin={`${i}s`}>
                    <mpath href="#pipe" />
                  </animateMotion>
                </circle>
              ))}
              {nodes.map((n) => (
                <g key={n.label}>
                  <circle cx={n.x} cy="60" r="26" fill="#0D101A" stroke={n.color} strokeOpacity="0.7" strokeWidth="1.5" />
                  <circle cx={n.x} cy="60" r="32" fill="none" stroke={n.color} strokeOpacity="0.15">
                    <animate attributeName="r" values="28;36;28" dur="3s" repeatCount="indefinite" />
                    <animate attributeName="stroke-opacity" values="0.3;0;0.3" dur="3s" repeatCount="indefinite" />
                  </circle>
                  <foreignObject x={n.x - 10} y="50" width="20" height="20">
                    <div style={{ color: n.color, display: 'flex' }}><n.icon size={20} /></div>
                  </foreignObject>
                  <text x={n.x} y="112" textAnchor="middle" className="fill-slate-200 text-[13px] font-semibold">{n.label}</text>
                  <text x={n.x} y="130" textAnchor="middle" className="fill-slate-500 font-mono text-[10.5px]">{n.sub}</text>
                </g>
              ))}
            </svg>
          </div>

          <div className="mt-6 flex flex-wrap gap-1.5 border-t border-white/5 pt-5">
            {[{ id: 'endpoints', label: 'API Endpoints', icon: Terminal }, { id: 'schema', label: 'Database Schema', icon: Database }, { id: 'model', label: 'Forecast Service', icon: Cpu }].map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={`relative flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12.5px] ${tab === t.id ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}>
                {tab === t.id && <motion.span layoutId="arch-tab" className="absolute inset-0 rounded-lg border border-violet-400/30 bg-violet-500/10" />}
                <t.icon size={14} className="relative" /><span className="relative">{t.label}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: EASE }} className="mt-4">
              {tab === 'endpoints' && (
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_1.3fr]">
                  <div className="space-y-2">
                    {endpoints.map((e, i) => (
                      <button key={e.path} onClick={() => run(i)} className={`w-full rounded-xl border p-3.5 text-left transition ${endpoint === i ? 'border-cyan-400/40 bg-cyan-400/[0.06]' : 'border-white/[0.06] bg-black/20 hover:border-white/15'}`}>
                        <div className="flex items-center gap-2">
                          <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${e.method === 'GET' ? 'bg-emerald-400/15 text-emerald-300' : 'bg-sky-400/15 text-sky-300'}`}>{e.method}</span>
                          <span className="font-mono text-[12.5px] text-white">{e.path}</span>
                          <ChevronRight size={14} className={`ml-auto transition ${endpoint === i ? 'text-cyan-300' : 'text-slate-600'}`} />
                        </div>
                        <div className="mt-1 text-[11.5px] text-slate-500">{e.desc}</div>
                      </button>
                    ))}
                  </div>
                  <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#05060a]">
                    <div className="flex items-center gap-2 border-b border-white/5 px-4 py-2.5 font-mono text-[11px] text-slate-500">
                      <span className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" /></span>
                      <span className="ml-2">{ep.method} {ep.path}</span>
                      <span className="ml-auto text-emerald-300">{loading ? '…' : `${ep.method === 'POST' ? 201 : 200} OK`}</span>
                    </div>
                    <div className="relative max-h-[360px] overflow-auto p-4">
                      {loading ? (
                        <div className="flex items-center gap-2 font-mono text-[12px] text-cyan-300"><RefreshCw size={13} className="animate-spin" /> awaiting response…</div>
                      ) : (
                        <motion.pre initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="whitespace-pre font-mono text-[11.5px] leading-relaxed text-slate-300">
                          {JSON.stringify(ep.body(), null, 2)}
                        </motion.pre>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {tab === 'schema' && (
                <pre className="max-h-[440px] overflow-auto rounded-xl border border-white/[0.08] bg-[#05060a] p-4 font-mono text-[11.5px] leading-relaxed text-slate-300">{SQL_SCHEMA}</pre>
              )}
              {tab === 'model' && (
                <pre className="max-h-[440px] overflow-auto rounded-xl border border-white/[0.08] bg-[#05060a] p-4 font-mono text-[11.5px] leading-relaxed text-slate-300">{FORECAST_PY}</pre>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[['p95 webhook latency', '64 ms'], ['Ledger writes', 'append-only'], ['Forecast refresh', 'every 15 min'], ['Auth', 'JWT + bot secret token']].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-white/5 bg-white/[0.02] p-3"><div className="text-[10.5px] text-slate-500">{k}</div><div className="mt-0.5 font-mono text-[12.5px] text-white">{v}</div></div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

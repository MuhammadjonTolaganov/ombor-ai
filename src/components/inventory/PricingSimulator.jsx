import { useMemo } from 'react';
import { ArrowDownRight, ArrowUpRight, Gauge } from 'lucide-react';
import { DEFAULT_PRICING } from '../../data/constants';
import { fmt } from '../../utils/format';
import { pricesFor } from '../../utils/inventory';
import { CARD, CARD_HOVER } from '../../utils/ui';

export function PricingSimulator({ pricing, setPricing, products }) {
  const avgDelta = useMemo(() => {
    const diffs = products.map((p) => pricesFor(p, pricing).wholesale / pricesFor(p, DEFAULT_PRICING).wholesale - 1);
    return (diffs.reduce((a, b) => a + b, 0) / diffs.length) * 100;
  }, [products, pricing]);
  const sliders = [
    { key: 'rate', label: 'Supplier FX rate · USD/UZS', min: 11500, max: 14500, step: 50, show: (v) => fmt(v) },
    { key: 'wholesale', label: 'Wholesale margin', min: 3, max: 25, step: 0.5, show: (v) => `${v.toFixed(1)}%` },
    { key: 'retail', label: 'Retail markup', min: 8, max: 40, step: 0.5, show: (v) => `${v.toFixed(1)}%` },
  ];
  const presets = [
    { label: 'Base', apply: () => setPricing(DEFAULT_PRICING) },
    { label: 'FX +5%', apply: () => setPricing((p) => ({ ...p, rate: Math.round((p.rate * 1.05) / 50) * 50 })) },
    { label: 'Season promo', apply: () => setPricing((p) => ({ ...p, wholesale: 6, retail: 14 })) },
  ];
  const changed = pricing.rate !== DEFAULT_PRICING.rate || pricing.wholesale !== DEFAULT_PRICING.wholesale || pricing.retail !== DEFAULT_PRICING.retail;
  return (
    <div className={`${CARD} ${CARD_HOVER} p-5 sm:p-6`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[13px] font-medium text-slate-300"><Gauge size={15} className="text-cyan-400" /> Dynamic Pricing Engine</div>
        <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${changed ? 'border-amber-400/30 bg-amber-400/10 text-amber-300' : 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'}`}>
          {changed ? 'SIMULATING' : 'LIVE · BASE'}
        </span>
      </div>
      <div className="mt-5 space-y-5">
        {sliders.map((s) => (
          <label key={s.key} className="block">
            <div className="flex justify-between text-[12px]"><span className="text-slate-400">{s.label}</span><span className="tabular font-mono text-white">{s.show(pricing[s.key])}</span></div>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={pricing[s.key]}
              onChange={(e) => setPricing((p) => ({ ...p, [s.key]: Number(e.target.value) }))}
              className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-cyan-400"
            />
          </label>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {presets.map((p) => (
          <button key={p.label} onClick={p.apply} className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[12px] text-slate-300 transition hover:border-cyan-400/40 hover:text-white">{p.label}</button>
        ))}
      </div>
      <div className="mt-5 rounded-xl border border-white/5 bg-black/20 p-3.5">
        <div className="text-[11px] text-slate-500">Avg. catalog wholesale change vs. base</div>
        <div className={`mt-1 flex items-center gap-1.5 font-display text-2xl font-semibold ${avgDelta > 0.05 ? 'text-amber-300' : avgDelta < -0.05 ? 'text-emerald-300' : 'text-white'}`}>
          {avgDelta > 0.05 ? <ArrowUpRight size={20} /> : avgDelta < -0.05 ? <ArrowDownRight size={20} /> : null}
          <span className="tabular">{avgDelta >= 0 ? '+' : ''}{avgDelta.toFixed(2)}%</span>
        </div>
        <div className="mt-1 text-[11px] leading-snug text-slate-500">Cost = base × (1 + import share × ΔFX). Prices recalculate for all {products.length} SKUs instantly.</div>
      </div>
    </div>
  );
}

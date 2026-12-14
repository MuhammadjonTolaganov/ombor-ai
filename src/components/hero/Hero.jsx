import { useLang } from '../../i18n/LanguageContext';
import { motion } from 'framer-motion';
import { ArrowRight, Boxes, Send, ShieldAlert, Warehouse } from 'lucide-react';
import { fmt } from '../../utils/format';
import { CARD, CARD_HOVER, fadeUp } from '../../utils/ui';
import { AnimatedNumber } from '../common/AnimatedNumber';
import { PulseDot } from '../common/PulseDot';
import { WaveMesh } from './WaveMesh';

export function Hero({ valuation, activeSkus, ordersToday, criticalCount }) {
  const { t } = useLang();
  const kpis = [
    { label: t('kpi.valuation'), unit: t('cur'), value: valuation, format: (v) => fmt(v), icon: Warehouse, accent: 'from-cyan-400/20' },
    { label: t('kpi.skus'), unit: t('kpi.skusSub', { n: criticalCount }), value: activeSkus, format: (v) => fmt(v), icon: Boxes, accent: 'from-violet-500/20' },
    { label: t('kpi.orders'), unit: t('kpi.ordersSub'), value: ordersToday, format: (v) => fmt(v), icon: Send, accent: 'from-sky-400/20' },
    { label: t('kpi.prevent'), unit: t('kpi.preventSub'), value: 98.4, format: (v) => `${v.toFixed(1)}%`, icon: ShieldAlert, accent: 'from-emerald-400/20' },
  ];
  return (
    <div className="relative overflow-hidden pb-16 pt-36 sm:pt-44">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-10%] h-[620px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.28),transparent_65%)] blur-2xl" />
        <div className="absolute left-[10%] top-[35%] h-[420px] w-[620px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.18),transparent_65%)] blur-2xl" />
        <WaveMesh />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#07080D]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5">
        <motion.div initial="hidden" animate="show" className="mx-auto max-w-4xl text-center">
          <motion.div variants={fadeUp} custom={0} className="mb-6 flex flex-wrap items-center justify-center gap-2">
            {[t('hero.chip1'), t('hero.chip2'), t('hero.chip3')].map((c) => (
              <span key={c} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-300 backdrop-blur">{c}</span>
            ))}
          </motion.div>
          <motion.p variants={fadeUp} custom={1} className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em] text-cyan-300/80">
            {t('hero.eyebrow')}
          </motion.p>
          <motion.h1 variants={fadeUp} custom={2} className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl">
            {t('hero.titleBefore')}
            <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-500 bg-clip-text text-transparent">{t('hero.titleAccent')}</span>
            {t('hero.titleAfter')}
          </motion.h1>
          <motion.p variants={fadeUp} custom={3} className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            {t('hero.desc')}
          </motion.p>
          <motion.div variants={fadeUp} custom={4} className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => document.getElementById('telegram')?.scrollIntoView({ behavior: 'smooth' })}
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_40px_-8px_rgba(124,58,237,0.7)] transition hover:brightness-110"
            >
              <Send size={16} /> {t('hero.cta1')} <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
            </button>
            <button
              onClick={() => document.getElementById('inventory')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-200 backdrop-blur transition hover:border-cyan-400/40 hover:text-white"
            >
              <Boxes size={16} /> {t('hero.cta2')}
            </button>
          </motion.div>
        </motion.div>

        <motion.div initial="hidden" animate="show" className="mt-16 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k, i) => (
            <motion.div key={i} variants={fadeUp} custom={5 + i} className={`${CARD} ${CARD_HOVER} group relative overflow-hidden p-5`}>
              <div className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${k.accent} to-transparent blur-2xl transition-opacity group-hover:opacity-100`} />
              <div className="relative flex items-center justify-between text-slate-400">
                <span className="text-[12px] font-medium">{k.label}</span>
                <k.icon size={16} className="text-slate-500" />
              </div>
              <div className="relative mt-3 font-display text-[28px] font-semibold tracking-tight text-white">
                <AnimatedNumber value={k.value} format={k.format} duration={1.6} />
              </div>
              <div className="relative mt-1 flex items-center gap-2 font-mono text-[11px] text-slate-500">
                <PulseDot color={i === 1 && criticalCount ? 'bg-amber-400' : 'bg-cyan-400'} /> {k.unit}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

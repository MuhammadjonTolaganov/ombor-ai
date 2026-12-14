import { useLang } from '../../i18n/LanguageContext';
import { MONTH_NAMES } from '../../i18n/translations';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import { MONTHS, BASE_FLOW } from '../../data/constants';
import { fmt, smoothPath } from '../../utils/format';
import { CARD, CARD_HOVER, EASE } from '../../utils/ui';

export function FlowChart({ liveFlow }) {
  const { t, lang } = useLang();
  const months = MONTH_NAMES[lang];
  const [mode, setMode] = useState('area');
  const [hover, setHover] = useState(null);
  const data = useMemo(() => {
    const inflow = [...BASE_FLOW.inflow];
    const outflow = [...BASE_FLOW.outflow];
    inflow[11] += liveFlow.in / 1e6;
    outflow[11] += liveFlow.out / 1e6;
    return { inflow, outflow };
  }, [liveFlow]);

  const W = 760;
  const H = 280;
  const pad = { l: 44, r: 14, t: 18, b: 30 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const max = Math.max(1300, ...data.inflow, ...data.outflow) * 1.04;
  const x = (i) => pad.l + (i * iw) / 11;
  const y = (v) => pad.t + ih - (v / max) * ih;
  const inPts = data.inflow.map((v, i) => [x(i), y(v)]);
  const outPts = data.outflow.map((v, i) => [x(i), y(v)]);
  const inLine = smoothPath(inPts);
  const outLine = smoothPath(outPts);
  const base = pad.t + ih;
  const areaOf = (line, pts) => `${line} L ${pts[pts.length - 1][0]} ${base} L ${pts[0][0]} ${base} Z`;
  const ticks = [0, 250, 500, 750, 1000, 1250].filter((v) => v <= max);
  const totIn = data.inflow.reduce((a, b) => a + b, 0);
  const totOut = data.outflow.reduce((a, b) => a + b, 0);

  return (
    <div className={`${CARD} ${CARD_HOVER} flex flex-col p-5 sm:p-6 lg:col-span-2`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[13px] font-medium text-slate-300"><BarChart3 size={15} className="text-cyan-400" /> {t('chart.title')}</div>
          <div className="mt-1 text-[12px] text-slate-500">{t('chart.desc')}</div>
        </div>
        <div className="flex rounded-xl border border-white/10 bg-white/[0.03] p-1 text-[12px]">
          {['area', 'bars'].map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`relative rounded-lg px-3 py-1.5 ${mode === m ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}>
              {mode === m && <motion.span layoutId="chart-mode" className="absolute inset-0 rounded-lg bg-white/[0.08]" />}
              <span className="relative">{t(`chart.${m}`)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-5 text-[12px]">
        <span className="flex items-center gap-2 text-slate-400"><span className="h-2 w-5 rounded-full bg-cyan-400" /> {t('chart.inflow')} <b className="tabular text-white">{fmt(totIn)} {t('chart.mln')}</b></span>
        <span className="flex items-center gap-2 text-slate-400"><span className="h-2 w-5 rounded-full bg-violet-500" /> {t('chart.outflow')} <b className="tabular text-white">{fmt(totOut)} {t('chart.mln')}</b></span>
      </div>

      <div className="relative mt-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" onMouseLeave={() => setHover(null)}>
          <defs>
            <linearGradient id="g-in" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#06B6D4" stopOpacity="0.45" />
              <stop offset="1" stopColor="#06B6D4" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="g-out" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7C3AED" stopOpacity="0.45" />
              <stop offset="1" stopColor="#7C3AED" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="g-bar-in" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#22D3EE" />
              <stop offset="1" stopColor="#0891B2" stopOpacity="0.5" />
            </linearGradient>
            <linearGradient id="g-bar-out" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8B5CF6" />
              <stop offset="1" stopColor="#6D28D9" stopOpacity="0.5" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
              <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="fill-slate-600 font-mono text-[10px]">{t}</text>
            </g>
          ))}
          {MONTHS.map((m, i) => (
            <text key={m} x={x(i)} y={H - 8} textAnchor="middle" className={`font-mono text-[10px] ${i === 11 ? 'fill-cyan-300' : 'fill-slate-600'}`}>{months[i]}</text>
          ))}

          <AnimatePresence mode="wait">
            {mode === 'area' ? (
              <motion.g key="area" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                <path d={areaOf(inLine, inPts)} fill="url(#g-in)" />
                <path d={areaOf(outLine, outPts)} fill="url(#g-out)" />
                <motion.path d={inLine} fill="none" stroke="#06B6D4" strokeWidth="2.4" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: EASE }} style={{ filter: 'drop-shadow(0 0 6px rgba(6,182,212,0.6))' }} />
                <motion.path d={outLine} fill="none" stroke="#8B5CF6" strokeWidth="2.4" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, delay: 0.2, ease: EASE }} style={{ filter: 'drop-shadow(0 0 6px rgba(124,58,237,0.6))' }} />
              </motion.g>
            ) : (
              <motion.g key="bars" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                {data.inflow.map((v, i) => {
                  const bw = 14;
                  return (
                    <g key={i}>
                      <motion.rect x={x(i) - bw - 1} width={bw} rx="3" fill="url(#g-bar-in)" initial={{ y: base, height: 0 }} animate={{ y: y(v), height: base - y(v) }} transition={{ duration: 0.8, delay: i * 0.03, ease: EASE }} />
                      <motion.rect x={x(i) + 1} width={bw} rx="3" fill="url(#g-bar-out)" initial={{ y: base, height: 0 }} animate={{ y: y(data.outflow[i]), height: base - y(data.outflow[i]) }} transition={{ duration: 0.8, delay: i * 0.03 + 0.05, ease: EASE }} />
                    </g>
                  );
                })}
              </motion.g>
            )}
          </AnimatePresence>

          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={base} stroke="rgba(255,255,255,0.25)" strokeDasharray="2 4" />
              {mode === 'area' && (
                <>
                  <circle cx={x(hover)} cy={y(data.inflow[hover])} r="5" fill="#07080D" stroke="#06B6D4" strokeWidth="2" />
                  <circle cx={x(hover)} cy={y(data.outflow[hover])} r="5" fill="#07080D" stroke="#8B5CF6" strokeWidth="2" />
                </>
              )}
            </g>
          )}
          {MONTHS.map((m, i) => (
            <rect key={m} x={x(i) - iw / 22} y={pad.t} width={iw / 11} height={ih} fill="transparent" onMouseEnter={() => setHover(i)} />
          ))}
        </svg>
        <AnimatePresence>
          {hover !== null && (
            <motion.div
              key="tip"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute top-2 z-10 w-44 rounded-xl border border-white/10 bg-[#0D101A]/95 p-3 text-[12px] shadow-xl backdrop-blur"
              style={{ left: `clamp(0px, calc(${(x(hover) / W) * 100}% - 88px), calc(100% - 176px))` }}
            >
              <div className="mb-1.5 font-mono text-[11px] text-slate-500">{months[hover]} 2026{hover === 11 ? ` · ${t('chart.liveMtd')}` : ''}</div>
              <div className="flex justify-between text-slate-300"><span className="text-cyan-300">{t('chart.inflow')}</span><b className="tabular">{fmt(data.inflow[hover])} {t('chart.mln')}</b></div>
              <div className="flex justify-between text-slate-300"><span className="text-violet-300">{t('chart.outflow')}</span><b className="tabular">{fmt(data.outflow[hover])} {t('chart.mln')}</b></div>
              <div className="mt-1.5 flex justify-between border-t border-white/10 pt-1.5 text-slate-400"><span>{t('chart.net')}</span><b className={`tabular ${data.inflow[hover] - data.outflow[hover] >= 0 ? 'text-emerald-300' : 'text-amber-300'}`}>{data.inflow[hover] - data.outflow[hover] >= 0 ? '+' : ''}{fmt(data.inflow[hover] - data.outflow[hover])}</b></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2 border-t border-white/5 pt-4 sm:grid-cols-4">
        {[
          [t('chart.peak'), `${months[data.outflow.indexOf(Math.max(...data.outflow))]} · ${fmt(Math.max(...data.outflow))} ${t('chart.mln')}`, 'text-white'],
          [t('chart.decIn'), `${data.inflow[11].toFixed(1)} ${t('chart.mln')}`, 'text-cyan-300'],
          [t('chart.decOut'), `${data.outflow[11].toFixed(1)} ${t('chart.mln')}`, 'text-violet-300'],
          [t('chart.liveToday'), `+${(liveFlow.in / 1e6).toFixed(1)} / −${(liveFlow.out / 1e6).toFixed(1)} ${t('chart.mln')}`, 'text-emerald-300'],
        ].map(([k, v, c]) => (
          <div key={k} className="rounded-xl border border-white/5 bg-black/20 p-3">
            <div className="text-[10.5px] text-slate-500">{k}</div>
            <div className={`tabular mt-0.5 font-mono text-[12.5px] ${c}`}>{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

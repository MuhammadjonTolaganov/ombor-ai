import { useEffect, useState } from 'react';
import { Minus, Plus, Send, Sparkles, X } from 'lucide-react';
import { fmt, fmtQty, dateStr } from '../../utils/format';
import { costAt, velocityOf, reorderQtyOf, productNames } from '../../utils/inventory';
import { UNITS } from '../../data/constants';
import { useLang } from '../../i18n/LanguageContext';
import { Modal } from '../common/Modal';

export function POModal({ draft, onClose, onConfirm, pricing }) {
  const { t, L } = useLang();
  const [qty, setQty] = useState(0);
  useEffect(() => { if (draft) setQty(reorderQtyOf(draft)); }, [draft]);
  if (!draft) return <Modal open={false} onClose={onClose} />;
  const unitCost = costAt(draft, pricing.rate);
  const eta = new Date(Date.now() + draft.leadTime * 86400000);
  const coverAfter = (draft.stock + qty) / velocityOf(draft);
  return (
    <Modal open={!!draft} onClose={onClose}>
      <div className="rounded-2xl border border-white/10 bg-[#0D101A] p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-violet-300"><Sparkles size={12} /> {t('pom.badge')}</div>
            <div className="mt-2 font-display text-xl font-semibold text-white">{L(productNames(draft))}</div>
            <div className="font-mono text-[11px] text-slate-500">{draft.sku} · {L(draft.supplier)}</div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:text-white" aria-label={t('iv.close')}><X size={16} /></button>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          {[[t('pom.onHand'), `${fmtQty(draft.stock)} ${L(UNITS[draft.unit])}`], [t('pom.velocity'), `${velocityOf(draft).toFixed(1)}${t('perDay')}`], [t('pom.lead'), t('days.long', { n: draft.leadTime })]].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-white/5 bg-white/[0.03] p-3"><div className="text-[10px] text-slate-500">{k}</div><div className="tabular mt-0.5 text-[13px] text-white">{v}</div></div>
          ))}
        </div>
        <label className="mt-5 block">
          <span className="text-[12px] text-slate-400">{t('pom.qty', { unit: UNITS[draft.unit], n: fmt(reorderQtyOf(draft)) })}</span>
          <div className="mt-2 flex items-center gap-2">
            <button onClick={() => setQty((q) => Math.max(draft.step, q - draft.step))} className="rounded-lg border border-white/10 p-2.5 text-slate-300 hover:text-white"><Minus size={14} /></button>
            <input type="number" min={draft.step} step={draft.step} value={qty} onChange={(e) => setQty(Math.max(0, Number(e.target.value) || 0))} className="tabular w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-center font-mono text-white focus:border-cyan-400/50 focus:outline-none" />
            <button onClick={() => setQty((q) => q + draft.step)} className="rounded-lg border border-white/10 p-2.5 text-slate-300 hover:text-white"><Plus size={14} /></button>
          </div>
        </label>
        <div className="mt-5 space-y-1.5 rounded-xl border border-white/5 bg-black/30 p-4 text-[12.5px]">
          <div className="flex justify-between text-slate-400"><span>{t('pom.unitCost')}</span><span className="tabular text-slate-200">{fmt(unitCost)} {t('cur')}</span></div>
          <div className="flex justify-between text-slate-400"><span>{t('pom.delivery')}</span><span className="text-slate-200">{dateStr(eta)}</span></div>
          <div className="flex justify-between text-slate-400"><span>{t('pom.coverAfter')}</span><span className="tabular text-emerald-300">{t('days.long', { n: coverAfter.toFixed(1) })}</span></div>
          <div className="flex justify-between border-t border-white/10 pt-2 text-[14px] font-semibold text-white"><span>{t('pom.total')}</span><span className="tabular">{fmt(unitCost * qty)} {t('cur')}</span></div>
        </div>
        <div className="mt-5 flex gap-2">
          <button onClick={onClose} className="flex-1 rounded-xl border border-white/10 py-2.5 text-[13px] text-slate-300 hover:text-white">{t('pom.cancel')}</button>
          <button disabled={qty <= 0} onClick={() => onConfirm(draft, qty, unitCost, dateStr(eta))} className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-2.5 text-[13px] font-semibold text-white hover:brightness-110 disabled:opacity-40">
            <Send size={14} /> {t('pom.send')}
          </button>
        </div>
      </div>
    </Modal>
  );
}

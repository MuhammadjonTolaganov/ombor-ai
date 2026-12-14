import { Download, FileText, Printer, X } from 'lucide-react';
import { VAT_RATE, UNITS } from '../../data/constants';
import { useLang } from '../../i18n/LanguageContext';
import { fmt, fmtQty, dateStr, hashStr } from '../../utils/format';
import { Logo } from '../common/Logo';
import { Modal } from '../common/Modal';
import { PseudoQR } from './PseudoQR';

export function InvoiceModal({ order, onClose }) {
  const { t, L } = useLang();
  if (!order) return <Modal open={false} onClose={onClose} />;
  const invNo = `OMB-2026-${order.id.replace('TG-', '')}`;
  const verify = hashStr(invNo + order.total).toString(16).toUpperCase().padStart(8, '0');
  const print = () => window.print();
  return (
    <Modal open={!!order} onClose={onClose} wide>
      <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-slate-300"><FileText size={16} className="text-cyan-400" /> {t('iv.preview')}</div>
        <div className="flex gap-2">
          <button onClick={print} className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-2 text-[12px] text-white hover:bg-white/10"><Printer size={14} /> {t('iv.print')}</button>
          <button onClick={print} className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-600 px-3 py-2 text-[12px] font-semibold text-white hover:brightness-110"><Download size={14} /> {t('iv.pdf')}</button>
          <button onClick={onClose} className="rounded-lg border border-white/10 p-2 text-slate-300 hover:text-white" aria-label={t('iv.close')}><X size={16} /></button>
        </div>
      </div>
      <div id="invoice-print" className="rounded-xl bg-white p-6 text-[12px] text-slate-800 shadow-2xl sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-slate-900 pb-5">
          <div>
            <div className="flex items-center gap-2"><Logo size={28} /><span className="font-display text-lg font-semibold text-slate-900">OmborHisob</span></div>
            <div className="mt-3 max-w-xs text-[11px] leading-relaxed text-slate-600">
              <b className="text-slate-900">{t('iv.seller')}</b> {t('iv.sellerName')}<br />
              {t('iv.sellerAddr')}
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-2xl font-bold tracking-tight text-slate-900">{t('iv.heading')}</div>
            <div className="mt-1 font-mono text-[12px] text-slate-600">№ {invNo}</div>
            <div className="font-mono text-[11px] text-slate-500">{t('iv.date', { d: dateStr(), id: order.id })}</div>
            <div className="mt-2 inline-block rounded border border-emerald-600 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-700">{order.status === 'dispatched' ? t('iv.shipped') : t('iv.ready')}</div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-3.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{t('iv.buyer')}</div>
            <div className="mt-1 text-[13px] font-semibold text-slate-900">{L(order.buyer.name)}</div>
            <div className="text-[11px] text-slate-600">{L(order.buyer.role)}</div>
            <div className="font-mono text-[11px] text-slate-600">{order.buyer.phone} · Telegram {order.buyer.handle}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{t('iv.payShip')}</div>
            <div className="mt-1 text-[12px] text-slate-800">{t('iv.payMethod')} <b>{L(order.buyer.pay)}</b></div>
            <div className="text-[12px] text-slate-800">{t('iv.channel')}</div>
            <div className="text-[12px] text-slate-800">{t('iv.priceType', { r: fmt(order.rate) })}</div>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-[11.5px]">
            <thead>
              <tr className="bg-slate-900 text-left text-[10px] uppercase tracking-wider text-white">
                <th className="px-2.5 py-2">№</th>
                <th className="px-2.5 py-2">{t('iv.product')}</th>
                <th className="px-2.5 py-2">SKU</th>
                <th className="px-2.5 py-2 text-right">{t('iv.qty')}</th>
                <th className="px-2.5 py-2 text-right">{t('iv.price')}</th>
                <th className="px-2.5 py-2 text-right">{t('iv.sum')}</th>
                <th className="px-2.5 py-2 text-right">{t('iv.vat')}</th>
                <th className="px-2.5 py-2 text-right">{t('iv.total')}</th>
              </tr>
            </thead>
            <tbody>
              {order.lines.map((l, i) => {
                const sum = l.qty * l.price;
                return (
                  <tr key={l.sku} className="border-b border-slate-200">
                    <td className="px-2.5 py-2 text-slate-500">{i + 1}</td>
                    <td className="px-2.5 py-2 font-medium text-slate-900">{L(l.names)}</td>
                    <td className="px-2.5 py-2 font-mono text-[10.5px] text-slate-500">{l.sku}</td>
                    <td className="tabular px-2.5 py-2 text-right">{fmtQty(l.qty)} {L(UNITS[l.unit])}</td>
                    <td className="tabular px-2.5 py-2 text-right">{fmt(l.price)}</td>
                    <td className="tabular px-2.5 py-2 text-right">{fmt(sum)}</td>
                    <td className="tabular px-2.5 py-2 text-right">{fmt(sum * VAT_RATE)}</td>
                    <td className="tabular px-2.5 py-2 text-right font-semibold text-slate-900">{fmt(sum * (1 + VAT_RATE))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
          <div className="flex items-center gap-3">
            <PseudoQR seed={invNo} />
            <div className="text-[10.5px] leading-relaxed text-slate-500">
              <div className="font-semibold text-slate-700">{t('iv.verify')}</div>
              <div className="font-mono text-slate-900">{verify}</div>
              <div>{t('iv.scan')}</div>
              <div className="font-mono">GET /api/v1/invoices/{invNo}/verify</div>
            </div>
          </div>
          <div className="w-full max-w-xs space-y-1.5 text-[12px]">
            <div className="flex justify-between text-slate-600"><span>{t('iv.subtotal')}</span><span className="tabular">{fmt(order.subtotal)} {t('cur')}</span></div>
            <div className="flex justify-between text-slate-600"><span>{t('iv.vatLine')}</span><span className="tabular">{fmt(order.vat)} {t('cur')}</span></div>
            <div className="flex justify-between border-t-2 border-slate-900 pt-2 text-[14px] font-bold text-slate-900"><span>{t('iv.grand')}</span><span className="tabular">{fmt(order.total)} {t('cur')}</span></div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-8 text-[11px] text-slate-500">
          <div><div className="h-8 border-b border-slate-400" />{t('iv.sign1')}</div>
          <div><div className="h-8 border-b border-slate-400" />{t('iv.sign2')}</div>
        </div>
        <div className="mt-6 text-center font-mono text-[9.5px] text-slate-400">{t('iv.footer')}</div>
      </div>
    </Modal>
  );
}

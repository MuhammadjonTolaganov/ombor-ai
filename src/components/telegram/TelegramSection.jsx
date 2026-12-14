import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, FileText, Minus, Plus, RefreshCw, Send, Server, ShoppingCart, Truck, Zap, Paperclip, Smile } from 'lucide-react';
import { BUYERS, BOT_PRODUCT_IDS, DEMO_BUYER } from '../../data/buyers';
import { UNITS } from '../../data/constants';
import { useLang } from '../../i18n/LanguageContext';
import { fmt, fmtCompact, fmtQty, timeNow, rand, randInt, pick, roundTo } from '../../utils/format';
import { pricesFor, productNames } from '../../utils/inventory';
import { CARD, EASE, fadeUp } from '../../utils/ui';
import { PulseDot } from '../common/PulseDot';
import { SectionHeader } from '../common/SectionHeader';

export function TelegramSection({ products, pricing, createOrder, orders, setOrders, onInvoice, nextOrderId }) {
  const { t, L, lang } = useLang();
  // messages keep data, not text, so they switch language too
  const [messages, setMessages] = useState(() => [{ id: 'm0', from: 'bot', kind: 'greet', time: '09:02' }]);
  const [cart, setCart] = useState({});
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(null);
  const [packet, setPacket] = useState(0);
  const [hooks, setHooks] = useState([
    { id: 'h0', text: 'POST /api/v1/webhook/telegram', code: 200, ms: 41, time: '11:48' },
  ]);
  const chatRef = useRef(null);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };
  const botProducts = BOT_PRODUCT_IDS.map((id) => products.find((p) => p.id === id));
  const cartLines = Object.entries(cart).filter(([, q]) => q > 0).map(([id, qty]) => ({ p: products.find((x) => x.id === Number(id)), qty }));
  const cartTotal = cartLines.reduce((s, l) => s + l.qty * pricesFor(l.p, pricing).wholesale, 0);

  const runOrder = (buyer, lines) => {
    setBusy(true);
    const orderLines = lines.map((l) => ({ names: productNames(l.p), qty: l.qty, unit: l.p.unit }));
    setTyping('user');
    later(() => {
      setTyping(null);
      setMessages((m) => [...m, { id: `u${Date.now()}`, from: 'user', kind: 'order', who: buyer.name, lines: orderLines, pay: buyer.pay, time: timeNow() }]);
      setTyping('bot');
    }, 1100);
    later(() => {
      setPacket((k) => k + 1);
      const order = createOrder(buyer, lines.map((l) => ({ id: l.p.id, qty: l.qty })));
      setHooks((h) => [{ id: `h${Date.now()}`, text: 'POST /api/v1/webhook/telegram', code: 200, ms: randInt(28, 64), time: timeNow() }, ...h].slice(0, 4));
      setTyping(null);
      setMessages((m) => [
        ...m,
        {
          id: `b${Date.now()}`,
          from: 'bot',
          kind: order ? 'accepted' : 'failed',
          orderId: order?.id,
          total: order?.total,
          time: timeNow(),
        },
      ]);
      setBusy(false);
    }, 2300);
  };

  const simulate = () => {
    if (busy) return;
    const buyer = pick(BUYERS);
    const pool = [...BOT_PRODUCT_IDS, 3, 4, 5, 8, 14, 15].map((id) => products.find((p) => p.id === id)).filter((p) => p.stock > 0);
    const count = randInt(1, 3);
    const chosen = [];
    while (chosen.length < count && pool.length) {
      const idx = Math.floor(Math.random() * pool.length);
      chosen.push(pool.splice(idx, 1)[0]);
    }
    const lines = chosen.map((p) => {
      const qty = Math.min(p.stock, roundTo(rand(p.range[0], p.range[1]), p.unit === 't' ? 1 : p.step >= 10 ? 10 : 1));
      return { p, qty };
    }).filter((l) => l.qty > 0);
    if (!lines.length) return;
    runOrder(buyer, lines);
  };

  const submitCart = () => {
    if (busy || !cartLines.length) return;
    runOrder(DEMO_BUYER, cartLines);
    setCart({});
  };

  const setQty = (p, delta) => setCart((c) => {
    const step = p.unit === 't' ? 1 : p.step >= 10 ? 10 : 1;
    const next = Math.max(0, Math.min(p.stock, (c[p.id] || 0) + delta * step));
    return { ...c, [p.id]: next };
  });

  const dispatch = (id) => setOrders((os) => os.map((o) => (o.id === id ? { ...o, status: 'dispatched' } : o)));

  const messageText = (m) => {
    if (m.kind === 'greet') return t('tg.greet');
    if (m.kind === 'accepted') return t('tg.accepted', { id: m.orderId, total: fmt(m.total) });
    if (m.kind === 'failed') return t('tg.failed');
    const rows = m.lines.map((l) => `• ${L(l.names)} — ${fmtQty(l.qty)} ${L(UNITS[l.unit])}`);
    return [t('tg.order'), ...rows, t('tg.pay', { pay: m.pay })].join('\n');
  };

  const STATUS = {
    new: { label: t('st.new'), cls: 'border-sky-400/30 bg-sky-400/10 text-sky-300', step: 0 },
    reserved: { label: t('st.reserved'), cls: 'border-violet-400/30 bg-violet-400/10 text-violet-300', step: 1 },
    invoice_ready: { label: t('st.invoice'), cls: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300', step: 2 },
    dispatched: { label: t('st.dispatched'), cls: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300', step: 3 },
  };

  return (
    <section id="telegram" className="relative scroll-mt-24 py-20">
      <div className="pointer-events-none absolute inset-x-0 top-20 h-[500px] bg-[radial-gradient(ellipse_at_center,rgba(14,165,233,0.08),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-5">
        <SectionHeader eyebrow={t('tg.eyebrow')} icon={Send} title={t('tg.title')} desc={t('tg.desc')} />

        <div className="mb-5 flex flex-wrap items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={simulate}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_36px_-8px_rgba(14,165,233,0.8)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
          >
            {busy ? <RefreshCw size={16} className="animate-spin" /> : <Zap size={16} />}
            {busy ? t('tg.processing') : t('tg.simulate')}
          </motion.button>
          <span className="font-mono text-[11px] text-slate-500">{t('tg.nextId')} → #{nextOrderId}</span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[380px_72px_1fr]">
          {/* Phone */}
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="mx-auto w-full max-w-[380px] rounded-[2.2rem] border border-white/10 bg-[#0b0e16] p-2.5 shadow-[0_30px_80px_-30px_rgba(14,165,233,0.45)]">
            <div className="overflow-hidden rounded-[1.8rem] bg-[#0e1621]">
              <div className="flex items-center gap-3 bg-[#17212b] px-4 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600"><Bot size={18} className="text-white" /></div>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold text-white">OmborHisob Optom Bot</div>
                  <div className="text-[11px] text-sky-300">{typing === 'bot' ? t('tg.typing') : t('tg.online')}</div>
                </div>
                <PulseDot color="bg-sky-400" />
              </div>
              <div ref={chatRef} className="h-[360px] space-y-2 overflow-y-auto bg-[#0e1621] bg-[radial-gradient(rgba(255,255,255,0.025)_1px,transparent_1px)] px-3 py-3 [background-size:16px_16px]">
                <AnimatePresence initial={false}>
                  {messages.map((m) => (
                    <motion.div key={m.id} initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.3 }} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[86%] rounded-2xl px-3 py-2 text-[12.5px] leading-snug shadow ${m.from === 'user' ? 'rounded-br-md bg-[#2b5278] text-white' : 'rounded-bl-md bg-[#182533] text-slate-100'}`}>
                        {m.who && <div className="mb-0.5 text-[11px] font-semibold text-sky-300">{L(m.who)}</div>}
                        <div className="whitespace-pre-line">{messageText(m)}</div>
                        <div className="mt-1 text-right text-[10px] text-slate-400">{m.time}{m.from === 'user' ? ' ✓✓' : ''}</div>
                      </div>
                    </motion.div>
                  ))}
                  {typing && (
                    <motion.div key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`flex ${typing === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`flex gap-1 rounded-2xl px-3 py-2.5 ${typing === 'user' ? 'bg-[#2b5278]' : 'bg-[#182533]'}`}>
                        {[0, 1, 2].map((i) => (
                          <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-slate-300" animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="border-t border-black/40 bg-[#17212b] p-2.5">
                <div className="grid grid-cols-2 gap-1.5">
                  {botProducts.map((p) => (
                    <div key={p.id} className="flex items-center justify-between rounded-lg bg-[#22303d] px-2 py-1.5">
                      <div className="min-w-0">
                        <div className="truncate text-[11px] text-slate-100">{L(productNames(p)).split(',')[0].split(' (')[0]}</div>
                        <div className="tabular font-mono text-[9.5px] text-sky-300">{fmtCompact(pricesFor(p, pricing).wholesale, lang)}/{L(UNITS[p.unit])}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setQty(p, -1)} className="flex h-5 w-5 items-center justify-center rounded bg-black/30 text-slate-300 hover:text-white" aria-label={t('tg.minus')}><Minus size={10} /></button>
                        <span className="tabular w-7 text-center font-mono text-[10.5px] text-white">{cart[p.id] || 0}</span>
                        <button onClick={() => setQty(p, 1)} className="flex h-5 w-5 items-center justify-center rounded bg-black/30 text-slate-300 hover:text-white" aria-label={t('tg.plus')}><Plus size={10} /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Paperclip size={16} className="text-slate-500" />
                  <button onClick={submitCart} disabled={busy || !cartLines.length} className="flex flex-1 items-center justify-between rounded-lg bg-[#2b5278] px-3 py-2 text-[12px] font-medium text-white transition hover:bg-[#326296] disabled:opacity-40">
                    <span className="flex items-center gap-1.5"><ShoppingCart size={13} /> {t('tg.submit')}</span>
                    <span className="tabular font-mono text-[11px]">{cartLines.length ? `${fmtCompact(cartTotal, lang)} ${t('cur')}` : '—'}</span>
                  </button>
                  <Smile size={16} className="text-slate-500" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Webhook connector */}
          <div className="relative hidden lg:block">
            <div className="absolute inset-y-10 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-cyan-400/40 to-transparent" />
            <div className="sticky top-1/2 flex flex-col items-center gap-2 pt-40">
              <div className="relative h-24 w-full">
                <div className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-sky-400/50 via-cyan-300/80 to-violet-500/50" />
                <AnimatePresence>
                  {packet > 0 && (
                    <motion.div key={packet} className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_20px_4px_rgba(34,211,238,0.8)]" initial={{ left: '-10%', opacity: 0 }} animate={{ left: '100%', opacity: [0, 1, 1, 0] }} transition={{ duration: 0.9, ease: 'easeInOut' }} />
                  )}
                </AnimatePresence>
              </div>
              <span className="rotate-90 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.25em] text-cyan-300/70">webhook</span>
            </div>
          </div>

          {/* ERP queue */}
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className={`${CARD} flex flex-col p-5`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13px] font-medium text-slate-300"><Server size={15} className="text-cyan-400" /> {t('tg.queue')}</div>
              <span className="font-mono text-[10px] text-slate-500">{t('tg.ordersToday', { n: orders.length })}</span>
            </div>
            <div className="mt-3 space-y-1 rounded-xl border border-white/5 bg-black/30 p-2.5 font-mono text-[10.5px]">
              <AnimatePresence initial={false}>
                {hooks.map((h) => (
                  <motion.div key={h.id} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 text-slate-500">
                    <span className="text-slate-600">{h.time}</span>
                    <span className="text-sky-300">{h.text}</span>
                    <span className="ml-auto text-emerald-300">{h.code}</span>
                    <span>{h.ms}ms</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <ul className="mt-4 max-h-[440px] space-y-2.5 overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {orders.map((o) => {
                  const st = STATUS[o.status];
                  return (
                    <motion.li key={o.id} layout initial={{ opacity: 0, x: 40, scale: 0.97 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ duration: 0.5, ease: EASE }} className={`rounded-xl border p-3.5 transition-colors ${o.fresh ? 'border-cyan-400/40 bg-cyan-400/[0.05]' : 'border-white/[0.07] bg-black/20'}`}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[12px] font-semibold text-white">#{o.id}</span>
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] ${st.cls}`}>{st.label}</span>
                          </div>
                          <div className="mt-1 text-[12px] text-slate-300">{L(o.buyer.name)} <span className="text-slate-500">· {L(o.buyer.role)}</span></div>
                        </div>
                        <div className="text-right">
                          <div className="tabular font-mono text-[13px] text-white">{fmt(o.total)} <span className="text-[10px] text-slate-500">{t('cur')}</span></div>
                          <div className="font-mono text-[10px] text-slate-500">{o.time} · {L(o.buyer.pay)}</div>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {o.lines.map((l) => (
                          <span key={l.sku} className="rounded-md border border-white/5 bg-white/[0.03] px-2 py-0.5 text-[10.5px] text-slate-400">{L(l.names).split(' (')[0]} × <b className="text-slate-200">{fmtQty(l.qty)}</b></span>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center gap-1">
                        {[0, 1, 2, 3].map((i) => (
                          <motion.div key={i} className="h-1 flex-1 rounded-full" animate={{ backgroundColor: i <= st.step ? '#22D3EE' : 'rgba(255,255,255,0.08)' }} transition={{ duration: 0.4 }} />
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button disabled={st.step < 2} onClick={() => onInvoice(o)} className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-[11.5px] font-medium text-cyan-200 transition hover:bg-cyan-400/20 disabled:opacity-30">
                          <FileText size={13} /> {t('btn.invoice')}
                        </button>
                        {o.status === 'invoice_ready' && (
                          <button onClick={() => dispatch(o.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11.5px] text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-200">
                            <Truck size={13} /> {t('btn.dispatch')}
                          </button>
                        )}
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

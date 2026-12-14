import { useLang } from './i18n/LanguageContext';
import { UNITS } from './data/constants';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BarChart3, Github, CircleDot } from 'lucide-react';
import { DEFAULT_PRICING, VAT_RATE, REPO_URL } from './data/constants';
import { SEED_PRODUCTS } from './data/products';
import { seedOrders, seedLedger } from './data/seed';
import { fmt, fmtQty, timeNow } from './utils/format';
import { costAt, pricesFor, daysLeftOf, reorderQtyOf, healthOf, productNames } from './utils/inventory';
import { AlertsSection } from './components/alerts/AlertsSection';
import { FlowChart } from './components/analytics/FlowChart';
import { TurnoverCard } from './components/analytics/TurnoverCard';
import { ArchitectureSection } from './components/architecture/ArchitectureSection';
import { Logo } from './components/common/Logo';
import { SectionHeader } from './components/common/SectionHeader';
import { Toasts } from './components/common/Toasts';
import { Hero } from './components/hero/Hero';
import { InventorySection } from './components/inventory/InventorySection';
import { InvoiceModal } from './components/invoice/InvoiceModal';
import { POModal } from './components/invoice/POModal';
import { NAV, Navbar } from './components/layout/Navbar';
import { TelegramSection } from './components/telegram/TelegramSection';

export default function App() {
  const { t } = useLang();
  const [products, setProducts] = useState(SEED_PRODUCTS);
  const [pricing, setPricing] = useState(DEFAULT_PRICING);
  const [ledger, setLedger] = useState(seedLedger);
  const [orders, setOrders] = useState(seedOrders);
  const [pos, setPos] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [invoice, setInvoice] = useState(null);
  const [poDraft, setPoDraft] = useState(null);
  const [liveFlow, setLiveFlow] = useState({ in: 0, out: 0 });
  const [ordersToday, setOrdersToday] = useState(27);
  const [active, setActive] = useState('overview');

  const productsRef = useRef(products);
  productsRef.current = products;
  const pricingRef = useRef(pricing);
  pricingRef.current = pricing;
  const orderSeq = useRef(1043);
  const poSeq = useRef(321);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback((kind, title, body) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((t) => [...t.slice(-3), { id, kind, title, body }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200);
  }, []);

  // Applies stock deltas atomically and runs the low-stock threshold check.
  const applyMovements = useCallback((lines, source) => {
    const before = productsRef.current;
    const results = [];
    const next = before.map((p) => {
      const l = lines.find((x) => x.id === p.id);
      if (!l) return p;
      const stock = Math.max(0, p.stock + l.delta);
      const actual = stock - p.stock;
      results.push({ p, actual, after: { ...p, stock } });
      return { ...p, stock, outToday: p.outToday + (actual < 0 ? -actual : 0) };
    });
    productsRef.current = next;
    setProducts(next);

    const rate = pricingRef.current.rate;
    let inV = 0;
    let outV = 0;
    const entries = [];
    results.forEach(({ p, actual }) => {
      if (actual === 0) return;
      const v = Math.abs(actual) * costAt(p, rate);
      if (actual > 0) inV += v; else outV += v;
      entries.push({ id: `l${Date.now()}-${p.id}-${Math.random()}`, names: productNames(p), qty: actual, source, time: timeNow() });
      const nowP = next.find((x) => x.id === p.id);
      const wasH = healthOf(p);
      const isH = healthOf(nowP);
      if (actual < 0 && isH !== 'healthy' && wasH !== isH) {
        toast(
          isH === 'critical' ? 'critical' : 'warning',
          { key: isH === 'critical' ? 'toast.critical' : 'toast.low', vars: { sku: p.sku } },
          { key: 'toast.lowBody', vars: { name: productNames(p), days: daysLeftOf(nowP).toFixed(1), qty: fmt(reorderQtyOf(nowP)), unit: UNITS[p.unit] } },
        );
      }
      if (actual > 0 && wasH !== 'healthy' && isH === 'healthy') {
        toast('success', { key: 'toast.healthy', vars: { sku: p.sku } }, { key: 'toast.healthyBody', vars: { stock: fmtQty(nowP.stock), unit: UNITS[p.unit], days: daysLeftOf(nowP).toFixed(1) } });
      }
    });
    if (entries.length) setLedger((l) => [...entries.reverse(), ...l].slice(0, 40));
    if (inV || outV) setLiveFlow((f) => ({ in: f.in + inV, out: f.out + outV }));
    return results;
  }, [toast]);

  const moveStock = useCallback((id, delta, source) => {
    applyMovements([{ id, delta }], source);
  }, [applyMovements]);

  const createOrder = useCallback((buyer, items) => {
    const cur = productsRef.current;
    const pr = pricingRef.current;
    const valid = items.map((it) => ({ ...it, p: cur.find((x) => x.id === it.id) })).filter((it) => it.p && it.p.stock > 0);
    if (!valid.length) return null;
    const id = `TG-${orderSeq.current++}`;
    const res = applyMovements(valid.map((it) => ({ id: it.id, delta: -it.qty })), { key: 'src.telegram', vars: { id } });
    const lines = res.filter((r) => r.actual < 0).map(({ p, actual }) => ({ sku: p.sku, names: productNames(p), unit: p.unit, qty: -actual, price: pricesFor(p, pr).wholesale }));
    const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
    const order = { id, buyer, lines, subtotal, vat: subtotal * VAT_RATE, total: subtotal * (1 + VAT_RATE), status: 'new', time: timeNow(), rate: pr.rate, fresh: true };
    setOrders((o) => [order, ...o]);
    setOrdersToday((n) => n + 1);
    toast('info', { key: 'toast.order', vars: { id } }, { key: 'toast.orderBody', vars: { buyer: buyer.name, total: fmt(order.total) } });
    setTimeout(() => setOrders((os) => os.map((o) => (o.id === id ? { ...o, status: 'reserved' } : o))), 1100);
    setTimeout(() => setOrders((os) => os.map((o) => (o.id === id ? { ...o, status: 'invoice_ready' } : o))), 2400);
    setTimeout(() => setOrders((os) => os.map((o) => (o.id === id ? { ...o, fresh: false } : o))), 6000);
    return order;
  }, [applyMovements, toast]);

  const confirmPO = useCallback((p, qty, unitCost, eta) => {
    const id = `PO-2026-0${poSeq.current++}`;
    setPos((list) => [{ id, productId: p.id, qty, total: qty * unitCost, eta, status: 'sent' }, ...list]);
    setPoDraft(null);
    toast('success', { key: 'toast.po', vars: { id } }, { key: 'toast.poBody', vars: { qty: fmt(qty), unit: UNITS[p.unit], name: productNames(p), eta } });
    setTimeout(() => setPos((list) => list.map((x) => (x.id === id ? { ...x, status: 'in_transit' } : x))), 1800);
  }, [toast]);

  const receivePO = useCallback((id) => {
    setPos((list) => {
      const po = list.find((x) => x.id === id);
      if (!po || po.status === 'received') return list;
      return list.map((x) => (x.id === id ? { ...x, status: 'received' } : x));
    });
    const po = pos.find((x) => x.id === id);
    if (po && po.status !== 'received') applyMovements([{ id: po.productId, delta: po.qty }], { key: 'src.po', vars: { id } });
  }, [pos, applyMovements]);

  useEffect(() => {
    const ids = NAV.map((n) => n.id);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  const valuation = products.reduce((s, p) => s + p.stock * costAt(p, pricing.rate), 0);
  const criticalCount = products.filter((p) => healthOf(p) !== 'healthy').length;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#07080D]">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_80%_0%,rgba(124,58,237,0.08),transparent_40%),radial-gradient(circle_at_0%_60%,rgba(6,182,212,0.06),transparent_40%)]" />
      <Navbar active={active} />

      <main className="relative">
        <section id="overview" className="scroll-mt-24">
          <Hero valuation={valuation} activeSkus={products.length} ordersToday={ordersToday} criticalCount={criticalCount} />
          <div className="mx-auto max-w-7xl px-5 pb-8">
            <SectionHeader eyebrow={t('an.eyebrow')} icon={BarChart3} title={t('an.title')} />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <FlowChart liveFlow={liveFlow} />
              <TurnoverCard products={products} pricing={pricing} />
            </div>
          </div>
        </section>

        <InventorySection products={products} pricing={pricing} setPricing={setPricing} moveStock={moveStock} ledger={ledger} />
        <TelegramSection products={products} pricing={pricing} createOrder={createOrder} orders={orders} setOrders={setOrders} onInvoice={setInvoice} nextOrderId={`TG-${orderSeq.current}`} />
        <AlertsSection products={products} pricing={pricing} orders={orders} onDraftPO={setPoDraft} pos={pos} receivePO={receivePO} onInvoice={setInvoice} />
        <ArchitectureSection products={products} pricing={pricing} orders={orders} />
      </main>

      <footer className="no-print relative border-t border-white/5 py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 text-[12px] text-slate-500">
          <div className="flex items-center gap-2.5"><Logo size={24} /><span>{t('foot.tagline')}</span></div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><CircleDot size={12} className="text-cyan-400" /> React · Tailwind · Framer Motion</span>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-white"><Github size={14} /> {t('foot.source')}</a>
          </div>
        </div>
      </footer>

      <InvoiceModal order={invoice} onClose={() => setInvoice(null)} />
      <POModal draft={poDraft} pricing={pricing} onClose={() => setPoDraft(null)} onConfirm={confirmPO} />
      <Toasts toasts={toasts} dismiss={dismiss} />
    </div>
  );
}

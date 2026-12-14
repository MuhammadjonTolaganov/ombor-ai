import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, animate } from 'framer-motion';
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Bot, Boxes, CheckCircle2,
  ChevronRight, Clock, Code2, Cpu, Database, Download, FileText, Github, Layers, Menu, Minus, Package,
  Plus, Printer, RefreshCw, Search, Send, Server, ShieldAlert, ShoppingCart, Sparkles, Terminal, Truck,
  X, Zap, Gauge, Warehouse, Paperclip, Smile, CircleDot,
} from 'lucide-react';

/* ============================================================================
   CONSTANTS & SEED DATA
   Prices are supplier cost in UZS at the base USD/UZS rate. importShare is the
   part of the cost that moves with the exchange rate (imported content).
   baseVelocity is the 14-day average daily outflow (units/day).
============================================================================ */

const BASE_RATE = 12750;
const DEFAULT_PRICING = { rate: BASE_RATE, wholesale: 9, retail: 18 };
const VAT_RATE = 0.12; // QQS (Uzbekistan VAT) 12%
const SAFETY_DAYS = 6;
const REPO_URL = 'https://github.com/MuhammadjonTolaganov/ombor-ai';

const CATEGORIES = {
  construction: { label: 'Construction Materials', short: 'Construction', color: '#06B6D4' },
  plumbing: { label: 'Plumbing & Electrical', short: 'Plumbing & Elec.', color: '#7C3AED' },
  household: { label: 'Household Essentials', short: 'Household', color: '#10B981' },
};

const UNIT_UZ = { bag: 'qop', t: 'tonna', sheet: 'varaq', pcs: 'dona', 'm²': 'm²', m: 'metr', bucket: 'chelak' };

const SEED_PRODUCTS = [
  { id: 1, sku: 'CEM-M500-50', name: 'Portland Cement M-500 (50 kg)', uz: 'Portlandsement M-500, 50 kg', category: 'construction', unit: 'bag', baseCost: 54500, importShare: 0.05, stock: 200, minStock: 400, baseVelocity: 62.5, leadTime: 4, step: 50, supplier: 'Regional cement plant · Tashkent region', range: [40, 120] },
  { id: 2, sku: 'REB-A500-12', name: 'Rebar Steel A500C Ø12 mm', uz: 'Armatura A500C Ø12 mm', category: 'construction', unit: 't', baseCost: 9150000, importShare: 0.35, stock: 38, minStock: 15, baseVelocity: 2.1, leadTime: 7, step: 1, supplier: 'Domestic metallurgical distributor', range: [1, 4] },
  { id: 3, sku: 'GYP-BRD-125', name: 'Gypsum Board 12.5 mm 1200×2500', uz: 'Gipsokarton 12,5 mm 1200×2500', category: 'construction', unit: 'sheet', baseCost: 52000, importShare: 0.3, stock: 860, minStock: 300, baseVelocity: 41, leadTime: 6, step: 20, supplier: 'Drywall importer · Tashkent', range: [20, 80] },
  { id: 4, sku: 'BRK-M100-STD', name: 'Ceramic Brick M-100 (250×120×65)', uz: "G'isht M-100 (250×120×65)", category: 'construction', unit: 'pcs', baseCost: 1050, importShare: 0, stock: 42000, minStock: 15000, baseVelocity: 3400, leadTime: 3, step: 1000, supplier: 'Local brick kiln · Tashkent region', range: [2000, 8000] },
  { id: 5, sku: 'PLS-GYP-30', name: 'Gypsum Plaster Mix 30 kg', uz: 'Gipsli shtukaturka, 30 kg', category: 'construction', unit: 'bag', baseCost: 41500, importShare: 0.15, stock: 310, minStock: 250, baseVelocity: 38, leadTime: 5, step: 20, supplier: 'Dry-mix producer · Navoiy', range: [10, 40] },
  { id: 6, sku: 'TIL-CER-6060', name: 'Ceramic Floor Tiles 60×60 (Grade 1)', uz: 'Kafel 60×60, 1-nav', category: 'construction', unit: 'm²', baseCost: 78000, importShare: 0.55, stock: 2350, minStock: 600, baseVelocity: 64, leadTime: 12, step: 50, supplier: 'Tile importer · Samarkand', range: [40, 180] },
  { id: 7, sku: 'PPR-PN20-25', name: 'PPR Water Pipe Ø25 mm PN20 (4 m)', uz: 'PPR quvur Ø25 mm PN20 (4 m)', category: 'plumbing', unit: 'pcs', baseCost: 19500, importShare: 0.6, stock: 420, minStock: 500, baseVelocity: 95, leadTime: 8, step: 20, supplier: 'Polymer pipe extruder · Tashkent', range: [20, 80] },
  { id: 8, sku: 'PPR-ELB-25', name: 'PPR Elbow 90° Ø25 mm', uz: 'PPR burchak 90° Ø25 mm', category: 'plumbing', unit: 'pcs', baseCost: 1350, importShare: 0.6, stock: 3800, minStock: 1200, baseVelocity: 210, leadTime: 8, step: 100, supplier: 'Polymer pipe extruder · Tashkent', range: [50, 300] },
  { id: 9, sku: 'CBL-VVG-325', name: 'VVGng Power Cable 3×2.5 mm²', uz: 'VVGng kabel 3×2,5 mm²', category: 'plumbing', unit: 'm', baseCost: 10200, importShare: 0.7, stock: 6200, minStock: 2500, baseVelocity: 380, leadTime: 6, step: 100, supplier: 'Cable plant distributor · Tashkent', range: [100, 500] },
  { id: 10, sku: 'LED-FLD-200', name: 'LED Industrial Floodlight 200W IP65', uz: 'LED projektor 200 Vt IP65', category: 'plumbing', unit: 'pcs', baseCost: 465000, importShare: 0.9, stock: 64, minStock: 25, baseVelocity: 3.4, leadTime: 14, step: 4, supplier: 'Lighting importer · Tashkent', range: [2, 10] },
  { id: 11, sku: 'SAN-WC-CMP', name: 'Porcelain Sanitaryware — Compact WC Set', uz: 'Chinni unitaz (kompakt)', category: 'plumbing', unit: 'pcs', baseCost: 1180000, importShare: 0.85, stock: 46, minStock: 20, baseVelocity: 1.6, leadTime: 15, step: 2, supplier: 'Sanitaryware importer · Tashkent', range: [1, 4] },
  { id: 12, sku: 'MIX-BRS-BSN', name: 'Brass Basin Mixer (Ceramic Cartridge)', uz: "Latun rakovina smesitel'i", category: 'plumbing', unit: 'pcs', baseCost: 315000, importShare: 0.9, stock: 18, minStock: 25, baseVelocity: 2.6, leadTime: 10, step: 2, supplier: 'Sanitaryware importer · Tashkent', range: [1, 4] },
  { id: 13, sku: 'PNT-EMU-15', name: 'Water-Based Emulsion Paint 15 L (Matte White)', uz: "Suv emulsiya bo'yoq 15 L (oq)", category: 'household', unit: 'bucket', baseCost: 278000, importShare: 0.4, stock: 145, minStock: 120, baseVelocity: 17, leadTime: 5, step: 5, supplier: 'Paint manufacturer · Tashkent', range: [2, 12] },
  { id: 14, sku: 'LCK-MRT-SET', name: 'Door Lock Set — Mortise, 5 keys', uz: "Eshik qulfi to'plami (5 kalit)", category: 'household', unit: 'pcs', baseCost: 168000, importShare: 0.8, stock: 92, minStock: 40, baseVelocity: 4.8, leadTime: 12, step: 4, supplier: 'Hardware importer · Tashkent', range: [2, 10] },
  { id: 15, sku: 'SIL-SAN-280', name: 'Sanitary Silicone Sealant 280 ml', uz: 'Sanitar silikon germetik 280 ml', category: 'household', unit: 'pcs', baseCost: 31000, importShare: 0.7, stock: 540, minStock: 200, baseVelocity: 22, leadTime: 9, step: 12, supplier: 'Chemicals distributor · Tashkent', range: [6, 24] },
  { id: 16, sku: 'LDR-ALU-6', name: 'Aluminium Step Ladder, 6 Steps', uz: 'Alyuminiy narvon, 6 pog‘ona', category: 'household', unit: 'pcs', baseCost: 395000, importShare: 0.6, stock: 21, minStock: 8, baseVelocity: 0.45, leadTime: 14, step: 1, supplier: 'Hardware importer · Tashkent', range: [1, 2] },
].map((p) => ({ ...p, outToday: 0 }));

// Monthly flows 2026, mln UZS. December is month-to-date and grows live.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const BASE_FLOW = {
  inflow: [412, 455, 690, 880, 1020, 1105, 1060, 1010, 940, 820, 610, 286],
  outflow: [380, 430, 640, 905, 1080, 1160, 1120, 1050, 965, 790, 585, 244],
};

const BUYERS = [
  { name: 'Sardor Yusupov', role: 'Pudratchi · Sergeli', handle: '@sardor_qurilish', phone: '+998 90 ••• 41 27', pay: 'Bank o‘tkazmasi' },
  { name: 'Dilnoza Karimova', role: 'Ta’mirlash brigadasi · Yunusobod', handle: '@dilnoza_remont', phone: '+998 93 ••• 18 05', pay: 'Click' },
  { name: 'Bekzod Toshmatov', role: 'Xususiy uy qurilishi · Qibray', handle: '@bekzod_t', phone: '+998 97 ••• 62 90', pay: 'Payme' },
  { name: 'Jasur Raximov', role: 'Qurilish do‘koni · Chirchiq', handle: '@jasur_optom', phone: '+998 99 ••• 73 14', pay: 'Bank o‘tkazmasi' },
  { name: 'Nodira Aliyeva', role: 'Ta’mir ustasi · Mirzo Ulug‘bek', handle: '@nodira_usta', phone: '+998 91 ••• 09 38', pay: 'Naqd' },
  { name: 'Otabek Nazarov', role: 'Pudratchi · Angren', handle: '@otabek_build', phone: '+998 95 ••• 55 61', pay: 'Bank o‘tkazmasi' },
];

const BOT_PRODUCT_IDS = [1, 2, 7, 13, 6, 9];

/* ============================================================================
   HELPERS
============================================================================ */

const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const fmtCompact = (n) => {
  const a = Math.abs(n);
  if (a >= 1e9) return `${(n / 1e9).toFixed(2)} mlrd`;
  if (a >= 1e6) return `${(n / 1e6).toFixed(1)} mln`;
  if (a >= 1e3) return `${(n / 1e3).toFixed(1)} k`;
  return fmt(n);
};
const fmtQty = (n) => (Number.isInteger(n) ? fmt(n) : n.toFixed(1));
const timeNow = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const dateStr = (d = new Date()) => d.toLocaleDateString('ru-RU');
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const roundTo = (n, step) => Math.max(step, Math.round(n / step) * step);
const ceilTo = (n, step) => Math.ceil(n / step) * step;

const costAt = (p, rate) => p.baseCost * (1 + p.importShare * (rate / BASE_RATE - 1));
const pricesFor = (p, pricing) => {
  const cost = costAt(p, pricing.rate);
  return { cost, wholesale: cost * (1 + pricing.wholesale / 100), retail: cost * (1 + pricing.retail / 100) };
};
const velocityOf = (p) => (p.baseVelocity * 13 + p.outToday) / 14;
const daysLeftOf = (p) => p.stock / Math.max(velocityOf(p), 0.0001);
const reorderQtyOf = (p) => {
  const target = velocityOf(p) * (p.leadTime + SAFETY_DAYS);
  return ceilTo(Math.max(target - p.stock, p.step), p.step);
};
const healthOf = (p) => {
  const d = daysLeftOf(p);
  if (d < 5 || p.stock === 0) return 'critical';
  if (d < 10 || p.stock <= p.minStock) return 'warning';
  return 'healthy';
};
const HEALTH = {
  critical: { label: 'Critical', dot: 'bg-rose-500', text: 'text-rose-300', ring: 'border-rose-500/30 bg-rose-500/10', bar: '#F43F5E' },
  warning: { label: 'Low', dot: 'bg-amber-400', text: 'text-amber-300', ring: 'border-amber-400/30 bg-amber-400/10', bar: '#F59E0B' },
  healthy: { label: 'Healthy', dot: 'bg-emerald-400', text: 'text-emerald-300', ring: 'border-emerald-400/30 bg-emerald-400/10', bar: '#10B981' },
};

const hashStr = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

const smoothPath = (pts) => {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`;
  }
  return d;
};

const CARD = 'bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-2xl';
const CARD_HOVER = 'transition-all duration-300 hover:border-cyan-400/30 hover:shadow-[0_0_48px_-16px_rgba(6,182,212,0.45)]';
const EASE = [0.16, 1, 0.3, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: i * 0.08, ease: EASE } }),
};

/* ============================================================================
   SMALL UI PRIMITIVES
============================================================================ */

function AnimatedNumber({ value, format = fmt, duration = 1.1 }) {
  const ref = useRef(null);
  const prev = useRef(0);
  useEffect(() => {
    const controls = animate(prev.current, value, {
      duration,
      ease: EASE,
      onUpdate(v) {
        prev.current = v;
        if (ref.current) ref.current.textContent = format(v);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <span ref={ref} className="tabular">{format(0)}</span>;
}

function PulseDot({ color = 'bg-emerald-400' }) {
  return (
    <span className="relative inline-flex h-2 w-2">
      <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${color}`} />
      <span className={`relative inline-flex h-2 w-2 rounded-full ${color}`} />
    </span>
  );
}

function Logo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="lg-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#06B6D4" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="#0D101A" stroke="url(#lg-logo)" strokeOpacity="0.6" />
      <path d="M16 6.5 L24.5 11.25 L24.5 20.75 L16 25.5 L7.5 20.75 L7.5 11.25 Z" fill="none" stroke="url(#lg-logo)" strokeWidth="1.6" />
      <path d="M16 6.5 V16 L24.5 20.75 M16 16 L7.5 20.75" fill="none" stroke="#7C3AED" strokeWidth="1.2" strokeOpacity="0.9" />
      {[[16, 6.5], [24.5, 11.25], [24.5, 20.75], [16, 25.5], [7.5, 20.75], [7.5, 11.25]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.5" fill="#06B6D4" />
      ))}
      <circle cx="16" cy="16" r="2.6" fill="#06B6D4">
        <animate attributeName="r" values="2.2;3;2.2" dur="2.4s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}

function SectionHeader({ eyebrow, title, desc, icon: Icon }) {
  return (
    <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }} className="mb-10 max-w-3xl">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
        {Icon && <Icon size={12} />} {eyebrow}
      </div>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h2>
      {desc && <p className="mt-3 text-[15px] leading-relaxed text-slate-400">{desc}</p>}
    </motion.div>
  );
}

function Modal({ open, onClose, children, wide = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:items-center sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            className={`relative w-full ${wide ? 'max-w-4xl' : 'max-w-lg'}`}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Toasts({ toasts, dismiss }) {
  const tone = {
    critical: 'border-rose-500/40 text-rose-200',
    warning: 'border-amber-400/40 text-amber-200',
    success: 'border-emerald-400/40 text-emerald-200',
    info: 'border-cyan-400/40 text-cyan-200',
  };
  const icon = { critical: ShieldAlert, warning: AlertTriangle, success: CheckCircle2, info: Sparkles };
  return (
    <div className="no-print pointer-events-none fixed bottom-4 right-4 z-[90] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = icon[t.kind] || Sparkles;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.35, ease: EASE }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-[#0D101A]/95 p-3.5 shadow-2xl backdrop-blur-xl ${tone[t.kind]}`}
            >
              <Icon size={18} className="mt-0.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold">{t.title}</div>
                {t.body && <div className="mt-0.5 text-[12px] leading-snug text-slate-400">{t.body}</div>}
              </div>
              <button onClick={() => dismiss(t.id)} className="text-slate-500 hover:text-white" aria-label="Dismiss">
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
   HERO WAVE MESH (canvas)
============================================================================ */

function WaveMesh() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let t = 0;
    let visible = true;
    const COLS = 120;
    const ROWS = 28;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let r = 0; r < ROWS; r++) {
        const depth = r / (ROWS - 1);
        const persp = 0.3 + depth * 0.7;
        const baseY = h * 0.34 + depth * h * 0.58;
        for (let c = 0; c < COLS; c++) {
          const u = c / (COLS - 1);
          const x = w / 2 + (u - 0.5) * w * 1.6 * persp;
          const y = baseY
            + Math.sin(u * 7 + t * 0.9 + r * 0.33) * 26 * persp
            + Math.cos(u * 13 - t * 0.55 + r * 0.21) * 11 * persp;
          const R = Math.round(6 + 118 * u);
          const G = Math.round(182 - 124 * u);
          const B = Math.round(212 + 25 * u);
          const a = (0.08 + depth * 0.62) * (0.35 + 0.65 * Math.sin(u * Math.PI));
          ctx.fillStyle = `rgba(${R},${G},${B},${a.toFixed(3)})`;
          const s = 0.7 + depth * 1.5;
          ctx.fillRect(x, y, s, s);
        }
      }
      t += 0.016;
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was && !reduce) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}

/* ============================================================================
   NAVBAR
============================================================================ */

const NAV = [
  { id: 'overview', label: 'Executive Overview' },
  { id: 'inventory', label: 'Inventory & Auto-Pricing' },
  { id: 'telegram', label: 'Telegram B2B Bot' },
  { id: 'alerts', label: 'AI Alerts & Invoices' },
  { id: 'architecture', label: 'Backend Architecture' },
];

function Navbar({ active }) {
  const [open, setOpen] = useState(false);
  const go = (id) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
      className="no-print fixed inset-x-0 top-3 z-50 px-3"
    >
      <nav className="mx-auto flex max-w-7xl items-center gap-3 rounded-2xl border border-white/10 bg-[#0D101A]/70 px-3 py-2.5 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
        <button onClick={() => go('overview')} className="flex items-center gap-2.5 pl-1">
          <Logo size={30} />
          <span className="font-display text-[17px] font-semibold tracking-tight text-white">
            Ombor<span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">AI</span>
          </span>
        </button>
        <div className="mx-auto hidden items-center gap-0.5 xl:flex">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className={`relative rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors ${active === n.id ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {active === n.id && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl border border-white/10 bg-white/[0.06]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
              )}
              <span className="relative">{n.label}</span>
            </button>
          ))}
        </div>
        <div className="ml-auto hidden items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/[0.07] px-3 py-1.5 font-mono text-[11px] text-emerald-300 sm:flex xl:ml-0">
          <PulseDot />
          System Online • FastAPI + PostgreSQL
        </div>
        <button className="ml-auto rounded-lg p-2 text-slate-300 hover:bg-white/5 sm:ml-0 xl:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/10 bg-[#0D101A]/95 p-2 backdrop-blur-2xl xl:hidden"
          >
            {NAV.map((n) => (
              <button key={n.id} onClick={() => go(n.id)} className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm ${active === n.id ? 'bg-white/[0.06] text-white' : 'text-slate-400'}`}>
                {n.label} <ChevronRight size={14} />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

/* ============================================================================
   HERO
============================================================================ */

function Hero({ valuation, activeSkus, ordersToday, criticalCount }) {
  const kpis = [
    { label: 'Total Stock Valuation', unit: 'UZS', value: valuation, format: (v) => fmt(v), icon: Warehouse, accent: 'from-cyan-400/20' },
    { label: 'Active SKUs', unit: `${criticalCount} need reorder`, value: activeSkus, format: (v) => fmt(v), icon: Boxes, accent: 'from-violet-500/20' },
    { label: 'Telegram Orders Today', unit: 'via webhook', value: ordersToday, format: (v) => fmt(v), icon: Send, accent: 'from-sky-400/20' },
    { label: 'AI Stockout Prevention', unit: 'rolling 90 days', value: 98.4, format: (v) => `${v.toFixed(1)}%`, icon: ShieldAlert, accent: 'from-emerald-400/20' },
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
            {['Real-time ledger', 'Telegram webhook intake', 'AI demand forecasting'].map((c) => (
              <span key={c} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-300 backdrop-blur">{c}</span>
            ))}
          </motion.div>
          <motion.p variants={fadeUp} custom={1} className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em] text-cyan-300/80">
            Supply-chain ERP · Uzbekistan wholesale & retail
          </motion.p>
          <motion.h1 variants={fadeUp} custom={2} className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl">
            Autonomous Inventory Intelligence for{' '}
            <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-500 bg-clip-text text-transparent">Construction & Wholesale</span>{' '}
            Supply Chains.
          </motion.h1>
          <motion.p variants={fadeUp} custom={3} className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            One live ledger for cement, rebar, pipes, paint and sanitaryware. Orders arrive from Telegram, stock moves in real time,
            prices follow the exchange rate, and the AI flags every stockout before it happens.
          </motion.p>
          <motion.div variants={fadeUp} custom={4} className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => document.getElementById('telegram')?.scrollIntoView({ behavior: 'smooth' })}
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_40px_-8px_rgba(124,58,237,0.7)] transition hover:brightness-110"
            >
              <Send size={16} /> Run live order demo <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
            </button>
            <button
              onClick={() => document.getElementById('inventory')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-200 backdrop-blur transition hover:border-cyan-400/40 hover:text-white"
            >
              <Boxes size={16} /> Open inventory
            </button>
          </motion.div>
        </motion.div>

        <motion.div initial="hidden" animate="show" className="mt-16 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k, i) => (
            <motion.div key={k.label} variants={fadeUp} custom={5 + i} className={`${CARD} ${CARD_HOVER} group relative overflow-hidden p-5`}>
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

/* ============================================================================
   ANALYTICS
============================================================================ */

function FlowChart({ liveFlow }) {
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
          <div className="flex items-center gap-2 text-[13px] font-medium text-slate-300"><BarChart3 size={15} className="text-cyan-400" /> Monthly Inflow vs. Outflow · 2026</div>
          <div className="mt-1 text-[12px] text-slate-500">Supplier shipments received vs. wholesale dispatches, mln UZS. December updates live.</div>
        </div>
        <div className="flex rounded-xl border border-white/10 bg-white/[0.03] p-1 text-[12px]">
          {['area', 'bars'].map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`relative rounded-lg px-3 py-1.5 capitalize ${mode === m ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}>
              {mode === m && <motion.span layoutId="chart-mode" className="absolute inset-0 rounded-lg bg-white/[0.08]" />}
              <span className="relative">{m}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-5 text-[12px]">
        <span className="flex items-center gap-2 text-slate-400"><span className="h-2 w-5 rounded-full bg-cyan-400" /> Inflow <b className="tabular text-white">{fmt(totIn)} mln</b></span>
        <span className="flex items-center gap-2 text-slate-400"><span className="h-2 w-5 rounded-full bg-violet-500" /> Outflow <b className="tabular text-white">{fmt(totOut)} mln</b></span>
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
            <text key={m} x={x(i)} y={H - 8} textAnchor="middle" className={`font-mono text-[10px] ${i === 11 ? 'fill-cyan-300' : 'fill-slate-600'}`}>{m}</text>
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
              <div className="mb-1.5 font-mono text-[11px] text-slate-500">{MONTHS[hover]} 2026{hover === 11 ? ' · live MTD' : ''}</div>
              <div className="flex justify-between text-slate-300"><span className="text-cyan-300">Inflow</span><b className="tabular">{fmt(data.inflow[hover])} mln</b></div>
              <div className="flex justify-between text-slate-300"><span className="text-violet-300">Outflow</span><b className="tabular">{fmt(data.outflow[hover])} mln</b></div>
              <div className="mt-1.5 flex justify-between border-t border-white/10 pt-1.5 text-slate-400"><span>Net</span><b className={`tabular ${data.inflow[hover] - data.outflow[hover] >= 0 ? 'text-emerald-300' : 'text-amber-300'}`}>{data.inflow[hover] - data.outflow[hover] >= 0 ? '+' : ''}{fmt(data.inflow[hover] - data.outflow[hover])}</b></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2 border-t border-white/5 pt-4 sm:grid-cols-4">
        {[
          ['Peak month', `${MONTHS[data.outflow.indexOf(Math.max(...data.outflow))]} · ${fmt(Math.max(...data.outflow))} mln`, 'text-white'],
          ['Dec inflow (MTD)', `${data.inflow[11].toFixed(1)} mln`, 'text-cyan-300'],
          ['Dec outflow (MTD)', `${data.outflow[11].toFixed(1)} mln`, 'text-violet-300'],
          ['Live today', `+${(liveFlow.in / 1e6).toFixed(1)} / −${(liveFlow.out / 1e6).toFixed(1)} mln`, 'text-emerald-300'],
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

function TurnoverCard({ products, pricing }) {
  const stats = useMemo(() => {
    const byCat = Object.keys(CATEGORIES).map((key) => {
      const items = products.filter((p) => p.category === key);
      const value = items.reduce((s, p) => s + p.stock * costAt(p, pricing.rate), 0);
      const dailyOut = items.reduce((s, p) => s + velocityOf(p) * costAt(p, pricing.rate), 0);
      return { key, value, days: value / Math.max(dailyOut, 1), turns: (dailyOut * 365) / Math.max(value, 1) };
    });
    const total = byCat.reduce((s, c) => s + c.value, 0);
    const sorted = [...products].sort((a, b) => daysLeftOf(a) - daysLeftOf(b));
    return { byCat, total, fast: sorted.slice(0, 4), slow: sorted.slice(-3).reverse() };
  }, [products, pricing.rate]);
  const maxDays = Math.max(...stats.fast.concat(stats.slow).map(daysLeftOf), 1);

  return (
    <div className={`${CARD} ${CARD_HOVER} flex flex-col p-5 sm:p-6`}>
      <div className="flex items-center gap-2 text-[13px] font-medium text-slate-300"><Layers size={15} className="text-violet-400" /> Category Turnover Breakdown</div>
      <div className="mt-1 text-[12px] text-slate-500">Stock value share and annualised inventory turns.</div>

      <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-white/5">
        {stats.byCat.map((c) => (
          <motion.div key={c.key} className="h-full" style={{ background: CATEGORIES[c.key].color }} initial={{ width: 0 }} animate={{ width: `${(c.value / stats.total) * 100}%` }} transition={{ duration: 0.9, ease: EASE }} />
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {stats.byCat.map((c) => (
          <div key={c.key} className="flex items-center justify-between text-[12px]">
            <span className="flex items-center gap-2 text-slate-400"><span className="h-2 w-2 rounded-full" style={{ background: CATEGORIES[c.key].color }} />{CATEGORIES[c.key].short}</span>
            <span className="tabular text-slate-300">{fmtCompact(c.value)} · <b className="text-white">{c.turns.toFixed(1)}×</b>/yr</span>
          </div>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 border-t border-white/5 pt-4">
        <div>
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-emerald-300"><Zap size={11} /> Fast-moving (days of cover)</div>
          {stats.fast.map((p) => (
            <div key={p.id} className="mb-1.5">
              <div className="flex justify-between text-[11.5px] text-slate-400"><span className="truncate pr-2">{p.name}</span><span className="tabular text-slate-200">{daysLeftOf(p).toFixed(1)}d</span></div>
              <div className="mt-1 h-1.5 rounded-full bg-white/5"><motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" animate={{ width: `${Math.max(4, (daysLeftOf(p) / maxDays) * 100)}%` }} transition={{ duration: 0.6, ease: EASE }} /></div>
            </div>
          ))}
        </div>
        <div>
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-amber-300"><Clock size={11} /> Slow-moving</div>
          {stats.slow.map((p) => (
            <div key={p.id} className="mb-1.5">
              <div className="flex justify-between text-[11.5px] text-slate-400"><span className="truncate pr-2">{p.name}</span><span className="tabular text-slate-200">{daysLeftOf(p).toFixed(0)}d</span></div>
              <div className="mt-1 h-1.5 rounded-full bg-white/5"><motion.div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-violet-500" animate={{ width: `${Math.max(4, (daysLeftOf(p) / maxDays) * 100)}%` }} transition={{ duration: 0.6, ease: EASE }} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   INVENTORY + PRICING
============================================================================ */

function PricingSimulator({ pricing, setPricing, products }) {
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

function PriceCell({ value, base }) {
  const d = value / base - 1;
  const show = Math.abs(d) > 0.0005;
  return (
    <div className="text-right">
      <div className="tabular whitespace-nowrap text-[13px] text-slate-100">{fmt(value)}</div>
      <AnimatePresence>
        {show && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`tabular inline-flex items-center gap-0.5 font-mono text-[10px] ${d > 0 ? 'text-amber-300' : 'text-emerald-300'}`}>
            {d > 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}{d > 0 ? '+' : ''}{(d * 100).toFixed(1)}%
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InventorySection({ products, pricing, setPricing, moveStock, ledger }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const filters = [
    { id: 'all', label: 'All SKUs' },
    { id: 'construction', label: 'Construction Materials' },
    { id: 'plumbing', label: 'Plumbing & Electrical' },
    { id: 'household', label: 'Household Essentials' },
    { id: 'low', label: 'Low Stock Alerts' },
  ];
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (filter === 'low' && healthOf(p) === 'healthy') return false;
      if (filter !== 'all' && filter !== 'low' && p.category !== filter) return false;
      if (!q) return true;
      return p.sku.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.uz.toLowerCase().includes(q);
    });
  }, [products, query, filter]);
  const lowCount = products.filter((p) => healthOf(p) !== 'healthy').length;
  const totalValue = products.reduce((s, p) => s + p.stock * costAt(p, pricing.rate), 0);

  return (
    <section id="inventory" className="scroll-mt-24 py-20">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHeader eyebrow="Inventory & Auto-Pricing" icon={Boxes} title="Real-time stock ledger with an exchange-rate-aware pricing engine" desc="Every + Kirim / − Chiqim updates stock, warehouse value and the AI forecast in the same tick. Move the FX or margin sliders and the entire catalog reprices with visible diffs." />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className={`${CARD} overflow-hidden`}>
            <div className="flex flex-col gap-3 border-b border-white/5 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search SKU or item (e.g. CEM-M500, rebar, bo'yoq)…"
                    className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-9 pr-3 text-[13px] text-white placeholder:text-slate-600 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/10"
                  />
                </div>
                <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-right">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Warehouse value</div>
                  <div className="tabular font-mono text-[13px] text-white"><AnimatedNumber value={totalValue} duration={0.6} /> UZS</div>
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
                    <th className="px-5 py-3 font-medium">Item / SKU</th>
                    <th className="px-3 py-3 font-medium">Stock level</th>
                    <th className="px-3 py-3 text-right font-medium">Cover</th>
                    <th className="px-3 py-3 text-right font-medium">Cost</th>
                    <th className="px-3 py-3 text-right font-medium">Wholesale</th>
                    <th className="px-3 py-3 text-right font-medium">Retail</th>
                    <th className="px-5 py-3 text-center font-medium">Kirim / Chiqim</th>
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
                                <div className="truncate text-[13px] font-medium text-slate-100">{p.name}</div>
                                <div className="font-mono text-[10.5px] text-slate-500">{p.sku} · {CATEGORIES[p.category].short}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3.5">
                            <div className="flex items-center gap-2">
                              <span className={`h-1.5 w-1.5 rounded-full ${HEALTH[h].dot}`} />
                              <motion.span key={p.stock} initial={{ scale: 1.25, color: '#fff' }} animate={{ scale: 1, color: '#e2e8f0' }} className="tabular font-mono text-[13px]">{fmtQty(p.stock)}</motion.span>
                              <span className="text-[11px] text-slate-500">{p.unit}</span>
                            </div>
                            <div className="mt-1.5 h-1 w-28 rounded-full bg-white/5">
                              <motion.div className="h-full rounded-full" style={{ background: HEALTH[h].bar }} animate={{ width: `${fill * 100}%` }} transition={{ duration: 0.5, ease: EASE }} />
                            </div>
                          </td>
                          <td className="px-3 py-3.5 text-right">
                            <span className={`tabular rounded-md border px-2 py-0.5 font-mono text-[11px] ${HEALTH[h].ring} ${HEALTH[h].text}`}>{daysLeftOf(p).toFixed(1)}d</span>
                          </td>
                          <td className="px-3 py-3.5"><PriceCell value={now.cost} base={base.cost} /></td>
                          <td className="px-3 py-3.5"><PriceCell value={now.wholesale} base={base.wholesale} /></td>
                          <td className="px-3 py-3.5"><PriceCell value={now.retail} base={base.retail} /></td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-center gap-1.5">
                              <motion.button whileTap={{ scale: 0.9 }} onClick={() => moveStock(p.id, p.step, 'Manual Kirim')} className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1.5 font-mono text-[11px] text-emerald-300 transition hover:bg-emerald-400/20" title={`+${p.step} ${p.unit}`}>
                                <Plus size={12} /> {fmt(p.step)}
                              </motion.button>
                              <motion.button whileTap={{ scale: 0.9 }} disabled={p.stock === 0} onClick={() => moveStock(p.id, -p.step, 'Manual Chiqim')} className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-rose-400/25 bg-rose-400/10 px-2.5 py-1.5 font-mono text-[11px] text-rose-300 transition hover:bg-rose-400/20 disabled:cursor-not-allowed disabled:opacity-30" title={`−${p.step} ${p.unit}`}>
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
                <div className="p-10 text-center text-sm text-slate-500">No items match “{query}”. Try a SKU like <span className="font-mono text-slate-300">PPR-PN20-25</span>.</div>
              )}
            </div>
          </motion.div>

          <div className="flex flex-col gap-4">
            <PricingSimulator pricing={pricing} setPricing={setPricing} products={products} />
            <div className={`${CARD} ${CARD_HOVER} flex-1 p-5`}>
              <div className="mb-3 flex items-center justify-between text-[13px] font-medium text-slate-300">
                <span className="flex items-center gap-2"><Activity size={15} className="text-violet-400" /> In/Out Ledger</span>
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
                        <div className="truncate text-[12px] text-slate-200">{m.name}</div>
                        <div className="font-mono text-[10px] text-slate-500">{m.time} · {m.source}</div>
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

/* ============================================================================
   TELEGRAM SIMULATOR
============================================================================ */

function TelegramSection({ products, pricing, createOrder, orders, setOrders, onInvoice, nextOrderId }) {
  const [messages, setMessages] = useState(() => [
    { id: 'm0', from: 'bot', text: 'Assalomu alaykum! 👷 Ulgurji buyurtma botiga xush kelibsiz.\nMahsulotni tanlang, miqdorni kiriting va «Buyurtma berish» tugmasini bosing.', time: '09:02' },
  ]);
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
    const orderText = `Buyurtma:\n${lines.map((l) => `• ${l.p.uz} — ${fmtQty(l.qty)} ${UNIT_UZ[l.p.unit]}`).join('\n')}\nTo‘lov: ${buyer.pay}`;
    setTyping('user');
    later(() => {
      setTyping(null);
      setMessages((m) => [...m, { id: `u${Date.now()}`, from: 'user', who: buyer.name, text: orderText, time: timeNow() }]);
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
          text: order
            ? `✅ Buyurtma #${order.id} qabul qilindi!\nJami (QQS bilan): ${fmt(order.total)} so‘m\nZaxira band qilindi. Hisob-faktura tayyorlanmoqda… 📄`
            : '⚠️ Kechirasiz, tanlangan mahsulotlar omborda yetarli emas. Menejer siz bilan bog‘lanadi.',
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
    runOrder({ name: 'Siz (demo xaridor)', role: 'Portfolio tashrifchisi', handle: '@you', phone: '+998 •• ••• •• ••', pay: 'Click' }, cartLines);
    setCart({});
  };

  const setQty = (p, delta) => setCart((c) => {
    const step = p.unit === 't' ? 1 : p.step >= 10 ? 10 : 1;
    const next = Math.max(0, Math.min(p.stock, (c[p.id] || 0) + delta * step));
    return { ...c, [p.id]: next };
  });

  const dispatch = (id) => setOrders((os) => os.map((o) => (o.id === id ? { ...o, status: 'dispatched' } : o)));

  const STATUS = {
    new: { label: 'Webhook received', cls: 'border-sky-400/30 bg-sky-400/10 text-sky-300', step: 0 },
    reserved: { label: 'Stock reserved', cls: 'border-violet-400/30 bg-violet-400/10 text-violet-300', step: 1 },
    invoice_ready: { label: 'Invoice ready', cls: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300', step: 2 },
    dispatched: { label: 'Dispatched', cls: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300', step: 3 },
  };

  return (
    <section id="telegram" className="relative scroll-mt-24 py-20">
      <div className="pointer-events-none absolute inset-x-0 top-20 h-[500px] bg-[radial-gradient(ellipse_at_center,rgba(14,165,233,0.08),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-5">
        <SectionHeader eyebrow="Telegram B2B Bot · Live Webhook" icon={Send} title="Wholesale orders straight from Telegram into the ERP queue" desc="Build a cart in the bot or fire a simulated buyer order. The webhook lands in FastAPI, stock is deducted atomically, and an invoice is drafted in seconds." />

        <div className="mb-5 flex flex-wrap items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={simulate}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_36px_-8px_rgba(14,165,233,0.8)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
          >
            {busy ? <RefreshCw size={16} className="animate-spin" /> : <Zap size={16} />}
            {busy ? 'Processing webhook…' : 'Simulate Incoming Telegram Order'}
          </motion.button>
          <span className="font-mono text-[11px] text-slate-500">next id → #{nextOrderId}</span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[380px_72px_1fr]">
          {/* Phone */}
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="mx-auto w-full max-w-[380px] rounded-[2.2rem] border border-white/10 bg-[#0b0e16] p-2.5 shadow-[0_30px_80px_-30px_rgba(14,165,233,0.45)]">
            <div className="overflow-hidden rounded-[1.8rem] bg-[#0e1621]">
              <div className="flex items-center gap-3 bg-[#17212b] px-4 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600"><Bot size={18} className="text-white" /></div>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold text-white">OmborAI Optom Bot</div>
                  <div className="text-[11px] text-sky-300">{typing === 'bot' ? 'yozmoqda…' : 'bot · online'}</div>
                </div>
                <PulseDot color="bg-sky-400" />
              </div>
              <div ref={chatRef} className="h-[360px] space-y-2 overflow-y-auto bg-[#0e1621] bg-[radial-gradient(rgba(255,255,255,0.025)_1px,transparent_1px)] px-3 py-3 [background-size:16px_16px]">
                <AnimatePresence initial={false}>
                  {messages.map((m) => (
                    <motion.div key={m.id} initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.3 }} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[86%] rounded-2xl px-3 py-2 text-[12.5px] leading-snug shadow ${m.from === 'user' ? 'rounded-br-md bg-[#2b5278] text-white' : 'rounded-bl-md bg-[#182533] text-slate-100'}`}>
                        {m.who && <div className="mb-0.5 text-[11px] font-semibold text-sky-300">{m.who}</div>}
                        <div className="whitespace-pre-line">{m.text}</div>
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
                        <div className="truncate text-[11px] text-slate-100">{p.uz.split(',')[0].split(' (')[0]}</div>
                        <div className="tabular font-mono text-[9.5px] text-sky-300">{fmtCompact(pricesFor(p, pricing).wholesale)}/{UNIT_UZ[p.unit]}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setQty(p, -1)} className="flex h-5 w-5 items-center justify-center rounded bg-black/30 text-slate-300 hover:text-white" aria-label="Kamaytirish"><Minus size={10} /></button>
                        <span className="tabular w-7 text-center font-mono text-[10.5px] text-white">{cart[p.id] || 0}</span>
                        <button onClick={() => setQty(p, 1)} className="flex h-5 w-5 items-center justify-center rounded bg-black/30 text-slate-300 hover:text-white" aria-label="Ko'paytirish"><Plus size={10} /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Paperclip size={16} className="text-slate-500" />
                  <button onClick={submitCart} disabled={busy || !cartLines.length} className="flex flex-1 items-center justify-between rounded-lg bg-[#2b5278] px-3 py-2 text-[12px] font-medium text-white transition hover:bg-[#326296] disabled:opacity-40">
                    <span className="flex items-center gap-1.5"><ShoppingCart size={13} /> Buyurtma berish</span>
                    <span className="tabular font-mono text-[11px]">{cartLines.length ? `${fmtCompact(cartTotal)} so‘m` : '—'}</span>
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
              <div className="flex items-center gap-2 text-[13px] font-medium text-slate-300"><Server size={15} className="text-cyan-400" /> ERP Order Queue</div>
              <span className="font-mono text-[10px] text-slate-500">{orders.length} orders today</span>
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
                          <div className="mt-1 text-[12px] text-slate-300">{o.buyer.name} <span className="text-slate-500">· {o.buyer.role}</span></div>
                        </div>
                        <div className="text-right">
                          <div className="tabular font-mono text-[13px] text-white">{fmt(o.total)} <span className="text-[10px] text-slate-500">UZS</span></div>
                          <div className="font-mono text-[10px] text-slate-500">{o.time} · {o.buyer.pay}</div>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {o.lines.map((l) => (
                          <span key={l.sku} className="rounded-md border border-white/5 bg-white/[0.03] px-2 py-0.5 text-[10.5px] text-slate-400">{l.name.split(' (')[0]} × <b className="text-slate-200">{fmtQty(l.qty)}</b></span>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center gap-1">
                        {[0, 1, 2, 3].map((i) => (
                          <motion.div key={i} className="h-1 flex-1 rounded-full" animate={{ backgroundColor: i <= st.step ? '#22D3EE' : 'rgba(255,255,255,0.08)' }} transition={{ duration: 0.4 }} />
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button disabled={st.step < 2} onClick={() => onInvoice(o)} className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-[11.5px] font-medium text-cyan-200 transition hover:bg-cyan-400/20 disabled:opacity-30">
                          <FileText size={13} /> Generate Invoice
                        </button>
                        {o.status === 'invoice_ready' && (
                          <button onClick={() => dispatch(o.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11.5px] text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-200">
                            <Truck size={13} /> Mark dispatched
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

/* ============================================================================
   AI SENTINEL + INVOICES
============================================================================ */

function ForecastSpark({ p }) {
  const v = velocityOf(p);
  const days = 14;
  const pts = Array.from({ length: days + 1 }, (_, d) => Math.max(0, p.stock - v * d));
  const max = Math.max(p.stock, p.minStock, 1);
  const W = 120;
  const H = 34;
  const path = pts.map((s, i) => `${i === 0 ? 'M' : 'L'} ${(i / days) * W} ${H - (s / max) * (H - 2) - 1}`).join(' ');
  const minY = H - (p.minStock / max) * (H - 2) - 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-9 w-[120px]">
      <line x1="0" x2={W} y1={minY} y2={minY} stroke="rgba(245,158,11,0.4)" strokeDasharray="2 3" />
      <motion.path d={path} fill="none" stroke="#F43F5E" strokeWidth="1.6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
    </svg>
  );
}

function AlertsSection({ products, pricing, orders, onDraftPO, pos, receivePO, onInvoice }) {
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

function PseudoQR({ seed }) {
  const N = 25;
  const h0 = hashStr(seed);
  const cells = [];
  let h = h0;
  const inFinder = (r, c) => (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8);
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (inFinder(r, c)) continue;
      h = Math.imul(h ^ (h >>> 15), 2246822507) ^ (r * 31 + c);
      if (((h >>> 7) & 3) === 0 || ((h >>> 3) & 1) === 1) cells.push([r, c]);
    }
  }
  const finder = (x, y) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" fill="#000" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="#000" />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${N + 2} ${N + 2}`} className="h-24 w-24" shapeRendering="crispEdges">
      <rect x="-1" y="-1" width={N + 2} height={N + 2} fill="#fff" />
      {cells.map(([r, c]) => <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#000" />)}
      {finder(0, 0)}{finder(N - 7, 0)}{finder(0, N - 7)}
    </svg>
  );
}

function InvoiceModal({ order, onClose }) {
  if (!order) return <Modal open={false} onClose={onClose} />;
  const invNo = `OMB-2026-${order.id.replace('TG-', '')}`;
  const verify = hashStr(invNo + order.total).toString(16).toUpperCase().padStart(8, '0');
  const print = () => window.print();
  return (
    <Modal open={!!order} onClose={onClose} wide>
      <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-slate-300"><FileText size={16} className="text-cyan-400" /> Hisob-faktura preview</div>
        <div className="flex gap-2">
          <button onClick={print} className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-2 text-[12px] text-white hover:bg-white/10"><Printer size={14} /> Print</button>
          <button onClick={print} className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-600 px-3 py-2 text-[12px] font-semibold text-white hover:brightness-110"><Download size={14} /> Download PDF</button>
          <button onClick={onClose} className="rounded-lg border border-white/10 p-2 text-slate-300 hover:text-white" aria-label="Close"><X size={16} /></button>
        </div>
      </div>
      <div id="invoice-print" className="rounded-xl bg-white p-6 text-[12px] text-slate-800 shadow-2xl sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-slate-900 pb-5">
          <div>
            <div className="flex items-center gap-2"><Logo size={28} /><span className="font-display text-lg font-semibold text-slate-900">OmborAI</span></div>
            <div className="mt-3 max-w-xs text-[11px] leading-relaxed text-slate-600">
              <b className="text-slate-900">Sotuvchi:</b> Mintaqaviy qurilish materiallari va xo‘jalik mollari ulgurji-chakana markazi<br />
              Toshkent viloyati, O‘zbekiston · QQS to‘lovchisi
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-2xl font-bold tracking-tight text-slate-900">HISOB-FAKTURA</div>
            <div className="mt-1 font-mono text-[12px] text-slate-600">№ {invNo}</div>
            <div className="font-mono text-[11px] text-slate-500">Sana: {dateStr()} · Buyurtma #{order.id}</div>
            <div className="mt-2 inline-block rounded border border-emerald-600 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-700">{order.status === 'dispatched' ? 'Jo‘natildi' : 'To‘lovga tayyor'}</div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-3.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Xaridor</div>
            <div className="mt-1 text-[13px] font-semibold text-slate-900">{order.buyer.name}</div>
            <div className="text-[11px] text-slate-600">{order.buyer.role}</div>
            <div className="font-mono text-[11px] text-slate-600">{order.buyer.phone} · Telegram {order.buyer.handle}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">To‘lov va yetkazish</div>
            <div className="mt-1 text-[12px] text-slate-800">To‘lov usuli: <b>{order.buyer.pay}</b></div>
            <div className="text-[12px] text-slate-800">Kanal: Telegram B2B bot (webhook)</div>
            <div className="text-[12px] text-slate-800">Narx turi: Ulgurji · kurs {fmt(order.rate)} UZS/USD</div>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-[11.5px]">
            <thead>
              <tr className="bg-slate-900 text-left text-[10px] uppercase tracking-wider text-white">
                <th className="px-2.5 py-2">№</th>
                <th className="px-2.5 py-2">Mahsulot nomi</th>
                <th className="px-2.5 py-2">SKU</th>
                <th className="px-2.5 py-2 text-right">Miqdor</th>
                <th className="px-2.5 py-2 text-right">Narx (QQSsiz)</th>
                <th className="px-2.5 py-2 text-right">Summa</th>
                <th className="px-2.5 py-2 text-right">QQS 12%</th>
                <th className="px-2.5 py-2 text-right">Jami</th>
              </tr>
            </thead>
            <tbody>
              {order.lines.map((l, i) => {
                const sum = l.qty * l.price;
                return (
                  <tr key={l.sku} className="border-b border-slate-200">
                    <td className="px-2.5 py-2 text-slate-500">{i + 1}</td>
                    <td className="px-2.5 py-2 font-medium text-slate-900">{l.uz}</td>
                    <td className="px-2.5 py-2 font-mono text-[10.5px] text-slate-500">{l.sku}</td>
                    <td className="tabular px-2.5 py-2 text-right">{fmtQty(l.qty)} {UNIT_UZ[l.unit]}</td>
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
              <div className="font-semibold text-slate-700">Tekshirish kodi</div>
              <div className="font-mono text-slate-900">{verify}</div>
              <div>Scan to verify invoice authenticity</div>
              <div className="font-mono">GET /api/v1/invoices/{invNo}/verify</div>
            </div>
          </div>
          <div className="w-full max-w-xs space-y-1.5 text-[12px]">
            <div className="flex justify-between text-slate-600"><span>Summa (QQSsiz)</span><span className="tabular">{fmt(order.subtotal)} so‘m</span></div>
            <div className="flex justify-between text-slate-600"><span>QQS (12%)</span><span className="tabular">{fmt(order.vat)} so‘m</span></div>
            <div className="flex justify-between border-t-2 border-slate-900 pt-2 text-[14px] font-bold text-slate-900"><span>JAMI TO‘LOV</span><span className="tabular">{fmt(order.total)} so‘m</span></div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-8 text-[11px] text-slate-500">
          <div><div className="h-8 border-b border-slate-400" />Rahbar / Direktor (imzo, M.O‘.)</div>
          <div><div className="h-8 border-b border-slate-400" />Bosh hisobchi (imzo)</div>
        </div>
        <div className="mt-6 text-center font-mono text-[9.5px] text-slate-400">Generated by OmborAI · FastAPI + PostgreSQL · Portfolio demo document, not a fiscal receipt</div>
      </div>
    </Modal>
  );
}

function POModal({ draft, onClose, onConfirm, pricing }) {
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
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-violet-300"><Sparkles size={12} /> AI-drafted purchase order</div>
            <div className="mt-2 font-display text-xl font-semibold text-white">{draft.name}</div>
            <div className="font-mono text-[11px] text-slate-500">{draft.sku} · {draft.supplier}</div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:text-white" aria-label="Close"><X size={16} /></button>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          {[['On hand', `${fmtQty(draft.stock)} ${draft.unit}`], ['Velocity', `${velocityOf(draft).toFixed(1)}/day`], ['Lead time', `${draft.leadTime} days`]].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-white/5 bg-white/[0.03] p-3"><div className="text-[10px] text-slate-500">{k}</div><div className="tabular mt-0.5 text-[13px] text-white">{v}</div></div>
          ))}
        </div>
        <label className="mt-5 block">
          <span className="text-[12px] text-slate-400">Order quantity ({draft.unit}) · AI recommends {fmt(reorderQtyOf(draft))}</span>
          <div className="mt-2 flex items-center gap-2">
            <button onClick={() => setQty((q) => Math.max(draft.step, q - draft.step))} className="rounded-lg border border-white/10 p-2.5 text-slate-300 hover:text-white"><Minus size={14} /></button>
            <input type="number" min={draft.step} step={draft.step} value={qty} onChange={(e) => setQty(Math.max(0, Number(e.target.value) || 0))} className="tabular w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-center font-mono text-white focus:border-cyan-400/50 focus:outline-none" />
            <button onClick={() => setQty((q) => q + draft.step)} className="rounded-lg border border-white/10 p-2.5 text-slate-300 hover:text-white"><Plus size={14} /></button>
          </div>
        </label>
        <div className="mt-5 space-y-1.5 rounded-xl border border-white/5 bg-black/30 p-4 text-[12.5px]">
          <div className="flex justify-between text-slate-400"><span>Unit cost (FX-adjusted)</span><span className="tabular text-slate-200">{fmt(unitCost)} UZS</span></div>
          <div className="flex justify-between text-slate-400"><span>Expected delivery</span><span className="text-slate-200">{dateStr(eta)}</span></div>
          <div className="flex justify-between text-slate-400"><span>Cover after receipt</span><span className="tabular text-emerald-300">{coverAfter.toFixed(1)} days</span></div>
          <div className="flex justify-between border-t border-white/10 pt-2 text-[14px] font-semibold text-white"><span>PO total</span><span className="tabular">{fmt(unitCost * qty)} UZS</span></div>
        </div>
        <div className="mt-5 flex gap-2">
          <button onClick={onClose} className="flex-1 rounded-xl border border-white/10 py-2.5 text-[13px] text-slate-300 hover:text-white">Cancel</button>
          <button disabled={qty <= 0} onClick={() => onConfirm(draft, qty, unitCost, dateStr(eta))} className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-2.5 text-[13px] font-semibold text-white hover:brightness-110 disabled:opacity-40">
            <Send size={14} /> Send PO to supplier
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ============================================================================
   ARCHITECTURE
============================================================================ */

const SQL_SCHEMA = `-- PostgreSQL 16 · OmborAI core schema
CREATE TABLE products (
  id             SERIAL PRIMARY KEY,
  sku            VARCHAR(32) UNIQUE NOT NULL,
  name           TEXT NOT NULL,
  category       VARCHAR(24) NOT NULL,      -- construction | plumbing | household
  unit           VARCHAR(8)  NOT NULL,      -- bag | t | m² | pcs | m | bucket
  base_cost_uzs  NUMERIC(14,2) NOT NULL,
  import_share   NUMERIC(3,2) DEFAULT 0,    -- FX-linked share of cost
  min_stock      NUMERIC(12,2) NOT NULL,
  lead_time_days SMALLINT NOT NULL
);

CREATE TABLE stock_movements (
  id          BIGSERIAL PRIMARY KEY,
  product_id  INT REFERENCES products(id),
  qty         NUMERIC(12,2) NOT NULL,       -- + kirim / − chiqim
  source      VARCHAR(32) NOT NULL,         -- manual | telegram | po_receipt
  ref_id      VARCHAR(32),
  created_at  TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX ON stock_movements (product_id, created_at DESC);

CREATE TABLE orders (
  id           VARCHAR(16) PRIMARY KEY,     -- TG-1043
  tg_chat_id   BIGINT NOT NULL,
  buyer_name   TEXT,
  status       VARCHAR(16) DEFAULT 'new',   -- new | reserved | invoice_ready | dispatched
  subtotal_uzs NUMERIC(16,2),
  vat_uzs      NUMERIC(16,2),               -- QQS 12%
  created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE order_lines (
  order_id   VARCHAR(16) REFERENCES orders(id) ON DELETE CASCADE,
  product_id INT REFERENCES products(id),
  qty        NUMERIC(12,2),
  price_uzs  NUMERIC(14,2),
  PRIMARY KEY (order_id, product_id)
);

-- current stock is a materialized aggregate of the ledger
CREATE MATERIALIZED VIEW stock_levels AS
  SELECT product_id, SUM(qty) AS on_hand FROM stock_movements GROUP BY product_id;`;

const FORECAST_PY = `# app/services/forecast.py
from datetime import timedelta
from sqlalchemy import select, func
from app.models import StockMovement, Product

SAFETY_DAYS = 6

async def predict(session, product: Product, now):
    since = now - timedelta(days=14)
    out_14d = await session.scalar(
        select(func.coalesce(-func.sum(StockMovement.qty), 0))
        .where(StockMovement.product_id == product.id,
               StockMovement.qty < 0,
               StockMovement.created_at >= since))
    velocity = float(out_14d) / 14                       # units / day
    on_hand = await current_stock(session, product.id)
    days_left = on_hand / velocity if velocity else float("inf")
    target = velocity * (product.lead_time_days + SAFETY_DAYS)
    reorder = max(0, target - on_hand)
    return {
        "sku": product.sku,
        "days_to_stockout": round(days_left, 1),
        "recommended_reorder": ceil_to(reorder, product.pack_step),
        "severity": "critical" if days_left < 5 else
                    "warning" if days_left < 10 else "ok",
    }`;

function ArchitectureSection({ products, pricing, orders }) {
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

/* ============================================================================
   APP
============================================================================ */

function seedOrders() {
  const mk = (id, buyer, lines, status, time) => {
    const ls = lines.map(([pid, qty]) => {
      const p = SEED_PRODUCTS.find((x) => x.id === pid);
      return { sku: p.sku, name: p.name, uz: p.uz, unit: p.unit, qty, price: pricesFor(p, DEFAULT_PRICING).wholesale };
    });
    const subtotal = ls.reduce((s, l) => s + l.qty * l.price, 0);
    return { id, buyer, lines: ls, subtotal, vat: subtotal * VAT_RATE, total: subtotal * (1 + VAT_RATE), status, time, rate: BASE_RATE };
  };
  return [
    mk('TG-1042', BUYERS[3], [[13, 6], [15, 24]], 'invoice_ready', '11:48'),
    mk('TG-1041', BUYERS[0], [[1, 80], [2, 2]], 'dispatched', '10:21'),
    mk('TG-1040', BUYERS[4], [[6, 64], [8, 150]], 'dispatched', '09:37'),
  ];
}

function seedLedger() {
  return [
    { id: 'l3', name: 'Portland Cement M-500 (50 kg)', qty: -80, source: 'Telegram #TG-1041', time: '10:21' },
    { id: 'l2', name: 'Ceramic Floor Tiles 60×60 (Grade 1)', qty: -64, source: 'Telegram #TG-1040', time: '09:37' },
    { id: 'l1', name: 'VVGng Power Cable 3×2.5 mm²', qty: 1000, source: 'PO-2026-0318 receipt', time: '08:55' },
    { id: 'l0', name: 'Rebar Steel A500C Ø12 mm', qty: 12, source: 'PO-2026-0316 receipt', time: '08:10' },
  ];
}

export default function App() {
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

  // Applies stock deltas atomically and runs the AI threshold check.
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
      entries.push({ id: `l${Date.now()}-${p.id}-${Math.random()}`, name: p.name, qty: actual, source, time: timeNow() });
      const nowP = next.find((x) => x.id === p.id);
      const wasH = healthOf(p);
      const isH = healthOf(nowP);
      if (actual < 0 && isH !== 'healthy' && wasH !== isH) {
        toast(isH === 'critical' ? 'critical' : 'warning', `AI Sentinel: ${p.sku} ${isH === 'critical' ? 'critical' : 'below threshold'}`, `${p.name} now covers ${daysLeftOf(nowP).toFixed(1)} days. Recommended reorder: ${fmt(reorderQtyOf(nowP))} ${p.unit}.`);
      }
      if (actual > 0 && wasH !== 'healthy' && isH === 'healthy') {
        toast('success', `${p.sku} back to healthy`, `Stock ${fmtQty(nowP.stock)} ${p.unit} · ${daysLeftOf(nowP).toFixed(1)} days of cover.`);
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
    const res = applyMovements(valid.map((it) => ({ id: it.id, delta: -it.qty })), `Telegram #${id}`);
    const lines = res.filter((r) => r.actual < 0).map(({ p, actual }) => ({ sku: p.sku, name: p.name, uz: p.uz, unit: p.unit, qty: -actual, price: pricesFor(p, pr).wholesale }));
    const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
    const order = { id, buyer, lines, subtotal, vat: subtotal * VAT_RATE, total: subtotal * (1 + VAT_RATE), status: 'new', time: timeNow(), rate: pr.rate, fresh: true };
    setOrders((o) => [order, ...o]);
    setOrdersToday((n) => n + 1);
    toast('info', `New Telegram order #${id}`, `${buyer.name} · ${fmt(order.total)} UZS · stock reserved`);
    setTimeout(() => setOrders((os) => os.map((o) => (o.id === id ? { ...o, status: 'reserved' } : o))), 1100);
    setTimeout(() => setOrders((os) => os.map((o) => (o.id === id ? { ...o, status: 'invoice_ready' } : o))), 2400);
    setTimeout(() => setOrders((os) => os.map((o) => (o.id === id ? { ...o, fresh: false } : o))), 6000);
    return order;
  }, [applyMovements, toast]);

  const confirmPO = useCallback((p, qty, unitCost, eta) => {
    const id = `PO-2026-0${poSeq.current++}`;
    setPos((list) => [{ id, productId: p.id, qty, total: qty * unitCost, eta, status: 'sent' }, ...list]);
    setPoDraft(null);
    toast('success', `${id} sent to supplier`, `${fmt(qty)} ${p.unit} of ${p.name}. ETA ${eta}.`);
    setTimeout(() => setPos((list) => list.map((x) => (x.id === id ? { ...x, status: 'in_transit' } : x))), 1800);
  }, [toast]);

  const receivePO = useCallback((id) => {
    setPos((list) => {
      const po = list.find((x) => x.id === id);
      if (!po || po.status === 'received') return list;
      return list.map((x) => (x.id === id ? { ...x, status: 'received' } : x));
    });
    const po = pos.find((x) => x.id === id);
    if (po && po.status !== 'received') applyMovements([{ id: po.productId, delta: po.qty }], `${id} receipt`);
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
            <SectionHeader eyebrow="Data Analytics & Demand" icon={BarChart3} title="Where the money flows, and which stock actually moves" />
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
          <div className="flex items-center gap-2.5"><Logo size={24} /><span>OmborAI · Inventory, Supply Chain ERP & AI Analytics</span></div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><CircleDot size={12} className="text-cyan-400" /> React · Tailwind · Framer Motion</span>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-white"><Github size={14} /> Source</a>
          </div>
        </div>
      </footer>

      <InvoiceModal order={invoice} onClose={() => setInvoice(null)} />
      <POModal draft={poDraft} pricing={pricing} onClose={() => setPoDraft(null)} onConfirm={confirmPO} />
      <Toasts toasts={toasts} dismiss={dismiss} />
    </div>
  );
}

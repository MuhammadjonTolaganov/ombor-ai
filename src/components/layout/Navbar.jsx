import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Menu, X } from 'lucide-react';
import { EASE } from '../../utils/ui';
import { Logo } from '../common/Logo';
import { PulseDot } from '../common/PulseDot';

export const NAV = [
  { id: 'overview', label: 'Executive Overview' },
  { id: 'inventory', label: 'Inventory & Auto-Pricing' },
  { id: 'telegram', label: 'Telegram B2B Bot' },
  { id: 'alerts', label: 'AI Alerts & Invoices' },
  { id: 'architecture', label: 'Backend Architecture' },
];

export function Navbar({ active }) {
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
